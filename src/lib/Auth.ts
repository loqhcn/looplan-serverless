import * as jose from 'jose';
import type { AuthData, SignData } from '../types/auth';
import { VerifyStatus } from '../types/auth';
import { LooplanException } from '../core/index';
import type {
    SignOption,
    AuthConfig,
    AuthJwtOptionData,
    AuthAlgOption_HS,
    AuthAlgOption_RSA,
    Type_UserId
} from '../types/auth';

interface IRole {
    name: string;
    title: string;
    access: string[];
}



interface TokenPayload {
    uid: string;
    data: object;
    scene: string;
    iat?: number;
    exp?: number;
}

export type AuthScene = string | string[] | null;





interface IAuthOptions {
    config: AuthConfig;
}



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
                authOption: {
                    alg: 'HS256',
                    keyData: {
                        secret: ""
                    }
                },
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

    /**
     * 创建令牌
     * @param uid 用户ID
     * @param data 数据
     * @param scene 场景
     * @returns 令牌
     */
    async createToken(uid: Type_UserId, data: object = {}, scene: string = "") {
        const signData: SignOption = {
            uid,
            data,
            scene
        }
        return (await this.create(signData)).token;
    }

    /**
     * 创建令牌
     * @param signOption 签名选项
     * @returns 令牌数据
     */
    async create(signOption: SignOption): Promise<SignData> {
        const { uid, data, scene } = signOption;
        try {
            const payload: Record<string, any> = {
                uid,
                data,
                scene,
                iat: Math.floor(Date.now() / 1000)
            };



            const authOption = this.options.config.authOption;
            const alg = authOption.alg as string;
            let key: any;

            if (alg === 'HS256') {
                // HMAC算法使用secret
                const keyData = authOption.keyData as AuthAlgOption_HS;
                key = new TextEncoder().encode(keyData.secret);
            } else if (alg === 'RS256' || alg === 'RS512' || alg === 'RS384') {

                // RSA算法使用私钥
                const keyData = authOption.keyData as AuthAlgOption_RSA;
                if (!keyData.privateKey) {
                    throw new Error('RS256算法需要私钥');
                }
                key = await jose.importPKCS8(keyData.privateKey, alg);
            } else {
                throw new Error(`不支持的算法: ${alg}`);
            }

            const jwt = await new jose.SignJWT(payload)
                .setProtectedHeader({ alg })
                .setIssuedAt()
                .setExpirationTime(this.options.config.expiresIn as string)
                .sign(key);

            const signData: SignData = {
                token: jwt,
                issuedAt: payload.iat,
                expiresAt: payload.exp,
                scene,
            }
            return signData;
        } catch (error: any) {
            console.error('Token生成失败:', error);
            throw new LooplanException('Token生成失败:' + error.message, 0, {
                'msg': error.message,
            });
        }
    }

    /**
     * 验证令牌
     * @param token 令牌
     * @param scene 场景
     * @returns 
     */
    async verifyToken(token: string, scene: AuthScene = null): Promise<AuthData> {
        // 移除Bearer前缀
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
            const authOption = this.options.config.authOption;
            const alg = authOption.alg as string;
            let key: any;

            if (alg === 'HS256') {
                // HMAC算法使用secret
                const keyData = authOption.keyData as AuthAlgOption_HS;
                key = new TextEncoder().encode(keyData.secret);
            } else if (alg === 'RS256' || alg === 'RS512' || alg === 'RS384') {
                // RSA算法使用公钥
                const keyData = authOption.keyData as AuthAlgOption_RSA;
                if (!keyData.publicKey) {
                    throw new Error('RS256算法需要公钥');
                }
                key = await jose.importSPKI(keyData.publicKey, alg);
            } else {
                throw new Error(`不支持的算法: ${alg}`);
            }

            const { payload } = await jose.jwtVerify(token, key);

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