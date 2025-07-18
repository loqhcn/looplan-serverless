// 测试自定义异常
import { LooplanException } from '../src/lib/LooplanException';

// 测试基本使用
try {
  throw new LooplanException('测试异常', 100, {
    data: '测试数据',
    items: ['item1', 'item2', 'item3'],
  });
} catch (error) {
  if (error instanceof LooplanException) {
    console.log('异常名称:', error.name);
    console.log('异常消息:', error.message);
    console.log('异常代码:', error.getCode());
    console.log('异常数据:', error.getData());
  }
}

// 测试不同形式的数据
function testFunction() {
  const userInfo = {
    id: 1001,
    name: '张三',
    role: 'admin'
  };
  
  try {
    // 类似PHP例子中的使用方式
    throw new LooplanException('开发错误', 0, {
      data: userInfo,
      items: ['a', 'b', 'c'],
    });
  } catch (error) {
    if (error instanceof LooplanException) {
      console.log('捕获到异常:', error.message);
      console.log('异常数据:', JSON.stringify(error.getData(), null, 2));
    }
  }
}

testFunction();