const express = require('express');
const { 
  getUserAchievements, 
  getAchievementById, 
  getAchievementStats, 
  deleteAchievement,
  getAchievementsBySetId,
  getAchievementSets
} = require('../controllers/achievementController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// 所有路由都需要身份验证
router.use(protect);

/**
 * @route   GET /api/achievements
 * @desc    获取用户成就列表
 * @access  Private
 * @params  page (可选) - 页码，默认1
 *          limit (可选) - 每页数量，默认10，最大50
 *          round (可选) - 筛选特定轮次
 */
router.get('/', getUserAchievements);

/**
 * @route   GET /api/achievements/stats
 * @desc    获取用户成就统计信息
 * @access  Private
 */
router.get('/stats', getAchievementStats);

/**
 * @route   GET /api/achievements/sets
 * @desc    获取成就集列表
 * @access  Private
 */
router.get('/sets', getAchievementSets);

/**
 * @route   GET /api/achievements/set/:setId
 * @desc    通过成就集ID获取成就列表
 * @access  Private
 * @params  setId - 成就集ID
 *          page (可选) - 页码，默认1
 *          limit (可选) - 每页数量，默认10，最大50
 *          userId (可选) - 筛选特定用户的成就
 */
router.get('/set/:setId', getAchievementsBySetId);

/**
 * @route   GET /api/achievements/:id
 * @desc    获取单个成就详情
 * @access  Private
 * @params  id - 成就记录ID
 */
router.get('/:id', getAchievementById);

/**
 * @route   DELETE /api/achievements/:id
 * @desc    删除成就记录
 * @access  Private
 * @params  id - 成就记录ID
 */
router.delete('/:id', deleteAchievement);

module.exports = router;