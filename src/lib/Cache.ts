import { FileCacheGateway } from "./cache/FileCacheGateway";
import { RedisCacheGateway } from "./cache/RedisCacheGateway";
import { Config } from "./Config";

class CacheInstance {
    private gatewayName: string = '';

    /**
     * 设置缓存
     * @param key 缓存键
     * @param value 缓存值
     * @param ttl 过期时间（秒）
     */
    set(key: string, value: any, ttl?: number) {
        const cacheConfig = Config.get('cache');
        const gatewayName = this.gatewayName || cacheConfig?.default || 'file';
        this.executeOnGateway(gatewayName, 'set', key, value, ttl);
    }

    /**
     * 获取缓存
     * @param key 缓存键
     * @param defaultValue 默认值
     */
    get(key: string, defaultValue?: any) {
        const cacheConfig = Config.get('cache');
        const gatewayName = this.gatewayName || cacheConfig?.default || 'file';
        return this.executeOnGateway(gatewayName, 'get', key, defaultValue);
    }

    /**
     * 删除缓存
     * @param key 缓存键
     */
    delete(key: string) {
        const cacheConfig = Config.get('cache');
        const gatewayName = this.gatewayName || cacheConfig?.default || 'file';
        this.executeOnGateway(gatewayName, 'delete', key);
    }

    /**
     * 清空缓存
     */
    clear() {
        const cacheConfig = Config.get('cache');
        const gatewayName = this.gatewayName || cacheConfig?.default || 'file';
        
        
        this.executeOnGateway(gatewayName, 'clear');
    }

    /**
     * 设置缓存通道
     * @param gatewayName 通道名称
     */
    gateway(gatewayName: string) {
        // 返回一个新的实例，设置了特定通道
        const instance = new CacheInstance();
        instance.gatewayName = gatewayName;
        return instance;
    }

    /**
     * 在指定通道上执行操作
     * @param gatewayName 通道名称
     * @param method 方法名
     * @param args 参数
     */
    private executeOnGateway(gatewayName: string, method: string, ...args: any[]) {
        switch (gatewayName) {
            case 'file':
                return (FileCacheGateway as any)[method](...args);
            case 'redis':
                return (RedisCacheGateway as any)[method](...args);
            default:
                console.warn(`未知的缓存通道: ${gatewayName}`);
                // 默认使用file
                return (FileCacheGateway as any)[method](...args);
        }
    }
}

// 创建一个全局实例
const cacheInstance = new CacheInstance();

// 使用Proxy实现静态调用
const Cache = new Proxy(cacheInstance, {
    get(target, prop, receiver) {
        // 直接返回实例的方法或属性
        const value = Reflect.get(target, prop, receiver);
        if (typeof value === 'function') {
            return value.bind(target);
        }
        return value;
    }
});

export {
    Cache
};
