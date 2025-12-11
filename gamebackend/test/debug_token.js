const axios = require('axios');
const jwt = require('jsonwebtoken');

const baseURL = 'http://localhost:3000';

async function debugToken() {
  try {
    console.log('🔍 开始调试token问题...');
    
    // 1. 登录获取token
    console.log('\n📱 步骤1: 用户登录...');
    const loginResponse = await axios.post(`${baseURL}/users/login`, {
      phone: '17707759358',
      password: '123456'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功');
    console.log('🔑 Token:', token);
    
    // 2. 解码token查看内容
    console.log('\n🔍 步骤2: 解码token...');
    try {
      const decoded = jwt.decode(token);
      console.log('📄 Token内容:', decoded);
      
      // 验证token
      const verified = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-for-animalgame-2024');
      console.log('✅ Token验证成功:', verified);
    } catch (error) {
      console.log('❌ Token验证失败:', error.message);
    }
    
    // 3. 测试认证接口
    console.log('\n🔐 步骤3: 测试认证接口...');
    try {
      const authResponse = await axios.get(`${baseURL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ 认证接口测试成功');
      console.log('👤 用户信息:', authResponse.data.data.user);
    } catch (error) {
      console.log('❌ 认证接口测试失败:', error.response?.status, error.response?.data);
    }
    
    // 4. 测试故事接口
    console.log('\n📖 步骤4: 测试故事接口认证...');
    try {
      const storyResponse = await axios.post(`${baseURL}/story/next`, {
        round: 1,
        triggered: [],
        lastSummary: 'test'
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ 故事接口认证成功');
    } catch (error) {
      console.log('❌ 故事接口认证失败:', error.response?.status, error.response?.data);
      console.log('📄 错误详情:', error.message);
    }
    
  } catch (error) {
    console.error('❌ 调试过程出错:', error.message);
    if (error.response) {
      console.error('📄 响应状态:', error.response.status);
      console.error('📄 响应数据:', error.response.data);
    }
  }
}

debugToken();