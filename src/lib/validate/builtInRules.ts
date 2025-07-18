import * as z from "zod/v4";

// 导入自定义验证错误代码枚举
export enum ValidateIssueCode {
    invalid_type = "invalid_type",
    invalid_literal = "invalid_literal", 
    custom = "custom",
    invalid_union = "invalid_union",
    invalid_union_discriminator = "invalid_union_discriminator",
    invalid_enum_value = "invalid_enum_value",
    unrecognized_keys = "unrecognized_keys",
    invalid_arguments = "invalid_arguments",
    invalid_return_type = "invalid_return_type",
    invalid_date = "invalid_date",
    invalid_string = "invalid_string",
    too_small = "too_small",
    too_big = "too_big",
    invalid_intersection_types = "invalid_intersection_types",
    not_multiple_of = "not_multiple_of",
    not_finite = "not_finite"
}

export interface RuleParser {
    rule: string;
    params: string[];
}

type ZodParsePayload = z.core.ParsePayload<any>;

/**
 * 解析规则字符串
 */
export function parseRule(ruleStr: string): RuleParser[] {
    const rules = ruleStr.split('|');
    return rules.map(rule => {
        const [ruleName, ...params] = rule.split(':');
        return {
            rule: (ruleName || '').trim(),
            params: params.join(':').split(',').map(p => p.trim()).filter(p => p)
        };
    });
}

/**
 * 内置验证规则 - 基于zod Schema生成
 */
export class BuiltInRules {
    
