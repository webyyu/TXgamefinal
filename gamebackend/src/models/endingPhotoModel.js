const mongoose = require('mongoose');

const endingPhotoSchema = new mongoose.Schema({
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
  ending: {
    type: String,
    required: [true, '结局名称是必需的'],
    enum: ['森之守护者', '和谐共生', '失落的平衡', '野性的复苏', '暂时的平静'],
    trim: true
  },
  transition: {
    type: String,
    required: [true, '过渡文本是必需的'],
    trim: true
  },
  triggeredEvents: {
    type: [String],
    default: [],
    required: true
  },
  round: {
    type: Number,
    required: true,
    default: 5
  },
  createdTime: {
    type: Date,
    default: Date.now
  }
});

// 复合索引，用于快速查询用户的结局图片
endingPhotoSchema.index({ userId: 1, createdTime: -1 });
endingPhotoSchema.index({ userId: 1, ending: 1 });

// 静态方法：获取用户的结局图片
endingPhotoSchema.statics.getUserEndingPhotos = async function(userId, options = {}) {
  const { page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;
  
  const photos = await this.find({ userId })
    .sort({ createdTime: -1 })
    .skip(skip)
    .limit(limit)
    .populate('userId', 'phone username');
    
  const total = await this.countDocuments({ userId });
  
  return {
    photos,
    pagination: {
      current: page,
      pageSize: limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

// 静态方法：检查用户是否已有某个结局的图片
endingPhotoSchema.statics.hasUserEndingPhoto = async function(userId, ending) {
  const photo = await this.findOne({ userId, ending });
  return !!photo;
};

const EndingPhoto = mongoose.model('EndingPhoto', endingPhotoSchema);

module.exports = EndingPhoto;