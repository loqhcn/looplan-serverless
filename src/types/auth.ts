/**
 * 验证状态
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



