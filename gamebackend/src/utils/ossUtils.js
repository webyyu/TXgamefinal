const OSS = require('ali-oss');
const path = require('path');
const crypto = require('crypto');

// 初始化OSS客户端
const client = new OSS({
  region: process.env.OSS_REGION,
  accessKeyId: process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
  bucket: process.env.OSS_BUCKET
});

/**
 * 生成唯一的文件名
 * @param {string} originalName - 原始文件名
 * @param {string} userId - 用户ID
 * @returns {string} 生成的唯一文件名
 */
function generateUniqueFileName(originalName, userId) {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalName);
  return `photos/${userId}/${timestamp}_${randomString}${ext}`;
}

/**
 * 验证文件类型是否为图片
 * @param {string} mimetype - 文件MIME类型
 * @returns {boolean} 是否为有效的图片类型
 */
function isValidImageType(mimetype) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  return allowedTypes.includes(mimetype);
}

/**
 * 验证文件大小
 * @param {number} size - 文件大小（字节）
 * @returns {boolean} 文件大小是否符合要求
 */
function isValidFileSize(size) {
  const maxSize = 10 * 1024 * 1024; // 10MB
  return size <= maxSize;
}

/**
 * 上传图片到OSS
 * @param {Object} file - multer文件对象
 * @param {string} userId - 用户ID
 * @returns {Promise<Object>} 上传结果
 */
async function uploadImageToOSS(file, userId) {
  try {
    // 验证文件类型
    if (!isValidImageType(file.mimetype)) {
      throw new Error('不支持的文件类型，请上传 JPG、PNG、GIF 或 WebP 格式的图片');
    }

    // 验证文件大小
    if (!isValidFileSize(file.size)) {
      throw new Error('文件大小超过限制，请上传小于10MB的图片');
    }

    // 生成唯一文件名
    const fileName = generateUniqueFileName(file.originalname, userId);

    // 上传到OSS
    const result = await client.put(fileName, file.buffer, {
      headers: {
        'Content-Type': file.mimetype,
        'Cache-Control': 'public, max-age=31536000' // 缓存一年
      }
    });

    return {
      success: true,
      url: result.url,
      fileName: fileName,
      size: file.size,
      mimetype: file.mimetype
    };

  } catch (error) {
    console.error('OSS上传失败:', error);
    throw new Error(`图片上传失败: ${error.message}`);
  }
}

/**
 * 删除OSS中的文件
 * @param {string} fileName - 文件名
 * @returns {Promise<boolean>} 删除是否成功
 */
async function deleteImageFromOSS(fileName) {
  try {
    await client.delete(fileName);
    return true;
  } catch (error) {
    console.error('OSS删除失败:', error);
    return false;
  }
}

/**
 * 获取文件的临时访问URL（如果需要私有访问）
 * @param {string} fileName - 文件名
 * @param {number} expires - 过期时间（秒）
 * @returns {string} 临时访问URL
 */
function getSignedUrl(fileName, expires = 3600) {
  return client.signatureUrl(fileName, { expires });
}

/**
 * 生成语音文件的唯一文件名
 * @param {string} originalName - 原始文件名
 * @param {string} userId - 用户ID
 * @returns {string} 生成的唯一文件名
 */
function generateVoiceFileName(originalName, userId) {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalName) || '.mp3';
  return `audio/${userId}/${timestamp}_${randomString}${ext}`;
}

/**
 * 上传语音文件到OSS
 * @param {string} filePath - 本地文件路径
 * @param {string} userId - 用户ID
 * @param {string} originalName - 原始文件名
 * @returns {Promise<Object>} 上传结果
 */
async function uploadVoiceToOSS(filePath, userId, originalName) {
  const fs = require('fs');
  
  try {
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      throw new Error('语音文件不存在');
    }

    // 生成唯一文件名
    const fileName = generateVoiceFileName(originalName, userId);

    // 读取文件
    const fileBuffer = fs.readFileSync(filePath);

    // 上传到OSS
    const result = await client.put(fileName, fileBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000' // 缓存一年
      }
    });

    // 删除本地文件
    try {
      fs.unlinkSync(filePath);
      console.log(`✅ 本地语音文件已删除: ${filePath}`);
    } catch (deleteErr) {
      console.warn(`⚠️ 删除本地文件失败: ${deleteErr.message}`);
    }

    return {
      success: true,
      url: result.url,
      fileName: fileName,
      size: fileBuffer.length
    };

  } catch (error) {
    console.error('语音文件OSS上传失败:', error);
    throw new Error(`语音上传失败: ${error.message}`);
  }
}

module.exports = {
  uploadImageToOSS,
  deleteImageFromOSS,
  getSignedUrl,
  uploadVoiceToOSS,
  isValidImageType,
  isValidFileSize
};