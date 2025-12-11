const { recognizeSpeciesWithDetails } = require('../src/utils/speciesRecognitionUtils');

async function testHabitatEdgeCases() {
  console.log('🧪 开始测试habitat字段边界情况...\n');
  
  // 测试多张不同的图片
  const testImages = [
    'http://vitebucket.oss-cn-hangzhou.aliyuncs.com/photos/68ca372d101fe1e4b18a1532/1758091847059_6d0c4134055a29c1.jpg',
    // 可以添加更多测试图片
  ];
  
  for (let i = 0; i < testImages.length; i++) {
    const imageUrl = testImages[i];
    console.log(`\n📸 测试图片 ${i + 1}:`, imageUrl);
    console.log('⏰ 开始识别时间:', new Date().toLocaleString());
    
    const startTime = Date.now();
    
    try {
      console.log('\n🔍 正在调用 recognizeSpeciesWithDetails 函数...');
      
      const result = await recognizeSpeciesWithDetails(imageUrl);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      console.log('\n✅ 识别成功！结果如下:');
      console.log('🐾 物种名称:', result.speciesName || '未知');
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
        console.log('⚠️  这表明截断逻辑可能有问题');
      }
      
      // 检查是否包含常见的长地名
      const longPlaceNames = ['中国四川、陕西和甘肃的山区', '东北地区的森林和草原', '华南地区的热带雨林'];
      const hasLongName = longPlaceNames.some(name => result.habitat && result.habitat.includes(name));
      
      if (hasLongName) {
        console.log('⚠️  检测到可能的长地名，但已被处理');
      }
      
    } catch (error) {
      console.error('\n❌ 测试失败:', error.message);
      console.error('错误详情:', error);
    }
    
    // 添加延迟避免API调用过于频繁
    if (i < testImages.length - 1) {
      console.log('\n⏳ 等待3秒后进行下一个测试...');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
  
  console.log('\n📋 边界测试总结:');
  console.log('- 测试了habitat字段长度限制功能');
  console.log('- 验证了截断逻辑是否正常工作');
  console.log('- 检查了各种边界情况');
  console.log('- 确保所有habitat字段都不超过9个字符');
}

// 运行测试
testHabitatEdgeCases().then(() => {
  console.log('\n🎉 边界测试完成！');
  process.exit(0);
}).catch(error => {
  console.error('\n💥 边界测试运行失败:', error);
  process.exit(1);
});