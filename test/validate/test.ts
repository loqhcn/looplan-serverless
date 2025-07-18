import type { ValidateOptions } from "../../src/lib/validate/Validate";
import { Validate, ValidateException } from "../../src/lib/validate/Validate";
import { BuiltInRules } from "../../src/lib/validate/builtInRules";

const UserLoginValidate: ValidateOptions = {
    rules: {
        username: "required|string",
        password: "required|type:string|min:6|max:20",
        nickname: "required|type:string|min:3|max:20",
    },
    messages: {
        "username.required": "用户名不能为空",
        "username.string": "用户名必须是字符串",
        "username.type": "用户名必须是字符串",
        "username.min": "用户名长度不能小于3",
        "username.max": "用户名长度不能大于20",
    }
};

console.log("=== 测试 getZodSchema ===");
try {
    const zodSchema = Validate.src(UserLoginValidate).getZodSchema();
    console.log("✅ getZodSchema 创建成功");
    
    // 测试成功的情况
    const validData = {
        username: "admin",
        password: "123456",
        nickname: "admin"
    };
    
    const validResult = zodSchema.safeParse(validData);
    console.log("有效数据验证结果:", validResult.success ? "✅ 通过" : "❌ 失败");
    
    // 测试失败的情况
    const invalidData = {
        password: "123456",
        nickname: "123456",
        // username 缺失
    };
    
    const invalidResult = zodSchema.safeParse(invalidData);
    console.log("无效数据验证结果:", invalidResult.success ? "❌ 应该失败但通过了" : "✅ 正确失败");
    if (!invalidResult.success) {
        console.log("错误详情:", invalidResult.error.issues.map(issue => ({
            path: issue.path,
            message: issue.message,
            code: issue.code
        })));
    }
} catch (error) {
    console.error("❌ getZodSchema 测试失败:", error);
}

console.log("\n=== 测试 check 方法 ===");
try {
    // 测试成功验证
    const validator = Validate.src(UserLoginValidate);
    
    const validResult = validator.check({
        username: "admin",
        password: "123456",
        nickname: "admin"
    });
    
    console.log("有效数据 check 结果:", validResult.valid ? "✅ 通过" : "❌ 失败");
    
    // 测试失败验证
    const invalidResult = validator.check({
        password: "123456",
        nickname: "123456"
        // username 缺失
    });
    
    console.log("无效数据 check 结果:", invalidResult.valid ? "❌ 应该失败但通过了" : "✅ 正确失败");
    console.log("错误信息:", invalidResult.error);
    console.log("错误字段:", invalidResult.field);
    
} catch (error) {
    console.error("❌ check 方法测试失败:", error);
}

console.log("\n=== 测试多字段验证 ===");
try {
    const multiValidator = Validate.src(UserLoginValidate).multi(true);
    
    const multiResult = multiValidator.check({
        // username 缺失，password 太短
        password: "123",
        nickname: "ab"  // 太短
    });
    
    console.log("多字段验证结果:", multiResult.valid ? "❌ 应该失败但通过了" : "✅ 正确失败");
    console.log("所有错误:", multiResult.errors?.map(err => `${err.field}: ${err.error}`));
    
} catch (error) {
    console.error("❌ 多字段验证测试失败:", error);
}

console.log("\n=== 测试自定义错误消息 ===");
try {
    const messageResult = Validate.src(UserLoginValidate).check({
        username: 123, // 类型错误，应该显示自定义消息
        password: "123456",
        nickname: "admin"
    });
    
    console.log("自定义消息测试:", messageResult.valid ? "❌ 应该失败但通过了" : "✅ 正确失败");
    console.log("错误消息:", messageResult.error);
    console.log("是否为自定义消息:", messageResult.error === "用户名必须是字符串" ? "✅ 是" : "❌ 不是");
    
} catch (error) {
    console.error("❌ 自定义消息测试失败:", error);
}

console.log("=== 测试 required 规则修复 ===");

const requiredTestOptions: ValidateOptions = {
    rules: {
        field: "required"
    },
    messages: {
        "field.required": "字段不能为空"
    }
};

const testCases = [
    { value: "", name: "空字符串" },
    { value: null, name: "null值" },
    { value: undefined, name: "undefined值" },
    { value: "  ", name: "空白字符串" },
    { value: "valid", name: "有效值" }
];

testCases.forEach(({ value, name }) => {
    try {
        const result = Validate.src(requiredTestOptions).check({ field: value });
        const expected = (value === "" || value === null || value === undefined || (typeof value === 'string' && value.trim() === ''));
        
        if (expected && result.valid) {
            console.log(`❌ ${name}: 应该失败但通过了`);
        } else if (!expected && !result.valid) {
            console.log(`❌ ${name}: 应该通过但失败了 - ${result.error}`);
        } else {
            console.log(`✅ ${name}: ${result.valid ? '通过' : '失败'} - ${result.error || 'OK'}`);
        }
    } catch (error) {
        console.log(`❌ ${name}: 异常 - ${error}`);
    }
});

console.log("\n=== 测试 getZodSchema 的 required ===");
try {
    const schema = Validate.src(requiredTestOptions).getZodSchema();
    
    testCases.forEach(({ value, name }) => {
        const result = schema.safeParse({ field: value });
        const expected = (value === "" || value === null || value === undefined || (typeof value === 'string' && value.trim() === ''));
        
        if (expected && result.success) {
            console.log(`❌ ZodSchema ${name}: 应该失败但通过了`);
        } else if (!expected && !result.success) {
            console.log(`❌ ZodSchema ${name}: 应该通过但失败了`);
        } else {
            console.log(`✅ ZodSchema ${name}: ${result.success ? '通过' : '失败'}`);
        }
    });
} catch (error) {
    console.error("❌ ZodSchema 测试失败:", error);
}