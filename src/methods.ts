export interface StandardResponse<T = any> {
    code: number;
    msg: string;
    data: T;
    time: string;
}


/**
 * 返回结果
 * @param code 
 * @param msg 
 * @param data 
 * @returns {code: number, msg: string, data: any}
 * 
 * @example
 * result(200, 'success', {data: 'test'}) // 正常返回
 * result({code: 200, msg: 'success', data: {data: 'test'}}) // 正常返回
 * result('success', {data: 'test'}) // 默认code为200, msg为success
 * result({data: 'test'}) // 默认code为200, msg为success
 */
export function result<T>(code: number, msg: string, data: T): StandardResponse<T>;
export function result<T>(code: number, msg: string): StandardResponse<T>;
export function result<T>(msg: string, data: T): StandardResponse<T>;
export function result<T>(data: T): StandardResponse<T>;
export function result<T>(res: StandardResponse<T>): StandardResponse<T>;
export function result<T>(a: any, b?: any, c?: any): StandardResponse<T> {
    let code: number = 200;
    let msg: string = 'success';
    let data: T;

    if (typeof a === 'object' && 'code' in a && 'msg' in a && 'data' in a) {
        // result(StandardResponse)
        return { ...a, time: new Date().toLocaleString() };
    }

    if (typeof a === 'number') {
        code = a;
        msg = typeof b === 'string' ? b : 'success';
        data = (c ?? {}) as T;
    } else if (typeof a === 'string') {
        msg = a;
        data = (b ?? {}) as T;
    } else {
        data = (a ?? {}) as T;
    }

    return {
        code,
        msg,
        data,
        time: new Date().toLocaleString(),
    };
}
