const axios = require('axios');

// 测试故事生成接口的内容格式
async function testStoryFormat() {
  const baseURL = 'http://localhost:3000';
  
  try {
    // 测试用户登录获取token
    console.log('正在登录获取token...');
    const loginResponse = await axios.post(`${baseURL}/users/login`, {
      phone: '17707759358',
      password: '123456'
    });
    
    const token = loginResponse.data.data.token;
    console.log('登录成功，获取到token');
    
    // 测试故事生成接口
    console.log('\n正在测试故事生成接口...');
    const storyResponse = await axios.post(`${baseURL}/story/next`, {
      round: 1,
      triggered: [],
      lastSummary: ''
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const storyData = storyResponse.data;
    console.log('\n=== 故事生成接口测试结果 ===');
    console.log('状态码:', storyResponse.status);
    console.log('响应数据:', JSON.stringify(storyData, null, 2));
    
    // 检查内容长度
    if (storyData.story) {
      console.log('\n=== 内容长度检查 ===');
      console.log('故事内容长度:', storyData.story.length, '字符');
      console.log('故事内容:', storyData.story);
      
      if (storyData.story.length > 50) {
        console.log('❌ 故事内容超过50字限制');
      } else {
        console.log('✅ 故事内容符合50字限制');
      }
    }
    
    if (storyData.task) {
      console.log('任务内容长度:', storyData.task.length, '字符');
      console.log('任务内容:', storyData.task);
      
      if (storyData.task.length > 50) {
        console.log('❌ 任务内容超过50字限制');
      } else {
        console.log('✅ 任务内容符合50字限制');
      }
    }
    
    if (storyData.choices && storyData.choices.length > 0) {
      console.log('\n=== 选项格式检查 ===');
      storyData.choices.forEach((choice, index) => {
        console.log(`选项${index + 1}长度:`, choice.length, '字符');
        console.log(`选项${index + 1}内容:`, choice);
        
        if (choice.length > 50) {
          console.log(`❌ 选项${index + 1}超过50字限制`);
        } else {
          console.log(`✅ 选项${index + 1}符合50字限制`);
        }
        
        // 检查是否包含选项A/B标识
        if (choice.includes('选项A') || choice.includes('选项B') || choice.includes('【') || choice.includes('】')) {
          console.log(`❌ 选项${index + 1}仍包含标识符号`);
        } else {
          console.log(`✅ 选项${index + 1}已移除标识符号`);
        }
      });
    }
    
  } catch (error) {
    console.error('测试失败:', error.response?.data || error.message);
    
    // 如果是认证错误，尝试注册用户
    if (error.response?.status === 401 || error.response?.status === 404) {
      console.log('\n尝试注册测试用户...');
      try {
        await axios.post(`${baseURL}/users/register`, {
          username: 'testuser',
          password: 'testpass',
          email: 'test@example.com'
        });
        console.log('用户注册成功，请重新运行测试');
      } catch (regError) {
        console.error('用户注册失败:', regError.response?.data || regError.message);
      }
    }
  }
}

// 运行测试
testStoryFormat();