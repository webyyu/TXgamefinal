const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  username: '18176606006',
  password: '123456'
};

// 测试故事语音合成功能
async function testStoryVoice() {
  try {
    console.log('🎵 开始测试故事语音合成功能...\n');

    // 1. 先尝试注册用户（如果已存在会失败，但不影响测试）
    console.log('1. 注册测试用户...');
    try {
      await axios.post(`${BASE_URL}/users/register`, {
        ...TEST_USER,
        phone: TEST_USER.username
      });
      console.log('✅ 用户注册成功');
    } catch (regError) {
      console.log('ℹ️ 用户可能已存在，继续登录测试');
    }

    // 2. 用户登录获取token
    console.log('2. 用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/users/login`, TEST_USER);
    
    if (loginResponse.status !== 200) {
      throw new Error('登录失败');
    }
    
    console.log('登录响应:', loginResponse.data);
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token:', token ? '有效' : '无效');
    console.log('Token长度:', token ? token.length : 0, '\n');

    // 3. 测试获取第一个故事事件（包含语音）
    console.log('3. 获取第一个故事事件...');
    const storyResponse = await axios.post(
      `${BASE_URL}/story/next`,
      {
        round: 1,
        triggered: [],
        lastSummary: '',
        currentEventId: null,
        choice: null
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (storyResponse.status !== 200) {
      throw new Error('获取故事事件失败');
    }

    const storyData = storyResponse.data;
    console.log('✅ 故事事件获取成功');
    console.log(`事件类型: ${storyData.type}`);
    console.log(`轮次: ${storyData.round}`);
    
    if (storyData.type === 'event') {
      console.log(`事件ID: ${storyData.event.id}`);
      console.log(`事件标题: ${storyData.event.title}`);
      console.log(`NPC: ${storyData.event.npc}`);
      console.log(`任务: ${storyData.event.task}`);
      console.log(`过渡文本: ${storyData.transition.substring(0, 100)}...`);
      
      // 检查语音URL
      if (storyData.transitionVoiceUrl) {
        console.log(`✅ 过渡语音URL: ${storyData.transitionVoiceUrl}`);
      } else {
        console.log('❌ 缺少过渡语音URL');
      }
      
      if (storyData.plotVoiceUrl) {
        console.log(`✅ 剧情语音URL: ${storyData.plotVoiceUrl}`);
      } else {
        console.log('❌ 缺少剧情语音URL');
      }
    }
    
    console.log('\n3. 测试获取结局（包含语音）...');
    
    // 3. 测试获取结局事件（包含语音）
    const endingResponse = await axios.post(
      `${BASE_URL}/story/next`,
      {
        round: 5,
        triggered: ['event1', 'event2', 'event3', 'event4'],
        lastSummary: '玩家完成了多个冒险任务'
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (endingResponse.status !== 200) {
      throw new Error('获取结局失败');
    }

    const endingData = endingResponse.data;
    console.log('✅ 结局获取成功');
    console.log(`结局类型: ${endingData.type}`);
    console.log(`轮次: ${endingData.round}`);
    
    if (endingData.type === 'ending') {
      console.log(`结局名称: ${endingData.ending}`);
      console.log(`结局过渡文本: ${endingData.transition.substring(0, 100)}...`);
      
      // 检查语音URL
      if (endingData.transitionVoiceUrl) {
        console.log(`✅ 结局过渡语音URL: ${endingData.transitionVoiceUrl}`);
      } else {
        console.log('❌ 缺少结局过渡语音URL');
      }
      
      if (endingData.imageUrl) {
        console.log(`✅ 结局图片URL: ${endingData.imageUrl}`);
      }
    }

    console.log('\n🎉 故事语音合成功能测试完成！');
    
    // 测试总结
    console.log('\n📊 测试总结:');
    console.log('- 故事事件生成: ✅');
    console.log('- 过渡文本生成: ✅');
    console.log('- 过渡语音合成: ' + (storyData.transitionVoiceUrl ? '✅' : '❌'));
    console.log('- 剧情语音合成: ' + (storyData.plotVoiceUrl ? '✅' : '❌'));
    console.log('- 结局生成: ✅');
    console.log('- 结局语音合成: ' + (endingData.transitionVoiceUrl ? '✅' : '❌'));

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

// 运行测试
testStoryVoice();