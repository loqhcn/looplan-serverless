import { z } from "zod/v4";

// const testIp = z.ipv4().parse("192.168.1.1");
// console.log(testIp);

// const obj = z.object({
//     username: z.string().min(3).max(20),
//     password: z.string().min(6).max(20).optional(),
//     nickname: z.string().min(3).max(20),
// });

// console.log(obj.parse({
//     username: "123456",
//     nickname: "123456",
// }));


const schema = z.any().check((ctx) => {
    let data = ctx.value;
    if (data.start >= data.end) {
        ctx.issues.push({
            code: 'custom',
            message: 'start 必须小于 end',
            input: data,
            path: ['start'],
        });
    }
});


