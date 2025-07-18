import fs from 'fs';
import path from 'path';
import { getApp } from '../../core/App';
import { Config } from '../Config';

interface CacheItem {
    value: any;
    expireTime?: number;
}

class FileCacheGateway {

    static getCachePath(): string {
        const app = getApp();
        const cacheConfig = Config.get('cache');
        const fileConfig = cacheConfig?.gateways?.file;
        const basePath = fileConfig?.path || '/runtime/cache';
        
        // 转换为绝对路径（相对于应用根目录）
        return path.resolve(app.rootPath || '', basePath.replace(/^\//, ''));
    }

    static getCacheFilePath(key: string): string {
        const cacheDir = this.getCachePath();
        return path.join(cacheDir, `${key}.json`);
    }

    static ensureCacheDir(): void {
        const cacheDir = this.getCachePath();
        if (!fs.existsSync(cacheDir)) {
            fs.mkdirSync(cacheDir, { recursive: true });
        }
    }

    static set(key: string, value: any, ttl?: number): void {
        try {
            this.ensureCacheDir();
            
            const cacheItem: CacheItem = {
                value: value
            };
            
            if (ttl && ttl > 0) {
                cacheItem.expireTime = Date.now() + (ttl * 1000);
            }
            
            const filePath = this.getCacheFilePath(key);
            const content = JSON.stringify(cacheItem, null, 2);
            
            fs.writeFileSync(filePath, content, 'utf-8');
            console.log(`文件缓存设置成功: ${key} -> ${filePath}`);
        } catch (error) {
            console.error(`文件缓存设置失败: ${key}`, error);
        }
    }

    static get(key: string, defaultValue?: any): any {
        try {
            const filePath = this.getCacheFilePath(key);
            
            if (!fs.existsSync(filePath)) {
                console.log(`文件缓存不存在: ${key}`);
                return defaultValue===undefined?null:defaultValue;
            }
            
            const content = fs.readFileSync(filePath, 'utf-8');
            const cacheItem: CacheItem = JSON.parse(content);
            
            // 检查是否过期
            if (cacheItem.expireTime && Date.now() > cacheItem.expireTime) {
                console.log(`文件缓存已过期: ${key}`);
                // 删除过期文件
                this.delete(key);
                return defaultValue===undefined?null:defaultValue;
            }
            
            console.log(`文件缓存获取成功: ${key}`);
            return cacheItem.value;
        } catch (error) {
            console.error(`文件缓存获取失败: ${key}`, error);
            return defaultValue===undefined?null:defaultValue;
        }
    }

    static delete(key: string): void {
        try {
            const filePath = this.getCacheFilePath(key);
            
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log(`文件缓存删除成功: ${key}`);
            } else {
                console.log(`文件缓存不存在，无需删除: ${key}`);
            }
        } catch (error) {
            console.error(`文件缓存删除失败: ${key}`, error);
        }
    }

    static clear(): void {
        try {
            const cacheDir = this.getCachePath();
            
            if (fs.existsSync(cacheDir)) {
                const files = fs.readdirSync(cacheDir);
                let deletedCount = 0;
                
                files.forEach(file => {
                    if (file.endsWith('.json')) {
                        const filePath = path.join(cacheDir, file);
                        fs.unlinkSync(filePath);
                        deletedCount++;
                    }
                });
                
                console.log(`文件缓存清空成功，删除了 ${deletedCount} 个缓存文件`);
            } else {
                console.log('文件缓存目录不存在，无需清空');
            }
        } catch (error) {
            console.error('文件缓存清空失败', error);
        }
    }
}

export { FileCacheGateway };
