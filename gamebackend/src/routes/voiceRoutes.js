const express = require('express');
const router = express.Router();
const voiceController = require('../controllers/voiceController');
const { protect } = require('../middleware/authMiddleware');

// 公开路由（不需要认证）
// 获取配置信息
router.get('/config', voiceController.getConfig);

// 需要认证的路由
// 文本转语音
router.post('/synthesize', protect, voiceController.synthesizeText);

// 验证文本
router.post('/validate', protect, voiceController.validateText);

// 下载音频文件
router.get('/download/:filename', protect, voiceController.downloadAudio);

// 流式播放音频文件
router.get('/stream/:filename', protect, voiceController.streamAudio);

// 删除音频文件
router.delete('/delete/:filename', protect, voiceController.deleteAudio);

// 获取音频文件列表
router.get('/list', protect, voiceController.listAudioFiles);

module.exports = router;