    /**
     * 构建ZodSchema
     * @param field 字段名
     * @param ruleStr 规则字符串
     * @param messages 自定义错误消息
     * @returns ZodSchema
     */
    static buildSchema(field: string, ruleStr: string, messages?: Record<string, string>): z.ZodType<any> {
        const parsedRules = parseRule(ruleStr);
        let schema: z.ZodType<any> = z.any();

        // 检查是否有 required 规则
        const hasRequired = parsedRules.some(rule => rule.rule === 'required');

        // 使用superRefine来处理所有验证，确保required验证优先
        schema = z.any().check((ctx) => {
            let val = ctx.value;
            // 首先处理 required 验证
            if (hasRequired) {
                const messageKey = `${field}.required`;
                const customMessage = messages?.[messageKey];
                
                let isEmpty = false;
                if (val === null || val === undefined) {
                    isEmpty = true;
                } else if (typeof val === 'string' && val.trim() === '') {
                    isEmpty = true;
                } else if (Array.isArray(val) && val.length === 0) {
                    isEmpty = true;
                }
                
                if (isEmpty) {
                    ctx.issues.push({
                        code: ValidateIssueCode.custom,
                        input: val,
                        message: customMessage || this.getDefaultErrorMessage(field, 'required')
                    });
                    return; // 立即停止验证
                }
            }

            // 如果required验证通过，继续其他验证
            for (const ruleInfo of parsedRules) {
                const { rule, params } = ruleInfo;
                const messageKey = `${field}.${rule}`;
                const customMessage = messages?.[messageKey];

                try {
                    switch (rule) {
                        case 'required':
                            // 已处理
                            break;
                        case 'type':
                            this.validateType(val, params[0] || 'any', ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'string':
                            this.validateString(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'number':
                            this.validateNumber(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'int':
                        case 'integer':
                            this.validateInteger(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'boolean':
                            this.validateBoolean(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'min':
                            this.validateMin(val, parseFloat(params[0] || '0'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'max':
                            this.validateMax(val, parseFloat(params[0] || '0'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'email':
                            this.validateEmail(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'mobile':
                            this.validateMobile(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'url':
                            this.validateUrl(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'ip':
                            this.validateIp(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'regex':
                            this.validateRegex(val, params[0] || '', ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'in':
                            this.validateIn(val, params, ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'notIn':
                            this.validateNotIn(val, params, ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'gt':
                        case '>':
                            this.validateGt(val, parseFloat(params[0] || '0'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'gte':
                        case '>=':
                            this.validateGte(val, parseFloat(params[0] || '0'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'lt':
                        case '<':
                            this.validateLt(val, parseFloat(params[0] || '0'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'lte':
                        case '<=':
                            this.validateLte(val, parseFloat(params[0] || '0'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'alpha':
                            this.validateAlpha(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'alphaNum':
                            this.validateAlphaNum(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'chs':
                            this.validateChs(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'chsAlpha':
                            this.validateChsAlpha(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'chsAlphaNum':
                            this.validateChsAlphaNum(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'true':
                            this.validateTrue(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'false':
                            this.validateFalse(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'decimal':
                            this.validateDecimal(val, parseInt(params[0] || '10'), parseInt(params[1] || '2'), ctx, customMessage || this.getDefaultErrorMessage(field, rule, params));
                            break;
                        case 'array':
                            this.validateArray(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'object':
                            this.validateObject(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        case 'date':
                            this.validateDate(val, ctx, customMessage || this.getDefaultErrorMessage(field, rule));
                            break;
                        // 其他规则可以在这里添加
                    }
                } catch (error) {
                    // 捕获验证错误，避免验证过程中断
                    continue;
                }
            }
        });

        return schema;
    }

    // 辅助验证方法
    private static validateType(val: any, type: string, ctx: ZodParsePayload, message: string) {
        switch (type) {
            case 'string':
                if (typeof val !== 'string') {
                    ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
                }
                break;
            case 'number':
                if (typeof val !== 'number' || isNaN(val)) {
                    ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
                }
                break;
            case 'int':
            case 'integer':
                if (typeof val !== 'number' || !Number.isInteger(val)) {
                    ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
                }
                break;
            case 'boolean':
                if (typeof val !== 'boolean') {
                    ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
                }
                break;
            case 'array':
                if (!Array.isArray(val)) {
                    ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
                }
                break;
            case 'object':
                if (typeof val !== 'object' || val === null || Array.isArray(val)) {
                    ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
                }
                break;
        }
    }

    private static validateString(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateNumber(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'number' || isNaN(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateInteger(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'number' || !Number.isInteger(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateBoolean(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'boolean') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateMin(val: any, minVal: number, ctx: ZodParsePayload, message: string) {
        if (typeof val === 'string') {
            if (val.length < minVal) {
                ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            }
        } else if (typeof val === 'number') {
            if (val < minVal) {
                ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            }
        }
    }

    private static validateMax(val: any, maxVal: number, ctx: ZodParsePayload, message: string) {
        if (typeof val === 'string') {
            if (val.length > maxVal) {
                ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            }
        } else if (typeof val === 'number') {
            if (val > maxVal) {
                ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            }
        }
    }

    private static validateEmail(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateMobile(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^1[3-9]\d{9}$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateUrl(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            return;
        }
        try {
            new URL(val);
        } catch {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateIp(val: any, ctx: any, message: string) {
        if (typeof val !== 'string') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            return;
        }
        // IPv4 验证
        const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        if (!ipv4Regex.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateRegex(val: any, pattern: string, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !new RegExp(pattern).test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateIn(val: any, options: string[], ctx: ZodParsePayload, message: string) {
        if (!options.includes(String(val))) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateNotIn(val: any, options: string[], ctx: ZodParsePayload, message: string) {
        if (options.includes(String(val))) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateGt(val: any, minVal: number, ctx: ZodParsePayload, message: string) {
        const numVal = Number(val);
        if (isNaN(numVal) || numVal <= minVal) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateGte(val: any, minVal: number, ctx: ZodParsePayload, message: string) {
        const numVal = Number(val);
        if (isNaN(numVal) || numVal < minVal) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateLt(val: any, maxVal: number, ctx: ZodParsePayload, message: string) {
        const numVal = Number(val);
        if (isNaN(numVal) || numVal >= maxVal) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateLte(val: any, maxVal: number, ctx: ZodParsePayload, message: string) {
        const numVal = Number(val);
        if (isNaN(numVal) || numVal > maxVal) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateAlpha(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^[a-zA-Z]+$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateAlphaNum(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^[a-zA-Z0-9]+$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateChs(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^[\u4e00-\u9fa5]+$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateChsAlpha(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^[\u4e00-\u9fa5a-zA-Z]+$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateChsAlphaNum(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'string' || !/^[\u4e00-\u9fa5a-zA-Z0-9]+$/.test(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateTrue(val: any, ctx: ZodParsePayload, message: string) {
        if (val !== true && val !== 'true' && val !== 1 && val !== '1') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateFalse(val: any, ctx: ZodParsePayload, message: string) {
        if (val !== false && val !== 'false' && val !== 0 && val !== '0') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateDecimal(val: any, totalDigits: number, decimalPlaces: number, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'number' && typeof val !== 'string') {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            return;
        }
        
        const numStr = String(val);
        const parts = numStr.split('.');
        const integerPart = (parts[0] || '0').replace(/^-/, '');
        const integerDigits = integerPart === '0' ? 1 : integerPart.length;
        const decimalDigits = parts.length > 1 ? (parts[1] || '').length : 0;
        const totalActualDigits = integerDigits + decimalDigits;
        
        if (totalActualDigits > totalDigits || decimalDigits > decimalPlaces) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateArray(val: any, ctx: ZodParsePayload, message: string) {
        if (!Array.isArray(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateObject(val: any, ctx: ZodParsePayload, message: string) {
        if (typeof val !== 'object' || val === null || Array.isArray(val)) {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    private static validateDate(val: any, ctx: ZodParsePayload, message: string) {
        if (val instanceof Date) {
            if (isNaN(val.getTime())) {
                ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            }
        } else if (typeof val === 'string') {
            const date = new Date(val);
            if (isNaN(date.getTime())) {
                ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
            }
        } else {
            ctx.issues.push({ code: ValidateIssueCode.custom, message, input: val });
        }
    }

    /**
     * 获取类型Schema
     */
    private static getTypeSchema(type: string, customMessage?: string): z.ZodType<any> {
        switch (type) {
            case 'string':
                return this.getStringSchema(customMessage);
            case 'number':
                return this.getNumberSchema(customMessage);
            case 'int':
            case 'integer':
                return this.getIntegerSchema(customMessage);
            case 'boolean':
                return this.getBooleanSchema(customMessage);
            case 'array':
                return this.getArraySchema(customMessage);
            case 'object':
                return this.getObjectSchema(customMessage);
            case 'date':
                return this.getDateSchema(customMessage);
            default:
                return z.any();
        }
    }

    /**
     * 获取字符串Schema
     */
    private static getStringSchema(customMessage?: string): z.ZodString {
        return customMessage ? 
            z.string({ message: customMessage }) : 
            z.string();
    }

    /**
     * 获取数字Schema
     */
    private static getNumberSchema(customMessage?: string): z.ZodNumber {
        return customMessage ? 
            z.number({ message: customMessage }) : 
            z.number();
    }

    /**
     * 获取整数Schema
     */
    private static getIntegerSchema(customMessage?: string): z.ZodNumber {
        const baseSchema = customMessage ? 
            z.number({ message: customMessage }) : 
            z.number();
        return baseSchema.int(customMessage ? { message: customMessage } : undefined);
    }

    /**
     * 获取布尔Schema
     */
    private static getBooleanSchema(customMessage?: string): z.ZodBoolean {
        return customMessage ? 
            z.boolean({ message: customMessage }) : 
            z.boolean();
    }

    /**
     * 获取数组Schema
     */
    private static getArraySchema(customMessage?: string): z.ZodArray<any> {
        return customMessage ? 
            z.array(z.any(), { message: customMessage }) : 
            z.array(z.any());
    }

    /**
     * 获取对象Schema
     */
    private static getObjectSchema(customMessage?: string): z.ZodObject<any> {
        return customMessage ?
            z.object({}, { message: customMessage }).loose() :
            z.object({}).loose();
    }

    /**
     * 获取日期Schema
     */
    private static getDateSchema(customMessage?: string): z.ZodType<any> {
        // 支持日期对象和日期字符串
        return z.union([
            z.date(),
            z.coerce.date()
        ], {
            message: customMessage || '日期格式不正确'
        });
    }

    /**
     * 获取小数Schema
     */
    private static getDecimalSchema(totalDigits: string, decimalPlaces: string, customMessage?: string): z.ZodNumber {
        const total = parseInt(totalDigits);
        const decimal = parseInt(decimalPlaces);
        
        return z.number().refine((num) => {
            const numStr = String(num);
            const parts = numStr.split('.');
            const integerPart = (parts[0] || '0').replace(/^-/, '');
            const integerDigits = integerPart.length;
            const decimalDigits = parts.length > 1 ? (parts[1] || '').length : 0;
            const totalActualDigits = integerDigits + decimalDigits;
            
            return totalActualDigits <= total && decimalDigits <= decimal;
        }, {
            message: customMessage || `小数格式不正确，最多${total}位数字，其中最多${decimal}位小数`
        });
    }

    /**
     * 获取默认错误消息
     */
    static getDefaultErrorMessage(field: string, rule: string, params: string[] = []): string {
        const fieldName = field;
        
        switch (rule) {
            case 'required':
                return `${fieldName}不能为空`;
            case 'type':
                const typeNames: Record<string, string> = {
                    'string': '字符串',
                    'number': '数字',
                    'int': '整数',
                    'integer': '整数',
                    'boolean': '布尔值',
                    'array': '数组',
                    'object': '对象',
                    'date': '日期'
                };
                return `${fieldName}必须是${typeNames[params[0] || ''] || params[0] || ''}类型`;
            case 'string':
                return `${fieldName}必须是字符串类型`;
            case 'number':
                return `${fieldName}必须是数字类型`;
            case 'int':
            case 'integer':
                return `${fieldName}必须是整数类型`;
            case 'boolean':
                return `${fieldName}必须是布尔类型`;
            case 'array':
                return `${fieldName}必须是数组类型`;
            case 'object':
                return `${fieldName}必须是对象类型`;
            case 'decimal':
                return `${fieldName}小数格式不正确，最多${params[0] || 10}位数字，其中最多${params[1] || 2}位小数`;
            case 'min':
                return `${fieldName}最小值不能小于${params[0]}`;
            case 'max':
                return `${fieldName}最大值不能大于${params[0]}`;
            case 'between':
                return `${fieldName}必须在${params[0]}到${params[1]}之间`;
            case 'length':
                return `${fieldName}长度必须为${params[0]}`;
            case 'email':
                return `${fieldName}邮箱格式不正确`;
            case 'mobile':
                return `${fieldName}手机号格式不正确`;
            case 'idCard':
                return `${fieldName}身份证号格式不正确`;
            case 'url':
                return `${fieldName}URL格式不正确`;
            case 'ip':
                return `${fieldName}IP地址格式不正确`;
            case 'ipv4':
                return `${fieldName}IPv4地址格式不正确`;
            case 'ipv6':
                return `${fieldName}IPv6地址格式不正确`;
            case 'regex':
                return `${fieldName}格式不正确`;
            case 'in':
                return `${fieldName}必须是以下值之一：${params.join('、')}`;
            case 'notIn':
                return `${fieldName}不能是以下值：${params.join('、')}`;
            case 'gt':
            case '>':
                return `${fieldName}必须大于${params[0]}`;
            case 'gte':
            case '>=':
                return `${fieldName}必须大于等于${params[0]}`;
            case 'lt':
            case '<':
                return `${fieldName}必须小于${params[0]}`;
            case 'lte':
            case '<=':
                return `${fieldName}必须小于等于${params[0]}`;
            case 'same':
            case '=':
                return `${fieldName}必须等于${params[0]}`;
            case 'different':
            case '!=':
                return `${fieldName}不能等于${params[0]}`;
            case 'alpha':
                return `${fieldName}只能包含字母`;
            case 'alphaNum':
                return `${fieldName}只能包含字母和数字`;
            case 'chs':
                return `${fieldName}只能包含中文字符`;
            case 'chsAlpha':
                return `${fieldName}只能包含中文和字母`;
            case 'chsAlphaNum':
                return `${fieldName}只能包含中文、字母和数字`;
            case 'true':
                return `${fieldName}必须为真`;
            case 'false':
                return `${fieldName}必须为假`;
            default:
                return `${fieldName}验证失败：${rule}`;
        }
    }
}