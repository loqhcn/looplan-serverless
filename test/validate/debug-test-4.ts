import type { ValidateOptions } from "../../src/lib/validate/Validate";
import { Validate } from "../../src/lib/validate/Validate";

console.log("=== 调试测试4 - 范围约束问题 ===");

// 测试1：只有min规则，没有required
console.log("\n1. 测试只有min规则（没有required）");
const minOnlyOptions: ValidateOptions = {
    rules: {
        username: "min:3"
    },
    messages: {
        "username.min": "用户名至少3个字符"
    }
};

const result1 = Validate.src(minOnlyOptions).check({ username: "ab" });
console.log(`Min only: valid=${result1.valid}, error="${result1.error}"`);

// 测试2：required + min
console.log("\n2. 测试required + min");
const requiredMinOptions: ValidateOptions = {
    rules: {
        username: "required|min:3"
    },
    messages: {
        "username.required": "请输入用户名",
        "username.min": "用户名至少3个字符"
    }
};

const result2a = Validate.src(requiredMinOptions).check({ username: "" });
console.log(`Required+Min (空字符串): valid=${result2a.valid}, error="${result2a.error}"`);

const result2b = Validate.src(requiredMinOptions).check({ username: "ab" });
console.log(`Required+Min (短字符串): valid=${result2b.valid}, error="${result2b.error}"`);

// 测试3：查看schema结构
console.log("\n3. 查看Schema结构");
try {
    const schema1 = Validate.src(minOnlyOptions).getZodSchema();
    const schema2 = Validate.src(requiredMinOptions).getZodSchema();
    
    console.log("只有min的Schema:");
    const test1 = schema1.safeParse({ username: "ab" });
    console.log(`  "ab": ${test1.success ? '通过' : '失败'} - ${test1.success ? 'OK' : test1.error.issues[0]?.message}`);
    
    console.log("required+min的Schema:");
    const test2a = schema2.safeParse({ username: "" });
    console.log(`  "": ${test2a.success ? '通过' : '失败'} - ${test2a.success ? 'OK' : test2a.error.issues[0]?.message}`);
    
    const test2b = schema2.safeParse({ username: "ab" });
    console.log(`  "ab": ${test2b.success ? '通过' : '失败'} - ${test2b.success ? 'OK' : test2b.error.issues[0]?.message}`);
    
} catch (error) {
    console.error("Schema测试错误:", error);
} 