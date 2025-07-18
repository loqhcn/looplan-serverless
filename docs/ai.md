当前项目使用bun, 需要实现一个serverless的功能, 类似unicloud的云函数

/space目录是用于开发云函数的能力, 后面最终运行不在当前项目

- 文件/test/serve.ts用于创建一个服务, 接收访问
- 访问后, 读取访问的方法, 例如test-func/test-func1
- 通过http的方式, 访问
- space/test-func/gateway.ts接收命令行访问, 调用云函数, 返回结果