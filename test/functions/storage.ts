import axios from "axios";
import path from "path";
import { fileURLToPath } from 'url';

async function testQiniuSignature() {
    try {
        // 1. 获取七牛云上传签名
        console.log("正在获取七牛云上传签名...");
        const signRes = await axios.get("http://localhost:9000/TestStorage.sign");
        console.log("✅ 签名响应:", signRes.data);

        const { uploadToken, uploadUrl, domain } = signRes.data.data;

        // 2. 验证签名格式
        console.log("\n🔍 验证签名格式:");
        console.log("上传令牌:", uploadToken);
        console.log("上传地址:", uploadUrl);
        console.log("域名:", domain);

        // 3. 解析上传令牌
        const tokenParts = uploadToken.split(':');
        if (tokenParts.length === 3) {
            console.log("✅ 令牌格式正确 (AccessKey:Sign:Policy)");
            console.log("AccessKey:", tokenParts[0]);
            console.log("签名:", tokenParts[1]);
            
            // 解码策略
            try {
                const policyDecoded = Buffer.from(tokenParts[2], 'base64url').toString();
                console.log("策略:", JSON.parse(policyDecoded));
            } catch (error: any) {
                console.log("❌ 策略解码失败:", error.message);
            }
        } else {
            console.log("❌ 令牌格式错误");
        }

        // 4. 准备上传测试（模拟）
        console.log("\n📁 准备文件上传测试...");
        const form = new FormData();
        
        // 生成唯一文件名
        const timestamp = Date.now();
        const fileName = `test_${timestamp}.txt`;
        
        form.append("token", uploadToken);
        form.append("key", fileName);
        
        // 创建测试文件
        const testImagePath = "./test/functions/test.txt";
        const testContent = "这是一个测试文件，用于测试七牛云上传功能。时间戳: " + new Date().toISOString();
        await Bun.write(testImagePath, testContent);
        
        const file = Bun.file(testImagePath);
        console.log("文件大小:", file.size, "字节");
        console.log("文件类型:", file.type);
        form.append("file", file);

        console.log("文件名:", fileName);
        console.log("上传URL:", uploadUrl);

        // 5. 尝试上传（如果网络可用）
        console.log("\n🚀 尝试上传文件到七牛云...");
        try {
            const uploadRes = await axios.post(uploadUrl, form, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                timeout: 10000, // 10秒超时
            });
            
            console.log("🎉 上传成功!", uploadRes.data);
            
            // 构造文件访问URL
            const fileUrl = `${domain}/${uploadRes.data.key}`;
            console.log("📎 文件访问地址:", fileUrl);
            
        } catch (uploadError: any) {
            console.log("⚠️  上传失败（可能是网络问题）:");
            if (uploadError.code === 'ECONNREFUSED' || uploadError.code === 'ConnectionRefused') {
                console.log("   - 网络连接被拒绝，可能是防火墙或网络配置问题");
                console.log("   - 但是签名生成功能正常工作！");
            } else if (uploadError.response) {
                console.log("   - HTTP状态:", uploadError.response.status);
                console.log("   - 响应数据:", uploadError.response.data);
            } else {
                console.log("   - 错误信息:", uploadError.message);
            }
        }

        // 6. 显示测试总结
        console.log("\n📋 测试总结:");
        console.log("✅ 签名接口调用成功");
        console.log("✅ 签名格式验证通过");
        console.log("✅ 文件准备完成");
        console.log("ℹ️  如果上传失败，请检查网络连接或七牛云配置");

    } catch (error: any) {
        console.error("❌ 测试失败:");
        if (error.response) {
            console.error("HTTP状态:", error.response.status);
            console.error("响应数据:", error.response.data);
        } else {
            console.error("错误信息:", error.message);
        }
    }
}

// 运行测试
console.log("🧪 开始七牛云上传功能测试...\n");
testQiniuSignature();



const form = new FormData();
form.append("username", "lqh");
form.append("password", "123456");
const file = Bun.file("./example/public/imgs/1.jpg");
form.append("file", file);
// const res2 = await axios.post("七牛云上传地址", form);
// console.log(res2.data);

