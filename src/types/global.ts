import type { result as ResultFunction } from 'looplan-serverless';
import type { Db as LooplanDb } from 'looplan-orm';
import type { Cache as LooplanCache } from 'looplan-serverless';
import type { Log as LooplanLog } from 'looplan-serverless';
import type { AuthData } from './auth';

// 定义全局对象的类型
interface LooplanGlobal {
    Db: typeof LooplanDb;
    Cache: typeof LooplanCache;
    Log: typeof LooplanLog;
    utils: {
        formatDate: (date: Date) => string;
    };
    result: typeof ResultFunction;
}



// 扩展全局命名空间
declare global {
    var Looplan: LooplanGlobal;
}

// 确保这个文件被视为模块
export type { LooplanGlobal, global };


/**
 * 请求参数
 * 
 */
export interface RequestEvent {
   [key: string]: any;
}

/**
 * 请求上下文
 */
export interface RequestContext {
    [key: string]: any;
    /**
     * 请求ID
     */
    requestId?: string;
    
    /**
     * 请求方法
     * @example GET,POST,PUT,DELETE
     */
    method?: string;
    /**
     * 请求头
     */
    headers?: Record<string, string>;
    /**
     * 请求路径
     */
    path?: string;
    /**
     * 请求参数
     */
    params?: Record<string, any>;
    /**
     * 请求参数
     */
    query?: Record<string, any>;
    /**
     * 请求体
     */
    body?: Record<string, any>;
    /**
     * 请求认证
     */
    auth: AuthData;
}




