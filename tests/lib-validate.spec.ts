import { describe, it, expect } from "bun:test";
import { Validate, ValidateException } from "../src/lib/validate/Validate";
import type { ValidateOptions } from "../src/lib/validate/Validate";

describe("验证器测试", () => {
    describe("基础功能测试", () => {
        const basicOptions: ValidateOptions = {
            rules: {
                username: "required|type:string|min:3|max:20",
                password: "required|type:string|min:6|max:20",
                age: "required|type:number|min:18|max:100"
            },
            messages: {
                "username.required": "用户名不能为空",
                "username.type": "用户名必须是字符串",
                "username.min": "用户名长度不能小于3",
                "username.max": "用户名长度不能大于20",
                "password.required": "密码不能为空",
                "password.min": "密码长度不能小于6",
                "age.required": "年龄不能为空",
                "age.type": "年龄必须是数字",
                "age.min": "年龄不能小于18"
            }
        };

        it("正常验证通过", () => {
            const result = Validate.src(basicOptions).check({
                username: "admin",
                password: "123456",
                age: 25
            });
            expect(result.valid).toBe(true);
            expect(result.errors?.length).toBe(0);
        });

        it("验证失败返回错误", () => {
            const result = Validate.src(basicOptions).check({
                username: "ad", // 长度小于3
                password: "123456",
                age: 25
            });
            expect(result.valid).toBe(false);
            expect(result.field).toBe("username");
            expect(result.error).toBe("用户名长度不能小于3");
        });

        it("异常模式", () => {
            expect(() => {
                Validate.src(basicOptions)
                    .useException(true)
                    .check({
                        username: "",
                        password: "123456",
                        age: 25
                    });
            }).toThrow(ValidateException);
        });
    });

    describe("场景验证测试", () => {
        const sceneOptions: ValidateOptions = {
            rules: {
                username: "required|type:string|min:3|max:20",
                password: "required|type:string|min:6|max:20",
                nickname: "required|type:string|min:2|max:20",
                email: "required|email"
            },
            messages: {
                "username.required": "用户名不能为空",
                "password.required": "密码不能为空",
                "nickname.required": "昵称不能为空",
                "email.required": "邮箱不能为空",
                "email.email": "邮箱格式不正确"
            },
            scenes: {
                login: ["username", "password"],
                register: ["username", "password", "nickname", "email"]
            }
        };

        it("登录场景验证", () => {
            const result = Validate.src(sceneOptions)
                .scene("login")
                .check({
                    username: "admin",
                    password: "123456"
                });
            expect(result.valid).toBe(true);
        });

        it("注册场景验证", () => {
            const result = Validate.src(sceneOptions)
                .scene("register")
                .check({
                    username: "admin",
                    password: "123456",
                    nickname: "管理员",
                    email: "admin@example.com"
                });
            expect(result.valid).toBe(true);
        });
    });

    describe("内置规则测试", () => {
        describe("required 规则", () => {
            const options: ValidateOptions = {
                rules: { field: "required" },
                messages: { "field.required": "字段不能为空" }
            };

            it("非空值通过验证", () => {
                const result = Validate.src(options).check({ field: "value" });
                expect(result.valid).toBe(true);
            });

            it("空字符串验证失败", () => {
                const result = Validate.src(options).check({ field: "" });
                expect(result.valid).toBe(false);
            });

            it("null值验证失败", () => {
                const result = Validate.src(options).check({ field: null });
                expect(result.valid).toBe(false);
            });

            it("undefined值验证失败", () => {
                const result = Validate.src(options).check({ field: undefined });
                expect(result.valid).toBe(false);
            });
        });

        describe("type 规则", () => {
            it("字符串类型验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "type:string" },
                    messages: { "field.type": "必须是字符串" }
                };
                expect(Validate.src(options).check({ field: "hello" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(false);
            });

            it("数字类型验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "type:number" },
                    messages: { "field.type": "必须是数字" }
                };
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "123" }).valid).toBe(false);
            });

            it("整数类型验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "type:int" },
                    messages: { "field.type": "必须是整数" }
                };
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 123.45 }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "123" }).valid).toBe(false);
            });

            it("布尔类型验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "type:boolean" },
                    messages: { "field.type": "必须是布尔值" }
                };
                expect(Validate.src(options).check({ field: true }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "true" }).valid).toBe(false);
            });
        });

        describe("独立类型规则", () => {
            it("string 独立规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "string" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "hello" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(false);
                expect(Validate.src(options).check({ field: true }).valid).toBe(false);
            });

            it("number 独立规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "number" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 123.45 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "123" }).valid).toBe(false);
            });

            it("int 独立规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "int" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 0 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: -45 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 123.45 }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "123" }).valid).toBe(false);
            });

            it("integer 独立规则（别名）", () => {
                const options: ValidateOptions = {
                    rules: { field: "integer" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 123 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 123.45 }).valid).toBe(false);
            });

            it("boolean 独立规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "boolean" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: true }).valid).toBe(true);
                expect(Validate.src(options).check({ field: false }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "true" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: 1 }).valid).toBe(false);
            });

            it("array 独立规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "array" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: [] }).valid).toBe(true);
                expect(Validate.src(options).check({ field: [1, 2, 3] }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "not array" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: {} }).valid).toBe(false);
            });

            it("object 独立规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "object" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: {} }).valid).toBe(true);
                expect(Validate.src(options).check({ field: { name: "test" } }).valid).toBe(true);
                expect(Validate.src(options).check({ field: [] }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "not object" }).valid).toBe(false);
            });
        });

        describe("min/max 规则", () => {
            it("字符串长度验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "min:3|max:10" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "hello" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "hi" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "verylongstring" }).valid).toBe(false);
            });

            it("数字大小验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "min:10|max:100" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 50 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 5 }).valid).toBe(false);
                expect(Validate.src(options).check({ field: 150 }).valid).toBe(false);
            });
        });

        describe("email 规则", () => {
            const options: ValidateOptions = {
                rules: { field: "email" },
                messages: { "field.email": "邮箱格式不正确" }
            };

            it("有效邮箱通过验证", () => {
                expect(Validate.src(options).check({ field: "test@example.com" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "user.name@domain.co.uk" }).valid).toBe(true);
            });

            it("无效邮箱验证失败", () => {
                expect(Validate.src(options).check({ field: "invalid-email" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "@example.com" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "test@" }).valid).toBe(false);
            });
        });

        describe("mobile 规则", () => {
            const options: ValidateOptions = {
                rules: { field: "mobile" },
                messages: { "field.mobile": "手机号格式不正确" }
            };

            it("有效手机号通过验证", () => {
                expect(Validate.src(options).check({ field: "13800138000" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "15912345678" }).valid).toBe(true);
            });

            it("无效手机号验证失败", () => {
                expect(Validate.src(options).check({ field: "12345678901" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "1380013800" }).valid).toBe(false);
            });
        });

        describe("url 规则", () => {
            const options: ValidateOptions = {
                rules: { field: "url" },
                messages: { "field.url": "URL格式不正确" }
            };

            it("有效URL通过验证", () => {
                expect(Validate.src(options).check({ field: "https://example.com" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "http://localhost:3000" }).valid).toBe(true);
            });

            it("无效URL验证失败", () => {
                expect(Validate.src(options).check({ field: "not-a-url" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "invalid.url" }).valid).toBe(false);
            });
        });

        describe("ip 规则", () => {
            const options: ValidateOptions = {
                rules: { field: "ip" },
                messages: { "field.ip": "IP地址格式不正确" }
            };

            it("IPv4地址验证", () => {
                expect(Validate.src(options).check({ field: "192.168.1.1" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "127.0.0.1" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "300.1.1.1" }).valid).toBe(false);
            });
        });

        describe("regex 规则", () => {
            const options: ValidateOptions = {
                rules: { field: "regex:^[A-Z][a-z]+$" },
                messages: { "field.regex": "格式不正确" }
            };

            it("匹配正则表达式", () => {
                expect(Validate.src(options).check({ field: "Hello" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "World" }).valid).toBe(true);
            });

            it("不匹配正则表达式", () => {
                expect(Validate.src(options).check({ field: "hello" }).valid).toBe(false);
                expect(Validate.src(options).check({ field: "HELLO" }).valid).toBe(false);
            });
        });

        describe("in/notIn 规则", () => {
            it("in规则验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "in:red,green,blue" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "red" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "yellow" }).valid).toBe(false);
            });

            it("notIn规则验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "notIn:admin,root" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "user" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "admin" }).valid).toBe(false);
            });
        });

        describe("数字比较规则", () => {
            it("gt (大于) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "gt:10" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 15 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 10 }).valid).toBe(false);
                expect(Validate.src(options).check({ field: 5 }).valid).toBe(false);
            });

            it("gte (大于等于) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "gte:10" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 15 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 10 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 5 }).valid).toBe(false);
            });

            it("lt (小于) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "lt:10" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 5 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 10 }).valid).toBe(false);
                expect(Validate.src(options).check({ field: 15 }).valid).toBe(false);
            });

            it("lte (小于等于) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "lte:10" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: 5 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 10 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 15 }).valid).toBe(false);
            });
        });

        describe("中文验证规则", () => {
            it("chs (纯中文) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "chs" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "中文" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "中文abc" }).valid).toBe(false);
            });

            it("chsAlpha (中文和字母) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "chsAlpha" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "中文abc" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "中文123" }).valid).toBe(false);
            });

            it("chsAlphaNum (中文、字母和数字) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "chsAlphaNum" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "中文abc123" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "中文abc-123" }).valid).toBe(false);
            });
        });

        describe("字母和数字规则", () => {
            it("alpha (纯字母) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "alpha" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "abc" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "abc123" }).valid).toBe(false);
            });

            it("alphaNum (字母和数字) 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "alphaNum" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: "abc123" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "abc-123" }).valid).toBe(false);
            });
        });

        describe("布尔值规则", () => {
            it("true 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "true" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: true }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "true" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 1 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: false }).valid).toBe(false);
            });

            it("false 规则", () => {
                const options: ValidateOptions = {
                    rules: { field: "false" },
                    messages: {}
                };
                expect(Validate.src(options).check({ field: false }).valid).toBe(true);
                expect(Validate.src(options).check({ field: "false" }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 0 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: true }).valid).toBe(false);
            });
        });

        describe("decimal 规则", () => {
            it("基础decimal验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "decimal:5,2" },
                    messages: {}
                };
                
                // 通过的情况
                expect(Validate.src(options).check({ field: 123.45 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 12.3 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 1.23 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: 12345 }).valid).toBe(true); // 整数
                expect(Validate.src(options).check({ field: 0.01 }).valid).toBe(true);
                
                // 失败的情况
                expect(Validate.src(options).check({ field: 123456 }).valid).toBe(false); // 超过5位
                expect(Validate.src(options).check({ field: 123.456 }).valid).toBe(false); // 超过2位小数
                expect(Validate.src(options).check({ field: 1234.567 }).valid).toBe(false); // 总位数和小数位数都超过
                expect(Validate.src(options).check({ field: "not number" }).valid).toBe(false); // 不是数字
            });

            it("decimal边界测试", () => {
                const options: ValidateOptions = {
                    rules: { field: "decimal:3,1" },
                    messages: {}
                };
                
                // 边界情况
                expect(Validate.src(options).check({ field: 99.9 }).valid).toBe(true); // 3位1位小数
                expect(Validate.src(options).check({ field: 999 }).valid).toBe(true); // 3位整数
                expect(Validate.src(options).check({ field: 9.9 }).valid).toBe(true); // 2位1位小数
                expect(Validate.src(options).check({ field: 0.1 }).valid).toBe(true); // 1位1位小数
                
                // 超出边界
                expect(Validate.src(options).check({ field: 999.9 }).valid).toBe(false); // 4位总数
                expect(Validate.src(options).check({ field: 99.99 }).valid).toBe(false); // 2位小数
                expect(Validate.src(options).check({ field: 1000 }).valid).toBe(false); // 4位整数
            });

            it("decimal负数验证", () => {
                const options: ValidateOptions = {
                    rules: { field: "decimal:4,2" },
                    messages: {}
                };
                
                expect(Validate.src(options).check({ field: -12.34 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: -1.23 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: -1234 }).valid).toBe(true);
                expect(Validate.src(options).check({ field: -12.345 }).valid).toBe(false); // 超过2位小数
                expect(Validate.src(options).check({ field: -12345 }).valid).toBe(false); // 超过4位
            });

            it("decimal默认参数", () => {
                const options: ValidateOptions = {
                    rules: { field: "decimal" }, // 使用默认参数：10位总数，2位小数
                    messages: {}
                };
                
                expect(Validate.src(options).check({ field: 12345678.99 }).valid).toBe(true); // 10位2位小数
                expect(Validate.src(options).check({ field: 1234567890 }).valid).toBe(true); // 10位整数
                expect(Validate.src(options).check({ field: 12345678901 }).valid).toBe(false); // 超过10位
                expect(Validate.src(options).check({ field: 123.456 }).valid).toBe(false); // 超过2位小数
            });
        });
    });

    describe("多字段验证测试", () => {
        const options: ValidateOptions = {
            rules: {
                field1: "required",
                field2: "required",
                field3: "min:5"
            },
            messages: {
                "field1.required": "字段1不能为空",
                "field2.required": "字段2不能为空",
                "field3.min": "字段3长度不能小于5"
            }
        };

        it("单字段验证模式（默认）", () => {
            const result = Validate.src(options).check({
                field1: "", // 第一个错误
                field2: "", // 第二个错误
                field3: "hi" // 第三个错误
            });
            
            expect(result.valid).toBe(false);
            expect(result.field).toBe("field1");
            expect(result.errors?.length).toBe(1);
        });

        it("多字段验证模式", () => {
            const result = Validate.src(options)
                .multi(true)
                .check({
                    field1: "",
                    field2: "",
                    field3: "hi"
                });
            
            expect(result.valid).toBe(false);
            expect(result.errors?.length).toBe(3);
        });
    });

    describe("Zod集成测试", () => {
        it("基于zod的验证更可靠", () => {
            const options: ValidateOptions = {
                rules: {
                    email: "required|email",
                    age: "required|type:number|min:18|max:100",
                    website: "url"
                },
                messages: {}
            };

            // 正确的数据
            expect(Validate.src(options).check({
                email: "test@example.com",
                age: 25,
                website: "https://example.com"
            }).valid).toBe(true);

            // 邮箱格式错误
            expect(Validate.src(options).check({
                email: "invalid-email",
                age: 25,
                website: "https://example.com"
            }).valid).toBe(false);

            // 年龄类型错误
            expect(Validate.src(options).check({
                email: "test@example.com",
                age: "25", // 字符串而不是数字
                website: "https://example.com"
            }).valid).toBe(false);

            // URL格式错误
            expect(Validate.src(options).check({
                email: "test@example.com",
                age: 25,
                website: "not-a-url"
            }).valid).toBe(false);
        });

        it("数字比较验证更精确", () => {
            const options: ValidateOptions = {
                rules: {
                    score: "type:number|gte:0|lte:100",
                    price: "type:number|gt:0"
                },
                messages: {}
            };

            // 边界值测试
            expect(Validate.src(options).check({
                score: 0,    // 边界值：>= 0
                price: 0.01  // > 0
            }).valid).toBe(true);

            expect(Validate.src(options).check({
                score: 100,  // 边界值：<= 100
                price: 99.99
            }).valid).toBe(true);

            // 超出范围
            expect(Validate.src(options).check({
                score: -1,   // < 0
                price: 50
            }).valid).toBe(false);

            expect(Validate.src(options).check({
                score: 101,  // > 100
                price: 50
            }).valid).toBe(false);

            expect(Validate.src(options).check({
                score: 50,
                price: 0     // 不能等于0
            }).valid).toBe(false);
        });

        it("日期验证支持多种格式", () => {
            const options: ValidateOptions = {
                rules: { date: "date" },
                messages: {}
            };

            // Date对象
            expect(Validate.src(options).check({
                date: new Date()
            }).valid).toBe(true);

            // 日期字符串
            expect(Validate.src(options).check({
                date: "2023-12-01"
            }).valid).toBe(true);

            expect(Validate.src(options).check({
                date: "2023/12/01"
            }).valid).toBe(true);

            // 无效日期
            expect(Validate.src(options).check({
                date: "invalid-date"
            }).valid).toBe(false);

            expect(Validate.src(options).check({
                date: "2023-13-01" // 无效月份
            }).valid).toBe(false);
        });
    });

    describe("默认错误消息测试", () => {
        it("不设置messages时使用默认错误消息", () => {
            const options: ValidateOptions = {
                rules: {
                    username: "required|type:string|min:3",
                    email: "required|email",
                    age: "type:number|min:18"
                }
                // 注意：没有设置messages字段
            };

            const result = Validate.src(options).check({
                username: "ab",
                email: "invalid",
                age: "not-a-number"
            });

            expect(result.valid).toBe(false);
            expect(result.error).toBe("username最小值不能小于3");
        });

        it("自定义消息优先于默认消息", () => {
            const options: ValidateOptions = {
                rules: {
                    username: "required|min:3"
                },
                messages: {
                    "username.required": "请输入用户名",
                    "username.min": "用户名至少3个字符"
                }
            };

            const result1 = Validate.src(options).check({
                username: ""
            });
            expect(result1.error).toBe("请输入用户名");

            const result2 = Validate.src(options).check({
                username: "ab"
            });
            expect(result2.error).toBe("用户名至少3个字符");
        });

        it("部分自定义消息与默认消息混用", () => {
            const options: ValidateOptions = {
                rules: {
                    username: "required|type:string|min:3",
                    email: "required|email"
                },
                messages: {
                    "username.required": "用户名是必填的"
                    // 其他错误使用默认消息
                }
            };

            // 测试自定义消息
            const result1 = Validate.src(options).check({
                username: "",
                email: "test@example.com"
            });
            expect(result1.error).toBe("用户名是必填的");

            // 测试默认消息
            const result2 = Validate.src(options).check({
                username: "ab",
                email: "test@example.com"
            });
            expect(result2.error).toBe("username最小值不能小于3");

            const result3 = Validate.src(options).check({
                username: "admin",
                email: "invalid-email"
            });
            expect(result3.error).toBe("email邮箱格式不正确");
        });

        it("测试各种规则的默认消息", () => {
            const options: ValidateOptions = {
                rules: {
                    field1: "required",
                    field2: "type:number",
                    field3: "min:5",
                    field4: "max:10",
                    field5: "email",
                    field6: "mobile",
                    field7: "url",
                    field8: "in:red,green,blue",
                    field9: "gt:10",
                    field10: "alpha"
                }
            };

            const testCases = [
                { data: { field1: "" }, expectedError: "field1不能为空" },
                { data: { field1: "ok", field2: "not-number" }, expectedError: "field2必须是数字类型" },
                { data: { field1: "ok", field2: 1, field3: "abc" }, expectedError: "field3最小值不能小于5" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: "very-long-string" }, expectedError: "field4最大值不能大于10" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: 5, field5: "invalid" }, expectedError: "field5邮箱格式不正确" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: 5, field5: "test@example.com", field6: "123" }, expectedError: "field6手机号格式不正确" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: 5, field5: "test@example.com", field6: "13800138000", field7: "invalid" }, expectedError: "field7URL格式不正确" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: 5, field5: "test@example.com", field6: "13800138000", field7: "https://example.com", field8: "yellow" }, expectedError: "field8必须是以下值之一：red、green、blue" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: 5, field5: "test@example.com", field6: "13800138000", field7: "https://example.com", field8: "red", field9: 5 }, expectedError: "field9必须大于10" },
                { data: { field1: "ok", field2: 1, field3: 10, field4: 5, field5: "test@example.com", field6: "13800138000", field7: "https://example.com", field8: "red", field9: 15, field10: "123" }, expectedError: "field10只能包含字母" }
            ];

            testCases.forEach(({ data, expectedError }, index) => {
                const result = Validate.src(options).check(data);
                expect(result.valid).toBe(false);
                expect(result.error).toBe(expectedError);
            });
        });
    });
});