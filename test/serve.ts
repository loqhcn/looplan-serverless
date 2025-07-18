import { serve } from "bun";
import fs from "fs";
serve({
  port: 6001,
  async fetch(req) {

    // 读取请求的函数名
    const functionName = req.url.split("/").pop();
    console.log(functionName);
    // 读取函数文件

    return new Response("Hello from Bun111");
  },
});

console.log("Server is running on port 6001");
