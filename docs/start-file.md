# 项目启动文件

- 自行定义`配置`, `云函数` 所在目录
- 例如`src/gateway.ts`
- 启动命令`bun run  --watch src/gateway.ts`

```ts
import { setApp, createApp,BunServer } from "looplan-serverless";
import path from "path";
import { fileURLToPath } from 'url';


// 当前文件路径
const currentFilePath = path.resolve(fileURLToPath(import.meta.url));
const currentDir = path.dirname(currentFilePath);
const appRootPath = path.join(currentDir, '../');
const configPath = path.join(appRootPath, 'example/config');


console.log('当前文件目录:', currentDir);
console.log('当前文件路径:', currentFilePath);
console.log('应用根目录:', appRootPath);
console.log('配置目录:', configPath);

// 读取配置并创建应用
const app = await createApp('serverless-demo', configPath);
// 设置应用根目录
app.setRootPath(appRootPath);
// 设置云函数目录(相对于应用根目录)
app.setFuncPath("example/functions");

// 设置应用(给插件使用)
setApp(app);
// 启动服务
BunServer.src(app).start();

```