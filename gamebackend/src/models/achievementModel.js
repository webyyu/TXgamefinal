const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '用户ID是必需的'],
    index: true
  },
  // 最高等级卡牌信息
  highestRarityCard: {
    cardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Photo',
      required: true
    },
    imageUrl: {
      type: String,
      required: true
    },
    rarity: {
      type: String,
      enum: ['SSR', 'SR', 'R'],
      required: true
    },
    speciesName: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    habitat: {
      type: String,
      default: ''
    }
  },
  // 最新结局图片信息
  latestEndingPhoto: {
    endingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EndingPhoto',
      required: true
    },
    imageUrl: {
      type: String,
      required: true
    },
    ending: {
      type: String,
      required: true
    },
    transition: {
      type: String,
      required: true
    },
    round: {
      type: Number,
      required: true
    }
  },
  // 用户确认时的详细描述
  userDescription: {
    type: String,
    required: [true, '用户描述是必需的'],
    trim: true,
    maxlength: [1000, '描述不能超过1000个字符']
  },
  // 创建时间
  createdTime: {
    type: Date,
    default: Date.now
  },
  // 轮次信息
  round: {
    type: Number,
    required: true,
    default: 1
  },
  // 任务集ID - 绑定到achievementset集合
  achievementSetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AchievementSet',
    required: false,
    index: true
  },
  // 状态
  status: {
    type: String,
    enum: ['active', 'archived'],
    default: 'active'
  }
});

// 复合索引
achievementSchema.index({ userId: 1, createdTime: -1 });
achievementSchema.index({ userId: 1, round: -1 });

// 静态方法：获取用户的成就记录
achievementSchema.statics.getUserAchievements = async function(userId, options = {}) {
  const { page = 1, limit = 10, round } = options;
  const skip = (page - 1) * limit;
  
  const query = { userId };
  if (round) {
    query.round = round;
  }
  
  const achievements = await this.find(query)
    .sort({ createdTime: -1 })
    .skip(skip)
    .limit(limit)
    .populate('userId', 'phone username')
    .populate('highestRarityCard.cardId')
    .populate('latestEndingPhoto.endingId');
  
  const total = await this.countDocuments(query);
  
  return {
    achievements,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      itemsPerPage: limit
    }
  };
};

// 静态方法：检查用户在某轮次是否已有成就记录
achievementSchema.statics.hasUserAchievementInRound = async function(userId, round) {
  const achievement = await this.findOne({ userId, round });
  return !!achievement;
};

const Achievement = mongoose.model('Achievement', achievementSchema);

module.exports = Achievement;