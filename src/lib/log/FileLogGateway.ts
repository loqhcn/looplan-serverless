import fs from 'fs';
import path from 'path';
import { getApp } from '../../core/App';
import { Config } from '../Config';

class FileLogGateway {

    static write(logs: any[]) {
        const app = getApp();
        const logConfig = Config.get("log",null);
        if(!logConfig){
            console.warn('日志配置不存在');
            return;
        }
        const fileConfig = logConfig?.gateways?.file;

        if (!fileConfig) {
            console.warn('文件日志配置不存在');
            return;
        }

        const basePath = fileConfig.path || '/runtime/log';
        const apartLevels = fileConfig.apartLevels || [];
        const logLevels = fileConfig.logLevels || ['info'];

        // 转换为绝对路径（相对于应用根目录）
        const absoluteBasePath = path.resolve(app.rootPath || '', basePath.replace(/^\//, ''));

        // 按日期分组日志
        const logsByDate: { [date: string]: any[] } = {};

        logs.forEach(log => {
            const { message, level, timestamp } = log;

            // 检查级别是否需要记录
            if (!logLevels.includes(level)) {
                return;
            }

            const date = new Date(timestamp);
            const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
            const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

            const key = `${yearMonth}/${dateStr}`;
            if (!logsByDate[key]) {
                logsByDate[key] = [];
            }
            logsByDate[key].push(log);
        });

        // 写入文件
        Object.keys(logsByDate).forEach(dateKey => {
            const dateLogs = logsByDate[dateKey];
            if (!dateLogs || dateLogs.length === 0) {
                return;
            }

            const [yearMonth, dateStr] = dateKey.split('/');
            if (!yearMonth || !dateStr) {
                return;
            }

            // 创建目录
            const dirPath = path.join(absoluteBasePath, yearMonth);
            try {
                fs.mkdirSync(dirPath, { recursive: true });
            } catch (error) {
                console.error(`创建日志目录失败: ${dirPath}`, error);
                return;
            }

            // 按级别分组（如果配置了分开记录）
            if (apartLevels.length > 0) {
                const logsByLevel: { [level: string]: any[] } = {};
                dateLogs.forEach(log => {
                    if (apartLevels.includes(log.level)) {
                        if (!logsByLevel[log.level]) {
                            logsByLevel[log.level] = [];
                        }
                        logsByLevel[log.level]?.push(log);
                    } else {
                        // 不分开记录的级别放到通用文件
                        if (!logsByLevel['general']) {
                            logsByLevel['general'] = [];
                        }
                        logsByLevel['general'].push(log);
                    }
                });

                // 写入各个级别的文件
                Object.keys(logsByLevel).forEach(level => {
                    const levelLogs = logsByLevel[level];
                    if (!levelLogs || levelLogs.length === 0) {
                        return;
                    }
                    const fileName = level === 'general' ? `${dateStr}.log` : `${dateStr}-${level}.log`;
                    const filePath = path.join(dirPath, fileName);

                    this.writeLogsToFile(filePath, levelLogs);
                });
            } else {
                // 不分开记录，写入统一文件
                const filePath = path.join(dirPath, `${dateStr}.log`);
                this.writeLogsToFile(filePath, dateLogs);
            }
        });
    }

    private static writeLogsToFile(filePath: string, logs: any[]) {
        try {
            const logLines = logs.map(log => {
                const { message, level, timestamp } = log;
                const formattedTime = new Date(timestamp).toISOString();
                return `[${formattedTime}] [${level.toUpperCase()}] ${message}`;
            }).join('\n') + '\n';

            // 追加写入文件
            fs.appendFileSync(filePath, logLines, 'utf-8');
            console.log(`文件日志写入成功: ${filePath} (${logs.length}条)`);
        } catch (error) {
            console.error(`文件日志写入失败: ${filePath}`, error);
            throw error;
        }
    }

}

export { FileLogGateway };
