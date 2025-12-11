const axios = require('axios');

// 配置
const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  phone: '17707759358',
  password: '123456'
};

// 测试用户描述
const TEST_DESCRIPTION = '这次森林探索让我深深感受到了大自然的神奇与美丽。每一个生命都有其独特的价值，我们应该用心去保护这片绿色的家园。通过这次旅程，我学会了更加珍惜与自然的和谐相处，也明白了生态平衡的重要性。';

async function testConfirmAchievement() {
  try {
    console.log('🚀 开始测试确认并保存成就接口...\n');

    // 1. 用户登录获取token
    console.log('1️⃣ 用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/users/login`, {
      phone: TEST_USER.phone,
      password: TEST_USER.password
    });

    if (!loginResponse.data.success) {
      throw new Error('登录失败: ' + loginResponse.data.message);
    }

    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token');

    // 2. 先获取成就总结卡片（确保有数据）
    console.log('\n2️⃣ 获取成就总结卡片...');
    const summaryResponse = await axios.get(`${BASE_URL}/users/summary-cards`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!summaryResponse.data.success) {
      throw new Error('获取成就总结失败: ' + summaryResponse.data.message);
    }

    console.log('✅ 成就总结卡片获取成功');
    console.log('📊 最高等级卡牌:', summaryResponse.data.data.highestRarityCard.speciesName);
    console.log('🎯 最新结局:', summaryResponse.data.data.latestEndingPhoto.ending);

    // 3. 确认并保存成就
    console.log('\n3️⃣ 确认并保存成就...');
    const confirmResponse = await axios.post(`${BASE_URL}/users/confirm-achievement`, {
      userDescription: TEST_DESCRIPTION,
      round: 6
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!confirmResponse.data.success) {
      throw new Error('确认保存成就失败: ' + confirmResponse.data.message);
    }

    console.log('✅ 成就记录保存成功！');

    console.log('\n📋 保存的数据详情:');
    console.log('🆔 成就记录ID:', confirmResponse.data.data.achievementId);
    console.log('🎮 轮次:', confirmResponse.data.data.round);
    console.log('⏰ 创建时间:', confirmResponse.data.data.createdTime);
    console.log('🃏 最高等级卡牌:', confirmResponse.data.data.highestRarityCard.speciesName, `(${confirmResponse.data.data.highestRarityCard.rarity})`);
    console.log('🎯 最新结局:', confirmResponse.data.data.latestEndingPhoto.ending);
    console.log('💭 用户描述:', confirmResponse.data.data.userDescription);

    console.log('\n🎉 测试完成！成就记录已成功保存到MongoDB数据库中。');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('📄 响应状态:', error.response.status);
      console.error('📄 响应数据:', error.response.data);
    }
  }
}

// 运行测试
testConfirmAchievement();