const axios = require('axios');

// 配置
const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  phone: '17707759358',
  password: '123456'
};

// 测试获取用户成就总结卡片接口
async function testGetSummaryCards() {
  try {
    console.log('\n===== 测试获取用户成就总结卡片接口 =====');
    
    // 1. 先登录获取token
    console.log('1. 用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/users/login`, {
      phone: TEST_USER.phone,
      password: TEST_USER.password
    });
    
    if (!loginResponse.data.success) {
      console.error('❌ 登录失败:', loginResponse.data.message);
      return;
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token');
    
    // 2. 调用获取成就总结卡片接口
    console.log('\n2. 获取成就总结卡片...');
    const summaryResponse = await axios.get(`${BASE_URL}/users/summary-cards`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('📊 接口响应状态:', summaryResponse.status);
    console.log('📊 接口响应数据:');
    console.log(JSON.stringify(summaryResponse.data, null, 2));
    
    if (summaryResponse.data.success) {
      console.log('\n✅ 成就总结卡片获取成功!');
      
      const { highestRarityCard, latestEndingPhoto } = summaryResponse.data.data;
      
      if (highestRarityCard) {
        console.log(`🎴 最高等级卡牌: ${highestRarityCard.rarity} - ${highestRarityCard.speciesName}`);
        console.log(`📷 卡牌图片URL: ${highestRarityCard.imageUrl}`);
      } else {
        console.log('🎴 暂无卡牌数据');
      }
      
      if (latestEndingPhoto) {
        console.log(`🏆 最新结局: ${latestEndingPhoto.ending}`);
        console.log(`📷 结局图片URL: ${latestEndingPhoto.imageUrl}`);
      } else {
        console.log('🏆 暂无结局图片数据');
      }
      
    } else {
      console.error('❌ 获取成就总结卡片失败:', summaryResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ 测试过程中发生错误:');
    if (error.response) {
      console.error('状态码:', error.response.status);
      console.error('错误信息:', error.response.data);
    } else {
      console.error('错误详情:', error.message);
    }
  }
}

// 运行测试
testGetSummaryCards();