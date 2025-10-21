import { LooplanException } from "./core/index";
import { BunServer, Serverless, BunRequest } from "./server/index";
import { Log, Cache, Auth, Config, Validate, zod } from "./lib/index";
import { setApp, createApp, getApp, LooplanApp } from "./core/App";
import { result } from "./methods";
import { VerifyStatus } from "./types/auth";
import { CloudObject } from "./core/CloudObject";
import { parsePath } from "./helpers";

import type {
    AuthJwtOptionData,
    AuthAlgOption_RSA,
    AuthAlgOption_HS,
    SignOption,
    AuthConfig
} from "./types/auth";

export {
    // TODO core 核心
    CloudObject,
    LooplanException,
    LooplanApp,
    // TODO -- 框架方法
    setApp,
    getApp,
    createApp,
    // TODO -- 服务器方法
    BunServer,
    Serverless,
    BunRequest,
    // TODO lib 库

    // TODO -- 认证库
    Auth,
    type SignOption,
    type AuthConfig,
    type AuthJwtOptionData,
    type AuthAlgOption_RSA,
    type AuthAlgOption_HS,
    // TODO -- 日志库
    Log,
    // TODO -- 缓存库
    Cache,
    // TODO -- 配置库
    Config,
    Validate,
    zod,
    // TODO -- 工具方法
    result,
    VerifyStatus,
    parsePath,
}

import type { RequestEvent, RequestContext } from "./types/global";
import type { AuthData } from "./types/auth";
import type { ValidateErrors, ValidateOptions, ValidateResult } from "./lib/index";

export type {
    LooplanSlPlugin,
    LooplanSlPluginItem,
    PluginApiImplement,
    PluginApiImplement_HandleParams,
    PluginApiImplement_CheckParams
} from "./types/plugin";
export type { FunctionInfo, FunctionType } from "./types/function";
export type {
    RequestEvent,
    RequestContext,
    ValidateErrors,
    ValidateOptions,
    ValidateResult
}

export type {
    AuthData
}