import type { RequestEvent, RequestContext } from '../types/global';
import { VerifyStatus } from '../types/auth';

export interface RequestInfo {
    event: Record<string, any>;
    context: RequestContext;
    name: string;
    type: 'function' | 'object';
    appName?: string;
    objectMethod?: {
        objectName: string;
        methodName: string;
    };
}

class BunRequest {
    /**
     * 从Bun请求中解析参数并创建事件和上下文
     * @param req Bun Request对象
     * @param url 已解析的URL对象
     * @param pathParts 路径部分
     * @returns 请求信息，包含event、context和类型信息
     */
    static async parseRequest(req: Request, url: URL, pathParts: string[]): Promise<RequestInfo | null> {
        // 支持单应用和多应用两种模式
        // 单应用: /函数名 或 /对象名.方法名
        // 多应用: /应用名/函数名 或 /应用名/对象名.方法名
        
        let appName: string | undefined;
        let functionPath: string | undefined;
        
        if (pathParts.length === 1) {
            // 单应用模式: /函数名
            functionPath = pathParts[0];
        } else if (pathParts.length === 2) {
            // 多应用模式: /应用名/函数名
            appName = pathParts[0];
            functionPath = pathParts[1];
        } else {
            // 路径格式不正确
            return null;
        }

        if (!functionPath) {
            return null;
        }
        
        // 处理请求参数
        const { event, query, body } = await this.parseEventFromRequest(req, url);
        
        // 创建上下文对象
        const context: RequestContext = {
            requestId: Date.now().toString(),
            method: req.method,
            headers: Object.fromEntries(req.headers.entries()),
            path: url.pathname,
            params: event,
            query,
            body,
            auth: {
                valid: false,
                verifyStatus: VerifyStatus.UNVERIFIED,
                message: "未认证",
            }
        };

        // 检查是否是云对象调用
        if (functionPath && functionPath.includes('.')) {
            // 云对象格式: 对象名.方法名
            const parts = functionPath.split('.');
            const objectName = parts[0];
            const methodName = parts[1];

            if (!objectName || !methodName) {
                return null;
            }

            return {
                event,
                context,
                name: functionPath,
                ...(appName && { appName }),
                type: 'object',
                objectMethod: {
                    objectName,
                    methodName
                }
            };
        }

        // 普通云函数
        return {
            event,
            context,
            name: functionPath,
            ...(appName && { appName }),
            type: 'function'
        };
    }

    /**
     * 从请求中解析事件参数
     * @param req 请求对象
     * @param url URL对象
     * @returns 包含event、query和body的对象
     */
    private static async parseEventFromRequest(req: Request, url: URL): Promise<{
        event: Record<string, any>;
        query: Record<string, any>;
        body: Record<string, any>;
    }> {
        const event: Record<string, any> = {};
        const query: Record<string, any> = {};
        const body: Record<string, any> = {};

        // 解析URL查询参数（GET参数）
        for (const [key, value] of url.searchParams.entries()) {
            query[key] = value;
            if(req.method === 'GET'){
                event[key] = value; // 保持向后兼容
            }
        }

        // 如果是POST请求，解析请求体
        if (req.method === 'POST') {
            try {
                const contentType = req.headers.get('content-type') || '';
                if (contentType.includes('application/json')) {
                    const json = await req.json();
                    Object.assign(body, json);
                    Object.assign(event, json); // 保持向后兼容
                } else if (contentType.includes('application/x-www-form-urlencoded')) {
                    const formData = await req.text();
                    const params = new URLSearchParams(formData);
                    for (const [key, value] of params.entries()) {
                        body[key] = value;
                        event[key] = value; // 保持向后兼容
                    }
                } else if (contentType.includes('multipart/form-data')) {
                    // 处理 multipart/form-data
                    try {
                        // req.formData在bun里可以正常使用
                        const formData = await req.formData();
                        for (const [key, value] of formData.entries()) {
                            // 如果是文件
                            // @ts-ignore
                            if (value instanceof File) {
                                const fileInfo = {
                                    filename: value.name,
                                    type: value.type,
                                    size: value.size,
                                    file: value
                                };
                                body[key] = fileInfo;
                                event[key] = fileInfo; // 保持向后兼容
                            } else {
                                body[key] = value;
                                event[key] = value; // 保持向后兼容
                            }
                        }
                    } catch (error) {
                        console.error('解析 multipart/form-data 失败:', error);
                    }
                }
            } catch (error) {
                console.error('解析请求体失败:', error);
            }
        }

        return { event, query, body };
    }
}

export default BunRequest;
