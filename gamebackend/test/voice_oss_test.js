const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testVoiceOSSUpload() {
  try {
    console.log('🧪 开始测试语音OSS上传功能...');
    
    // 1. 用户注册（如果不存在）
    console.log('1. 用户注册...');
    try {
      await axios.post(`${BASE_URL}/users/register`, {
        username: '18176606006',
        password: '123456',
        phone: '18176606006'
      });
      console.log('✅ 用户注册成功');
    } catch (regErr) {
      console.log('ℹ️ 用户可能已存在，继续登录...');
    }
    
    // 2. 用户登录
    console.log('2. 用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/users/login`, {
      username: '18176606006',
      password: '123456'
    });
    
    const token = loginResponse.data.data.token;
    console.log(`✅ 登录成功，获取token: ${token ? '有效' : '无效'} (长度: ${token ? token.length : 0})`);
    
    // 3. 调用故事接口，检查语音URL
    console.log('3. 调用故事接口...');
    const storyResponse = await axios.post(`${BASE_URL}/story/next`, {
      round: 1,
      triggered: [],
      lastSummary: ''
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const { transitionVoiceUrl, plotVoiceUrl } = storyResponse.data;
    
    console.log('📊 语音URL检查结果:');
    console.log(`   过渡语音URL: ${transitionVoiceUrl || 'null'}`);
    console.log(`   剧情语音URL: ${plotVoiceUrl || 'null'}`);
    
    // 4. 检查URL是否为OSS链接
    if (transitionVoiceUrl) {
      const isOSSUrl = transitionVoiceUrl.includes('aliyuncs.com') || transitionVoiceUrl.includes('oss-');
      console.log(`   过渡语音是否为OSS链接: ${isOSSUrl ? '✅ 是' : '❌ 否'}`);
      
      if (isOSSUrl) {
        // 测试OSS链接是否可访问
        try {
          const response = await axios.head(transitionVoiceUrl);
          console.log(`   过渡语音OSS链接可访问性: ✅ 可访问 (状态码: ${response.status})`);
        } catch (err) {
          console.log(`   过渡语音OSS链接可访问性: ❌ 不可访问 (${err.message})`);
        }
      }
    }
    
    if (plotVoiceUrl) {
      const isOSSUrl = plotVoiceUrl.includes('aliyuncs.com') || plotVoiceUrl.includes('oss-');
      console.log(`   剧情语音是否为OSS链接: ${isOSSUrl ? '✅ 是' : '❌ 否'}`);
      
      if (isOSSUrl) {
        // 测试OSS链接是否可访问
        try {
          const response = await axios.head(plotVoiceUrl);
          console.log(`   剧情语音OSS链接可访问性: ✅ 可访问 (状态码: ${response.status})`);
        } catch (err) {
          console.log(`   剧情语音OSS链接可访问性: ❌ 不可访问 (${err.message})`);
        }
      }
    }
    
    console.log('🎉 语音OSS上传功能测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.response?.data || error.message);
  }
}

testVoiceOSSUpload();