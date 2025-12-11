const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '用户ID是必需的'],
    index: true
  },
  imageUrl: {
    type: String,
    required: [true, '图片URL是必需的'],
    trim: true
  },
  rarity: {
    type: String,
    enum: ['SSR', 'SR', 'R'],
    required: [true, '稀有度是必需的']
  },
  uploadTime: {
    type: Date,
    default: Date.now
  },
  // 用于跟踪用户上传的照片序号，便于实现稀有度保底机制
  userPhotoIndex: {
    type: Number,
    required: true
  },
  // 图片识别出的物种名称
  speciesName: {
    type: String,
    trim: true,
    default: null
  },
  // 物种描述
  description: {
    type: String,
    trim: true,
    default: null
  },
  // 物种生活地区
  habitat: {
    type: String,
    trim: true,
    default: null
  }
});

// 复合索引，用于快速查询用户的照片
photoSchema.index({ userId: 1, uploadTime: -1 });
photoSchema.index({ userId: 1, userPhotoIndex: 1 });

// 静态方法：获取用户下一张照片的序号
photoSchema.statics.getNextUserPhotoIndex = async function(userId) {
  const lastPhoto = await this.findOne({ userId })
    .sort({ userPhotoIndex: -1 })
    .select('userPhotoIndex');
  
  return lastPhoto ? lastPhoto.userPhotoIndex + 1 : 1;
};

// 静态方法：获取用户照片统计信息
photoSchema.statics.getUserPhotoStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$rarity',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const result = { SSR: 0, SR: 0, R: 0, total: 0 };
  stats.forEach(stat => {
    result[stat._id] = stat.count;
    result.total += stat.count;
  });
  
  return result;
};

const Photo = mongoose.model('Photo', photoSchema);

module.exports = Photo;