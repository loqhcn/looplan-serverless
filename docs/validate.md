# Validate 验证器

强大的数据验证器，支持链式调用、场景验证、异常处理和多字段验证。基于 Zod 构建，提供丰富的内置验证规则。

## 快速开始

```typescript
import { Validate } from "../src/lib/validate/Validate";

// 定义验证选项（使用默认错误消息）
const options = {
    rules: {
        username: "required|type:string|min:3|max:20",
        password: "required|type:string|min:6|max:20"
    }
    // messages字段是可选的，不设置时会使用友好的默认错误消息
};

// 验证数据
const result = Validate.src(options).check({
    username: "admin",
    password: "123456"
});

console.log(result.valid); // true/false
console.log(result.error); // 如果验证失败，会显示友好的默认错误消息

// 如果需要自定义错误消息：
const customOptions = {
    rules: {
        username: "required|type:string|min:3|max:20",
        password: "required|type:string|min:6|max:20"
    },
    messages: {
        "username.required": "用户名不能为空",
        "username.min": "用户名长度不能小于3",
        "password.required": "密码不能为空",
        "password.min": "密码长度不能小于6"
    }
};
```

## 基础用法

### 1. 创建验证器实例

```typescript
// 使用静态方法创建实例（使用默认错误消息）
const validator = Validate.src({
    rules: {
        email: "required|email",
        age: "required|type:number|min:18"
    }
    // 不设置messages时会自动使用友好的默认错误消息：
    // "email不能为空"、"email邮箱格式不正确"、"age不能为空"、"age最小值不能小于18"
});

// 如果需要自定义部分错误消息：
const customValidator = Validate.src({
    rules: {
        email: "required|email",
        age: "required|type:number|min:18"
    },
    messages: {
        "email.required": "请输入邮箱地址",
        // 其他错误会使用默认消息
    }
});
```

### 2. 链式调用

```typescript
const result = Validate.src(options)
    .scene("login")           // 设置验证场景
    .useException(true)       // 开启异常模式
    .multi(true)             // 开启多字段验证
    .check(data);            // 执行验证
```

### 3. 验证结果

```typescript
interface ValidateResult {
    valid: boolean;          // 验证是否通过
    field: string;           // 第一个错误字段名
    error: string;           // 第一个错误信息
    errors?: ValidateErrors[]; // 所有错误信息（多字段模式）
}

interface ValidateErrors {
    field: string;           // 错误字段名
    error: string;           // 错误信息
}
```

## 高级功能

### 场景验证

定义不同的验证场景，每个场景只验证特定字段：

```typescript
const options = {
    rules: {
        username: "required|type:string|min:3|max:20",
        password: "required|type:string|min:6|max:20",
        nickname: "required|type:string|min:2|max:20",
        email: "required|email"
    },
    messages: {
        // ... 错误信息
    },
    scenes: {
        login: ["username", "password"],           // 登录场景
        register: ["username", "password", "nickname", "email"], // 注册场景
        profile: ["nickname", "email"]            // 资料更新场景
    }
};

// 使用登录场景验证
const loginResult = Validate.src(options)
    .scene("login")
    .check({
        username: "admin",
        password: "123456"
        // 只验证用户名和密码，忽略其他字段
    });
```

### 异常模式

验证失败时抛出异常而不是返回错误对象：

```typescript
try {
    Validate.src(options)
        .useException(true)
        .check({
            username: "",  // 验证失败
            password: "123456"
        });
} catch (error) {
    if (error instanceof ValidateException) {
        console.log(error.message);  // "用户名不能为空"
        console.log(error.code);     // 400
        console.log(error.data);     // { field: "username", rule: "required" }
    }
}
```

### 多字段验证

默认情况下，遇到第一个错误就停止验证。开启多字段模式可以获取所有错误：

```typescript
const result = Validate.src(options)
    .multi(true)
    .check({
        username: "",     // 错误1
        password: "123",  // 错误2
        email: "invalid"  // 错误3
    });

console.log(result.errors); 
// [
//   { field: "username", error: "用户名不能为空" },
//   { field: "password", error: "密码长度不能小于6" },
//   { field: "email", error: "邮箱格式不正确" }
// ]
```

### 生成Zod Schema

可以将验证规则转换为原生的Zod Schema，便于与其他库集成：

