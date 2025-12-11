const { recognizeSpecies } = require('../src/utils/speciesRecognitionUtils');
const path = require('path');

async function testSpeciesRecognition() {
  console.log('🧪 开始测试物种识别功能...\n');
  
  try {
    // 测试用例1: 使用项目中的熊猫图片
    const pandaImagePath = path.join(__dirname, '../img/R-C.jpg');
    console.log('📸 测试图片路径:', pandaImagePath);
    
    // 使用一个更简单的熊猫图片URL进行测试
    const testImageUrl = 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=400';
    
    console.log('🔍 开始识别图片中的物种...');
    console.log('图片URL:', testImageUrl);
    
    const startTime = Date.now();
    const speciesName = await recognizeSpecies(testImageUrl);
    const endTime = Date.now();
    
    console.log('\n✅ 识别完成!');
    console.log('🐾 识别结果:', speciesName);
    console.log('⏱️  识别耗时:', (endTime - startTime) + 'ms');
    
    // 测试结果验证
    if (speciesName && speciesName !== '未知物种') {
      console.log('\n🎉 测试成功! 物种识别功能正常工作');
      console.log('📊 识别结果分析:');
      console.log('   - 物种名称:', speciesName);
      console.log('   - 名称长度:', speciesName.length, '个字符');
      console.log('   - 是否包含"熊猫":', speciesName.includes('熊猫') ? '是' : '否');
    } else {
      console.log('\n⚠️  识别结果为默认值，可能识别失败');
    }
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('错误详情:', error);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testSpeciesRecognition();
}

module.exports = { testSpeciesRecognition };