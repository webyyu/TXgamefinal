const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getUserEndingPhotos,
  getEndingPhotoById,
  deleteEndingPhoto,
  getUserEndingPhotoStats
} = require('../controllers/endingPhotoController');

// 所有路由都需要认证
router.use(protect);

/**
 * @route   GET /api/ending-photos
 * @desc    获取用户结局图片列表
 * @access  Private
 * @query   page: 页码 (默认1)
 * @query   limit: 每页数量 (默认10)
 */
router.get('/', getUserEndingPhotos);

/**
 * @route   GET /api/ending-photos/stats
 * @desc    获取用户结局图片统计信息
 * @access  Private
 */
router.get('/stats', getUserEndingPhotoStats);

/**
 * @route   GET /api/ending-photos/:id
 * @desc    获取结局图片详情
 * @access  Private
 */
router.get('/:id', getEndingPhotoById);

/**
 * @route   DELETE /api/ending-photos/:id
 * @desc    删除结局图片
 * @access  Private
 */
router.delete('/:id', deleteEndingPhoto);

module.exports = router;