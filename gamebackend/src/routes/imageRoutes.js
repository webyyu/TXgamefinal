const express = require('express');
const router = express.Router();
const { createImageTask, getImageTaskResult } = require('../controllers/imageController');

// 创建图像生成任务
router.post('/image', createImageTask);

// 查询图像生成任务结果
router.get('/image/:taskId', getImageTaskResult);

module.exports = router;