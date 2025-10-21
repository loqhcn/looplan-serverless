import { serve } from "bun";
import fs from "fs";
import path from "path";
import { Db, databaseConfig, collectionPool } from 'looplan-orm';
import Serverless from './Serverless';
import BunRequest from './BunRequest';
import { result, LooplanException } from '../index';
import { Cache } from '../lib/Cache';
import { Log } from '../lib/Log';
import { Config } from '../lib/Config';



import { LooplanApp } from "../core/App";



/**
 * http服务
 * @todo 配置数据库
 * @todo 初始化全局对象
 * @todo 创建Serverless实例
 */
class BunServer {
    currentDir: string = "";
    currentFilePath: string = "";
    app: LooplanApp | null = null;


    /**
     * 应用实例
     * @param app 应用实例
     */
    static src(app: LooplanApp) {
        const obj = new BunServer();
        obj.app = app;
        return obj;
    }



    setCurrentDir(dir: string) {
        this.currentDir = dir;
        return this;
    }

    setCurrentFilePath(filePath: string) {
        this.currentFilePath = filePath;
        return this;
    }

    /**
     * TODO 启动服务
     */
    start() {
        const app = this.app;
        if (!app) {
            throw new Error("应用未初始化");
        }

        // TODO -- 设置数据库配置
        const databaseConfigData = Config.get("database");
        if (!databaseConfigData) {
            throw new Error("数据库配置未设置");
        }
        databaseConfig.setConfig(databaseConfigData);
        for (const connectionName in databaseConfigData.connections) {
            // 配置连接池
            console.log('配置连接池', connectionName);
            databaseConfig.useConnectionPool(connectionName, {
                connectionLimit: 10,
                minLimit: 1,
            });
        }
        // 初始化连接池
        collectionPool.initPool();


        // TODO -- 初始化全局对象
        (global as any).Looplan = {
            Db: Db,
            Cache: Cache,
            Log: Log,
            utils: {
                formatDate: (date: Date) => date.toISOString(),
            },
            result: result,
        };
        // (global as any).result = result;

        // TODO -- 创建Serverless实例
        const serverless = new Serverless(app,{
            rootPath: app.rootPath,
            gatewayPath: this.currentFilePath
        });

        console.log('rootPath', app.rootPath);
        console.log('gatewayPath', this.currentFilePath);

        // TODO -- 端口
        const serverPort = Config.get("app.port", 9000);
        
        // TODO -- HTTP服务
        serve({
            port: serverPort,
            async fetch(req) {
                const url = new URL(req.url);
                const responseHeaders = {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization,Token,Platform',
                }

                // TODO -- -- options请求
                if (req.method === 'OPTIONS') {
                    return new Response(null, {
                        headers: responseHeaders
                    });
                }

                // TODO -- -- 处理favicon请求
                if (url.pathname === '/favicon.ico') {
                    try {
                        const iconBuffer = await Bun.file('./favicon.ico').arrayBuffer();
                        return new Response(iconBuffer, {
                            headers: {
                                'Content-Type': 'image/x-icon'
                            }
                        });
                    } catch (error) {
                        return new Response(null, { status: 404 });
                    }
                }


                // 解析云函数路径，格式为：/函数名
                const pathParts = url.pathname.split('/').filter(Boolean);

                // 使用BunRequest解析请求
                const requestInfo = await BunRequest.parseRequest(req, url, pathParts);

                // 如果解析失败，返回错误信息
                if (!requestInfo) {
                    return Response.json({
                        code: 400,
                        msg: "无效的云函数调用",
                        data: {
                            usage: "单应用模式: /函数名 或 /对象名.方法名\n多应用模式: /应用名/函数名 或 /应用名/对象名.方法名"
                        }
                    }, { status: 400, headers: responseHeaders });
                }

                try {
                    // 使用Serverless实例处理请求，传递应用名信息
                    const result = await serverless.handle(
                        requestInfo.name,
                        requestInfo.event,
                        requestInfo.context,
                        requestInfo.appName
                    );
                    // TODO -- -- SUCCESS
                    return Response.json(result, { headers: responseHeaders });
                } catch (error: any) {
                    // TODO -- -- ERROR
                    if (error instanceof LooplanException) {
                        console.log("LooplanException");
                        return Response.json({
                            code: error.getCode(),
                            msg: error.getMessage(),
                            data: error.getData()
                        }, {
                            status: 200,
                            headers: responseHeaders
                        });
                    }

                    // console.error(`处理请求失败:`, error);
                    return Response.json({
                        code: 500,
                        msg: `处理请求失败: ${error.message}`,
                        data: {
                            message: error.message,
                            name: error.name,
                            stack: getStackAsArray(error),
                            cause: error.cause,
                            code: error.code,
                            data: error.data,
                        }
                    }, {
                        status: 500,
                        headers: responseHeaders
                    });
                }
            },
        });

        console.log("云函数服务已启动，监听端口", serverPort);
        console.log(`访问示例: http://localhost:${serverPort}/test-func1`);
    }

}

function getStackAsArray(error: any) : string[] {
    if (!error.stack) {
        return [];
    }
    return error.stack
        .split('\n')                   // 按换行符拆分
        .slice(1)
        .map((line: string) => line.trim())     // 去除每行前后空白
        .filter((line: string) => line.length); // 去除空行
}

export default BunServer;