```typescript
const validator = Validate.src({
    rules: {
        name: "required|string|min:2|max:50",
        age: "required|int|min:18|max:120",
        email: "required|email"
    },
    messages: {
        "name.required": "姓名不能为空",
        "age.min": "年龄不能小于18岁"
    }
});

// 生成Zod Schema
const zodSchema = validator.getZodSchema();

// 使用原生Zod API
const result = zodSchema.safeParse({
    name: "张三",
    age: 25,
    email: "zhangsan@example.com"
});

console.log(result.success); // true
```

**场景过滤支持：**
```typescript
// 只生成登录场景的Schema
const loginSchema = validator.scene("login").getZodSchema();
```

**注意：** 在zod v4中，自定义错误消息通过Validate类的`check`方法处理，生成的Zod Schema会包含验证逻辑但不包含自定义错误消息。

## 内置规则

### 基础验证规则

#### required
验证字段是否为必填。

```typescript
"required" // 不能为空、null、undefined或空字符串
```

**示例：**
```typescript
rules: { name: "required" }
// ✅ "张三"
// ❌ ""、null、undefined
```

#### type
验证数据类型。

```typescript
"type:string"   // 字符串类型
"type:number"   // 数字类型
"type:int"      // 整数类型
"type:integer"  // 整数类型（别名）
"type:boolean"  // 布尔类型
"type:array"    // 数组类型
"type:object"   // 对象类型
```

**示例：**
```typescript
rules: { 
    age: "type:number",    // 任何数字
    count: "type:int"      // 必须是整数
}
// ✅ age: 25.5, count: 10
// ❌ age: "25", count: 10.5
```

### 独立类型规则

为了简化语法，每种类型都可以作为独立规则使用：

#### string
字符串类型验证（等同于`type:string`）。

```typescript
"string"
```

#### number  
数字类型验证（等同于`type:number`）。

```typescript
"number"
```

#### int / integer
整数类型验证（等同于`type:int`）。

```typescript
"int"       // 推荐
"integer"   // 别名
```

**示例：**
```typescript
rules: {
    name: "required|string|min:2",     // 等同于 "required|type:string|min:2"
    age: "required|int|min:18",        // 等同于 "required|type:int|min:18"
    score: "number|gte:0|lte:100"      // 等同于 "type:number|gte:0|lte:100"
}
```

#### boolean
布尔类型验证（等同于`type:boolean`）。

```typescript
"boolean"
```

#### array
数组类型验证（等同于`type:array`）。

```typescript
"array"
```

#### object
对象类型验证（等同于`type:object`）。

```typescript
"object"
```

### 长度和范围验证

#### min
验证最小值或最小长度。

```typescript
"min:3"  // 字符串最小长度3，数字最小值3，数组最小长度3
```

**示例：**
```typescript
rules: { 
    username: "min:3",  // 字符串长度 >= 3
    age: "min:18",      // 数字 >= 18
    tags: "min:2"       // 数组长度 >= 2
}
```

#### max
验证最大值或最大长度。

```typescript
"max:20" // 字符串最大长度20，数字最大值20，数组最大长度20
```

#### between
验证范围（包含边界）。

```typescript
"between:3,20" // 在3到20之间
```

#### length
验证精确长度。

```typescript
"length:11" // 字符串或数组长度必须为11
```

#### decimal
验证小数的总位数和小数位数。

```typescript
"decimal:总位数,小数位数"
"decimal:8,2"   // 最多8位数字，其中最多2位小数
"decimal:5,3"   // 最多5位数字，其中最多3位小数
"decimal"       // 默认：最多10位数字，其中最多2位小数
```

**示例：**
```typescript
rules: {
    price: "decimal:8,2",      // 金额：最多8位，2位小数
    score: "decimal:5,3",      // 分数：最多5位，3位小数
    weight: "decimal"          // 重量：默认10位，2位小数
}

// ✅ 通过的值
// price: 123.45, 1234.5, 123456, 0.01
// score: 12.345, 1.23, 99.1, 12345 (整数)
// weight: 12345678.99

// ❌ 失败的值  
// price: 1234567.89 (总位数超过8)
// price: 123.456 (小数位数超过2)
// score: 123.4567 (小数位数超过3)
// score: 123456 (总位数超过5)
```

**特性：**
- 支持整数（小数位数为0）
- 支持负数
- 在范围内的小数位数都会通过验证（如`1.23`在`decimal:5,3`中通过）
- 总位数 = 整数位数 + 小数位数

### 格式验证规则

#### email
验证邮箱格式。

```typescript
"email"
```

**示例：**
```typescript
// ✅ "user@example.com"
// ✅ "test.email@domain.co.uk"
// ❌ "invalid-email"
// ❌ "@example.com"
```

