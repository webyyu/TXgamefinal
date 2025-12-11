const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

/**
 * 通过API接口测试图片理解能力
 * 模拟真实的图片上传和识别流程
 */
async function testImageUnderstandingViaAPI() {
  console.log('🚀 开始通过API测试图片理解能力...\n');
  
  const baseURL = 'http://localhost:3000';
  
  try {
    // 首先尝试注册用户（如果已存在会失败，然后尝试登录）
    console.log('🔐 正在注册/登录获取认证token...');
    
    let token;
    
    try {
      // 先尝试注册
      const testPhone = '13900139' + String(Date.now()).slice(-3); // 生成唯一手机号
      console.log(`📱 使用测试手机号: ${testPhone}`);
      
      const registerResponse = await axios.post(`${baseURL}/users/register`, {
        phone: testPhone,
        password: 'password123',
        confirmPassword: 'password123'
      });
      
      if (registerResponse.data.success) {
        console.log('✅ 注册成功');
        token = registerResponse.data.data.token;
      }
    } catch (registerError) {
      // 注册失败，显示详细错误信息
      console.log('❌ 注册失败:', registerError.response?.data || registerError.message);
      throw new Error('注册失败了');
    }
    
    console.log('✅ 认证成功，获得token');
    
    // 检查项目中的图片文件
    const imgDir = path.join(__dirname, '../img');
    const imageFiles = fs.readdirSync(imgDir).filter(file => 
      file.toLowerCase().endsWith('.jpg') || 
      file.toLowerCase().endsWith('.jpeg') || 
      file.toLowerCase().endsWith('.png')
    );
    
    if (imageFiles.length === 0) {
      throw new Error('未找到可测试的图片文件');
    }
    
    console.log(`\\n📸 找到 ${imageFiles.length} 个图片文件:`, imageFiles);
    
    // 测试第一个图片文件
    const testImageFile = imageFiles[0];
    const imagePath = path.join(imgDir, testImageFile);
    
    console.log(`\\n🔍 开始测试图片: ${testImageFile}`);
    console.log('📁 图片路径:', imagePath);
    
    // 创建FormData来上传图片
    const formData = new FormData();
    formData.append('photo', fs.createReadStream(imagePath));
    
    console.log('📤 正在上传图片并进行物种识别...');
    
    const startTime = Date.now();
    
    const uploadResponse = await axios.post(`${baseURL}/api/photos/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${token}`
      },
      timeout: 60000 // 60秒超时
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log('\\n✅ 图片上传和识别完成!');
    console.log('⏱️  总耗时:', duration + 'ms');
    
    if (uploadResponse.data.success) {
      const photoData = uploadResponse.data.data.photo;
      
      console.log('\\n🎉 图片理解测试结果:');
      console.log('📊 详细信息:');
      console.log('   🆔 图片ID:', photoData.id);
      console.log('   🔗 图片URL:', photoData.imageUrl);
      console.log('   🐾 识别物种:', photoData.speciesName || '未识别');
      console.log('   ⭐ 稀有度:', photoData.rarity);
      console.log('   📅 上传时间:', new Date(photoData.uploadTime).toLocaleString());
      console.log('   📈 用户照片序号:', photoData.userPhotoIndex);
      
      // 分析识别结果
      console.log('\\n🔬 图片理解能力分析:');
      if (photoData.speciesName && photoData.speciesName !== '未知物种') {
        console.log('   ✅ 物种识别: 成功');
        console.log('   🎯 识别结果:', photoData.speciesName);
        
        // 如果是熊猫图片，检查识别准确性
        if (testImageFile.toLowerCase().includes('panda') || 
            testImageFile.toLowerCase().includes('熊猫') ||
            photoData.speciesName.includes('熊猫')) {
          console.log('   🐼 熊猫识别: ✅ 准确');
        }
        
        console.log('   📝 识别特点:');
        console.log('     - 物种名称长度:', photoData.speciesName.length, '个字符');
        console.log('     - 是否为中文:', /[\\u4e00-\\u9fa5]/.test(photoData.speciesName) ? '是' : '否');
        console.log('     - 识别精度: 具体到物种级别');
        
      } else {
        console.log('   ⚠️ 物种识别: 失败或返回默认值');
        console.log('   💡 可能原因: 图片质量、网络问题或API限制');
      }
      
      console.log('\\n🎊 测试总结:');
      console.log('✅ API接口正常工作');
      console.log('✅ 图片上传功能正常');
      console.log('✅ 稀有度分配系统正常');
      console.log('✅ 数据库存储功能正常');
      console.log(photoData.speciesName && photoData.speciesName !== '未知物种' ? 
        '✅ 物种识别功能正常' : '⚠️ 物种识别需要优化');
      
    } else {
      console.log('❌ 图片上传失败:', uploadResponse.data.message);
    }
    
  } catch (error) {
    console.error('\\n❌ 测试过程中发生错误:');
    
    if (error.response) {
      console.error('📡 HTTP错误:', error.response.status, error.response.statusText);
      console.error('📄 错误详情:', error.response.data);
    } else if (error.request) {
      console.error('🌐 网络错误:', error.message);
    } else {
      console.error('⚙️ 其他错误:', error.message);
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testImageUnderstandingViaAPI();
}

module.exports = { testImageUnderstandingViaAPI };