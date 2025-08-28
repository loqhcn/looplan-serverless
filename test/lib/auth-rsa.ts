import { createApp } from "../../src/core/App";
import path from "path";
import { Config } from "../../src/index";
import { Auth } from "../../src/lib";


const config = {
    type:'jwt',
    authOption:{
        alg:'RS256',
        keyData:{
            // 注意：这里应该是privateKey用于签名，publicKey用于验证
            privateKey:`-----BEGIN PRIVATE KEY-----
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
ALtWDxrr+vZ3+N6dizlbPK2DFLPpys4=
-----END PRIVATE KEY-----`,
            publicKey:`-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEArF3/AVZAQie8Hs2OjLun
AyrQa6UPoNO98URxwb5nxKyVpM1GkLVj5UZPoB5u6mayWBhEUZft2Nhe47jxSCFh
O9oFWQ44JrkMjbWg+Fx66xNh30xvYF1GqKTYKR/e/ysQixhIrlFQ883tRU5wGsft
LUU58Jrg5rJF9O4LmvzmaJvUBGIMWJ6vGiasPJT86A9XjdS9z319zoO3Bl8RAYaX
opSVV8I/0bjQowE9vZYKqlC6Q64FoboQIoFDU/RlCwpxLL3SgmxgOLXkGxVCV2h6
eDOmTwTEaJlHSx3anCa2S8P4F1rGmFg87KKakzt68bSuaOd6/eKmAuQep+GI+1kc
pBjkyEbv02eRAL0ek5As74hU5SxKbwgYofffI9xbqayAvwdS3g70h2JhGUKI/LZO
hEtmYjcB27fCTptQtWVR9Hs4JNxtepSII7jC37eBfG3ur4+T5hRujFuykRq+ShSi
aUP8Xziax6oywoanB6+k9tmB41cV5CezxtIREhccLoUzXMIfDS7BnjPM3GcWPT6J
H5PKF7FGuVFpVlZMhIiDLeLToxns4FtRst+H6Y8mvBzKKP8jlzSw3B2PUtQTCUTm
onoeyGbs82FXmi36wMGMZK84m0czL27SZcFDCH4q1lhw5/tI/VK7pHSY62LBoNKv
TLZQh6Kkd5wlRXHOeriG4UsCAwEAAQ==
-----END PUBLIC KEY-----`
        }
    },
    expiresIn:'30d'
}

// 测试RS256算法
async function testRSA() {
    console.log('=== 测试RSA算法支持 ===');
    
    // 创建Auth实例并配置RSA
    const auth = Auth.src().config(config);
    
    try {
        // 测试创建token
        console.log('1. 测试创建token...');
        const token = await auth.createToken('user123', { name: 'test user', role: 'admin' }, 'user');
        console.log('Token创建成功:', token ? '✓' : '✗');
        
        if (!token) {
            console.error('Token创建失败');
            return;
        }
        
        console.log('Token:', token);


        // 测试验证token
        console.log('\n2. 测试验证token...');
        const result = await auth.verifyToken(token, 'user');
        console.log('Token验证结果:', result.valid ? '✓' : '✗');
        console.log('验证状态:', result.verifyStatus);
        console.log('验证消息:', result.message);
        
        if (result.valid) {
            console.log('用户ID:', result.userId);
            console.log('场景:', result.scene);
            console.log('数据:', result.data);
        }
        
        // 测试错误的场景
        console.log('\n3. 测试错误场景验证...');
        const wrongSceneResult = await auth.verifyToken(token, 'admin');
        console.log('错误场景验证结果:', wrongSceneResult.valid ? '✗' : '✓');
        console.log('错误场景消息:', wrongSceneResult.message);
        
        // 测试Bearer格式
        console.log('\n4. 测试Bearer格式...');
        const bearerResult = await auth.verifyToken(`Bearer ${token}`, 'user');
        console.log('Bearer格式验证结果:', bearerResult.valid ? '✓' : '✗');
        
        console.log('\n=== RSA算法测试完成 ===');
        
    } catch (error) {
        console.error('测试过程中发生错误:', error);
    }
}

// 运行测试
testRSA();
