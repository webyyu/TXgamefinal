const axios = require('axios');

// 服务器地址
const BASE_URL = 'http://localhost:3000';

// 注册指定账号
async function registerSpecificAccount() {
  console.log('\n===== 注册指定账号 =====');
  
  const registerData = {
    phone: '17707759358',
    password: '123456',
    confirmPassword: '123456'
  };
  
  try {
    console.log(`发送注册请求到: ${BASE_URL}/users/register`);
    console.log(`请求数据: ${JSON.stringify(registerData)}`);
    
    const response = await axios.post(`${BASE_URL}/users/register`, registerData);
    
    console.log(`响应状态码: ${response.status}`);
    console.log(`响应内容: ${JSON.stringify(response.data, null, 2)}`);
    
    if (response.status === 201 && response.data.success) {
      console.log(`✅ 账号 ${registerData.phone} 注册成功！`);
      console.log(`用户ID: ${response.data.data.user.id}`);
      console.log(`Token: ${response.data.data.token}`);
      return true;
    } else {
      console.log(`❌ 注册失败: ${response.data.message || '未知错误'}`);
      return false;
    }
  } catch (error) {
    console.log('❌ 注册请求失败:');
    if (error.response) {
      // 服务器响应了错误状态码
      console.log(`状态码: ${error.response.status}`);
      console.log(`错误信息: ${JSON.stringify(error.response.data, null, 2)}`);
      
      // 如果是因为账号已存在而失败，我们认为这是可接受的
      if (error.response.status === 400 && 
          error.response.data.message && 
          error.response.data.message.includes('已被注册')) {
        console.log('⚠️ 账号已存在，可以直接使用');
        return true;
      }
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.log('没有收到服务器响应，请确认服务器是否运行');
    } else {
      // 请求设置时发生错误
      console.log(`错误信息: ${error.message}`);
    }
    return false;
  }
}

// 测试登录
async function testLogin() {
  console.log('\n===== 测试登录 =====');
  
  const loginData = {
    phone: '17707759358',
    password: '123456'
  };
  
  try {
    console.log(`发送登录请求到: ${BASE_URL}/users/login`);
    
    const response = await axios.post(`${BASE_URL}/users/login`, loginData);
    
    console.log(`响应状态码: ${response.status}`);
    console.log(`响应内容: ${JSON.stringify(response.data, null, 2)}`);
    
    if (response.status === 200 && response.data.success) {
      console.log(`✅ 账号 ${loginData.phone} 登录成功！`);
      return true;
    } else {
      console.log(`❌ 登录失败: ${response.data.message || '未知错误'}`);
      return false;
    }
  } catch (error) {
    console.log('❌ 登录请求失败:');
    if (error.response) {
      console.log(`状态码: ${error.response.status}`);
      console.log(`错误信息: ${JSON.stringify(error.response.data, null, 2)}`);
    } else if (error.request) {
      console.log('没有收到服务器响应，请确认服务器是否运行');
    } else {
      console.log(`错误信息: ${error.message}`);
    }
    return false;
  }
}

// 运行脚本
async function run() {
  console.log('🚀 开始注册指定账号');
  
  // 1. 注册账号
  const registerResult = await registerSpecificAccount();
  
  // 2. 如果注册成功或账号已存在，测试登录
  if (registerResult) {
    const loginResult = await testLogin();
    if (loginResult) {
      console.log('\n🎉 账号已成功注册并可以正常登录！');
    } else {
      console.log('\n⚠️ 账号注册可能成功，但登录失败，请检查');
    }
  } else {
    console.log('\n⚠️ 账号注册失败，请检查错误信息');
  }
}

// 执行脚本
run().catch(error => {
  console.error('脚本执行过程中发生未捕获的错误:', error);
});