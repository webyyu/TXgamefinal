const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getNextStory } = require('../controllers/storyController');

// 获取下一个故事事件 (需要认证)
router.post('/next', protect, getNextStory);

module.exports = router;