import { CloudObject, LooplanException } from "./core/index";
import { BunServer, Serverless, BunRequest } from "./server/index";
import { Log, Cache, Auth, Config, Validate, zod } from "./lib/index";
import { setApp, createApp, getApp } from "./core/App";
import { result } from "./methods";
import { VerifyStatus } from "./types/auth";

export {
    // TODO core 核心
    CloudObject,
    LooplanException,
    // TODO -- 框架方法
    setApp,
    getApp,
    createApp,
    // TODO -- 服务器方法
    BunServer,
    Serverless,
    BunRequest,
    // TODO lib 库
    Auth,
    Log,
    Cache,
    Config,
    Validate,
    zod,
    // TODO -- 工具方法
    result,
    VerifyStatus,
}

import type { RequestEvent, RequestContext } from "./types/global";
import type {  AuthData } from "./types/auth";
import type { ValidateErrors,ValidateOptions,ValidateResult } from "./lib/index";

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