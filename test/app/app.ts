import { createApp } from "../../src/core/App";
import path from "path";
import { Config } from "../../src/index";

async function main() {
    const configPath = path.join(__dirname, "config");

    const app = await createApp("test", configPath);

    // 读取配置
    const config = Config.get("auth");
    console.log(`🚀 读取配置:'auth'`);
    console.log(config);
    
    // 读取自定义配置
    const testConfig = Config.get("Test");
    console.log(`🚀 读取配置:'Test'`);
    console.log(testConfig);
    
    // 测试点符号路径访问和默认值
    console.log('\n=== 测试点符号路径访问 ===');
    const title = Config.get("Test.title", "默认标题");
    console.log(`🚀 读取配置:'Test.title' = ${title}`);
    
    // 测试嵌套路径
    const testName = Config.get("Test.test.name", "默认姓名");
    console.log(`🚀 读取配置:'Test.test.name' = ${testName}`);
    
    const testAge = Config.get("Test.test.age", 0);
    console.log(`🚀 读取配置:'Test.test.age' = ${testAge}`);
    
    // 测试不存在的配置
    const notExist = Config.get("Test.notexist", "这是默认值");
    console.log(`🚀 读取不存在的配置:'Test.notexist' = ${notExist}`);
    
    // 测试has方法
    console.log('\n=== 测试配置存在性检查 ===');
    console.log(`Test.title存在: ${Config.has("Test.title")}`);
    console.log(`Test.notexist存在: ${Config.has("Test.notexist")}`);
    console.log(`Test.test.age存在: ${Config.has("Test.test.age")}`);
    console.log(`Demo.demo.title存在: ${Config.has("Demo.demo.title")}`);

    // 读取JS配置文件
    console.log('\n=== 测试JS配置文件 ===');
    const demoTitle = Config.get("Demo.demo.title", "未知标题");
    console.log(`🚀 读取JS配置:'Demo.demo.title' = ${demoTitle}`);
    
    const demoDesc = Config.get("Demo.demo.description", "未知描述");
    console.log(`🚀 读取JS配置:'Demo.demo.description' = ${demoDesc}`);
    
    // 测试不存在的JS配置
    const demoVersion = Config.get("Demo.demo.version", "未知版本");
    console.log(`🚀 读取不存在的JS配置:'Demo.demo.version' = ${demoVersion}`);
    

}

main().catch(console.error);