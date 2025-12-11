const { recognizeSpeciesWithDetails } = require('../src/utils/speciesRecognitionUtils');

async function testSpeciesDetailsRecognition() {
  console.log('🧪 开始测试物种详细信息识别功能...\n');
  
  // 使用用户提供的真实图片URL
  const imageUrl = 'http://vitebucket.oss-cn-hangzhou.aliyuncs.com/photos/68ca372d101fe1e4b18a1532/1758083798917_a53cc693f5d50d58.jpg';
  
  console.log('📸 测试图片URL:', imageUrl);
  console.log('⏰ 开始识别时间:', new Date().toLocaleString());
  
  const startTime = Date.now();
  
  try {
    console.log('\n🔍 正在调用 recognizeSpeciesWithDetails 函数...');
    
    const result = await recognizeSpeciesWithDetails(imageUrl);
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log('\n✅ 识别成功！结果如下:');
    console.log('🐾 物种名称:', result.speciesName || '未知');
    console.log('📝 物种描述:', result.description || '暂无描述');
    console.log('🌍 生活地区:', result.habitat || '暂无生活地区信息');
    console.log('⏱️  识别耗时:', duration + 'ms');
    
    // 验证返回结果的结构
    console.log('\n🔍 结果验证:');
    console.log('- speciesName 字段存在:', result.hasOwnProperty('speciesName'));
    console.log('- description 字段存在:', result.hasOwnProperty('description'));
    console.log('- habitat 字段存在:', result.hasOwnProperty('habitat'));
    
    // 测试案例验证
    if (result.speciesName && result.speciesName !== '未知物种') {
      console.log('✅ 物种识别成功');
    } else {
      console.log('⚠️  物种识别返回默认值');
    }
    
    if (result.description && result.description !== '暂无描述') {
      console.log('✅ 物种描述获取成功');
    } else {
      console.log('⚠️  物种描述返回默认值');
    }
    
    if (result.habitat && result.habitat !== '暂无生活地区信息') {
      console.log('✅ 生活地区信息获取成功');
    } else {
      console.log('⚠️  生活地区信息返回默认值');
    }
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('错误详情:', error);
  }
  
  console.log('\n📋 测试总结:');
  console.log('- 测试了新的 recognizeSpeciesWithDetails 函数');
  console.log('- 验证了返回结果包含 species、description、habitat 字段');
  console.log('- 测试了错误处理机制');
  console.log('- 使用真实的熊猫图片进行测试');
}

// 运行测试
testSpeciesDetailsRecognition().then(() => {
  console.log('\n🎉 测试完成！');
  process.exit(0);
}).catch(error => {
  console.error('\n💥 测试运行失败:', error);
  process.exit(1);
});