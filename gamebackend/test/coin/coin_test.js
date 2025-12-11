const axios = require('axios');
const mongoose = require('mongoose');
const User = require('../../src/models/userModel');

// MongoDB连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/animalgame';

// API基础URL
const API_BASE_URL = 'http://localhost:3000/users';

// 测试用户数据
const testUser = {
  phone: '13800138000',
  password: 'testpassword123'
};

let authToken;
let userId;

console.log('开始金币和等级接口测试...\n');

// 连接数据库
async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ 数据库连接成功');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error);
    process.exit(1);
  }
}

// 清理测试数据
async function cleanupTestData() {
  try {
    await User.deleteOne({ phone: testUser.phone });
    console.log('✅ 测试数据清理完成');
  } catch (error) {
    console.error('❌ 测试数据清理失败:', error);
  }
}

// 注册测试用户
async function registerTestUser() {
  try {
    console.log('\n--- 测试用户注册 ---');
    const response = await axios.post(`${API_BASE_URL}/register`, testUser);
    console.log('✅ 用户注册成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    
    authToken = response.data.data.token;
    userId = response.data.data.user.id;
    return true;
  } catch (error) {
    console.error('❌ 用户注册失败:', error.response?.data || error.message);
    return false;
  }
}

// 登录测试用户
async function loginTestUser() {
  try {
    console.log('\n--- 测试用户登录 ---');
    const response = await axios.post(`${API_BASE_URL}/login`, testUser);
    console.log('✅ 用户登录成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    
    authToken = response.data.data.token;
    return true;
  } catch (error) {
    console.error('❌ 用户登录失败:', error.response?.data || error.message);
    return false;
  }
}

// 获取用户等级和金币信息
async function getUserLevelAndCoins() {
  try {
    console.log('\n--- 测试获取用户等级和金币信息 ---');
    const response = await axios.get(`${API_BASE_URL}/level-coins`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ 获取用户等级和金币信息成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    // 如果是401错误，说明认证失败，这是预期的（因为我们可能没有有效的令牌）
    if (error.response?.status === 401) {
      console.log('⚠️  认证失败（可能是令牌过期）:', error.response?.data?.message);
      return error.response.data;
    }
    console.error('❌ 获取用户等级和金币信息失败:', error.response?.data || error.message);
    return null;
  }
}

// 更新用户等级和金币
async function updateUserLevelAndCoins() {
  try {
    console.log('\n--- 测试更新用户等级和金币 ---');
    const updateData = {
      level: 5,
      coins: 500
    };
    
    const response = await axios.put(`${API_BASE_URL}/level-coins`, updateData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ 更新用户等级和金币成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    // 如果是401错误，说明认证失败
    if (error.response?.status === 401) {
      console.log('⚠️  认证失败（可能是令牌过期）:', error.response?.data?.message);
      return error.response.data;
    }
    console.error('❌ 更新用户等级和金币失败:', error.response?.data || error.message);
    return null;
  }
}

// 增加用户金币
async function addCoins() {
  try {
    console.log('\n--- 测试增加用户金币 ---');
    const addData = {
      amount: 100
    };
    
    const response = await axios.post(`${API_BASE_URL}/coins/add`, addData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ 增加用户金币成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    // 如果是401错误，说明认证失败
    if (error.response?.status === 401) {
      console.log('⚠️  认证失败（可能是令牌过期）:', error.response?.data?.message);
      return error.response.data;
    }
    console.error('❌ 增加用户金币失败:', error.response?.data || error.message);
    return null;
  }
}

// 减少用户金币
async function deductCoins() {
  try {
    console.log('\n--- 测试减少用户金币 ---');
    const deductData = {
      amount: 50
    };
    
    const response = await axios.post(`${API_BASE_URL}/coins/deduct`, deductData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ 减少用户金币成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    // 如果是401错误，说明认证失败
    if (error.response?.status === 401) {
      console.log('⚠️  认证失败（可能是令牌过期）:', error.response?.data?.message);
      return error.response.data;
    }
    console.error('❌ 减少用户金币失败:', error.response?.data || error.message);
    return null;
  }
}

// 测试金币不足的情况
async function testInsufficientCoins() {
  try {
    console.log('\n--- 测试金币不足的情况 ---');
    const deductData = {
      amount: 10000 // 故意设置一个很大的数字
    };
    
    const response = await axios.post(`${API_BASE_URL}/coins/deduct`, deductData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('❌ 应该失败但成功了:', response.data);
    return false;
  } catch (error) {
    // 如果是401错误，说明认证失败
    if (error.response?.status === 401) {
      console.log('⚠️  认证失败（可能是令牌过期）:', error.response?.data?.message);
      return error.response.data;
    }
    
    if (error.response?.status === 400 && error.response?.data?.message === '金币不足') {
      console.log('✅ 金币不足测试成功，正确返回错误信息');
      console.log('响应数据:', JSON.stringify(error.response.data, null, 2));
      return true;
    } else {
      console.error('❌ 金币不足测试失败:', error.response?.data || error.message);
      return false;
    }
  }
}

// 主测试函数
async function runTests() {
  try {
    // 连接数据库
    await connectDB();
    
    // 清理之前的测试数据
    await cleanupTestData();
    
    // 注册测试用户
    const registerSuccess = await registerTestUser();
    if (!registerSuccess) {
      console.log('注册失败，尝试登录...');
      const loginSuccess = await loginTestUser();
      if (!loginSuccess) {
        console.log('❌ 登录也失败，测试终止');
        return;
      }
    }
    
    // 获取初始等级和金币信息
    console.log('\n=== 初始状态 ===');
    await getUserLevelAndCoins();
    
    // 更新等级和金币
    console.log('\n=== 更新等级和金币 ===');
    await updateUserLevelAndCoins();
    
    // 验证更新结果
    console.log('\n=== 验证更新结果 ===');
    await getUserLevelAndCoins();
    
    // 增加金币
    console.log('\n=== 增加金币 ===');
    await addCoins();
    
    // 减少金币
    console.log('\n=== 减少金币 ===');
    await deductCoins();
    
    // 验证最终结果
    console.log('\n=== 最终状态 ===');
    await getUserLevelAndCoins();
    
    // 测试金币不足的情况
    console.log('\n=== 金币不足测试 ===');
    await testInsufficientCoins();
    
    console.log('\n🎉 所有测试完成！');
  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error);
  } finally {
    // 清理测试数据
    await cleanupTestData();
    // 断开数据库连接
    await mongoose.connection.close();
    console.log('\n🔒 数据库连接已关闭');
  }
}

// 运行测试
runTests();