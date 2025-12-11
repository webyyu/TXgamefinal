const axios = require('axios');

class PhotoByUserIdTester {
  constructor() {
    this.baseURL = 'http://localhost:3000';
    this.token = null;
  }

  // 登录获取token
  async login() {
    try {
      const response = await axios.post(`${this.baseURL}/users/login`, {
        phone: '13800138001',
        password: '123456'
      });
      
      if (response.data.success) {
        this.token = response.data.data.token;
        console.log('✅ 登录成功');
        return true;
      } else {
        console.log('❌ 登录失败:', response.data.message);
        return false;
      }
    } catch (error) {
      console.log('❌ 登录请求失败:', error.response?.data?.message || error.message);
      return false;
    }
  }

  // 获取用户列表（用于测试）
  async getUserList() {
    try {
      // 使用用户提供的具体用户ID
      console.log('📝 测试用户ID: 68c9ada65d1153a158540492');
      return '68c9ada65d1153a158540492'; // 用户提供的用户ID
    } catch (error) {
      console.log('❌ 获取用户列表失败:', error.message);
      return null;
    }
  }

  // 测试根据用户ID查看照片接口
  async testGetPhotosByUserId(userId) {
    try {
      console.log(`\n🔍 测试根据用户ID查看照片: ${userId}`);
      
      const response = await axios.get(`${this.baseURL}/api/photos/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`
        },
        params: {
          page: 1,
          limit: 10
        }
      });

      if (response.data.success) {
        console.log('✅ 接口调用成功');
        console.log('📊 返回数据结构:');
        console.log('- 用户ID:', response.data.data.userId);
        console.log('- 用户手机号:', response.data.data.userPhone);
        console.log('- 照片数量:', response.data.data.photos.length);
        console.log('- 总照片数:', response.data.data.userStats.total);
        console.log('- 分页信息:', response.data.data.pagination);
        
        if (response.data.data.photos.length > 0) {
          console.log('📸 第一张照片信息:');
          const firstPhoto = response.data.data.photos[0];
          console.log('  - ID:', firstPhoto.id);
          console.log('  - 稀有度:', firstPhoto.rarity);
          console.log('  - 稀有度信息:', firstPhoto.rarityInfo);
          console.log('  - 用户照片序号:', firstPhoto.userPhotoIndex);
        }
        
        return true;
      } else {
        console.log('❌ 接口返回失败:', response.data.message);
        return false;
      }
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('❌ 请求参数错误:', error.response.data.message);
      } else if (error.response?.status === 404) {
        console.log('❌ 用户不存在:', error.response.data.message);
      } else {
        console.log('❌ 接口请求失败:', error.response?.data?.message || error.message);
      }
      return false;
    }
  }

  // 测试无效用户ID
  async testInvalidUserId() {
    try {
      console.log('\n🔍 测试无效用户ID');
      
      const response = await axios.get(`${this.baseURL}/api/photos/user/invalid_id`, {
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });

      console.log('❌ 应该返回错误，但接口返回成功');
      return false;
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ 正确处理无效用户ID:', error.response.data.message);
        return true;
      } else {
        console.log('❌ 错误处理不正确:', error.response?.data?.message || error.message);
        return false;
      }
    }
  }

  // 测试不存在的用户ID
  async testNonExistentUserId() {
    try {
      console.log('\n🔍 测试不存在的用户ID');
      
      const nonExistentId = '507f1f77bcf86cd799439999'; // 格式正确但不存在的ID
      const response = await axios.get(`${this.baseURL}/api/photos/user/${nonExistentId}`, {
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });

      console.log('❌ 应该返回用户不存在错误，但接口返回成功');
      return false;
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ 正确处理不存在的用户ID:', error.response.data.message);
        return true;
      } else {
        console.log('❌ 错误处理不正确:', error.response?.data?.message || error.message);
        return false;
      }
    }
  }

  // 运行所有测试
  async runAllTests() {
    console.log('🚀 开始测试根据用户ID查看照片接口\n');

    // 1. 登录
    const loginSuccess = await this.login();
    if (!loginSuccess) {
      console.log('❌ 登录失败，无法继续测试');
      return;
    }

    // 2. 获取测试用户ID
    const testUserId = await this.getUserList();
    if (!testUserId) {
      console.log('❌ 无法获取测试用户ID');
      return;
    }

    // 3. 测试正常情况
    await this.testGetPhotosByUserId(testUserId);

    // 4. 测试无效用户ID
    await this.testInvalidUserId();

    // 5. 测试不存在的用户ID
    await this.testNonExistentUserId();

    console.log('\n✨ 测试完成');
  }
}

// 运行测试
const tester = new PhotoByUserIdTester();
tester.runAllTests().catch(console.error);