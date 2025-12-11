const OSS = require('ali-oss');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// OSS配置
const client = new OSS({
  region: process.env.OSS_REGION,
  accessKeyId: process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
  bucket: process.env.OSS_BUCKET
});

// 图片目录
const imageDir = '/root/game/img';

// 获取所有图片文件
function getImageFiles() {
  const files = fs.readdirSync(imageDir);
  return files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
  });
}

// 上传单个文件到OSS
async function uploadFile(filename) {
  try {
    const filePath = path.join(imageDir, filename);
    const ossKey = `game-images/${filename}`;
    
    console.log(`正在上传: ${filename}`);
    
    const result = await client.put(ossKey, filePath);
    
    console.log(`✅ 上传成功: ${filename}`);
    console.log(`   OSS URL: ${result.url}`);
    
    return {
      filename: filename,
      ossKey: ossKey,
      url: result.url,
      success: true
    };
  } catch (error) {
    console.error(`❌ 上传失败: ${filename}`, error.message);
    return {
      filename: filename,
      success: false,
      error: error.message
    };
  }
}

// 批量上传所有图片
async function uploadAllImages() {
  console.log('开始批量上传图片到OSS...\n');
  
  const imageFiles = getImageFiles();
  console.log(`发现 ${imageFiles.length} 个图片文件:`);
  imageFiles.forEach(file => console.log(`  - ${file}`));
  console.log('');
  
  const results = [];
  
  for (const filename of imageFiles) {
    const result = await uploadFile(filename);
    results.push(result);
    
    // 添加延迟避免请求过快
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n=== 上传结果汇总 ===');
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`✅ 成功上传: ${successful.length} 个文件`);
  console.log(`❌ 上传失败: ${failed.length} 个文件`);
  
  if (successful.length > 0) {
    console.log('\n成功上传的文件URL映射:');
    const urlMapping = {};
    successful.forEach(result => {
      urlMapping[result.filename] = result.url;
      console.log(`${result.filename} -> ${result.url}`);
    });
    
    // 保存URL映射到文件
    const mappingFile = '/root/gamebackend/image_url_mapping.json';
    fs.writeFileSync(mappingFile, JSON.stringify(urlMapping, null, 2));
    console.log(`\nURL映射已保存到: ${mappingFile}`);
  }
  
  if (failed.length > 0) {
    console.log('\n上传失败的文件:');
    failed.forEach(result => {
      console.log(`${result.filename}: ${result.error}`);
    });
  }
  
  return results;
}

// 运行上传
uploadAllImages().catch(console.error);