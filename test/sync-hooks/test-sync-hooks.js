import { AsyncLocalStorage } from "node:async_hooks";

const als = new AsyncLocalStorage();

function logWithContext(label) {
  console.log(label, "=>", als.getStore());
}

// async function asyncWork(name) {
//   logWithContext(`${name}-start`);
//   await new Promise((r) => setTimeout(r, 100));
//   logWithContext(`${name}-after-timeout`);
// }

// als.run({ traceId: "AAA" }, async () => {
//   logWithContext("任务A init");
//   await asyncWork("任务A");
//   logWithContext("任务A done");
// });

const ret =  als.run({ traceId: "BBB" },  () => {
  logWithContext("任务B init");
  // await asyncWork("任务B");
  // logWithContext("任务B done");
  return 123;
});

console.log("### 直接获取", als.getStore());
console.log("### 任务B 返回值", ret);
