export type FunctionType = "function" | "object";

/**
 * 函数或对象的信息
 * @todo 请求时解析的函数信息
 */
export interface FunctionInfo {
    /**
     * 函数或对象的类型
     */
    type: FunctionType;
    /**
     * 函数或对象的路径
     */
    path: string;
    /**
     * 函数或对象的相对路径
     */
    filePath: string;
    /**
     * 云函数或云对象名
     */
    functionName: string;
    /**
     * 应用名
     */
    appName?: string;
    /**
     * 函数或对象是否存在
     */
    isExists?: boolean;
    /**
     * 云对象方法名
     */
    methodName?: string;
}