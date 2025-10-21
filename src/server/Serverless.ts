import fs from "fs";
import path from "path";
import { getApp } from "../core/App";
import { LooplanException, type PluginApiImplement_CheckParams, type PluginApiImplement_HandleParams } from "../index";
import type { RequestContext, RequestEvent } from "../types/global";
import { Config } from "../lib";
import { Auth } from "../lib";
import { LooplanApp } from "../core/App";

interface ServerlessConfig {
    gatewayPath: string;
    rootPath: string;
}
import type { FunctionInfo } from "../types/function";

class Serverless {
    private rootPath: string;
    /**
     * 函数路径
     */
    private functionsPath: string;
    /**
     * 当前处理文件路径
     */
    functionInfo: FunctionInfo;

    public app: LooplanApp;

    constructor(app: LooplanApp, config?: ServerlessConfig) {
        this.app = app;
        this.rootPath = app.rootPath || process.cwd();
        this.functionsPath = app.getFuncPath() || path.join(this.rootPath, 'functions');
        this.functionInfo = {
            type: "function",
            path: "",
            filePath: "",
            functionName: "",
            methodName: "",//云对象方法名
            isExists: false,
        };
    }

    static src(app: LooplanApp, config: ServerlessConfig) {
        const obj = new Serverless(app, config);
        return obj;
    }

    /**
     * TODO 处理请求
     * @param pathName 
     * @param event 
     * @param context 
     * @param appName 应用名（可选）
     */
    async handle(pathName: string, event: any, context: any, appName?: string) {

        // TODO -- 获取函数信息
        this.functionInfo = this.getFunctionInfo(pathName, appName);

        // 验证token
        const authConfig = Config.get("auth", null);
        // console.log("authConfig", authConfig);
        try {
            if (authConfig && authConfig.tokenParse.enable && context.headers[authConfig.tokenParse.tokenKey]) {
                const token = context.headers[authConfig.tokenParse.tokenKey];
                const auth = await Auth.src().config(authConfig.config).verifyToken(token);
                if (!auth) {
                    throw new LooplanException("token解析出错", 500);
                }
                context.auth = auth;
            }
        } catch (error) {
            throw error;
        }

        // 如果云函数或云对象不存在，则尝试处理插件
        if (!this.functionInfo.isExists) {
            const result = await this.handlePluginApi(this.functionInfo, event, context);
            if (result.handle) {
                return result.result;
            }
        }
        
        // 常规处理
        if (!this.functionInfo.isExists) {
            throw new LooplanException(`云函数或云对象不存在: ${this.functionInfo.filePath}`, 404);
        }

        if (this.functionInfo.type === "object") {
            return await this.handleCloudObject(event, context);
        }
        // 否则按云函数处理
        return await this.handleCloudFunction(event, context);
    }

    /**
     * TODO 插件接口
     * @param functionInfo 
     */
    async handlePluginApi(functionInfo: FunctionInfo, event: any, context: any) {
        const plugins = this.app.getPluginsByType("api");
        if (!plugins || plugins.length === 0) {
            return {
                handle: false,
                result: null
            };
        }

        for (const { plugin, config } of plugins) {
            if (!plugin.implements || !plugin.implements.api) {
                continue;
            }
            const {
                handle,
                check
            } = plugin.implements.api;
            // TODO - 检查&处理
            const checkParam: PluginApiImplement_CheckParams = {
                functionInfo,
                config,
                event,
                context,
                app: this.app,
            }
            const handleParams: PluginApiImplement_HandleParams = {
                functionInfo,
                config,
                event,
                context,
                app: this.app,
            }
            if (check(checkParam)) {
                console.log('插件处理', functionInfo.path);
                let result = await handle(handleParams);
                if (result) {
                    return {
                        handle: true,
                        result,
                    };
                }
            }
        }
        return {
            handle: false,
            result: null
        };
    }