#### mobile
验证中国大陆手机号格式。

```typescript
"mobile"
```

**示例：**
```typescript
// ✅ "13800138000"
// ✅ "15912345678"
// ❌ "12345678901"
```

#### idCard
验证中国大陆身份证号格式。

```typescript
"idCard"
```

#### url
验证URL格式。

```typescript
"url"
```

**示例：**
```typescript
// ✅ "https://example.com"
// ✅ "http://localhost:3000"
// ❌ "not-a-url"
```

#### ip / ipv4 / ipv6
验证IP地址格式。

```typescript
"ip"    // IPv4或IPv6
"ipv4"  // 仅IPv4
"ipv6"  // 仅IPv6
```

**示例：**
```typescript
// IPv4: ✅ "192.168.1.1" ❌ "300.1.1.1"
// IPv6: ✅ "2001:0db8:85a3:0000:0000:8a2e:0370:7334"
```

#### regex
自定义正则表达式验证。

```typescript
"regex:^[A-Z][a-z]+$" // 首字母大写的单词
```

### 范围验证规则

#### in
验证值是否在指定范围内。

```typescript
"in:red,green,blue" // 值必须是red、green或blue之一
```

#### notIn
验证值是否不在指定范围内。

```typescript
"notIn:admin,root" // 值不能是admin或root
```

### 数字比较规则

#### gt (>)
大于比较。

```typescript
"gt:10"  // 大于10
">"      // 别名用法：">:10"
```

#### gte (>=)
大于等于比较。

```typescript
"gte:18" // 大于等于18
">="     // 别名用法：">=:18"
```

#### lt (<)
小于比较。

```typescript
"lt:100" // 小于100
"<"      // 别名用法："<:100"
```

#### lte (<=)
小于等于比较。

```typescript
"lte:65" // 小于等于65
"<="     // 别名用法："<=:65"
```

#### same (=)
相等比较。

```typescript
"same:admin" // 值必须等于"admin"
"="          // 别名用法："=:admin"
```

#### different (!=)
不等比较。

```typescript
"different:guest" // 值不能等于"guest"
"!="              // 别名用法："!=:guest"
```

### 中文验证规则

#### chs
验证纯中文字符。

```typescript
"chs"
```

**示例：**
```typescript
// ✅ "中文"
// ❌ "中文abc"
```

#### chsAlpha
验证中文和字母的组合。

```typescript
"chsAlpha"
```

**示例：**
```typescript
// ✅ "中文abc"
// ❌ "中文123"
```

#### chsAlphaNum
验证中文、字母和数字的组合。

```typescript
"chsAlphaNum"
```

**示例：**
```typescript
// ✅ "中文abc123"
// ❌ "中文abc-123"
```

### 字母数字验证规则

#### alpha
验证纯字母。

```typescript
"alpha"
```

**示例：**
```typescript
// ✅ "abc"
// ❌ "abc123"
```

#### alphaNum
验证字母和数字的组合。

```typescript
"alphaNum"
```

**示例：**
```typescript
// ✅ "abc123"
// ❌ "abc-123"
```

### 布尔值验证规则

#### true
验证值是否为真值。

```typescript
"true"
```

**示例：**
```typescript
// ✅ true, "true", 1, "1"
// ❌ false, "false", 0, "0"
```

#### false
验证值是否为假值。

```typescript
"false"
```

**示例：**
```typescript
// ✅ false, "false", 0, "0"  
// ❌ true, "true", 1, "1"
```

### 日期验证规则

#### date
验证是否为有效日期。

```typescript
"date"
```

**示例：**
```typescript
// ✅ new Date(), "2023-12-01", "2023/12/01"
// ❌ "invalid-date", "2023-13-01"
```

## 规则组合

可以使用管道符 `|` 组合多个验证规则：

```typescript
const rules = {
    username: "required|type:string|min:3|max:20|alphaNum",
    email: "required|email",
    age: "required|type:number|min:18|max:100",
    website: "url",  // 可选字段
    status: "required|in:active,inactive,pending"
};
```

## 错误信息处理

### 默认错误消息

系统为所有验证规则提供了友好的中文默认错误消息，**messages字段是完全可选的**：

```typescript
const options = {
    rules: {
        username: "required|type:string|min:3|max:20|alphaNum",
        email: "required|email",
        age: "required|type:number|min:18|max:100"
    }
    // 不设置messages字段，会自动使用以下默认消息：
    // username不能为空
    // username必须是字符串类型
    // username最小值不能小于3
    // username最大值不能大于20
    // username只能包含字母和数字
    // email不能为空
    // email邮箱格式不正确
    // age不能为空
    // age必须是数字类型
    // age最小值不能小于18
    // age最大值不能大于100
};
```

