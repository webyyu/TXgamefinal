const { createDashScopeImageTask, pollDashScopeTask } = require('../src/utils/storyUtils');

async function testImageGeneration() {
  try {
    console.log('🎨 开始测试图片生成功能...\n');

    // 检查API密钥
    console.log('🔑 检查API密钥...');
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) {
      console.error('❌ 未配置 DASHSCOPE_API_KEY');
      return;
    }
    console.log('✅ API密钥已配置:', apiKey.substring(0, 10) + '...');

    // 测试图片生成
    console.log('\n🖼️  开始生成测试图片...');
    const prompt = '卡通风格，儿童绘本插画风格，竖向构图，森林动植物风景图。茂密的古老森林，参天大树环绕，各种小动物和谐共处，蝴蝶飞舞，花朵盛开，阳光透过树叶洒下斑驳光影，展现完美的生态平衡。要求：只包含动物和植物，不要出现人物或建筑物，色彩温暖明亮，适合儿童观看，画面充满生机和童趣。';
    
    console.log('📝 图片描述:', prompt);
    console.log('⏳ 创建图片生成任务...');

    const { taskId } = await createDashScopeImageTask(prompt, { 
      size: '1024*1440', 
      n: 1, 
      watermark: false 
    });
    
    console.log('✅ 任务创建成功，任务ID:', taskId);
    console.log('⏳ 等待图片生成完成...');

    const result = await pollDashScopeTask(taskId, { 
      timeoutMs: 120000, 
      intervalMs: 2500 
    });

    console.log('📊 生成结果:', JSON.stringify(result, null, 2));

    const results = result?.output?.results || [];
    if (results.length > 0 && results[0]?.url) {
      console.log('✅ 图片生成成功！');
      console.log('🔗 图片URL:', results[0].url);
    } else {
      console.log('❌ 图片生成失败，未获取到URL');
    }

  } catch (error) {
    console.error('❌ 图片生成测试失败:', error.message);
    console.error('📄 错误详情:', error);
  }
}

testImageGeneration();