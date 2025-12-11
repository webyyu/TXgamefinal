const User = require('../models/userModel');
const Photo = require('../models/photoModel');
const EndingPhoto = require('../models/endingPhotoModel');
const Achievement = require('../models/achievementModel');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// 生成JWT令牌
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d'
  });
};

// 用户注册
exports.register = async (req, res) => {
  try {
    const { phone, username, password, confirmPassword } = req.body;
    
    // 兼容前端发送的username参数
    const userPhone = phone || username;

    // 验证手机号格式
    if (!userPhone || !/^1[3-9]\d{9}$/.test(userPhone)) {
      return res.status(400).json({ success: false, message: '请提供有效的手机号码' });
    }

    // 验证密码
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: '密码长度至少为6位' });
    }

    // 验证两次密码是否一致（如果提供了confirmPassword）
    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: '两次输入的密码不一致' });
    }

    // 检查手机号是否已被注册
    const existingUser = await User.findOne({ phone: userPhone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: '该手机号已被注册' });
    }

    // 创建新用户
    const user = await User.create({
      phone: userPhone,
      password
    });

    // 生成令牌
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        user: {
          id: user._id,
          phone: user.phone
        },
        token
      }
    });
  } catch (error) {
    console.error('注册错误详情:', error);
    console.error('错误堆栈:', error.stack);
    console.error('错误消息:', error.message);
    res.status(500).json({ success: false, message: '服务器错误，请稍后再试' });
  }
};

// 用户登录
exports.login = async (req, res) => {
  try {
    const { phone, username, password } = req.body;
    
    // 兼容前端发送的username参数
    const userPhone = phone || username;

    // 验证输入
    if (!userPhone || !password) {
      return res.status(400).json({ success: false, message: '请提供手机号和密码' });
    }

    // 查找用户
    const user = await User.findOne({ phone: userPhone }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: '手机号或密码不正确' });
    }

    // 验证密码
    const isPasswordCorrect = user.checkPassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ success: false, message: '手机号或密码不正确' });
    }

    // 生成令牌
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: '登录成功',
      data: {
        user: {
          id: user._id,
          phone: user.phone
        },
        token
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ success: false, message: '服务器错误，请稍后再试' });
  }
};

// 获取当前用户信息
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ success: false, message: '服务器错误，请稍后再试' });
  }
};

// 获取用户成就总结卡片（最高等级卡牌 + 最新结局图片）
exports.getSummaryCards = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log('\n===== 获取用户成就总结卡片接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`用户ID: ${userId}`);

    // 验证用户是否存在
    const user = await User.findById(userId);
    if (!user) {
      console.log(`❌ 错误: 用户ID ${userId} 不存在`);
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 查询用户最高等级的卡牌
    console.log('🔍 查询用户最高等级卡牌...');
    const rarityOrder = { 'SSR': 3, 'SR': 2, 'R': 1 };
    
    const highestRarityCard = await Photo.findOne({ userId })
      .sort({ 
        // 按稀有度排序（SSR > SR > R），然后按上传时间倒序
        uploadTime: -1 
      })
      .exec();

    // 如果有多张照片，找出最高稀有度的
    let bestCard = null;
    if (highestRarityCard) {
      const allPhotos = await Photo.find({ userId }).sort({ uploadTime: -1 });
      
      // 找出最高稀有度
      let maxRarityValue = 0;
      for (const photo of allPhotos) {
        const rarityValue = rarityOrder[photo.rarity] || 0;
        if (rarityValue > maxRarityValue) {
          maxRarityValue = rarityValue;
          bestCard = photo;
        }
      }
      
      // 如果没找到更高稀有度的，使用最新的
      if (!bestCard) {
        bestCard = highestRarityCard;
      }
    }

    console.log(`最高等级卡牌: ${bestCard ? `${bestCard.rarity} - ${bestCard.speciesName}` : '无'}`);

    // 查询用户最新的结局图片
    console.log('🔍 查询用户最新结局图片...');
    const latestEndingPhoto = await EndingPhoto.findOne({ userId })
      .sort({ createdTime: -1 })
      .exec();

    console.log(`最新结局图片: ${latestEndingPhoto ? latestEndingPhoto.ending : '无'}`);

    // 构建响应数据
    const responseData = {
      highestRarityCard: bestCard ? {
        imageUrl: bestCard.imageUrl,
        rarity: bestCard.rarity,
        speciesName: bestCard.speciesName || '未知物种',
        description: bestCard.description || '暂无描述',
        habitat: bestCard.habitat || '暂无生活地区信息',
        uploadTime: bestCard.uploadTime
      } : null,
      latestEndingPhoto: latestEndingPhoto ? {
        imageUrl: latestEndingPhoto.imageUrl,
        ending: latestEndingPhoto.ending,
        transition: latestEndingPhoto.transition,
        triggeredEvents: latestEndingPhoto.triggeredEvents,
        round: latestEndingPhoto.round,
        createdTime: latestEndingPhoto.createdTime
      } : null
    };

    console.log('✅ 成就总结卡片查询完成');

    res.status(200).json({
      success: true,
      data: responseData,
      message: '获取成就总结卡片成功'
    });

  } catch (error) {
    console.error('获取成就总结卡片错误:', error);
    res.status(500).json({ 
       success: false, 
       message: '服务器错误，请稍后再试' 
     });
   }
 };



