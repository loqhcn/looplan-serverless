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


const userSchema = Validate.src(UserLoginValidate).getZodSchema();
// let res = userSchema.safeParse({
//     username: "admin",
//     password: "123",
//     nickname: "12",
// })

// console.log(res.success);

// let res = Validate.src(UserLoginValidate).multi(true).check({
//     username: "admin",
//     password: 123,
//     nickname: 12312,
// });
// console.log("== 测试结果 ==");
// console.log(res);
