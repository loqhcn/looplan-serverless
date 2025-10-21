import type { LooplanApp } from '../core/App';
import type { FunctionInfo } from './function';

// TODO 插件类型


// TODO -- api 

/**
 * 插件API实现
 */
interface PluginApiImplement {
    /**
     * 检查插件是否支持当前函数
     * @param functionInfo 函数信息
     * @param config 插件配置
     * @param event 事件对象
     * @param context 上下文对象
     * @returns 
     */
    check: (params: PluginApiImplement_CheckParams) => boolean;
    /**
     * 处理函数
     * @param functionInfo 函数信息
     * @param config 插件配置
     * @param event 事件对象
     * @param context 上下文对象
     * @returns 
     */
    handle: (params: PluginApiImplement_HandleParams) => Promise<any>;
}


interface PluginApiImplement_HandleParams {
    functionInfo: FunctionInfo,
    config: any,
    event: any,
    context: any,
    app: LooplanApp;
}

interface PluginApiImplement_CheckParams {
    functionInfo: FunctionInfo;
    config: any;
    event: any;
    context: any;
    app: LooplanApp;
}


type LooplanSlPluginImplement = {
    api: PluginApiImplement;
    // 插件自定义实现
    [key: string]: any;
}

// TODO 插件配置

/**
 * 插件配置信息
 */
interface LooplanSlPlugin {
    /**
     * 插件名称
     */
    name: string;
    /**
     * 插件标题
     */
    title: string;
    /**
     * 插件权重
     * @todo 插件权重，用于插件排序，权重越高，插件越先执行
     */
    weight?: number;
    /**
     * 插件类型
     * - api:云函数处理
     * - event:事件处理
     */
    type?: string;
    /**
     * 插件描述
     */
    description: string;
    /**
     * 插件实现
     */
    implements: LooplanSlPluginImplement;
}

/**
 * 插件项
 */
interface LooplanSlPluginItem {
    /**
     * 插件
     */
    plugin: LooplanSlPlugin;
    /**
     * 插件配置
     */
    config: any;
}


export type {
    LooplanSlPlugin,
    LooplanSlPluginImplement,
    PluginApiImplement,
    LooplanSlPluginItem,
    PluginApiImplement_HandleParams,
    PluginApiImplement_CheckParams
}