// 确认并保存用户成就
exports.confirmAndSaveAchievement = async (req, res) => {
  try {
    const userId = req.user.id;
    const { userDescription, round = 5 } = req.body;

    console.log('\n===== 确认并保存用户成就接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`用户ID: ${userId}`);
    console.log(`用户描述: ${userDescription}`);
    console.log(`轮次: ${round}`);

    // 验证必需参数
    if (!userDescription || userDescription.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供详细描述'
      });
    }

    if (userDescription.length > 1000) {
      return res.status(400).json({
        success: false,
        message: '描述不能超过1000个字符'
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

    // 允许用户重复分享同一轮次的成就记录
    console.log('✅ 允许重复分享成就记录');

    // 获取最高等级卡牌
    console.log('🔍 获取最高等级卡牌...');
    const rarityOrder = { 'SSR': 3, 'SR': 2, 'R': 1 };
    const allPhotos = await Photo.find({ userId }).sort({ uploadTime: -1 });
    
    let bestCard = null;
    let maxRarityValue = 0;
    for (const photo of allPhotos) {
      const rarityValue = rarityOrder[photo.rarity] || 0;
      if (rarityValue > maxRarityValue) {
        maxRarityValue = rarityValue;
        bestCard = photo;
      }
    }

    if (!bestCard) {
      return res.status(404).json({
        success: false,
        message: '未找到用户的卡牌记录'
      });
    }

    // 获取最新结局图片
    console.log('🔍 获取最新结局图片...');
    const latestEndingPhoto = await EndingPhoto.findOne({ userId })
      .sort({ createdTime: -1 })
      .exec();

    if (!latestEndingPhoto) {
      return res.status(404).json({
        success: false,
        message: '未找到用户的结局记录'
      });
    }

    // 获取第一个成就集的ID
    console.log('🔍 获取第一个成就集ID...');
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
    
    let firstAchievementSetId = null;
    try {
      await client.connect();
      const db = client.db('animalgame');
      const firstAchievementSet = await db.collection('achievementset')
        .findOne({}, { sort: { createdAt: 1 } }); // 按创建时间升序，获取第一个
      
      if (firstAchievementSet) {
        firstAchievementSetId = firstAchievementSet._id;
        console.log(`✅ 找到第一个成就集ID: ${firstAchievementSetId}`);
      } else {
        console.log('⚠️ 未找到任何成就集，将不绑定成就集ID');
      }
    } catch (dbError) {
      console.error('获取成就集ID时出错:', dbError);
      console.log('⚠️ 将不绑定成就集ID');
    } finally {
      await client.close();
    }

    // 创建成就记录
    console.log('💾 保存成就记录到数据库...');
    const achievementData = {
      userId: userId,
      highestRarityCard: {
        cardId: bestCard._id,
        imageUrl: bestCard.imageUrl,
        rarity: bestCard.rarity,
        speciesName: bestCard.speciesName || '未知物种',
        description: bestCard.description || '',
        habitat: bestCard.habitat || ''
      },
      latestEndingPhoto: {
        endingId: latestEndingPhoto._id,
        imageUrl: latestEndingPhoto.imageUrl,
        ending: latestEndingPhoto.ending,
        transition: latestEndingPhoto.transition,
        round: latestEndingPhoto.round
      },
      userDescription: userDescription.trim(),
      round: round
    };

    // 如果找到了成就集ID，则绑定
    if (firstAchievementSetId) {
      achievementData.achievementSetId = firstAchievementSetId;
      console.log(`🔗 自动绑定第一个成就集ID: ${firstAchievementSetId}`);
    }

    const achievement = new Achievement(achievementData);

    await achievement.save();

    console.log('✅ 成就记录保存成功');
    console.log(`🔗 已自动绑定任务集ID: ${achievement.achievementSetId}`);

    res.status(201).json({
      success: true,
      data: {
        achievementId: achievement._id,
        highestRarityCard: achievement.highestRarityCard,
        latestEndingPhoto: achievement.latestEndingPhoto,
        userDescription: achievement.userDescription,
        round: achievement.round,
        achievementSetId: achievement.achievementSetId,
        createdTime: achievement.createdTime
      },
      message: '成就记录保存成功'
    });

  } catch (error) {
    console.error('确认并保存成就错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '服务器错误，请稍后再试' 
    });
  }
};

// 获取用户等级和金币信息
exports.getUserLevelAndCoins = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('level coins');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户未找到'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        level: user.level,
        coins: user.coins
      }
    });
  } catch (error) {
    console.error('获取用户等级和金币信息失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

// 更新用户等级和金币
exports.updateUserLevelAndCoins = async (req, res) => {
  try {
    const userId = req.user.id;
    const { level, coins } = req.body;
    
    // 验证输入
    if (level === undefined && coins === undefined) {
      return res.status(400).json({
        success: false,
        message: '请提供要更新的等级或金币信息'
      });
    }
    
    // 构建更新对象
    const updateData = {};
    if (level !== undefined) {
      if (typeof level !== 'number' || level < 1) {
        return res.status(400).json({
          success: false,
          message: '等级必须是大于0的数字'
        });
      }
      updateData.level = level;
    }
    
    if (coins !== undefined) {
      if (typeof coins !== 'number' || coins < 0) {
        return res.status(400).json({
          success: false,
          message: '金币必须是非负数字'
        });
      }
      updateData.coins = coins;
    }
    
    // 更新用户信息
    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('level coins');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户未找到'
      });
    }
    
    res.status(200).json({
      success: true,
      message: '用户信息更新成功',
      data: {
        level: user.level,
        coins: user.coins
      }
    });
  } catch (error) {
    console.error('更新用户等级和金币信息失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

// 增加用户金币
exports.addCoins = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;
    
    // 验证输入
    if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: '金币数量必须是大于0的数字'
      });
    }
    
    // 增加用户金币
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { coins: amount } },
      { new: true, runValidators: true }
    ).select('level coins');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户未找到'
      });
    }
    
    res.status(200).json({
      success: true,
      message: `成功增加 ${amount} 金币`,
      data: {
        level: user.level,
        coins: user.coins
      }
    });
  } catch (error) {
    console.error('增加用户金币失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

// 减少用户金币
exports.deductCoins = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;
    
    // 验证输入
    if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: '金币数量必须是大于0的数字'
      });
    }
    
    // 检查用户是否有足够的金币
    const user = await User.findById(userId).select('coins');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户未找到'
      });
    }
    
    if (user.coins < amount) {
      return res.status(400).json({
        success: false,
        message: '金币不足'
      });
    }
    
    // 减少用户金币
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { coins: -amount } },
      { new: true, runValidators: true }
    ).select('level coins');
    
    res.status(200).json({
      success: true,
      message: `成功扣除 ${amount} 金币`,
      data: {
        level: updatedUser.level,
        coins: updatedUser.coins
      }
    });
  } catch (error) {
    console.error('扣除用户金币失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};