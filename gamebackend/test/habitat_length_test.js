const { recognizeSpeciesWithDetails } = require('../src/utils/speciesRecognitionUtils');

async function testHabitatLength() {
  console.log('🧪 开始测试habitat字段长度限制功能...\n');
  
  // 使用一个真实的图片URL进行测试
  const imageUrl = 'http://vitebucket.oss-cn-hangzhou.aliyuncs.com/photos/68ca372d101fe1e4b18a1532/1758091847059_6d0c4134055a29c1.jpg';
  
  console.log('📸 测试图片URL:', imageUrl);
  console.log('🎯 测试目标: 验证habitat字段不超过9个字符');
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
    
    // 验证habitat字段长度
    console.log('\n🔍 habitat字段长度验证:');
    const habitatLength = result.habitat ? result.habitat.length : 0;
    console.log('📏 habitat字段长度:', habitatLength, '个字符');
    console.log('📋 habitat内容:', `"${result.habitat}"`);
    
    if (habitatLength <= 9) {
      console.log('✅ 长度验证通过: habitat字段不超过9个字符');
    } else {
      console.log('❌ 长度验证失败: habitat字段超过9个字符');
    }
    
    // 详细分析
    console.log('\n📊 详细分析:');
    console.log('- 物种名称长度:', result.speciesName ? result.speciesName.length : 0, '个字符');
    console.log('- 描述长度:', result.description ? result.description.length : 0, '个字符');
    console.log('- habitat长度:', habitatLength, '个字符');
    
    // 测试结果总结
    console.log('\n🎯 测试结果总结:');
    if (result.speciesName && result.speciesName !== '未知物种') {
      console.log('✅ 物种识别成功');
    } else {
      console.log('⚠️  物种识别返回默认值');
    }
    
    if (result.description && result.description !== '暂无详细描述') {
      console.log('✅ 物种描述获取成功');
    } else {
      console.log('⚠️  物种描述返回默认值');
    }
    
    if (result.habitat && result.habitat !== '暂无生活地区信息') {
      console.log('✅ 生活地区信息获取成功');
      if (habitatLength <= 9) {
        console.log('✅ habitat长度符合要求');
      } else {
        console.log('❌ habitat长度超出限制');
      }
    } else {
      console.log('⚠️  生活地区信息返回默认值');
    }
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('错误详情:', error);
  }
  
  console.log('\n📋 测试总结:');
  console.log('- 测试了修改后的 recognizeSpeciesWithDetails 函数');
  console.log('- 验证了habitat字段长度限制功能');
  console.log('- 检查了字段截断逻辑是否正常工作');
  console.log('- 使用真实图片进行测试');
}

// 运行测试
testHabitatLength().then(() => {
  console.log('\n🎉 测试完成！');
  process.exit(0);
}).catch(error => {
  console.error('\n💥 测试运行失败:', error);
  process.exit(1);
});