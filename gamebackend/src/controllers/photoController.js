const Photo = require('../models/photoModel');
const User = require('../models/userModel');
const { uploadImageToOSS } = require('../utils/ossUtils');
const { assignRarity, getRarityInfo } = require('../utils/rarityUtils');
const { recognizeSpecies, recognizeSpeciesWithDetails } = require('../utils/speciesRecognitionUtils');
const mongoose = require('mongoose');

/**
 * 上传照片接口
 * POST /api/photos/upload
 * 需要认证
 */
const uploadPhoto = async (req, res) => {
  try {
    const userId = req.user.id; // 从认证中间件获取用户ID
    
    // 在终端输出接口被调用的信息
    console.log('\n===== 上传照片接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`用户ID: ${userId}`);
    console.log(`文件信息: ${req.file ? JSON.stringify({
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype
    }) : '无文件'}`);
    
    // 检查是否有上传的文件
    if (!req.file) {
      console.log('❌ 错误: 未上传文件');
      return res.status(400).json({
        success: false,
        message: '请选择要上传的图片文件'
      });
    }

    // 验证用户是否存在
    console.log('🔍 验证用户是否存在...');
    const user = await User.findById(userId);
    if (!user) {
      console.log(`❌ 错误: 用户ID ${userId} 不存在`);
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    console.log(`✅ 用户验证成功: ${user.username || user.phone}`);

    // 获取用户下一张照片的序号
    console.log('🔢 获取用户照片序号...');
    const userPhotoIndex = await Photo.getNextUserPhotoIndex(userId);
    console.log(`用户照片序号: ${userPhotoIndex}`);

    // 获取当前周期内的照片（用于稀有度计算）
    console.log('📊 获取当前周期内的照片数据...');
    const cycleStart = Math.floor((userPhotoIndex - 1) / 10) * 10 + 1;
    const recentPhotos = await Photo.find({
      userId: userId,
      userPhotoIndex: { $gte: cycleStart, $lt: userPhotoIndex }
    }).sort({ userPhotoIndex: 1 });
    console.log(`当前周期: ${cycleStart} - ${userPhotoIndex-1}, 照片数量: ${recentPhotos.length}`);

    // 上传图片到OSS
    console.log('☁️ 开始上传图片到OSS...');
    const uploadResult = await uploadImageToOSS(req.file, userId);
    
    if (!uploadResult.success) {
      console.log('❌ 图片上传到OSS失败');
      return res.status(500).json({
        success: false,
        message: '图片上传失败，请重试'
      });
    }
    console.log(`✅ 图片上传成功: ${uploadResult.url}`);

    // 分配稀有度
    console.log('🎲 计算照片稀有度...');
    const rarity = assignRarity(userId, userPhotoIndex, recentPhotos);
    console.log(`分配的稀有度: ${rarity}`);

    // 识别图片中的物种（获取详细信息）
    console.log('🔍 开始识别图片物种详细信息...');
    let speciesInfo = {
      speciesName: '未知物种',
      description: '暂无详细描述',
      habitat: '暂无生活地区信息'
    };
    
    try {
      speciesInfo = await recognizeSpeciesWithDetails(uploadResult.url);
      console.log('✅ 物种详细信息识别完成:', speciesInfo);
    } catch (error) {
      console.error('⚠️ 物种详细信息识别失败，使用默认值:', error.message);
      // 识别失败不影响图片上传流程，继续使用默认值
    }

    // 保存照片记录到数据库
    console.log('💾 保存照片记录到数据库...');
    const photo = new Photo({
      userId: userId,
      imageUrl: uploadResult.url,
      rarity: rarity,
      userPhotoIndex: userPhotoIndex,
      speciesName: speciesInfo.speciesName,
      description: speciesInfo.description,
      habitat: speciesInfo.habitat
    });

    await photo.save();
    console.log(`✅ 照片记录保存成功，ID: ${photo._id}`);

    // 获取稀有度信息
    console.log('ℹ️ 获取稀有度详细信息...');
    const rarityInfo = getRarityInfo(rarity);

    // 获取用户照片统计
    console.log('📊 获取用户照片统计...');
    const userStats = await Photo.getUserPhotoStats(userId);
    console.log(`用户照片总数: ${userStats.totalPhotos}, 稀有度分布: ${JSON.stringify(userStats.rarityDistribution)}`);

    console.log('📤 返回上传成功响应...');
    res.status(201).json({
      success: true,
      message: '照片上传成功',
      data: {
        photo: {
          id: photo._id,
          imageUrl: photo.imageUrl,
          rarity: photo.rarity,
          rarityInfo: rarityInfo,
          userPhotoIndex: photo.userPhotoIndex,
          uploadTime: photo.uploadTime,
          speciesName: photo.speciesName,
          description: photo.description,
          habitat: photo.habitat
        },
        userStats: userStats,
        uploadInfo: {
          fileName: uploadResult.fileName,
          fileSize: uploadResult.size,
          mimeType: uploadResult.mimetype
        }
      }
    });

  } catch (error) {
    console.error('照片上传错误:', error);
    res.status(500).json({
      success: false,
      message: error.message || '服务器内部错误'
    });
  }
};

/**
 * 获取用户照片列表
 * GET /api/photos
 * 需要认证
 */
const getUserPhotos = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, rarity } = req.query;

    // 构建查询条件
    const query = { userId: userId };
    if (rarity && ['SSR', 'SR', 'R'].includes(rarity)) {
      query.rarity = rarity;
    }

    // 分页查询
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const photos = await Photo.find(query)
      .sort({ uploadTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // 获取总数
    const total = await Photo.countDocuments(query);

    // 获取用户统计
    const userStats = await Photo.getUserPhotoStats(userId);

    // 添加稀有度信息
    const photosWithInfo = photos.map(photo => ({
      id: photo._id,
      imageUrl: photo.imageUrl,
      rarity: photo.rarity,
      rarityInfo: getRarityInfo(photo.rarity),
      userPhotoIndex: photo.userPhotoIndex,
      uploadTime: photo.uploadTime,
      speciesName: photo.speciesName,
      description: photo.description,
      habitat: photo.habitat
    }));

    res.json({
      success: true,
      data: {
        photos: photosWithInfo,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(limit),
          total: total,
          pages: Math.ceil(total / parseInt(limit))
        },
        userStats: userStats
      }
    });

  } catch (error) {
    console.error('获取照片列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取照片列表失败'
    });
  }
};

