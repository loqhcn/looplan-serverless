import { getApp } from '../../core/App';
import { Config } from '../Config';

interface RedisCacheItem {
    value: any;
    expireTime?: number;
}

class RedisCacheGateway {
    // 使用内存对象模拟Redis存储
    private static store: Map<string, RedisCacheItem> = new Map();
    // 定时器存储，用于TTL
    private static timers: Map<string, NodeJS.Timeout> = new Map();

    static getConfig() {
        const app = getApp();
        const cacheConfig = Config.get('cache');
        return cacheConfig?.gateways?.redis || {};
    }

    static getKeyWithPrefix(key: string): string {
        const config = this.getConfig();
        const prefix = config.prefix || 'cache_';
        return `${prefix}${key}`;
    }

    static set(key: string, value: any, ttl?: number): void {
        try {
            const prefixedKey = this.getKeyWithPrefix(key);
            const config = this.getConfig();
            
            console.log(`Redis缓存设置: ${key} (${config.host}:${config.port}/${config.db})`);
            
            const cacheItem: RedisCacheItem = {
                value: value
            };
            
            // 清除之前的定时器
            if (this.timers.has(prefixedKey)) {
                clearTimeout(this.timers.get(prefixedKey)!);
                this.timers.delete(prefixedKey);
            }
            
            if (ttl && ttl > 0) {
                cacheItem.expireTime = Date.now() + (ttl * 1000);
                
                // 设置过期定时器
                const timer = setTimeout(() => {
                    console.log(`Redis缓存过期自动删除: ${key}`);
                    this.store.delete(prefixedKey);
                    this.timers.delete(prefixedKey);
                }, ttl * 1000);
                
                this.timers.set(prefixedKey, timer);
            }
            
            this.store.set(prefixedKey, cacheItem);
            console.log(`Redis缓存设置成功: ${key}`);
        } catch (error) {
            console.error(`Redis缓存设置失败: ${key}`, error);
        }
    }

    static get(key: string, defaultValue?: any): any {
        try {
            const prefixedKey = this.getKeyWithPrefix(key);
            const config = this.getConfig();
            
            console.log(`Redis缓存获取: ${key} (${config.host}:${config.port}/${config.db})`);
            
            if (!this.store.has(prefixedKey)) {
                console.log(`Redis缓存不存在: ${key}`);
                return defaultValue;
            }
            
            const cacheItem = this.store.get(prefixedKey)!;
            
            // 检查是否过期
            if (cacheItem.expireTime && Date.now() > cacheItem.expireTime) {
                console.log(`Redis缓存已过期: ${key}`);
                // 删除过期数据
                this.delete(key);
                return defaultValue;
            }
            
            console.log(`Redis缓存获取成功: ${key}`);
            return cacheItem.value;
        } catch (error) {
            console.error(`Redis缓存获取失败: ${key}`, error);
            return defaultValue;
        }
    }

    static delete(key: string): void {
        try {
            const prefixedKey = this.getKeyWithPrefix(key);
            const config = this.getConfig();
            
            console.log(`Redis缓存删除: ${key} (${config.host}:${config.port}/${config.db})`);
            
            if (this.store.has(prefixedKey)) {
                this.store.delete(prefixedKey);
                
                // 清除定时器
                if (this.timers.has(prefixedKey)) {
                    clearTimeout(this.timers.get(prefixedKey)!);
                    this.timers.delete(prefixedKey);
                }
                
                console.log(`Redis缓存删除成功: ${key}`);
            } else {
                console.log(`Redis缓存不存在，无需删除: ${key}`);
            }
        } catch (error) {
            console.error(`Redis缓存删除失败: ${key}`, error);
        }
    }

    static clear(): void {
        try {
            const config = this.getConfig();
            const prefix = config.prefix || 'cache_';
            
            console.log(`Redis缓存清空 (${config.host}:${config.port}/${config.db})`);
            
            let deletedCount = 0;
            
            // 清空所有以前缀开头的缓存
            for (const [key, _] of this.store) {
                if (key.startsWith(prefix)) {
                    this.store.delete(key);
                    
                    // 清除定时器
                    if (this.timers.has(key)) {
                        clearTimeout(this.timers.get(key)!);
                        this.timers.delete(key);
                    }
                    
                    deletedCount++;
                }
            }
            
            console.log(`Redis缓存清空成功，删除了 ${deletedCount} 个缓存项`);
        } catch (error) {
            console.error('Redis缓存清空失败', error);
        }
    }

    // 获取统计信息（调试用）
    static getStats() {
        const config = this.getConfig();
        const prefix = config.prefix || 'cache_';
        
        let count = 0;
        for (const [key, _] of this.store) {
            if (key.startsWith(prefix)) {
                count++;
            }
        }
        
        return {
            total: count,
            timers: this.timers.size,
            config: config
        };
    }
}

export { RedisCacheGateway };
