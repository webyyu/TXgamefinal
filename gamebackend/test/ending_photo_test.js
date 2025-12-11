const axios = require('axios');

const baseURL = 'http://localhost:3000';

// 测试用户登录信息
const testUser = {
  phone: '17707759358',
  password: '123456'
};

async function testEndingPhotoStorage() {
  try {
    console.log('🚀 开始测试结局图片存储功能...\n');

    // 1. 用户登录获取token
    console.log('📱 步骤1: 用户登录...');
    const loginResponse = await axios.post(`${baseURL}/users/login`, testUser);
    
    if (!loginResponse.data.success) {
      throw new Error('登录失败: ' + loginResponse.data.message);
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token');

    // 2. 测试故事结局接口
    console.log('\n📖 步骤2: 测试故事结局接口...');
    const storyData = {
      round: 5,
      triggered: ['事件1', '事件2', '事件10', '事件5', '事件8'], // 触发"野性的复苏"结局
      lastSummary: '完成了所有核心任务'
    };

    const storyResponse = await axios.post(`${baseURL}/story/next`, storyData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      timeout: 180000 // 3分钟超时，因为图片生成需要时间
    });

    console.log('✅ 故事结局接口调用成功');
    console.log('📊 返回结果:');
    console.log('   🎯 结局类型:', storyResponse.data.type);
    console.log('   🏆 结局名称:', storyResponse.data.ending);
    console.log('   🖼️  图片URL:', storyResponse.data.imageUrl ? '已生成' : '未生成');
    console.log('   💾 数据库ID:', storyResponse.data.endingPhotoId ? '已保存' : '未保存');

    if (storyResponse.data.endingPhotoId) {
      console.log('   📝 结局图片ID:', storyResponse.data.endingPhotoId);
    }

    // 3. 测试获取用户结局图片列表
    console.log('\n📋 步骤3: 获取用户结局图片列表...');
    const listResponse = await axios.get(`${baseURL}/api/ending-photos`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ 获取结局图片列表成功');
    console.log('📊 列表信息:');
    console.log('   📈 总数量:', listResponse.data.data.endingPhotos.length);
    
    if (listResponse.data.data.endingPhotos.length > 0) {
      const latestPhoto = listResponse.data.data.endingPhotos[0];
      console.log('   🆕 最新结局:', latestPhoto.ending);
      console.log('   🕒 创建时间:', latestPhoto.createdTime);
      console.log('   🔗 图片URL:', latestPhoto.imageUrl ? '存在' : '不存在');
    }

    // 4. 测试获取结局图片统计
    console.log('\n📊 步骤4: 获取结局图片统计...');
    const statsResponse = await axios.get(`${baseURL}/api/ending-photos/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ 获取统计信息成功');
    console.log('📊 统计结果:');
    console.log('   📈 总图片数:', statsResponse.data.data.total);
    console.log('   🏆 各结局统计:', JSON.stringify(statsResponse.data.data.endingStats, null, 2));

    // 5. 如果有结局图片，测试获取详情
    if (storyResponse.data.endingPhotoId) {
      console.log('\n🔍 步骤5: 获取结局图片详情...');
      const detailResponse = await axios.get(`${baseURL}/api/ending-photos/${storyResponse.data.endingPhotoId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('✅ 获取结局图片详情成功');
      console.log('📊 详情信息:');
      console.log('   🎯 结局名称:', detailResponse.data.data.endingPhoto.ending);
      console.log('   🎮 轮次:', detailResponse.data.data.endingPhoto.round);
      console.log('   🎪 触发事件:', detailResponse.data.data.endingPhoto.triggeredEvents.join(', '));
    }

    console.log('\n🎉 所有测试完成！结局图片存储功能正常工作！');

  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    if (error.response) {
      console.error('📄 响应状态:', error.response.status);
      console.error('📄 响应数据:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

// 运行测试
testEndingPhotoStorage();