/**
 * 获取照片详情
 * GET /api/photos/:id
 * 需要认证
 */
const getPhotoById = async (req, res) => {
  try {
    const userId = req.user.id;
    const photoId = req.params.id;

    // 验证ID格式
    if (!mongoose.Types.ObjectId.isValid(photoId)) {
      return res.status(400).json({
        success: false,
        message: '无效的照片ID'
      });
    }

    // 查找照片（只能查看自己的照片）
    const photo = await Photo.findOne({
      _id: photoId,
      userId: userId
    });

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: '照片不存在'
      });
    }

    res.json({
      success: true,
      data: {
        photo: {
          id: photo._id,
          imageUrl: photo.imageUrl,
          rarity: photo.rarity,
          rarityInfo: getRarityInfo(photo.rarity),
          userPhotoIndex: photo.userPhotoIndex,
          uploadTime: photo.uploadTime,
          speciesName: photo.speciesName,
          description: photo.description,
          habitat: photo.habitat
        }
      }
    });

  } catch (error) {
    console.error('获取照片详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取照片详情失败'
    });
  }
};

/**
 * 删除照片
 * DELETE /api/photos/:id
 * 需要认证
 */
const deletePhoto = async (req, res) => {
  try {
    const userId = req.user.id;
    const photoId = req.params.id;

    // 验证ID格式
    if (!mongoose.Types.ObjectId.isValid(photoId)) {
      return res.status(400).json({
        success: false,
        message: '无效的照片ID'
      });
    }

    // 查找并删除照片（只能删除自己的照片）
    const photo = await Photo.findOneAndDelete({
      _id: photoId,
      userId: userId
    });

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: '照片不存在'
      });
    }

    // TODO: 可以选择是否同时删除OSS中的文件
    // await deleteImageFromOSS(photo.fileName);

    res.json({
      success: true,
      message: '照片删除成功'
    });

  } catch (error) {
    console.error('删除照片错误:', error);
    res.status(500).json({
      success: false,
      message: '删除照片失败'
    });
  }
};

/**
 * 获取用户照片统计
 * GET /api/photos/stats
 * 需要认证
 */
const getUserPhotoStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 获取统计信息
    const stats = await Photo.getUserPhotoStats(userId);

    // 计算当前周期信息
    const currentCycle = Math.floor(stats.total / 10) + 1;
    const cycleProgress = stats.total % 10;
    const nextGuarantee = 10 - cycleProgress;

    res.json({
      success: true,
      data: {
        stats: stats,
        cycleInfo: {
          currentCycle: currentCycle,
          cycleProgress: cycleProgress,
          nextGuarantee: nextGuarantee === 10 ? 0 : nextGuarantee
        }
      }
    });

  } catch (error) {
    console.error('获取统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息失败'
    });
  }
};

/**
 * 根据用户ID查看照片接口
 * GET /api/photos/user/:userId
 * 需要认证
 */
const getPhotosByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20, rarity } = req.query;

    // 验证用户ID格式
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: '无效的用户ID格式'
      });
    }

    // 验证用户是否存在
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 构建查询条件
    const query = { userId: userId };
    if (rarity && ['SSR', 'SR', 'R'].includes(rarity)) {
      query.rarity = rarity;
    }

    // 分页查询
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const photos = await Photo.find(query)
      .sort({ uploadTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // 获取总数
    const total = await Photo.countDocuments(query);

    // 获取用户统计
    const userStats = await Photo.getUserPhotoStats(userId);

    // 添加稀有度信息
    const photosWithInfo = photos.map(photo => ({
      id: photo._id,
      imageUrl: photo.imageUrl,
      rarity: photo.rarity,
      rarityInfo: getRarityInfo(photo.rarity),
      userPhotoIndex: photo.userPhotoIndex,
      uploadTime: photo.uploadTime,
      speciesName: photo.speciesName,
      description: photo.description,
      habitat: photo.habitat
    }));

    res.json({
      success: true,
      data: {
        userId: userId,
        userPhone: user.phone, // 返回用户手机号用于识别
        photos: photosWithInfo,
        pagination: {
          current: parseInt(page),
          pageSize: parseInt(limit),
          total: total,
          pages: Math.ceil(total / parseInt(limit))
        },
        userStats: userStats
      }
    });

  } catch (error) {
    console.error('根据用户ID获取照片列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取照片列表失败'
    });
  }
};

module.exports = {
  uploadPhoto,
  getUserPhotos,
  getPhotoById,
  deletePhoto,
  getUserPhotoStats,
  getPhotosByUserId
};