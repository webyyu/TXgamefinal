const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// 保护路由中间件
exports.protect = async (req, res, next) => {
  try {
    let token;

    // 检查请求头中是否有token
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // 如果没有token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未授权，请登录'
      });
    }

    try {
      // 验证token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

      // 查找用户
      const currentUser = await User.findById(decoded.id);
      if (!currentUser) {
        return res.status(401).json({
          success: false,
          message: '此用户不存在'
        });
      }

      // 将用户信息添加到请求对象
      req.user = currentUser;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: '令牌无效或已过期'
      });
    }
  } catch (error) {
    console.error('身份验证错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，请稍后再试'
    });
  }
};