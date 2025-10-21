[TOC]


# 配置

- 配置文件支持`.json`, `.config.js`, `.config.ts`
- 配置文件放在一个目录内,json文件可以支持jsonc


## APP配置

config/app.json

```json
{
    // 应用名称
    "name": "config",
    // 端口
    "port": 9000
}
```

## 数据库

config/database.json

```json
{
    "default": "mysql", // 默认连接
    "connections": {
        "mysql": {
            "host": "localhost",
            "user": "root",
            "password": "root",
            "database": "test-db1",
            "prefix": "ct_" // 表前缀
        }
    }
}
```

## 缓存

config/cache.json

```json
{
    // 缓存默认驱动
    "default": "file",
    // 缓存驱动: 支持file和redis
    "gateways": {
        "file": {
            "type": "file",
            "path": "/runtime/cache"
        },
        "redis": {
            "type": "redis",
            "host": "127.0.0.1",
            "port": 6379,
            "db": 0,
            "password": "root",
            "prefix": "cache_"
        }
    }
}
```

## 日志

config/log.json

```json
{
    // 默认日志记录方式
    "default": "file",
    // 是否立即写入
    "rightAway": true,
    // 日志记录方式
    "gateways": {
        // 文件记录
        "file": {
            "type": "file",
            // 日志文件路径
            "path": "/runtime/log",
            // 记录哪些级别
            "logLevels": [
                "debug",
                "info",
                "warn",
                "error"
            ],
            // 分开记录
            "apartLevels": [
                // "debug",
                // "info",
                // "warn",
                "error"
            ]
        },
        // 控制台记录
        "console": {
            "type": "console",
            // 打印级别
            "level": "debug",
            // 记录哪些级别
            "logLevels": [
                "debug",
                "info",
                "warn",
                "error"
            ]
        }
    },
    // 推送日志
    "pushes": {
        // 是否启用推送
        "enable": false,
        // 推送级别
        "level": [
            "debug",
            "info",
            "warn",
            "error"
        ],
        // 推送地址
        "gateway": "http://127.0.0.1:8080/log"
    }
}
```


# 使用JS|TS配置

- 支持module.export 和export default的语法
- 配置文件需要`.config.ts` 或 `.config.js` 结尾

```js
module.exports = {
   key:'value'
}
```

```js
export default {
   key:'value'
}
```

```ts
const value:string = "123"
export default {
   key:value
}
```