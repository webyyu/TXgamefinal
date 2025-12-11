const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser, getSummaryCards, confirmAndSaveAchievement, getUserLevelAndCoins, updateUserLevelAndCoins, addCoins, deductCoins } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// 公开路由
router.post('/register', register);
router.post('/login', login);

// 受保护的路由
router.get('/me', protect, getCurrentUser);
router.get('/summary-cards', protect, getSummaryCards);
router.post('/confirm-achievement', protect, confirmAndSaveAchievement);

// 等级和金币相关路由
router.get('/level-coins', protect, getUserLevelAndCoins);
router.put('/level-coins', protect, updateUserLevelAndCoins);
router.post('/coins/add', protect, addCoins);
router.post('/coins/deduct', protect, deductCoins);

module.exports = router;