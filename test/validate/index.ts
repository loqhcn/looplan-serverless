import type { ValidateOptions } from "../../src/lib/validate/Validate";
import { Validate, ValidateException } from "../../src/lib/validate/Validate";
import { BuiltInRules } from "../../src/lib/validate/builtInRules";

const UserLoginValidate: ValidateOptions = {
    rules: {
        username: "required|type:string|min:3|max:20",
        password: "required|type:string|min:6|max:20",
        nickname: "required|type:string|min:3|max:20",
    },
    messages: {
        "username.required": "用户名不能为空",
        "username.type": "用户名必须是字符串",
        "username.min": "用户名长度不能小于3",
        "username.max": "用户名长度不能大于20",
        "password.required": "密码不能为空",
        "password.type": "密码必须是字符串",
        "password.min": "密码长度不能小于6",
        "password.max": "密码长度不能大于20",
        "nickname.required": "昵称不能为空",
        "nickname.type": "昵称必须是字符串",
    },
    scenes: {
        login: ["username", "password"],
        register: ["username", "password", "nickname"],
    }
}

const logs: any[] = [];

logs.push("=== 测试1 ===");
let checkReuslt1 = Validate.src(UserLoginValidate).scene("login").check({
    username: "admin",
    password: "123456",
});
logs.push(checkReuslt1);

logs.push("=== 测试2 exception ===");
try {
    Validate.src(UserLoginValidate)
        .scene("register")
        .useException(true)
        .check({
            username: "admin",
            password: "12",
            nickname: "admin",
        });
} catch (error) {
    logs.push(error);
}

logs.push("=== 测试3 Zod集成 ===");
// 演示基于zod的更强大验证
const zodValidate: ValidateOptions = {
    rules: {
        email: "required|email",
        age: "required|type:number|min:18|max:120",
        website: "url",
        score: "type:number|gte:0|lte:100"
    },
    messages: {
        "email.required": "邮箱不能为空",
        "email.email": "邮箱格式不正确",
        "age.required": "年龄不能为空",
        "age.type": "年龄必须是数字",
        "age.min": "年龄不能小于18",
        "website.url": "网站地址格式不正确",
        "score.gte": "分数不能小于0",
        "score.lte": "分数不能大于100"
    }
};

// 正确的数据
const zodResult1 = Validate.src(zodValidate).check({
    email: "user@example.com",
    age: 25,
    website: "https://example.com",
    score: 85
});
logs.push("Zod验证通过:", zodResult1);

// 错误的数据
const zodResult2 = Validate.src(zodValidate).multi(true).check({
    email: "invalid-email",
    age: "25", // 字符串而不是数字
    website: "not-a-url",
    score: 150 // 超出范围
});
logs.push("Zod验证失败:", zodResult2);


logs.push("=== 测试5 默认错误消息 ===");
// 测试不设置messages时使用默认错误消息
const noMessageValidate: ValidateOptions = {
    rules: {
        username: "required|type:string|min:3|max:20",
        email: "required|email", 
        age: "required|type:number|min:18|max:100",
        score: "type:number|gte:0|lte:100",
        status: "required|in:active,inactive,pending",
        website: "url"
    }
    // 注意：没有设置messages字段
};

const defaultMessageResult = Validate.src(noMessageValidate)
    .multi(true)
    .check({
        username: "ab",              // 长度不够
        email: "invalid-email",      // 格式错误
        age: "25",                   // 类型错误
        score: 150,                  // 超出范围
        status: "unknown",           // 不在范围内
        website: "not-a-url"         // URL格式错误
    });

logs.push("默认错误消息测试:");
logs.push(defaultMessageResult);

logs.push("=== 测试6 新增类型和decimal验证 ===");
// 测试新的独立类型规则和decimal验证
const newRulesValidate: ValidateOptions = {
    rules: {
        name: "required|string|min:2",           // 独立的string规则
        age: "required|int|min:18",              // 独立的int规则
        price: "required|number|decimal:8,2",    // decimal验证：最多8位数字，其中最多2位小数
        score: "decimal:5,3",                    // decimal验证：最多5位数字，其中最多3位小数
        isActive: "required|boolean"             // 独立的boolean规则
    }
};

// 测试正确的数据
const correctData = {
    name: "张三",
    age: 25,
    price: 123.45,     // 5位数字，2位小数
    score: 98.123,     // 5位数字，3位小数
    isActive: true
};

const newRulesResult1 = Validate.src(newRulesValidate).check(correctData);
logs.push("新规则验证通过:", newRulesResult1);

