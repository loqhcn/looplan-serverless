// TODO VerifyStatus 验证状态

/**
 * 验证状态枚举
 * @todo 用于表示令牌的验证状态
 */
export enum VerifyStatus {
    /**
     * 未验证
     * @todo 未验证的令牌可能是未传入、传入的令牌格式不正确、传入的令牌不存在等
     */
    UNVERIFIED = "unverified",

    /**
     * 解码失败
     */
    DECODE_FAILED = "decode_failed",

    /**
     * 验证成功
     */
    SUCCESS = "success",
    /**
     * 令牌已过期
     */
    EXPIRED = "expired",
    /**
     * 令牌无效
     * @todo 令牌无效的原因可能是令牌被篡改、过期、未签名等
     */
    INVALID = "invalid",
    /**
     * 令牌不存在
     */
    NOT_FOUND = "not_found" // 令牌不存在
}

// TODO AuthData 认证数据   

/**
 * 认证数据
 */
export interface AuthData {
    /**
     * 是否有效
     * @togo 当传入了token,并且token有效时,valid为true
     */
    valid: boolean;

    verifyStatus: VerifyStatus;

    /**
     * 错误信息
     */
    message?: string;

    /**
     * 令牌创建时间
     */
    issuedAt?: number;
    /**
     * 令牌过期时间
     */
    expiresAt?: number;

    /**
     * 令牌场景
     */
    scene?: string;

    /**
     * 用户ID
     */
    userId?: string;
    /**
     * 用户数据
     */
    data?: object;

    /**
     * 解码后的令牌
     */
    decoded?: any;
}


// TODO AuthConfig 认证配置

/**
 * AuthConfig 认证配置
 */
export interface AuthConfig {
    /**
     * 认证类型
     * - 支持jwt
     */
    type: string;
    /**
     * 密钥选项
     */
    authOption: AuthJwtOptionData | any;
    /**
     * 过期时间
     * 支持时间格式：10s、10m、10h、10d
     * 默认30d
     */
    expiresIn: string | number;

}

// TODO -- JWT

/**
 * AuthJwtOptionData 认证JWT选项数据
 * @todo 用于配置JWT认证的选项数据
 */
export interface AuthJwtOptionData {
    /**
     * 算法
     * 支持HS256、RS256
     */
    alg: String;
    /**
     * 密钥数据
     */
    keyData: AuthAlgOption_RSA | AuthAlgOption_HS;
}

// TODO -- -- rsa密钥对

/**
 * rsa密钥对
 * 
 */
export interface AuthAlgOption_RSA {
    /**
     * 公钥
     */
    publicKey?: string;

    /**
     * 私钥
     */
    privateKey?: string;
}

// TODO -- -- 对称密钥

/**
 * 对称密钥
 * @todo 用于对称加密的密钥
 */
export interface AuthAlgOption_HS {
    secret: string;
}

// TODO Type_UserId 用户ID类型

/**
 * 用户ID类型
 */
export type Type_UserId = string | number | null;


// TODO  SignOption 签名参数

/**
 * 签名数据
 * @todo 用于签名的参数
 */
export interface SignOption {
    uid?: Type_UserId;
    data?: object;
    scene?: string;
}

export interface SignData {
    /**
     * 令牌
     */
    token: string | null;
    /**
     * 过期时间
     */
    expiresAt?: number;
    /**
     * 创建时间
     */
    issuedAt?: number;
    /**
     * 令牌场景
     */
    scene?: string;
}