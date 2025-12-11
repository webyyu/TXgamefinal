const axios = require('axios');
const fs = require('fs');
const path = require('path');

class CosyVoiceUtils {
    constructor() {
        this.apiKey = process.env.DASHSCOPE_API_KEY;
        this.baseUrl = 'https://dashscope.aliyuncs.com/api/v1/services/audio/tts';
        this.voiceId = 'cosyvoice-v2-3cc9f5bf-2319-4061-bad8-e7a78d987e32';
        this.model = 'cosyvoice-v2';
        
        if (!this.apiKey) {
            throw new Error('DASHSCOPE_API_KEY is required in environment variables');
        }
    }

    /**
     * 同步语音合成 - 使用Python脚本
     * @param {string} text - 要合成的文本
     * @param {Object} options - 可选参数
     * @returns {Promise<Buffer>} - 音频数据
     */
    async synthesizeSync(text, options = {}) {
        const { execFile } = require('child_process');
        const { promisify } = require('util');
        const execFileAsync = promisify(execFile);
        
        return new Promise((resolve, reject) => {
            // 创建临时文件路径
            const tempFilename = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.mp3`;
            const tempPath = path.join(process.cwd(), 'uploads', 'audio', tempFilename);
            
            // 确保目录存在
            fs.mkdirSync(path.dirname(tempPath), { recursive: true });
            
            const env = { ...process.env };
            if (!env.DASHSCOPE_API_KEY) {
                reject(new Error('未配置环境变量 DASHSCOPE_API_KEY'));
                return;
            }

            const voiceId = options.voiceId || this.voiceId;
            const pythonScript = path.join(__dirname, 'synthesize_voice.py');

            execFile('python', [pythonScript, voiceId, text, tempPath], { env }, (error, stdout, stderr) => {
                if (error) {
                    console.error('Python script error:', stderr || error.message);
                    reject(new Error(`语音合成失败: ${stderr || error.message}`));
                    return;
                }

                if (stdout.includes('ERROR:')) {
                    reject(new Error(`语音合成失败: ${stdout}`));
                    return;
                }

                try {
                    // 读取生成的音频文件
                    const audioBuffer = fs.readFileSync(tempPath);
                    
                    // 清理临时文件
                    try {
                        fs.unlinkSync(tempPath);
                    } catch (e) {
                        console.warn('Failed to delete temp file:', e.message);
                    }
                    
                    resolve(audioBuffer);
                } catch (readError) {
                    reject(new Error(`读取音频文件失败: ${readError.message}`));
                }
            });
        });
    }

    /**
     * 轮询异步任务结果
     * @param {string} taskId - 任务ID
     * @returns {Promise<Buffer>} - 音频数据
     */
    async pollTaskResult(taskId) {
        const maxAttempts = 30; // 最多轮询30次
        const pollInterval = 2000; // 每2秒轮询一次

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            try {
                const response = await axios.get(`${this.baseUrl}/${taskId}`, {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`
                    }
                });

                const status = response.data.output.task_status;
                
                if (status === 'SUCCEEDED') {
                    if (response.data.output.audio_url) {
                        return await this.downloadAudio(response.data.output.audio_url);
                    } else {
                        throw new Error('Task succeeded but no audio URL provided');
                    }
                } else if (status === 'FAILED') {
                    throw new Error(`Task failed: ${response.data.output.message || 'Unknown error'}`);
                } else if (status === 'PENDING' || status === 'RUNNING') {
                    // 继续等待
                    await new Promise(resolve => setTimeout(resolve, pollInterval));
                    continue;
                } else {
                    throw new Error(`Unknown task status: ${status}`);
                }
            } catch (error) {
                if (attempt === maxAttempts - 1) {
                    throw new Error(`轮询任务结果超时: ${error.message}`);
                }
                await new Promise(resolve => setTimeout(resolve, pollInterval));
            }
        }

        throw new Error('轮询任务结果超时');
    }

    /**
     * 下载音频文件
     * @param {string} audioUrl - 音频URL
     * @returns {Promise<Buffer>} - 音频数据
     */
    async downloadAudio(audioUrl) {
        try {
            const response = await axios.get(audioUrl, {
                responseType: 'arraybuffer'
            });
            return Buffer.from(response.data);
        } catch (error) {
            throw new Error(`下载音频失败: ${error.message}`);
        }
    }

    /**
     * 保存音频到文件
     * @param {Buffer} audioBuffer - 音频数据
     * @param {string} filename - 文件名（不含扩展名）
     * @param {string} outputDir - 输出目录
     * @returns {Promise<string>} - 保存的文件路径
     */
    async saveAudioToFile(audioBuffer, filename, outputDir = './uploads/audio') {
        try {
            // 确保输出目录存在
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            const filePath = path.join(outputDir, `${filename}.mp3`);
            fs.writeFileSync(filePath, audioBuffer);
            
            return filePath;
        } catch (error) {
            throw new Error(`保存音频文件失败: ${error.message}`);
        }
    }

    /**
     * 文本转语音并保存文件
     * @param {string} text - 要合成的文本
     * @param {string} filename - 文件名（不含扩展名）
     * @param {Object} options - 可选参数
     * @returns {Promise<Object>} - 包含文件路径和音频信息的对象
     */
    async textToSpeechFile(text, filename, options = {}) {
        try {
            // 验证文本长度（CosyVoice限制2000字符）
            if (text.length > 2000) {
                throw new Error('文本长度不能超过2000字符');
            }

            const audioBuffer = await this.synthesizeSync(text, options);
            const filePath = await this.saveAudioToFile(audioBuffer, filename, options.outputDir);
            
            return {
                success: true,
                filePath: filePath,
                filename: `${filename}.mp3`,
                size: audioBuffer.length,
                text: text,
                voiceId: this.voiceId,
                model: this.model
            };
        } catch (error) {
            console.error('Text to speech error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取支持的音频格式列表
     * @returns {Array} - 支持的格式列表
     */
    getSupportedFormats() {
        return [
            'wav-8000hz-mono-16bit',
            'wav-16000hz-mono-16bit', 
            'wav-22050hz-mono-16bit',
            'wav-24000hz-mono-16bit',
            'wav-44100hz-mono-16bit',
            'wav-48000hz-mono-16bit',
            'mp3-8000hz-mono-128kbps',
            'mp3-16000hz-mono-128kbps',
            'mp3-22050hz-mono-256kbps',
            'mp3-24000hz-mono-256kbps',
            'mp3-44100hz-mono-256kbps',
            'mp3-48000hz-mono-256kbps',
            'pcm-8000hz-mono-16bit',
            'pcm-16000hz-mono-16bit',
            'pcm-22050hz-mono-16bit',
            'pcm-24000hz-mono-16bit',
            'pcm-44100hz-mono-16bit',
            'pcm-48000hz-mono-16bit'
        ];
    }

    /**
     * 验证文本是否符合要求
     * @param {string} text - 要验证的文本
     * @returns {Object} - 验证结果
     */
    validateText(text) {
        if (!text || typeof text !== 'string') {
            return { valid: false, error: '文本不能为空' };
        }

        if (text.length > 2000) {
            return { valid: false, error: '文本长度不能超过2000字符' };
        }

        // 计算字符数（按照CosyVoice的计费规则）
        let charCount = 0;
        for (let char of text) {
            if (/[\u4e00-\u9fff]/.test(char)) {
                // 中文字符算2个字符
                charCount += 2;
            } else {
                // 英文、数字、标点、空格算1个字符
                charCount += 1;
            }
        }

        return {
            valid: true,
            charCount: charCount,
            length: text.length
        };
    }
}

module.exports = CosyVoiceUtils;