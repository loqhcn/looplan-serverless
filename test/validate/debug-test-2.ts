import type { ValidateOptions } from "../../src/lib/validate/Validate";
import { Validate } from "../../src/lib/validate/Validate";

console.log("=== 调试测试2 - min/max数字问题 ===");

// 测试1：数字min/max验证
console.log("\n1. 测试数字min/max验证");
const minMaxOptions: ValidateOptions = {
    rules: { field: "min:10|max:100" }
};

const testCases = [
    { value: 50, name: "中间值50（应该通过）" },
    { value: 5, name: "小于最小值5（应该失败）" },
    { value: 150, name: "大于最大值150（应该失败）" },
    { value: "50", name: "字符串50（类型问题）" }
];

testCases.forEach(({ value, name }) => {
    const result = Validate.src(minMaxOptions).check({ field: value });
    console.log(`${name}: ${result.valid ? '✅通过' : '❌失败'} - ${result.error || 'OK'}`);
});

// 测试2：查看生成的Schema
console.log("\n2. 查看Schema详情");
try {
    const schema = Validate.src(minMaxOptions).getZodSchema();
    console.log("Schema类型:", schema.shape?.field?.constructor?.name);
    
    const tests = [50, 5, 150, "50"];
    tests.forEach(value => {
        const result = schema.safeParse({ field: value });
        console.log(`  ${value}: ${result.success ? '通过' : '失败'} - ${result.success ? 'OK' : result.error.issues[0]?.message}`);
    });
} catch (error) {
    console.error("Schema测试错误:", error);
} 