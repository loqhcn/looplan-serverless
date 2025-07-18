import type { ValidateOptions } from "../../src/lib/validate/Validate";
import { Validate } from "../../src/lib/validate/Validate";

console.log("=== 调试测试3 - 自定义消息问题 ===");

const options: ValidateOptions = {
    rules: {
        username: "required|min:3"
    },
    messages: {
        "username.required": "请输入用户名",
        "username.min": "用户名至少3个字符"
    }
};

console.log("\n1. 测试空字符串（应该显示required错误）");
const result1 = Validate.src(options).check({ username: "" });
console.log(`Result1: valid=${result1.valid}, error="${result1.error}"`);

console.log("\n2. 测试短字符串（应该显示min错误）");
const result2 = Validate.src(options).check({ username: "ab" });
console.log(`Result2: valid=${result2.valid}, error="${result2.error}"`);

console.log("\n3. 查看Schema详情");
try {
    const schema = Validate.src(options).getZodSchema();
    
    console.log("测试空字符串的Schema验证:");
    const schemaResult1 = schema.safeParse({ username: "" });
    console.log(`  空字符串: ${schemaResult1.success ? '通过' : '失败'} - ${schemaResult1.success ? 'OK' : schemaResult1.error.issues[0]?.message}`);
    
    console.log("测试短字符串的Schema验证:");
    const schemaResult2 = schema.safeParse({ username: "ab" });
    console.log(`  短字符串: ${schemaResult2.success ? '通过' : '失败'} - ${schemaResult2.success ? 'OK' : schemaResult2.error.issues[0]?.message}`);
    
} catch (error) {
    console.error("Schema测试错误:", error);
} 