    /**
     * 获取函数信息
     * @param pathName 
     * @param appName 应用名（可选）
     * @returns 
     */
    getFunctionInfo(pathName: string, appName?: string) {
        // 检查是否是云对象调用（文件名包含点号表示对象.方法）
        const isCloudObject = pathName && pathName.includes('.');
        let functionInfo: FunctionInfo = {
            type: "function",
            path: "",
            filePath: "",
            functionName: "",
            appName,
            isExists: false,
        };

        // 根据是否有应用名来构建文件路径
        let baseFunctionsPath = this.functionsPath;
        if (appName) {
            baseFunctionsPath = path.join(this.functionsPath, appName);
        }

        if (isCloudObject) {
            // 云对象格式: 对象名.方法名
            const parts = pathName.split('.');
            const objectName = parts[0];
            const methodName = parts[1];
            functionInfo.type = "object";
            functionInfo.path = `${objectName}.${methodName}`;
            functionInfo.filePath = path.join(baseFunctionsPath, `${objectName}.obj.ts`);
            functionInfo.functionName = `${objectName}`;
            functionInfo.methodName = methodName;
        } else {
            functionInfo.type = "function";
            functionInfo.path = pathName;
            functionInfo.filePath = path.join(baseFunctionsPath, `${pathName}.ts`);
            functionInfo.functionName = pathName;
        }
        // console.log('functionInfo.filePath', functionInfo.filePath);
        functionInfo.isExists = fs.existsSync(functionInfo.filePath);
        return functionInfo;
    }

    /**
     * 处理云函数调用
     * TODO func 云函数
     * @param functionName 
     * @param event 
     * @param context 
     */
    async handleCloudFunction(event: any, context: any) {
        const functionInfo = this.functionInfo;
        const {
            functionName,
            filePath,
            isExists
        } = functionInfo;
        try {
            // 导入并调用云函数
            const time = Date.now();
            const mod = await import(`${filePath}`);
            const result = await mod.default(event, context);
            return result;
        } catch (error: any) {
            throw error;
        }
    }

    /**
     * 处理云对象调用
     * TODO obj 云对象
     * @param objectMethodName 格式为 "对象名.方法名"
     * @param event 
     * @param context 
     */
    async handleCloudObject(event: RequestEvent, context: RequestContext) {

        const functionInfo = this.functionInfo;
        const {
            functionName,
            methodName,
            filePath,
            isExists
        } = functionInfo;


        if (!functionName || !methodName) {
            return {
                code: 400,
                msg: `无效的云对象调用格式，应为 "对象名.方法名"`,
                data: {
                    functionName,
                    methodName,
                    filePath,
                    isExists,
                }
            };
        }


        try {

            // 导入并实例化云对象
            const time = Date.now();
            // const mod = await import(`${filePath}?time=${time}`);
            const { default: CloudObjectClass } = await import(`${filePath}`);
            const instance = new CloudObjectClass(event, context,this.app);
            // TODO -- _init 初始化
            await instance._init();

            // 检查方法是否存在
            if (typeof instance[methodName as keyof typeof instance] !== 'function') {
                return {
                    code: 404,
                    msg: `云对象方法 "${functionName}.${methodName}" 不存在`,
                    data: {
                        functionName,
                        methodName,
                        filePath,
                        isExists,
                    }
                };
            }

            // 处理特殊参数 __params__
            let methodArgs: any[] = this.parseObjectParams(event);

            // 调用云对象方法，传入特殊参数
            let funcResult: any = undefined;
            let funcError: any = undefined;
            try {
                funcResult = methodArgs.length > 0
                    ? await (instance[methodName as keyof typeof instance] as Function)(...methodArgs)
                    : await (instance[methodName as keyof typeof instance] as Function)(event, context);
            } catch (error) {
                funcError = error;
            }

            // TODO -- _after 请求后执行
            let afterResult = await instance._after(funcError, funcResult);

            if (afterResult !== undefined) {
                funcResult = afterResult;
            }
            if (funcError && (afterResult === undefined || afterResult === null)) {
                throw funcError;
            }

            return funcResult;
        } catch (error: any) {
            throw error;
        }
    }

    private parseObjectParams(event: RequestEvent): any[] {
        // 处理特殊参数 __params__
        let methodArgs: any[] = [];
        if (event.__params__) {
            try {
                // 如果是字符串，尝试解析为JSON数组
                if (typeof event.__params__ === 'string') {
                    methodArgs = JSON.parse(decodeURIComponent(event.__params__));
                } else {
                    methodArgs = event.__params__;
                }

                // 确保参数是数组
                if (!Array.isArray(methodArgs)) {
                    methodArgs = [methodArgs];
                }
            } catch (error) {
                console.error('解析 __params__ 参数失败:', error);
                throw new LooplanException(`解析 __params__ 参数失败: ${(error as Error).message}`, 400);
            }
            delete event.__params__;
        }
        return methodArgs;
    }
}

export default Serverless;

