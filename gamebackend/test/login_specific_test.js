const axios = require('axios');

// 服务器地址
const BASE_URL = 'http://localhost:3000';

// 测试登录指定账号
async function testLogin() {
  console.log('\n===== 测试登录指定账号 =====');
  
  const loginData = {
    phone: '17707759358',
    password: '123456'
  };
  
  try {
    console.log(`发送登录请求到: ${BASE_URL}/users/login`);
    console.log(`请求数据: ${JSON.stringify(loginData)}`);
    
    const response = await axios.post(`${BASE_URL}/users/login`, loginData);
    
    console.log(`响应状态码: ${response.status}`);
    console.log(`响应内容: ${JSON.stringify(response.data, null, 2)}`);
    
    if (response.status === 200 && response.data.success) {
      console.log(`✅ 账号 ${loginData.phone} 登录成功！`);
      console.log(`用户ID: ${response.data.data.user.id}`);
      console.log(`Token: ${response.data.data.token}`);
      return response.data.data.token;
    } else {
      console.log(`❌ 登录失败: ${response.data.message || '未知错误'}`);
      return null;
    }
  } catch (error) {
    console.log('❌ 登录请求失败:');
    if (error.response) {
      // 服务器响应了错误状态码
      console.log(`状态码: ${error.response.status}`);
      console.log(`错误信息: ${JSON.stringify(error.response.data, null, 2)}`);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.log('没有收到服务器响应，请确认服务器是否运行');
    } else {
      // 请求设置时发生错误
      console.log(`错误信息: ${error.message}`);
    }
    return null;
  }
}

// 测试获取当前用户信息
async function testGetCurrentUser(token) {
  console.log('\n===== 测试获取当前用户信息 =====');
  
  if (!token) {
    console.log('❌ 没有有效的token，无法获取用户信息');
    return;
  }
  
  try {
    console.log(`发送请求到: ${BASE_URL}/users/me`);
    
    const response = await axios.get(`${BASE_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log(`响应状态码: ${response.status}`);
    console.log(`响应内容: ${JSON.stringify(response.data, null, 2)}`);
    
    if (response.status === 200 && response.data.success) {
      console.log('✅ 获取用户信息成功！');
    } else {
      console.log(`❌ 获取用户信息失败: ${response.data.message || '未知错误'}`);
    }
  } catch (error) {
    console.log('❌ 获取用户信息请求失败:');
    if (error.response) {
      console.log(`状态码: ${error.response.status}`);
      console.log(`错误信息: ${JSON.stringify(error.response.data, null, 2)}`);
    } else if (error.request) {
      console.log('没有收到服务器响应，请确认服务器是否运行');
    } else {
      console.log(`错误信息: ${error.message}`);
    }
  }
}

// 运行测试
async function runTests() {
  console.log('🚀 开始测试登录指定账号');
  
  // 1. 测试登录
  const token = await testLogin();
  
  // 2. 如果登录成功，测试获取用户信息
  if (token) {
    await testGetCurrentUser(token);
    console.log('\n🎉 测试完成！账号可以正常登录和使用');
  } else {
    console.log('\n⚠️ 登录失败，无法继续测试');
  }
}

// 执行测试
runTests().catch(error => {
  console.error('测试过程中发生未捕获的错误:', error);
});