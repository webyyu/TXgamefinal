const Achievement = require('../models/achievementModel');
const mongoose = require('mongoose');

/**
 * 获取成就列表（公开接口）
 * GET /api/achievements
 * 支持分页、按轮次筛选、按用户筛选
 */
exports.getUserAchievements = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { page = 1, limit = 10, round, userId, myOnly = false } = req.query;

    console.log('\n===== 获取成就列表接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`当前用户ID: ${currentUserId}`);
    console.log(`页码: ${page}, 每页数量: ${limit}`);
    console.log(`筛选轮次: ${round || '全部'}`);
    console.log(`筛选用户: ${userId || '全部'}`);
    console.log(`仅查看自己: ${myOnly}`);

    // 参数验证
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    if (pageNum < 1 || limitNum < 1 || limitNum > 50) {
      return res.status(400).json({
        success: false,
        message: '分页参数无效，页码必须大于0，每页数量必须在1-50之间'
      });
    }

    // 构建查询条件
    const query = {};
    
    // 如果指定了userId参数或myOnly为true，则筛选特定用户
    if (userId) {
      query.userId = userId;
    } else if (myOnly === 'true') {
      query.userId = currentUserId;
    }
    // 否则查询所有用户的成就（公开查看）

    if (round) {
      const roundNum = parseInt(round);
      if (roundNum > 0) {
        query.round = roundNum;
      }
    }

    // 执行查询
    const skip = (pageNum - 1) * limitNum;
    const achievements = await Achievement.find(query)
      .sort({ createdTime: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('userId', 'phone username')
      .populate('highestRarityCard.cardId')
      .populate('latestEndingPhoto.endingId');

    const total = await Achievement.countDocuments(query);

    const pagination = {
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      totalItems: total,
      itemsPerPage: limitNum
    };

    console.log(`✅ 查询完成，共找到 ${achievements.length} 条记录`);

    res.status(200).json({
      success: true,
      data: {
        achievements,
        pagination,
        queryInfo: {
          isPublicView: !userId && myOnly !== 'true',
          targetUserId: userId || (myOnly === 'true' ? currentUserId : null)
        }
      },
      message: '获取成就列表成功'
    });

  } catch (error) {
    console.error('获取成就列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};

/**
 * 通过成就集ID获取成就列表
 * GET /api/achievements/set/:setId
 * 获取绑定到指定成就集的所有成就记录
 */
exports.getAchievementsBySetId = async (req, res) => {
  try {
    const { setId } = req.params;
    const { page = 1, limit = 10, userId } = req.query;
    const currentUserId = req.user.id;

    console.log('\n===== 通过成就集ID获取成就列表接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`当前用户ID: ${currentUserId}`);
    console.log(`成就集ID: ${setId}`);
    console.log(`页码: ${page}, 每页数量: ${limit}`);
    console.log(`筛选用户: ${userId || '全部'}`);

    // 参数验证
    if (!setId) {
      return res.status(400).json({
        success: false,
        message: '成就集ID不能为空'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(setId)) {
      return res.status(400).json({
        success: false,
        message: '成就集ID格式无效'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    if (pageNum < 1 || limitNum < 1 || limitNum > 50) {
      return res.status(400).json({
        success: false,
        message: '分页参数无效，页码必须大于0，每页数量必须在1-50之间'
      });
    }

    // 构建查询条件
    const query = {
      achievementSetId: setId,
      status: 'active'  // 只查询活跃状态的成就
    };

    // 如果指定了userId参数，则筛选特定用户的成就
    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          success: false,
          message: '用户ID格式无效'
        });
      }
      query.userId = userId;
    }

    console.log('查询条件:', query);

    // 计算跳过的记录数
    const skip = (pageNum - 1) * limitNum;

    // 执行查询
    const [achievements, total] = await Promise.all([
      Achievement.find(query)
        .populate('userId', 'username phone')
        .populate('highestRarityCard.cardId', 'imageUrl rarity speciesName')
        .populate('latestEndingPhoto.endingId', 'imageUrl ending')
        .sort({ createdTime: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Achievement.countDocuments(query)
    ]);

    console.log(`✅ 查询完成，找到 ${achievements.length} 条记录，总计 ${total} 条`);

    // 计算分页信息
    const totalPages = Math.ceil(total / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.status(200).json({
      success: true,
      data: {
        achievements,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount: total,
          pageSize: limitNum,
          hasNextPage,
          hasPrevPage
        },
        setId,
        queryInfo: {
          filteredByUser: !!userId,
          targetUserId: userId || null
        }
      },
      message: `成功获取成就集 ${setId} 的成就列表`
    });

  } catch (error) {
    console.error('通过成就集ID获取成就列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};

/**
 * 获取单个成就详情（公开接口）
 * GET /api/achievements/:id
 */
exports.getAchievementById = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { id } = req.params;

    console.log('\n===== 获取成就详情接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`当前用户ID: ${currentUserId}`);
    console.log(`成就ID: ${id}`);

    // 验证成就ID格式
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的成就ID格式'
      });
    }

    // 查询成就详情（公开查看，不限制用户）
    const achievement = await Achievement.findById(id)
      .populate('userId', 'phone username')
      .populate('highestRarityCard.cardId')
      .populate('latestEndingPhoto.endingId');

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: '成就记录不存在'
      });
    }

    console.log(`✅ 查询完成，找到成就记录: ${achievement._id}`);
    console.log(`成就所属用户: ${achievement.userId._id}`);
    console.log(`是否为当前用户的成就: ${achievement.userId._id.toString() === currentUserId}`);

    res.status(200).json({
      success: true,
      data: {
        ...achievement.toObject(),
        isOwnAchievement: achievement.userId._id.toString() === currentUserId
      },
      message: '获取成就详情成功'
    });

  } catch (error) {
    console.error('获取成就详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};

/**
 * 获取成就统计信息（公开接口）
 * GET /api/achievements/stats
 * 支持查看所有用户或特定用户的统计信息
 */
exports.getAchievementStats = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { userId, myOnly = false } = req.query;

    console.log('\n===== 获取成就统计信息接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`当前用户ID: ${currentUserId}`);
    console.log(`筛选用户: ${userId || '全部'}`);
    console.log(`仅查看自己: ${myOnly}`);

    // 构建匹配条件
    const matchCondition = {};
    
    if (userId) {
      // 查看特定用户的统计
      matchCondition.userId = new mongoose.Types.ObjectId(userId);
    } else if (myOnly === 'true') {
      // 查看自己的统计
      matchCondition.userId = new mongoose.Types.ObjectId(currentUserId);
    }
    // 否则查看所有用户的统计（公开查看）

    // 使用聚合查询获取统计信息
    const pipeline = [];
    
    // 如果有匹配条件，添加$match阶段
    if (Object.keys(matchCondition).length > 0) {
      pipeline.push({ $match: matchCondition });
    }

    pipeline.push(
      {
        $group: {
          _id: null,
          totalAchievements: { $sum: 1 },
          totalScore: { $sum: '$score' },
          avgScore: { $avg: '$score' },
          maxScore: { $max: '$score' },
          minScore: { $min: '$score' },
          uniqueUsers: { $addToSet: '$userId' },
          roundStats: {
            $push: {
              round: '$round',
              score: '$score',
              createdTime: '$createdTime',
              userId: '$userId'
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalAchievements: 1,
          totalScore: 1,
          avgScore: { $round: ['$avgScore', 2] },
          maxScore: 1,
          minScore: 1,
          uniqueUsersCount: { $size: '$uniqueUsers' },
          roundStats: 1
        }
      }
    );

    const stats = await Achievement.aggregate(pipeline);

    // 如果没有成就记录
    if (!stats || stats.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalAchievements: 0,
          totalScore: 0,
          avgScore: 0,
          maxScore: 0,
          minScore: 0,
          uniqueUsersCount: 0,
          roundStats: [],
          queryInfo: {
            isPublicView: !userId && myOnly !== 'true',
            targetUserId: userId || (myOnly === 'true' ? currentUserId : null)
          }
        },
        message: '暂无成就记录'
      });
    }

    const result = {
      ...stats[0],
      queryInfo: {
        isPublicView: !userId && myOnly !== 'true',
        targetUserId: userId || (myOnly === 'true' ? currentUserId : null)
      }
    };

    console.log(`✅ 统计查询完成，总成就数: ${stats[0].totalAchievements}`);
    console.log(`涉及用户数: ${stats[0].uniqueUsersCount}`);

    res.status(200).json({
      success: true,
      data: result,
      message: '获取成就统计信息成功'
    });

  } catch (error) {
    console.error('获取成就统计信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};

/**
 * 删除成就记录
 * DELETE /api/achievements/:id
 */
exports.deleteAchievement = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    console.log('\n===== 删除成就记录接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`用户ID: ${userId}`);
    console.log(`成就ID: ${id}`);

    // 参数验证
    if (!id) {
      return res.status(400).json({
        success: false,
        message: '成就ID不能为空'
      });
    }

    // 查找并删除成就记录，确保只能删除自己的成就
    const achievement = await Achievement.findOneAndDelete({ _id: id, userId });

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: '成就记录不存在或无权删除'
      });
    }

    console.log('✅ 成就记录删除成功');

    res.status(200).json({
      success: true,
      data: {
        deletedAchievementId: id
      },
      message: '成就记录删除成功'
    });

  } catch (error) {
    console.error('删除成就记录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};

/**
 * 获取成就集列表
 * GET /api/achievements/sets
 * 获取所有可用的成就集
 */
exports.getAchievementSets = async (req, res) => {
  try {
    const currentUserId = req.user.id;

    console.log('\n===== 获取成就集列表接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`当前用户ID: ${currentUserId}`);

    // 连接数据库获取成就集数据
    const { MongoClient } = require('mongodb');
    const client = new MongoClient('mongodb://localhost:27017');
    
    await client.connect();
    const db = client.db('animalgame');
    const achievementSets = await db.collection('achievementset').find({}).toArray();
    
    await client.close();

    console.log(`✅ 查询完成，找到 ${achievementSets.length} 个成就集`);

    res.status(200).json({
      success: true,
      data: {
        achievementSets: achievementSets.map(set => ({
          _id: set._id,
          name: set.name,
          description: set.description,
          type: set.type,
          address: set.location?.address,
          startDate: set.duration?.startDate,
          endDate: set.duration?.endDate,
          participants: set.statistics?.participants,
          records: set.statistics?.records,
          status: set.status
        }))
      },
      message: '获取成就集列表成功'
    });

  } catch (error) {
    console.error('获取成就集列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};