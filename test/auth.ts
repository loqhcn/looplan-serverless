import { Auth } from "../src/lib/Auth";

const auth = Auth.src();
// 生成token
const token = await auth.createToken('user123', {
    name: '张三',
}, 'admin');
// 验证token
const result = await auth.verifyToken(token, 'admin');
// 检查权限
const hasAccess = auth.checkAccess(['test1'], ['news.add']);
console.log(token, result, hasAccess);