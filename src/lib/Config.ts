const configs: any = {};

export interface ConfigData {
    [key: string]: any;
}

export interface ConfigDatas {
    [key: string]: ConfigData;
}

class Config {
    constructor() {
        console.log("Config constructor");
    }

    static get(key: string, defaultValue?: any) {
        // 支持点符号路径，如 "Test.title"
        const keys = key.split('.');
        let value = configs;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return defaultValue;
            }
        }
        
        return value !== undefined ? value : defaultValue;
    }

    static set(key: string, value: any) {
        configs[key] = value;
    }

    static has(key: string) {
        // 支持点符号路径检查
        const keys = key.split('.');
        let value = configs;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return false;
            }
        }
        
        return value !== undefined;
    }

    static setConfigs(configDatas: ConfigDatas) {
        for (const key in configDatas) {
            configs[key] = configDatas[key];
        }
    }
}

export {
    Config
}