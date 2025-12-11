const axios = require('axios');

const baseURL = 'http://localhost:3000';

async function testSimpleEnding() {
  try {
    console.log('🚀 开始简化的结局测试...\n');

    // 1. 用户登录获取token
    console.log('📱 步骤1: 用户登录...');
    const loginResponse = await axios.post(`${baseURL}/users/login`, {
      phone: '17707759358',
      password: '123456'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功');

    // 2. 测试故事结局接口（轮次1，不生成图片）
    console.log('\n📖 步骤2: 测试轮次1（不生成图片）...');
    const storyData1 = {
      round: 1,
      triggered: ['事件1'],
      lastSummary: '开始探索'
    };

    const storyResponse1 = await axios.post(`${baseURL}/story/next`, storyData1, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ 轮次1调用成功');
    console.log('📊 返回结果:');
    console.log('   🎯 类型:', storyResponse1.data.type);
    console.log('   🎮 轮次:', storyResponse1.data.round);
    console.log('   📝 事件:', storyResponse1.data.event || '无');

    // 3. 测试故事结局接口（轮次5，生成图片）
    console.log('\n📖 步骤3: 测试轮次5（生成结局图片）...');
    const storyData5 = {
      round: 5,
      triggered: ['事件1', '事件2', '事件10', '事件5', '事件8'],
      lastSummary: '完成了所有核心任务'
    };

    console.log('⏳ 正在生成结局图片，请稍候...');
    const storyResponse5 = await axios.post(`${baseURL}/story/next`, storyData5, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      timeout: 180000 // 3分钟超时
    });

    console.log('✅ 轮次5调用成功');
    console.log('📊 返回结果:');
    console.log('   🎯 类型:', storyResponse5.data.type);
    console.log('   🏆 结局名称:', storyResponse5.data.ending);
    console.log('   🖼️  图片URL:', storyResponse5.data.imageUrl ? '已生成' : '未生成');
    console.log('   💾 数据库ID:', storyResponse5.data.endingPhotoId ? '已保存' : '未保存');

    if (storyResponse5.data.imageUrl) {
      console.log('   🔗 图片链接:', storyResponse5.data.imageUrl);
    }

    if (storyResponse5.data.endingPhotoId) {
      console.log('   📝 结局图片ID:', storyResponse5.data.endingPhotoId);
    }

    console.log('\n🎉 测试完成！');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('📄 响应状态:', error.response.status);
      console.error('📄 响应数据:', error.response.data);
    }
  }
}

testSimpleEnding();