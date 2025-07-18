import { LooplanException } from "../../core/LooplanException";
import * as z from "zod/v4";
import { BuiltInRules, parseRule, ValidateIssueCode } from "./builtInRules";

// 定义自定义的 Issue 类型，避免使用已弃用的 z.ZodIssue
export interface ValidateIssue {
    code: string;
    message: string;
    path: (string | number)[];
    received?: string;
    expected?: string;
    [key: string]: any;
}

export interface ValidateGroup {
    [key: string]: string;
}

export type ValidateSceneRow = string[] | string;

/**
 * 验证器选项
 */
export interface ValidateOptions {
    /**
     * 验证规则
     */
    rules: Record<string, any>;
    /**
     * 验证失败时返回的错误信息
     */
    messages?: Record<string, string>;

    scenes?: Record<string, ValidateSceneRow>;
}

export interface ValidateErrors {
    field: string;
    error: string;
}

export interface ValidateResult {
    valid: boolean;
    field: string;
    error: string;
    errors?: ValidateErrors[];
}

class Validate {
    /**
     * 验证器选项
     */
    public options: ValidateOptions;
    /**
     * 验证失败时抛出异常
     */
    public isException: boolean = false;
    /**
     * 验证多个字段
     */
    public isMulti: boolean = false;
    /**
     * 当前选中的场景
     */
    public selectedScene: string = "";

    constructor(options: ValidateOptions) {
        this.options = options;
    }

    static src(options: ValidateOptions) {
        return new Validate(options);
    }

    useException(isException: boolean) {
        this.isException = isException;
        return this;
    }

    multi(isMulti: boolean) {
        this.isMulti = isMulti;
        return this;
    }

    scene(scene: string) {
        this.selectedScene = scene;
        return this; 
    }

    /**
     * 获取当前验证器配置对应的Zod Schema
     * @returns 生成的zod schema对象
     */
    getZodSchema(): z.ZodObject<any> {
        const shape: Record<string, z.ZodType<any>> = {};
        let fieldsToInclude: string[] = [];

        // 确定要包含的字段
        if (this.selectedScene && this.options.scenes?.[this.selectedScene]) {
            const sceneRule = this.options.scenes[this.selectedScene];
            if (Array.isArray(sceneRule)) {
                fieldsToInclude = sceneRule;
            } else {
                fieldsToInclude = [sceneRule || ''];
            }
        } else {
            // 如果没有场景，包含所有规则中的字段
            fieldsToInclude = Object.keys(this.options.rules);
        }

        // 为每个字段生成zod schema
        for (const field of fieldsToInclude) {
            const ruleStr = this.options.rules[field];
            if (!ruleStr) continue;

            // 使用新的BuiltInRules.buildSchema方法生成schema
            const fieldSchema = BuiltInRules.buildSchema(field, ruleStr as string, this.options.messages);
            shape[field] = fieldSchema;
        }

        return z.object(shape);
    }

    /**
     * 获取默认错误消息
     */
    private getDefaultErrorMessage(field: string, rule: string, params: string[] = []): string {
        return BuiltInRules.getDefaultErrorMessage(field, rule, params);
    }

    /**
     * 解析zod错误消息，转换为友好的错误信息
     */
    private parseZodError(error: z.ZodError, data: Record<string, any>): ValidateErrors[] {
        const errors: ValidateErrors[] = [];

        for (const issue of error.issues) {
            const field = issue.path.join('.');
            const rules = parseRule(this.options.rules[field] || '');
            const value = data[field];

            // 转换为我们的自定义 issue 类型
            const customIssue: ValidateIssue = {
                code: issue.code,
                message: issue.message,
                path: issue.path.map(p => typeof p === 'symbol' ? String(p) : p),
                ...(issue as any) // 复制其他属性，如 received, expected 等
            };

            // 使用规则匹配错误消息
            const errorMessage = this.findBestErrorMessage(field, customIssue, rules, value);

            errors.push({
                field: field,
                error: errorMessage
            });
        }

        return errors;
    }

    /**
     * 判断是否是zod的默认错误消息
     */
    private isDefaultZodMessage(message: string): boolean {
        const defaultMessages = [
            'Required',
            'Expected',
            'Invalid',
            'Too small',
            'Too big',
            'String must contain',
            'Number must be',
            'Invalid email',
            'Invalid url',
            'Invalid date'
        ];
        
        return defaultMessages.some(defaultMsg => message.includes(defaultMsg));
    }