### 自定义错误信息

如果需要自定义错误信息，可以为每个字段的每个规则定义：

```typescript
const options = {
    rules: {
        username: "required|type:string|min:3|max:20|alphaNum",
        email: "required|email",
        age: "required|type:number|min:18|max:100"
    },
    messages: {
        // 格式：字段名.规则名
        "username.required": "请输入用户名",
        "username.min": "用户名至少需要3个字符",
        "username.max": "用户名不能超过20个字符",
        "username.alphaNum": "用户名只能包含字母和数字",
        
        "email.required": "请输入邮箱地址", 
        "email.email": "请输入有效的邮箱地址",
        
        "age.required": "请输入年龄",
        "age.min": "年龄不能小于18岁",
        "age.max": "年龄不能大于100岁"
    }
};
```

### 混合使用

你可以只自定义部分错误消息，其他未定义的会自动使用默认消息：

```typescript
const options = {
    rules: {
        username: "required|min:3",
        email: "required|email",
        age: "type:number|min:18"
    },
    messages: {
        "username.required": "用户名是必填项",
        // email和age的错误会使用默认消息：
        // email不能为空、email邮箱格式不正确
        // age必须是数字类型、age最小值不能小于18
    }
};
```

## 完整示例

```typescript
import { Validate, ValidateException } from "../src/lib/validate/Validate";

// 用户注册验证
const userRegisterValidate = {
    rules: {
        username: "required|type:string|min:3|max:20|alphaNum",
        password: "required|type:string|min:8|max:50",
        confirmPassword: "required|same:{{password}}", // 注意：目前不支持字段引用
        email: "required|email",
        mobile: "required|mobile",
        age: "required|type:number|min:18|max:100",
        website: "url", // 可选字段
        gender: "required|in:male,female,other",
        agree: "required|true"
    },
    messages: {
        "username.required": "用户名不能为空",
        "username.min": "用户名至少3个字符",
        "username.alphaNum": "用户名只能包含字母和数字",
        "password.required": "密码不能为空",
        "password.min": "密码至少8个字符",
        "email.required": "邮箱不能为空",
        "email.email": "邮箱格式不正确",
        "mobile.required": "手机号不能为空",
        "mobile.mobile": "手机号格式不正确",
        "age.required": "年龄不能为空",
        "age.min": "年龄不能小于18岁",
        "website.url": "网站地址格式不正确",
        "gender.required": "请选择性别",
        "gender.in": "性别只能是男、女或其他",
        "agree.required": "请同意用户协议",
        "agree.true": "必须同意用户协议"
    },
    scenes: {
        register: ["username", "password", "email", "mobile", "age", "gender", "agree"],
        profile: ["username", "email", "website"],
        login: ["username", "password"]
    }
};

// 注册验证
try {
    const result = Validate.src(userRegisterValidate)
        .scene("register")
        .useException(true)
        .check({
            username: "john123",
            password: "password123",
            email: "john@example.com",
            mobile: "13800138000",
            age: 25,
            gender: "male",
            agree: true
        });
    
    console.log("注册验证通过！");
} catch (error) {
    if (error instanceof ValidateException) {
        console.log("验证失败：", error.message);
    }
}

// 多字段验证模式
const profileResult = Validate.src(userRegisterValidate)
    .scene("profile")
    .multi(true)
    .check({
        username: "a",              // 错误：长度不够
        email: "invalid-email",     // 错误：格式不正确
        website: "not-a-url"        // 错误：URL格式不正确
    });

if (!profileResult.valid) {
    console.log("发现以下错误：");
    profileResult.errors?.forEach(error => {
        console.log(`- ${error.field}: ${error.error}`);
    });
}
```

## 测试

运行基础用法测试：
```bash
bun run test/validate/index.ts
```

运行完整的自动化测试：
```bash
bun test tests/lib-validate.spec.ts
```

## 注意事项

1. **规则顺序**：建议将 `required` 规则放在最前面
2. **类型检查**：使用 `type` 规则确保数据类型正确后再进行其他验证
3. **性能**：对于大量数据验证，考虑使用单字段模式（默认）以在第一个错误时停止
4. **异常处理**：在异常模式下记得使用 try-catch 捕获 ValidateException
5. **场景设计**：合理设计验证场景可以提高验证效率和用户体验

```ts
"require" // 不能为空
```