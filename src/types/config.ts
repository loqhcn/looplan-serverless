

/**
 * 应用配置
 * 
 */
export interface AppConfig {
    /**
     * 应用名称
     */
    name: string;
    /**
     * 函数目录
     */
    funcDir: string;
}

/**
 * 日志配置
 */
export interface LogConfig {
    level: string;
    path: string;
}

/**
 * 缓存配置
 */
export interface CacheConfig {
    type: string;
    options: any;
}

/**
 * 数据库配置
 */
export interface DatabaseConfig {
    default: string;
    connections: any;
}