    /**
     * 根据zod错误和规则找到最佳错误消息
     */
    private findBestErrorMessage(field: string, issue: ValidateIssue, rules: Array<{rule: string, params: string[]}>, value: any): string {
        // 如果已经是自定义错误消息，直接返回
        if (issue.code === ValidateIssueCode.custom) {
            return issue.message;
        }
        
        // 特殊处理invalid_type错误（undefined值）
        if (issue.code === ValidateIssueCode.invalid_type && issue.received === 'undefined') {
            const customMessage = this.options.messages?.[`${field}.required`];
            return customMessage || this.getDefaultErrorMessage(field, 'required');
        }

        // 根据错误类型匹配规则
        for (const ruleInfo of rules) {
            const { rule, params } = ruleInfo;
            const messageKey = `${field}.${rule}`;
            const customMessage = this.options.messages?.[messageKey];

            // 检查错误类型是否匹配当前规则
            if (this.doesErrorMatchRule(issue, rule, value)) {
                if (customMessage) {
                    return customMessage;
                } else {
                    return this.getDefaultErrorMessage(field, rule, params);
                }
            }
        }

        // 如果找不到匹配的规则，使用第一个非required规则的消息
        for (const ruleInfo of rules) {
            if (ruleInfo.rule !== 'required') {
                const customMessage = this.options.messages?.[`${field}.${ruleInfo.rule}`];
                if (customMessage) {
                    return customMessage;
                } else {
                    return this.getDefaultErrorMessage(field, ruleInfo.rule, ruleInfo.params);
                }
            }
        }

        // 兜底情况，如果是默认的zod消息，添加字段名前缀
        if (this.isDefaultZodMessage(issue.message)) {
            // 尝试根据消息内容推断规则类型
            if (issue.message.includes('Invalid email')) {
                return this.getDefaultErrorMessage(field, 'email');
            } else if (issue.message.includes('Invalid url')) {
                return this.getDefaultErrorMessage(field, 'url');
            } else if (issue.message.includes('Too small')) {
                return this.getDefaultErrorMessage(field, 'min');
            } else if (issue.message.includes('Too big')) {
                return this.getDefaultErrorMessage(field, 'max');
            } else if (issue.message.includes('Expected number')) {
                return this.getDefaultErrorMessage(field, 'number');
            } else if (issue.message.includes('Expected string')) {
                return this.getDefaultErrorMessage(field, 'string');
            }
            // 其他情况，为原始消息添加字段名前缀
            return `${field}${issue.message}`;
        }

        // 返回原始消息
        return issue.message;
    }

    /**
     * 判断错误是否匹配特定规则
     */
    private doesErrorMatchRule(issue: ValidateIssue, rule: string, value: any): boolean {
        switch (rule) {
            case 'required':
                return issue.code === ValidateIssueCode.invalid_type && issue.received === 'undefined';
            case 'min':
                return issue.code === ValidateIssueCode.too_small;
            case 'max':
                return issue.code === ValidateIssueCode.too_big;
            case 'gt':
            case '>':
                return issue.code === ValidateIssueCode.too_small;
            case 'gte':
            case '>=':
                return issue.code === ValidateIssueCode.too_small;
            case 'lt':
            case '<':
                return issue.code === ValidateIssueCode.too_big;
            case 'lte':
            case '<=':
                return issue.code === ValidateIssueCode.too_big;
            case 'email':
                return issue.message.includes('Invalid email') || issue.message.includes('email');
            case 'url':
                return issue.message.includes('Invalid url') || issue.message.includes('URL');
            case 'string':
            case 'number':
            case 'int':
            case 'integer':
            case 'boolean':
            case 'array':
            case 'object':
                return issue.code === ValidateIssueCode.invalid_type;
            default:
                return false;
        }
    }

    check(data: Record<string, any>): ValidateResult {
        try {
            // 获取当前的zod schema
            const schema = this.getZodSchema();
            
            // 使用zod进行验证
            const result = schema.safeParse(data);
            
            if (result.success) {
                // 验证成功
                return {
                    valid: true,
                    field: '',
                    error: '',
                    errors: []
                };
            } else {
                // 验证失败，解析错误
                const errors = this.parseZodError(result.error, data);
                
                // 如果开启异常模式，抛出异常
                if (this.isException && errors.length > 0) {
                    const firstError = errors[0]!;
                    throw new ValidateException(firstError.error, 400, { 
                        field: firstError.field, 
                        errors: this.isMulti ? errors : [firstError] 
                    });
                }

                // 如果不是多字段模式，只返回第一个错误
                if (!this.isMulti && errors.length > 0) {
                    const firstError = errors[0]!;
                    return {
                        valid: false,
                        field: firstError.field,
                        error: firstError.error,
                        errors: [firstError]
                    };
                }

                // 返回所有错误
                return {
                    valid: false,
                    field: errors.length > 0 ? errors[0]!.field : '',
                    error: errors.length > 0 ? errors[0]!.error : '',
                    errors: errors
                };
            }
        } catch (err) {
            // 处理其他错误
            if (err instanceof ValidateException) {
                throw err;
            }

            const errorMessage = err instanceof Error ? err.message : '验证过程中发生未知错误';
            
            const error: ValidateErrors = {
                field: '',
                error: errorMessage
            };

            if (this.isException) {
                throw new ValidateException(errorMessage, 500, { error });
            }

            return {
                valid: false,
                field: '',
                error: errorMessage,
                errors: [error]
            };
        }
    }
}

class ValidateException extends LooplanException {
    name: string = "ValidateException";
    constructor(message: string, code: number = 0, data: any = {}) {
        super(message, code, data);
        Object.setPrototypeOf(this, ValidateException.prototype);
    }
}

export {
    Validate,
    ValidateException,
    z as zod
};

