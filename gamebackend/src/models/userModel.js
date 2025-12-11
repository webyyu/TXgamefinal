const mongoose = require('mongoose');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: [true, '请输入手机号'],
    unique: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^1[3-9]\d{9}$/.test(v);
      },
      message: props => `${props.value} 不是有效的手机号码!`
    }
  },
  password: {
    type: String,
    required: [true, '请输入密码'],
    minlength: 6,
    select: false
  },
  level: {
    type: Number,
    default: 1
  },
  coins: {
    type: Number,
    default: 120
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 密码加密中间件
userSchema.pre('save', function(next) {
  // 只有在密码被修改时才进行加密
  if (!this.isModified('password')) return next();
  
  // 使用SHA-256加密密码
  this.password = crypto.createHash('sha256').update(this.password).digest('hex');
  next();
});

// 验证密码的方法
userSchema.methods.checkPassword = function(candidatePassword) {
  const hashedPassword = crypto.createHash('sha256').update(candidatePassword).digest('hex');
  return this.password === hashedPassword;
};

const User = mongoose.model('User', userSchema);

module.exports = User;