const CosyVoiceUtils = require('../utils/cosyVoiceUtils');
const path = require('path');
const fs = require('fs');

class VoiceController {
    constructor() {
        this.cosyVoice = new CosyVoiceUtils();
    }

    /**
     * 文本转语音 - 返回音频文件
     * POST /api/voice/synthesize
     */
    async synthesizeText(req, res) {
        try {
            const { text, options = {} } = req.body;

            // 验证请求参数
            if (!text) {
                return res.status(400).json({
                    success: false,
                    error: '文本内容不能为空'
                });
            }

            // 验证文本
            const validation = this.cosyVoice.validateText(text);
            if (!validation.valid) {
                return res.status(400).json({
                    success: false,
                    error: validation.error
                });
            }

            // 生成唯一文件名
            const timestamp = Date.now();
            const filename = `voice_${timestamp}`;

            // 执行语音合成
            const result = await this.cosyVoice.textToSpeechFile(text, filename, options);

            if (result.success) {
                // 返回成功结果
                res.json({
                    success: true,
                    data: {
                        filename: result.filename,
                        filePath: result.filePath,
                        size: result.size,
                        charCount: validation.charCount,
                        text: text,
                        voiceId: result.voiceId,
                        model: result.model,
                        downloadUrl: `/api/voice/download/${result.filename}`
                    }
                });
            } else {
                res.status(500).json({
                    success: false,
                    error: result.error
                });
            }
        } catch (error) {
            console.error('Synthesize text error:', error);
            res.status(500).json({
                success: false,
                error: '语音合成服务异常'
            });
        }
    }

    /**
     * 下载音频文件
     * GET /api/voice/download/:filename
     */
    async downloadAudio(req, res) {
        try {
            const { filename } = req.params;
            
            // 安全检查：防止路径遍历攻击
            if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
                return res.status(400).json({
                    success: false,
                    error: '无效的文件名'
                });
            }

            const filePath = path.join(__dirname, '../../uploads/audio', filename);

            // 检查文件是否存在
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    error: '音频文件不存在'
                });
            }

            // 设置响应头
            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

            // 发送文件
            const fileStream = fs.createReadStream(filePath);
            fileStream.pipe(res);

        } catch (error) {
            console.error('Download audio error:', error);
            res.status(500).json({
                success: false,
                error: '下载文件失败'
            });
        }
    }

    /**
     * 流式播放音频文件
     * GET /api/voice/stream/:filename
     */
    async streamAudio(req, res) {
        try {
            const { filename } = req.params;
            
            // 安全检查
            if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
                return res.status(400).json({
                    success: false,
                    error: '无效的文件名'
                });
            }

            const filePath = path.join(__dirname, '../../uploads/audio', filename);

            // 检查文件是否存在
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    error: '音频文件不存在'
                });
            }

            const stat = fs.statSync(filePath);
            const fileSize = stat.size;
            const range = req.headers.range;

            if (range) {
                // 支持范围请求（用于音频播放器的拖拽功能）
                const parts = range.replace(/bytes=/, "").split("-");
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
                const chunksize = (end - start) + 1;
                const file = fs.createReadStream(filePath, { start, end });
                const head = {
                    'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize,
                    'Content-Type': 'audio/mpeg',
                };
                res.writeHead(206, head);
                file.pipe(res);
            } else {
                // 普通请求
                const head = {
                    'Content-Length': fileSize,
                    'Content-Type': 'audio/mpeg',
                };
                res.writeHead(200, head);
                fs.createReadStream(filePath).pipe(res);
            }

        } catch (error) {
            console.error('Stream audio error:', error);
            res.status(500).json({
                success: false,
                error: '播放文件失败'
            });
        }
    }

    /**
     * 获取语音合成配置信息
     * GET /api/voice/config
     */
    async getConfig(req, res) {
        try {
            res.json({
                success: true,
                data: {
                    supportedFormats: this.cosyVoice.getSupportedFormats(),
                    maxTextLength: 2000,
                    voiceId: this.cosyVoice.voiceId,
                    model: this.cosyVoice.model,
                    defaultOptions: {
                        format: 'mp3-22050hz-mono-256kbps',
                        volume: 50,
                        speechRate: 1.0,
                        pitchRate: 1.0
                    }
                }
            });
        } catch (error) {
            console.error('Get config error:', error);
            res.status(500).json({
                success: false,
                error: '获取配置失败'
            });
        }
    }

    /**
     * 验证文本
     * POST /api/voice/validate
     */
    async validateText(req, res) {
        try {
            const { text } = req.body;

            if (!text) {
                return res.status(400).json({
                    success: false,
                    error: '文本内容不能为空'
                });
            }

            const validation = this.cosyVoice.validateText(text);
            
            res.json({
                success: true,
                data: validation
            });
        } catch (error) {
            console.error('Validate text error:', error);
            res.status(500).json({
                success: false,
                error: '验证文本失败'
            });
        }
    }

    /**
     * 删除音频文件
     * DELETE /api/voice/delete/:filename
     */
    async deleteAudio(req, res) {
        try {
            const { filename } = req.params;
            
            // 安全检查
            if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
                return res.status(400).json({
                    success: false,
                    error: '无效的文件名'
                });
            }

            const filePath = path.join(__dirname, '../../uploads/audio', filename);

            // 检查文件是否存在
            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    error: '音频文件不存在'
                });
            }

            // 删除文件
            fs.unlinkSync(filePath);

            res.json({
                success: true,
                message: '音频文件删除成功'
            });

        } catch (error) {
            console.error('Delete audio error:', error);
            res.status(500).json({
                success: false,
                error: '删除文件失败'
            });
        }
    }

    /**
     * 获取音频文件列表
     * GET /api/voice/list
     */
    async listAudioFiles(req, res) {
        try {
            const audioDir = path.join(__dirname, '../../uploads/audio');
            
            // 确保目录存在
            if (!fs.existsSync(audioDir)) {
                return res.json({
                    success: true,
                    data: []
                });
            }

            const files = fs.readdirSync(audioDir);
            const audioFiles = files
                .filter(file => file.endsWith('.mp3'))
                .map(file => {
                    const filePath = path.join(audioDir, file);
                    const stats = fs.statSync(filePath);
                    return {
                        filename: file,
                        size: stats.size,
                        createdAt: stats.birthtime,
                        modifiedAt: stats.mtime,
                        downloadUrl: `/api/voice/download/${file}`,
                        streamUrl: `/api/voice/stream/${file}`
                    };
                })
                .sort((a, b) => b.createdAt - a.createdAt); // 按创建时间倒序

            res.json({
                success: true,
                data: audioFiles
            });

        } catch (error) {
            console.error('List audio files error:', error);
            res.status(500).json({
                success: false,
                error: '获取文件列表失败'
            });
        }
    }
}

const voiceController = new VoiceController();

module.exports = {
    synthesizeText: voiceController.synthesizeText.bind(voiceController),
    downloadAudio: voiceController.downloadAudio.bind(voiceController),
    streamAudio: voiceController.streamAudio.bind(voiceController),
    getConfig: voiceController.getConfig.bind(voiceController),
    validateText: voiceController.validateText.bind(voiceController),
    deleteAudio: voiceController.deleteAudio.bind(voiceController),
    listAudioFiles: voiceController.listAudioFiles.bind(voiceController)
};