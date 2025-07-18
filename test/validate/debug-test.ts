import type { ValidateOptions } from "../../src/lib/validate/Validate";
import { Validate } from "../../src/lib/validate/Validate";

console.log("=== 调试测试 ===");

// 测试1：数字比较验证
console.log("\n1. 测试数字比较验证");
const numberTestOptions: ValidateOptions = {
    rules: {
        score: "type:number|gte:0|lte:100"
    }
};

const testCases1 = [
    { value: -1, name: "负数（应该失败）" },
    { value: 0, name: "零（应该通过）" },
    { value: 50, name: "中间值（应该通过）" },
    { value: 101, name: "超范围（应该失败）" }
];

testCases1.forEach(({ value, name }) => {
    const result = Validate.src(numberTestOptions).check({ score: value });
    console.log(`${name}: ${result.valid ? '✅通过' : '❌失败'} - ${result.error || 'OK'}`);
});

// 测试2：错误消息优先级
console.log("\n2. 测试错误消息优先级");
const priorityTestOptions: ValidateOptions = {
    rules: {
        username: "required|min:3"
    },
    messages: {
        "username.required": "请输入用户名",
        "username.min": "用户名至少3个字符"
    }
};

const testCases2 = [
    { value: "", name: "空字符串（应该显示required错误）" },
    { value: "ab", name: "短字符串（应该显示min错误）" }
];

testCases2.forEach(({ value, name }) => {
    const result = Validate.src(priorityTestOptions).check({ username: value });
    console.log(`${name}: ${result.valid ? '✅通过' : '❌失败'} - ${result.error}`);
});

// 测试3：查看生成的Schema
console.log("\n3. 查看生成的Schema");
try {
    const schema1 = Validate.src(numberTestOptions).getZodSchema();
    const schema2 = Validate.src(priorityTestOptions).getZodSchema();
    
    console.log("数字Schema测试:");
    const result1 = schema1.safeParse({ score: -1 });
    console.log(`  -1: ${result1.success ? '通过' : '失败'} - ${result1.success ? 'OK' : result1.error.issues[0]?.message}`);
    
    console.log("字符串Schema测试:");
    const result2 = schema2.safeParse({ username: "" });
    console.log(`  空字符串: ${result2.success ? '通过' : '失败'} - ${result2.success ? 'OK' : result2.error.issues[0]?.message}`);
    
} catch (error) {
    console.error("Schema测试错误:", error);
} 