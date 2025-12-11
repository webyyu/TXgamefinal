const axios = require('axios');

// 配置
const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  phone: '17707759358',
  password: '123456'
};

// 测试Achievement接口
async function testAchievementAPIs() {
  try {
    console.log('\n===== 测试Achievement接口 =====');
    
    // 1. 先登录获取token
    console.log('1️⃣ 用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      phone: TEST_USER.phone,
      password: TEST_USER.password
    });
    
    if (!loginResponse.data.success) {
      console.error('❌ 登录失败:', loginResponse.data.message);
      return;
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token');
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // 2. 测试获取成就列表接口（公开查看）
    console.log('\n2️⃣ 测试获取成就列表（公开查看）...');
    try {
      const achievementsResponse = await axios.get(`${BASE_URL}/api/achievements`, {
        headers,
        params: {
          page: 1,
          limit: 5
        }
      });
      
      console.log('📊 成就列表响应状态:', achievementsResponse.status);
      console.log('📊 成就列表数据:');
      console.log(JSON.stringify(achievementsResponse.data, null, 2));
      
      if (achievementsResponse.data.success) {
        console.log('✅ 获取成就列表成功!');
        const { achievements, pagination, queryInfo } = achievementsResponse.data.data;
        console.log(`📋 共找到 ${achievements.length} 条成就记录`);
        console.log(`📄 分页信息: 第${pagination.currentPage}页，共${pagination.totalPages}页，总计${pagination.totalItems}条`);
        console.log(`📊 查询信息: 公开查看=${queryInfo.isPublicView}, 目标用户=${queryInfo.targetUserId}`);
        
        // 测试只查看自己的成就
        console.log('\n2.1️⃣ 测试只查看自己的成就...');
        try {
          const myOnlyResponse = await axios.get(`${BASE_URL}/api/achievements`, {
            headers,
            params: {
              myOnly: true,
              page: 1,
              limit: 5
            }
          });
          
          if (myOnlyResponse.data.success) {
            console.log('✅ 获取我的成就列表成功!');
            const { queryInfo: myQueryInfo } = myOnlyResponse.data.data;
            console.log(`📊 查询信息: 公开查看=${myQueryInfo.isPublicView}, 目标用户=${myQueryInfo.targetUserId}`);
          }
        } catch (error) {
          console.log('ℹ️ 获取我的成就列表:', error.response?.data?.message || '可能还没有成就记录');
        }
        
        // 如果有成就记录，测试获取单个成就详情
        if (achievements.length > 0) {
          const firstAchievement = achievements[0];
          console.log(`\n3️⃣ 测试获取成就详情（公开查看） (ID: ${firstAchievement._id})...`);
          
          const achievementDetailResponse = await axios.get(`${BASE_URL}/api/achievements/${firstAchievement._id}`, {
            headers
          });
          
          console.log('📊 成就详情响应状态:', achievementDetailResponse.status);
          console.log('📊 成就详情数据:');
          console.log(JSON.stringify(achievementDetailResponse.data, null, 2));
          
          if (achievementDetailResponse.data.success) {
            console.log('✅ 获取成就详情成功!');
            console.log(`📊 是否为自己的成就: ${achievementDetailResponse.data.data.isOwnAchievement}`);
          }
        }
      }
    } catch (error) {
      console.log('ℹ️ 获取成就列表:', error.response?.data?.message || '可能还没有成就记录');
    }

    // 4. 测试获取成就统计信息（公开查看）
    console.log('\n4️⃣ 测试获取成就统计信息（公开查看）...');
    try {
      const statsResponse = await axios.get(`${BASE_URL}/api/achievements/stats`, {
        headers
      });
      
      console.log('📊 统计信息响应状态:', statsResponse.status);
      console.log('📊 统计信息数据:');
      console.log(JSON.stringify(statsResponse.data, null, 2));
      
      if (statsResponse.data.success) {
        console.log('✅ 获取成就统计信息成功!');
        console.log(`📊 查询信息: 公开查看=${statsResponse.data.data.queryInfo.isPublicView}, 目标用户=${statsResponse.data.data.queryInfo.targetUserId}`);
        console.log(`📈 总成就数: ${statsResponse.data.data.totalAchievements}, 涉及用户数: ${statsResponse.data.data.uniqueUsersCount}`);
        
        // 测试只查看自己的统计
        console.log('\n4.1️⃣ 测试只查看自己的统计...');
        try {
          const myStatsResponse = await axios.get(`${BASE_URL}/api/achievements/stats`, {
            headers,
            params: {
              myOnly: true
            }
          });

          if (myStatsResponse.data.success) {
            console.log('✅ 获取我的统计信息成功!');
            console.log(`📊 查询信息: 公开查看=${myStatsResponse.data.data.queryInfo.isPublicView}, 目标用户=${myStatsResponse.data.data.queryInfo.targetUserId}`);
          }
        } catch (error) {
          console.log('ℹ️ 获取我的统计信息:', error.response?.data?.message || '可能还没有成就记录');
        }
      }
    } catch (error) {
      console.log('ℹ️ 获取统计信息:', error.response?.data?.message || '可能还没有成就记录');
    }

    // 5. 测试按轮次筛选
    console.log('\n5️⃣ 测试按轮次筛选成就...');
    try {
      const filteredResponse = await axios.get(`${BASE_URL}/api/achievements`, {
        headers,
        params: {
          round: 6,
          page: 1,
          limit: 10
        }
      });
      
      console.log('📊 筛选结果响应状态:', filteredResponse.status);
      if (filteredResponse.data.success) {
        const { achievements } = filteredResponse.data.data;
        console.log(`✅ 轮次6的成就记录: ${achievements.length} 条`);
      }
    } catch (error) {
      console.log('ℹ️ 按轮次筛选:', error.response?.data?.message || '该轮次可能没有成就记录');
    }

    // 6. 测试参数验证
    console.log('\n6️⃣ 测试参数验证...');
    try {
      const invalidResponse = await axios.get(`${BASE_URL}/api/achievements`, {
        headers,
        params: {
          page: 0,  // 无效页码
          limit: 100  // 超出限制
        }
      });
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ 参数验证正常工作:', error.response.data.message);
      }
    }

    // 7. 测试无效ID
    console.log('\n7️⃣ 测试无效成就ID...');
    try {
      const invalidIdResponse = await axios.get(`${BASE_URL}/api/achievements/invalid_id`, {
        headers
      });
    } catch (error) {
      if (error.response?.status === 404 || error.response?.status === 500) {
        console.log('✅ 无效ID处理正常:', error.response.data.message);
      }
    }

    console.log('\n🎉 Achievement接口测试完成！');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('📄 响应状态:', error.response.status);
      console.error('📄 响应数据:', error.response.data);
    }
  }
}

// 运行测试
testAchievementAPIs();