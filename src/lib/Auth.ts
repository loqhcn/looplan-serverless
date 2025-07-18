import * as jose from 'jose';
import type { AuthData } from '../types/auth';
import { VerifyStatus } from '../types/auth';

interface IRole {
    name: string;
    title: string;
    access: string[];
}

interface IAuthOptions {
    config: {
        type: string;
        secret: string;
        expiresIn: string | number;
    }
}

interface TokenPayload {
    uid: string;
    data: object;
    scene: string;
    iat?: number;
    exp?: number;
}

export type AuthScene = string | string[] | null;

class Auth {
    public roles: IRole[];
    public options: IAuthOptions;

    constructor() {
        this.roles = [
            {
                name: 'test1',
                title: '测试角色1',
                access: [
                    "user",
                    "news",
                    "news.add"
                ]
            }
        ];

        this.options = {
            config: {
                type: "jwt",
                secret: "secretx11111112sasdfasdf",
                // 1月
                expiresIn: "30d"
            }
        }
        console.log("Auth constructor");
    }

    static src() {
        const obj = new Auth();
        return obj;
    }

    setRoles(roles: IRole[]) {
        this.roles = roles;
        return this;
    }

    config(config: any) {
        this.options.config = config;
        return this;
    }

    async createToken(uid: string, data: object = {}, scene: string = "user") {
        try {
            const payload: Record<string, any> = {
                uid,
                data,
                scene,
                iat: Math.floor(Date.now() / 1000)
            };

            const secret = new TextEncoder().encode(this.options.config.secret);
            const alg = 'HS256';

            const jwt = await new jose.SignJWT(payload)
                .setProtectedHeader({ alg })
                .setIssuedAt()
                .setExpirationTime(this.options.config.expiresIn as string)
                .sign(secret);

            return jwt;
        } catch (error) {
            console.error('Token生成失败:', error);
            return '';
        }
    }

    /**
     * 验证令牌
     * @param token 令牌
     * @param scene 场景
     * @returns 
     */
    async verifyToken(token: string, scene: AuthScene = null): Promise<AuthData> {
        if (token.startsWith("Bearer ")) {
            token = token.split(" ")[1] || "";
        }

        // 先解码token，不进行验证
        let decoded: TokenPayload;
        try {
            const payload = jose.decodeJwt(token);
            decoded = payload as unknown as TokenPayload;
        } catch (error) {
            return {
                valid: false,
                verifyStatus: VerifyStatus.DECODE_FAILED,
                message: '令牌解码失败',
                data: {}
            };
        }

        // 填充基本的AuthData
        const authData: AuthData = {
            valid: false,
            verifyStatus: VerifyStatus.UNVERIFIED,
            message: '',
            userId: decoded.uid,
            issuedAt: decoded.iat,
            expiresAt: decoded.exp,
            scene: decoded.scene,
            data: decoded.data,
            decoded: decoded
        };

        // 验证场景是否匹配
        if (scene) {
            if (Array.isArray(scene)) {
                if (!scene.includes(decoded.scene)) {
                    authData.verifyStatus = VerifyStatus.INVALID;
                    authData.message = '无效的令牌场景';
                    return authData;
                }
            } else {
                if (decoded.scene !== scene) {
                    authData.verifyStatus = VerifyStatus.INVALID;
                    authData.message = '无效的令牌场景';
                    return authData;
                }
            }
        }

        // 然后进行签名验证
        try {
            const secret = new TextEncoder().encode(this.options.config.secret);
            const { payload } = await jose.jwtVerify(token, secret);
            
            // 验证成功，更新authData
            authData.valid = true;
            authData.verifyStatus = VerifyStatus.SUCCESS;
            authData.message = '验证成功';
            
            return authData;
        } catch (error) {
            let message = '令牌验证失败';
            let status = VerifyStatus.INVALID;
            
            if (error instanceof jose.errors.JWTExpired) {
                message = '令牌已过期';
                status = VerifyStatus.EXPIRED;
            } else if (error instanceof jose.errors.JWTInvalid) {
                message = '无效的令牌';
                status = VerifyStatus.INVALID;
            }

            authData.verifyStatus = status;
            authData.message = message;
            return authData;
        }
    }

    checkAccess(roles: string[], access: string[]) {
        // 检查用户角色是否有权限访问指定的资源
        if (!roles || !access || roles.length === 0 || access.length === 0) {
            return false;
        }

        // 获取用户所有角色的所有权限
        const userAccess: string[] = [];

        for (const roleName of roles) {
            const role = this.roles.find(r => r.name === roleName);
            if (role) {
                userAccess.push(...role.access);
            }
        }

        // 检查用户是否有所需的所有权限
        for (const requiredAccess of access) {
            // 支持通配符匹配 例如: user.* 可以匹配 user.add, user.edit 等
            const isWildcard = requiredAccess.endsWith('.*');
            const wildcardPrefix = isWildcard ? requiredAccess.slice(0, -2) : '';

            const hasAccess = isWildcard
                ? userAccess.some(ua => ua === wildcardPrefix || ua.startsWith(wildcardPrefix + '.'))
                : userAccess.includes(requiredAccess);

            if (!hasAccess) {
                return false;
            }
        }

        return true;
    }
}

export {
    Auth
}