// 测试错误的数据
const incorrectData = {
    name: 123,              // 不是字符串
    age: 17.5,              // 不是整数
    price: 123456.789,      // 超过8位数字，超过2位小数
    score: 123.4567,        // 超过5位数字，超过3位小数
    isActive: "yes"         // 不是布尔值
};

const newRulesResult2 = Validate.src(newRulesValidate)
    .multi(true)
    .check(incorrectData);
logs.push("新规则验证失败:", newRulesResult2);

// 测试decimal边界情况
const decimalTests = [
    { value: 1.23, rule: "decimal:5,3", expected: true, desc: "1.23 in decimal:5,3" },
    { value: 12.3, rule: "decimal:5,3", expected: true, desc: "12.3 in decimal:5,3" },
    { value: 123.456, rule: "decimal:5,3", expected: false, desc: "123.456 in decimal:5,3 (超过5位)" },
    { value: 12.3456, rule: "decimal:5,3", expected: false, desc: "12.3456 in decimal:5,3 (超过3位小数)" },
    { value: 12345, rule: "decimal:5,3", expected: true, desc: "12345 in decimal:5,3 (整数)" },
    { value: 123456, rule: "decimal:5,3", expected: false, desc: "123456 in decimal:5,3 (超过5位)" },
];

logs.push("decimal边界测试:");
decimalTests.forEach(test => {
    const testValidate: ValidateOptions = {
        rules: { value: test.rule }
    };
    const result = Validate.src(testValidate).check({ value: test.value });
    const passed = result.valid === test.expected;
    logs.push(`${passed ? '✅' : '❌'} ${test.desc}: ${result.valid ? '通过' : '失败'}`);
});

logs.push("=== 测试7 IP地址验证 ===");
// 测试手动实现的IP验证功能
const ipTests = [
    // IPv4测试
    { value: "192.168.1.1", rule: "ipv4", expected: true, desc: "有效IPv4地址" },
    { value: "127.0.0.1", rule: "ipv4", expected: true, desc: "本地IPv4地址" },
    { value: "255.255.255.255", rule: "ipv4", expected: true, desc: "IPv4边界值" },
    { value: "0.0.0.0", rule: "ipv4", expected: true, desc: "IPv4全零" },
    { value: "192.168.1.256", rule: "ipv4", expected: false, desc: "IPv4超出范围" },
    { value: "192.168.1", rule: "ipv4", expected: false, desc: "IPv4格式不完整" },
    { value: "not.an.ip.address", rule: "ipv4", expected: false, desc: "非IP格式" },
    
    // IPv6测试
    { value: "2001:0db8:85a3:0000:0000:8a2e:0370:7334", rule: "ipv6", expected: true, desc: "标准IPv6格式" },
    { value: "2001:db8:85a3::8a2e:370:7334", rule: "ipv6", expected: true, desc: "IPv6压缩格式" },
    { value: "::1", rule: "ipv6", expected: true, desc: "IPv6回环地址" },
    { value: "::", rule: "ipv6", expected: true, desc: "IPv6全零地址" },
    { value: "2001:db8::8a2e::7334", rule: "ipv6", expected: false, desc: "IPv6多个双冒号" },
    { value: "invalid:ipv6:address", rule: "ipv6", expected: false, desc: "无效IPv6格式" },
    
    // 通用IP测试
    { value: "192.168.1.1", rule: "ip", expected: true, desc: "IPv4通过ip规则" },
    { value: "2001:db8::1", rule: "ip", expected: true, desc: "IPv6通过ip规则" },
    { value: "invalid.address", rule: "ip", expected: false, desc: "无效地址不通过ip规则" },
];

logs.push("IP地址验证测试:");
ipTests.forEach(test => {
    const testValidate: ValidateOptions = {
        rules: { value: test.rule }
    };
    const result = Validate.src(testValidate).check({ value: test.value });
    const passed = result.valid === test.expected;
    logs.push(`${passed ? '✅' : '❌'} ${test.desc}: ${result.valid ? '通过' : '失败'}`);
});

logs.push("=== 测试8 Validate实例getZodSchema方法 ===");
// 测试Validate实例的getZodSchema方法

// 测试1: 基础功能 - 生成schema
const basicValidate = Validate.src({
    rules: {
        name: "required|string|min:2|max:50",
        age: "required|int|min:18|max:120",
        email: "required|email",
        website: "url"
    },
    messages: {
        "name.required": "姓名不能为空",
        "name.min": "姓名至少2个字符",
        "age.required": "年龄不能为空",
        "age.min": "年龄不能小于18岁"
    }
});

