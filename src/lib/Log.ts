import { getApp } from "./../core/App";
import { FileLogGateway } from "./log/FileLogGateway";
import { ConsoleLogGateway } from "./log/ConsoleLogGateway";
import { Config } from './../index'

class LogInstance {
    private logBuffer: any[] = [];
    private gatewayName: string = '';

    /**
     * 写入日志
     * @param message 日志内容
     * @param level 日志级别
     */
    write(message: string, level: string = 'info') {
        const app = getApp();
        const logConfig = Config.get('log');

        const logEntry = {
            message,
            level,
            timestamp: Date.now(),
            gateway: this.gatewayName || logConfig?.default || 'console'
        };

        console.log('写入日志', message, level);

        // 如果配置了立即写入，直接写入到通道
        if (logConfig?.rightAway) {
            this.writeLogToGateway([logEntry]);
        } else {
            // 否则缓存起来
            this.logBuffer.push(logEntry);
        }
    }

    /**
     * 设置通道
     * @param gatewayName 通道名称
     */
    gateway(gatewayName: string) {
        // 返回一个新的实例，设置了特定通道
        const instance = new LogInstance();
        instance.gatewayName = gatewayName;
        return instance;
    }

    /**
     * 将缓存的日志写入到通道
     */
    writeToGateway() {
        if (this.logBuffer.length === 0) {
            return;
        }

        this.writeLogToGateway(this.logBuffer);
        this.logBuffer = []; // 清空缓存
    }

    /**
     * 实际写入日志到通道
     * @param logs 日志数组
     */
    private writeLogToGateway(logs: any[]) {
        const logConfig = Config.get('log');

        // 按通道分组
        const logsByGateway: { [key: string]: any[] } = {};

        logs.forEach(log => {
            const gateway = log.gateway;
            if (!logsByGateway[gateway]) {
                logsByGateway[gateway] = [];
            }
            logsByGateway[gateway].push(log);
        });

        // 写入到各个通道
        Object.keys(logsByGateway).forEach(gatewayName => {
            const gatewayLogs = logsByGateway[gatewayName] || [];

            if (gatewayLogs.length === 0) return;

            switch (gatewayName) {
                case 'file':
                    FileLogGateway.write(gatewayLogs);
                    break;
                case 'console':
                    ConsoleLogGateway.write(gatewayLogs);
                    break;
                default:
                    console.warn(`未知的日志通道: ${gatewayName}`);
                    // 默认使用console
                    ConsoleLogGateway.write(gatewayLogs);
                    break;
            }
        });
    }
}

// 创建一个全局实例
const logInstance = new LogInstance();

// 使用Proxy实现静态调用
const Log = new Proxy(logInstance, {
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
    Log
};
