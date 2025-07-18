import type { RequestEvent, RequestContext } from "../types/global";

// 定义云对象基类
export class CloudObject {
    // 定义$event和$context属性，这些属性会在gateway.ts中通过Object.defineProperty动态注入
    $event!: RequestEvent;
    $context!: RequestContext;

    constructor(event: RequestEvent, context: RequestContext) {
        this.$event = event;
        this.$context = context;
    }

    /**
     * 初始化云对象
     * @todo 用于被继承实现初始化
     */
    async _init() {

    }

    /**
     * 云对象请求后执行
     * @todo 用于被继承实现请求后执行
     */
    async _after(error: any, result: any): Promise<any> {
        return result;
    }
}