import { Log } from "./../lib/Log";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import * as jsonc from "jsonc-parser";
import { Config } from "../lib/Config";
import { LooplanException } from "./LooplanException";

import type { ConfigData, ConfigDatas } from "../lib/Config";
import type { LooplanSlPlugin, LooplanSlPluginItem } from "../types/plugin";

class LooplanApp {

    /**
     * 应用名称
     * 
     */
    name: string = "";

    /**
     * 应用配置文件路径
     */
    configPath: string = "";

    /**
     * 应用配置
     */
    appConfig: any = {};

    /**
     * 应用根目录
     */
    rootPath: string = "";

    /**
     * 云函数目录
     */
    funcPath: string = "./functions";

    /**
     * 插件
     */
    plugins: LooplanSlPluginItem[] = [];


    constructor() {

    }

    /**
     * 创建应用
     * @param name 应用名称
     * @param config 应用配置
     * @returns 
     */
    static src(name: string, config: any) {
        const obj = new LooplanApp();
        obj.name = name;
        obj.appConfig = config;
        return obj;
    }

    /**
     * 设置应用根目录
     * @param rootPath 应用根目录
     * @returns 
     */
    setRootPath(rootPath: string) {
        this.rootPath = rootPath;
        return this;
    }

    /**
     * 设置云函数目录
     * @param funcPath 云函数目录
     * @returns 
     */
    setFuncPath(funcPath: string) {
        this.funcPath = funcPath;
        return this;
    }

    /**
     * 获取云函数目录
     * @returns 云函数目录
     */
    getFuncPath() {
        console.log('funcPath', this.funcPath);
        return path.join(this.rootPath, this.funcPath || "functions");
    }

    /**
     * 使用插件
     * @param plugin 插件
     * @param config 插件配置
     * @returns 
     */
    usePlugin(plugin: any, config: any = {}) {
        this.plugins.push({ plugin, config });
        return this;
    }

    /**
     * 获取插件列表
     * @returns 插件列表
     */
    getPlugins() {
        return this.plugins;
    }

    /**
     * 获取插件
     * @param name 插件名称
     * @returns 插件
     */
    getPlugin(name: string): LooplanSlPluginItem | null {
        return this.plugins.find((item) => item.plugin.name === name) || null;
    }

    /**
     * 获取插件列表
     * @param type 插件类型
     * @returns 插件列表
     */
    getPluginsByType(type: string): LooplanSlPluginItem[] {
        return this.plugins.filter((item) => item.plugin.type === type);
    }
}

/**
 * 全局应用实例
 */
let app: LooplanApp | null = null;


function setApp(appInstance: LooplanApp) {
    app = appInstance;
}

function getApp() {
    return app as LooplanApp;
}

async function parseConfigs(configDir: string) {
    if (!fs.existsSync(configDir)) {
        console.warn(`配置目录不存在: ${configDir}`);
        throw new LooplanException("配置目录不存在", 500);
    }

    const configFiles: ConfigDatas = {};
    try {
        const files = fs.readdirSync(configDir);

        // 过滤出 .json、.config.ts 和 .config.js 文件
        const jsonFiles = files.filter(file => file.endsWith('.json'));
        const configJsFiles = files.filter(file => file.endsWith('.config.js'));
        const configTsFiles = files.filter(file => file.endsWith('.config.ts'));

        const allConfigFiles = [...jsonFiles, ...configJsFiles, ...configTsFiles];
        console.log(`发现配置文件: ${allConfigFiles.join(', ')}`);

        // 加载所有 JSON 配置文件
        for (const file of jsonFiles) {
            const filePath = path.join(configDir, file);
            const configName = file.replace('.json', ''); // 获取配置名称（去除扩展名）

            try {
                const configText = fs.readFileSync(filePath, 'utf-8');
                // 使用 jsonc-parser 解析带注释的 JSON
                configFiles[configName] = jsonc.parse(configText);
                console.log(`✓ 成功加载配置: ${file}`);
            } catch (error) {
                console.error(`✗ 解析配置文件失败 ${file}: ${error}`);
                configFiles[configName] = {}; // 设置默认空配置
            }
        }

        // 加载所有 .config.js 和 .config.ts 文件
        for (const file of [...configJsFiles, ...configTsFiles]) {
            const filePath = path.join(configDir, file);
            const configName = file.replace(/\.config\.(js|ts)$/, ''); // 获取配置名称（去除扩展名）

            try {
                // 使用动态导入加载 JS/TS 配置文件
                const absolutePath = path.resolve(filePath);
                // 使用 pathToFileURL 确保跨平台兼容性
                const fileUrl = pathToFileURL(absolutePath).href;
                const configModule = await import(fileUrl);

                // 获取默认导出或整个模块
                const configData = configModule.default || configModule;
                configFiles[configName] = configData;
                console.log(`✓ 成功加载配置: ${file}`);
            } catch (error) {
                console.error(`✗ 解析配置文件失败 ${file}: ${error}`);
                configFiles[configName] = {}; // 设置默认空配置
            }
        }
    } catch (error) {
        console.error(`读取配置目录失败: ${error}`);
    }

    Config.setConfigs(configFiles);

    return configFiles;
}

async function createApp(name: string, configDir: string) {


    if (!fs.existsSync(configDir)) {
        console.warn(`配置目录不存在: ${configDir}`);
        return LooplanApp.src(name, {});
    }

    const configFiles = await parseConfigs(configDir);

    // 创建应用，使用 app 配置或默认配置
    const appConfig = Config.get("app", null);
    if (!appConfig) {
        throw new Error("应用配置未设置");
    }
    const app = LooplanApp.src(name, appConfig);
    app.configPath = configDir;

    // 动态配置各个组件
    // const componentConfigMap = {
    //     log: () => app.useLog(configFiles.log),
    //     cache: () => app.useCache(configFiles.cache),
    //     database: () => app.useDatabase(configFiles.database)
    // };

    // // 遍历已加载的配置，应用到相应组件
    // Object.keys(configFiles).forEach(configName => {
    //     const configData = configFiles[configName];
    //     if (configData && Object.keys(configData).length > 0) {
    //         const configMethod = componentConfigMap[configName as keyof typeof componentConfigMap];
    //         if (configMethod) {
    //             configMethod();
    //             console.log(`✓ 应用 ${configName} 配置`);
    //         }
    //     }
    // });
    // console.log(`🚀 应用 "${name}" 创建完成，加载了 ${Object.keys(configFiles).length} 个配置文件`);
    return app;
}

export {
    setApp,
    getApp,
    LooplanApp,
    createApp
}