try {
    const schema = basicValidate.getZodSchema();
    logs.push("✅ 基础getZodSchema生成成功:", typeof schema);
    
    // 测试schema验证
    const validData = {
        name: "张三",
        age: 25,
        email: "zhangsan@example.com",
        website: "https://example.com"
    };
    
    const parseResult = schema.safeParse(validData);
    logs.push(`✅ Schema验证有效数据: ${parseResult.success ? '通过' : '失败'}`);
    
    const invalidData = {
        name: "a",  // 太短
        age: 16,    // 太小
        email: "invalid",  // 格式错误
    };
    
    const parseResult2 = schema.safeParse(invalidData);
    logs.push(`✅ Schema验证无效数据: ${parseResult2.success ? '通过' : '失败（符合预期）'}`);
    
} catch (error) {
    logs.push("❌ 基础getZodSchema生成失败:", error);
}

// 测试2: 场景过滤功能
const sceneValidate = Validate.src({
    rules: {
        username: "required|string|min:3|max:20",
        password: "required|string|min:6|max:50",
        nickname: "required|string|min:2|max:20",
        email: "required|email"
    },
    scenes: {
        login: ["username", "password"],
        register: ["username", "password", "nickname", "email"]
    },
    messages: {
        "username.required": "用户名不能为空"
    }
});

try {
    // 登录场景 - 只包含username和password
    const loginSchema = sceneValidate.scene("login").getZodSchema();
    logs.push("✅ 登录场景Schema生成成功");
    
    const loginData = {
        username: "admin",
        password: "123456"
        // 注意：不包含nickname和email
    };
    
    const loginResult = loginSchema.safeParse(loginData);
    logs.push(`✅ 登录场景验证: ${loginResult.success ? '通过' : '失败'}`);
    
    // 注册场景 - 包含所有字段
    const registerSchema = sceneValidate.scene("register").getZodSchema();
    logs.push("✅ 注册场景Schema生成成功");
    
    const registerData = {
        username: "admin",
        password: "123456",
        nickname: "管理员",
        email: "admin@example.com"
    };
    
    const registerResult = registerSchema.safeParse(registerData);
    logs.push(`✅ 注册场景验证: ${registerResult.success ? '通过' : '失败'}`);
    
} catch (error) {
    logs.push("❌ 场景Schema生成失败:", error);
}

// 测试3: 无场景时包含所有字段
try {
    const allFieldsSchema = sceneValidate.getZodSchema(); // 不设置场景
    logs.push("✅ 全字段Schema生成成功");
    
    const allFieldsData = {
        username: "admin",
        password: "123456",
        nickname: "管理员",
        email: "admin@example.com"
    };
    
    const allFieldsResult = allFieldsSchema.safeParse(allFieldsData);
    logs.push(`✅ 全字段验证: ${allFieldsResult.success ? '通过' : '失败'}`);
    
} catch (error) {
    logs.push("❌ 全字段Schema生成失败:", error);
}

// 测试4: 复杂规则组合
const complexValidate = Validate.src({
    rules: {
        score: "required|number|gte:0|lte:100",
        price: "required|decimal:8,2",
        tags: "required|array|min:1|max:5",
        isActive: "required|boolean",
        description: "string|max:500"  // 可选字段
    }
});

try {
    const complexSchema = complexValidate.getZodSchema();
    logs.push("✅ 复杂规则Schema生成成功");
    
    const complexData = {
        score: 85.5,
        price: 123.45,
        tags: ["tag1", "tag2"],
        isActive: true,
        description: "这是一个测试描述"
    };
    
    const complexResult = complexSchema.safeParse(complexData);
    logs.push(`✅ 复杂规则验证: ${complexResult.success ? '通过' : '失败'}`);
    
} catch (error) {
    logs.push("❌ 复杂规则Schema生成失败:", error);
}

// 输出所有测试结果
console.log("=== 验证器测试结果 ===");
logs.forEach((log, index) => {
    if (typeof log === 'string') {
        console.log(log);
    } else if (log?.valid !== undefined) {
        console.log(`验证结果: ${log.valid ? '✅ 通过' : '❌ 失败'}`);
        if (!log.valid) {
            console.log(`错误信息: ${log.error}`);
            if (log.errors && log.errors.length > 1) {
                console.log(`所有错误:`, log.errors.map((e: any) => `${e.field}: ${e.error}`));
            }
        }
    } else {
        console.log(`${index + 1}.`, log);
    }
});





