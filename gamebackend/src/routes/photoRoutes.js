const express = require('express');
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');
const {
  uploadPhoto,
  getUserPhotos,
  getPhotoById,
  deletePhoto,
  getUserPhotoStats,
  getPhotosByUserId
} = require('../controllers/photoController');

const router = express.Router();

// 配置multer用于文件上传
const storage = multer.memoryStorage(); // 使用内存存储，直接传给OSS

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB限制
    files: 1 // 一次只能上传一个文件
  },
  fileFilter: (req, file, cb) => {
    // 检查文件类型
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型，请上传 JPG、PNG、GIF 或 WebP 格式的图片'), false);
    }
  }
});

// 所有路由都需要认证
router.use(protect);

/**
 * @route   POST /api/photos/upload
 * @desc    上传照片
 * @access  Private
 * @body    file: 图片文件 (multipart/form-data)
 */
router.post('/upload', upload.single('photo'), uploadPhoto);

/**
 * @route   GET /api/photos
 * @desc    获取用户照片列表
 * @access  Private
 * @query   page: 页码 (默认1)
 * @query   limit: 每页数量 (默认20)
 * @query   rarity: 稀有度筛选 (SSR/SR/R)
 */
router.get('/', getUserPhotos);

/**
 * @route   GET /api/photos/stats
 * @desc    获取用户照片统计信息
 * @access  Private
 */
router.get('/stats', getUserPhotoStats);

/**
 * @route   GET /api/photos/user/:userId
 * @desc    根据用户ID查看照片列表
 * @access  Private
 * @param   userId: 用户ID
 * @query   page: 页码 (默认1)
 * @query   limit: 每页数量 (默认20)
 * @query   rarity: 稀有度筛选 (SSR/SR/R)
 */
router.get('/user/:userId', getPhotosByUserId);

/**
 * @route   GET /api/photos/:id
 * @desc    获取照片详情
 * @access  Private
 * @param   id: 照片ID
 */
router.get('/:id', getPhotoById);

/**
 * @route   DELETE /api/photos/:id
 * @desc    删除照片
 * @access  Private
 * @param   id: 照片ID
 */
router.delete('/:id', deletePhoto);

// 错误处理中间件
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: '文件大小超过限制，请上传小于10MB的图片'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: '一次只能上传一个文件'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: '请使用字段名 "photo" 上传文件'
      });
    }
  }
  
  if (error.message.includes('不支持的文件类型')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  console.error('照片路由错误:', error);
  res.status(500).json({
    success: false,
    message: '服务器内部错误'
  });
});

module.exports = router;