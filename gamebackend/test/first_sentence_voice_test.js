const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  username: '18176606006',
  password: '123456'
};

// 测试第一句话语音生成功能
async function testFirstSentenceVoice() {
  try {
    console.log('🎵 开始测试第一句话语音生成功能...\n');

    // 1. 用户登录获取token
    console.log('1. 用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/users/login`, TEST_USER);
    
    if (loginResponse.status !== 200) {
      throw new Error(`登录失败: ${loginResponse.status}`);
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token\n');

    // 2. 测试获取故事事件（包含第一句话语音）
    console.log('2. 获取故事事件...');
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

    if (storyResponse.status === 200) {
      const data = storyResponse.data;
      console.log('✅ 故事事件获取成功');
      console.log('事件类型:', data.type);
      console.log('轮次:', data.round);
      console.log('事件ID:', data.event.id);
      console.log('事件标题:', data.event.title);
      console.log('NPC:', data.event.npc);
      console.log('任务:', data.event.task);
      console.log('过渡文本:', data.transition.substring(0, 100) + '...');
      
      if (data.transitionVoiceUrl) {
        console.log('✅ 过渡语音URL:', data.transitionVoiceUrl);
      } else {
        console.log('❌ 过渡语音URL为空');
      }
      
      if (data.plotVoiceUrl) {
        console.log('✅ 剧情语音URL:', data.plotVoiceUrl);
      } else {
        console.log('❌ 剧情语音URL为空');
      }
    } else {
      throw new Error(`获取故事事件失败: ${storyResponse.status}`);
    }

    console.log('\n🎉 第一句话语音生成功能测试完成！');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

// 运行测试
testFirstSentenceVoice();