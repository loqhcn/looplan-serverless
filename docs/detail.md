[TOC]

looplan-serverless 介绍

## 优势

- 基于bun运行，启动速度快, 并发能力强
- bun`内置typescript支持`和`自动化测试`, 无需额外配置
- 基于typescript开发,前后端可共用类型文件, 可维护性高

## 性能对比

与其它`解释型语言`框架对比, 性能如下

| 语言 / 框架         | QPS（Hello World） | 特点              |
| --------------- | ---------------- | --------------- |
| **Bun HTTP**    | 200k\~400k       | JS/TS 原生，高性能运行时 |
| Node.js Fastify | 100k\~150k       | 轻量、高性能框架        |
| Python FastAPI  | 20k\~30k         | 异步原生，类型安全       |
| PHP Swoole      | 20k\~50k         | 异步协程，PHP-FPM 替代 |
| Ruby Falcon     | 10k\~20k         | 异步/轻量           |
| Django / Flask  | 2k\~10k          | 全栈/微框架          |



## 对比其它开发框架