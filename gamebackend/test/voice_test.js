const axios = require('axios');
const fs = require('fs');
const path = require('path');

class VoiceAPITester {
    constructor(baseUrl = 'http://localhost:3000') {
        this.baseUrl = baseUrl;
        this.token = null;
    }

    async login(phone = '17077593580', password = '123456') {
        try {
            console.log('🔐 尝试登录...');
            const response = await axios.post(`${this.baseUrl}/users/login`, {
                phone: phone,
                password: password
            });

            if (response.status === 200 && response.data.success) {
                this.token = response.data.data.token;
                console.log('✅ 登录成功，获取到token');
                return true;
            } else {
                console.log('❌ 登录失败:', response.data.message);
                return false;
            }
        } catch (error) {
            console.log('❌ 登录异常:', error.response?.data?.message || error.message);
            return false;
        }
    }

    getHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    }

    async testGetConfig() {
        console.log('\n🔧 测试获取配置信息...');
        try {
            const response = await axios.get(`${this.baseUrl}/api/voice/config`);
            
            if (response.status === 200) {
                const data = response.data;
                console.log('✅ 获取配置成功');
                console.log(`   支持的格式: ${data.data.supportedFormats.length}种`);
                console.log(`   最大文本长度: ${data.data.maxTextLength}`);
                console.log(`   音色ID: ${data.data.voiceId}`);
                console.log(`   模型: ${data.data.model}`);
                return true;
            }
        } catch (error) {
            console.log('❌ 获取配置失败:', error.response?.data?.message || error.message);
            return false;
        }
    }

    async testValidateText(text = '你好，这是一个测试文本。') {
        console.log(`\n📝 测试文本验证: '${text}'...`);
        try {
            const response = await axios.post(
                `${this.baseUrl}/api/voice/validate`,
                { text: text },
                { headers: this.getHeaders() }
            );

            if (response.status === 200) {
                const data = response.data;
                console.log('✅ 文本验证成功');
                console.log(`   字符数: ${data.data.charCount}`);
                console.log(`   文本长度: ${data.data.length}`);
                return true;
            }
        } catch (error) {
            console.log('❌ 文本验证失败:', error.response?.data?.message || error.message);
            return false;
        }
    }

    async testSynthesizeText(text = '你好，这是CosyVoice语音合成测试。') {
        console.log(`\n🎵 测试语音合成: '${text}'...`);
        try {
            const response = await axios.post(
                `${this.baseUrl}/api/voice/synthesize`,
                {
                    text: text,
                    options: {
                        volume: 60,
                        speechRate: 1.0,
                        pitchRate: 1.0
                    }
                },
                { headers: this.getHeaders() }
            );

            if (response.status === 200) {
                const data = response.data;
                console.log('✅ 语音合成成功');
                console.log(`   文件名: ${data.data.filename}`);
                console.log(`   文件大小: ${data.data.size} bytes`);
                console.log(`   下载URL: ${data.data.downloadUrl}`);
                return data.data.filename;
            }
        } catch (error) {
            console.log('❌ 语音合成失败:', error.response?.data?.message || error.message);
            return null;
        }
    }

    async testDownloadAudio(filename) {
        if (!filename) return false;

        console.log(`\n⬇️ 测试下载音频文件: ${filename}...`);
        try {
            const response = await axios.get(
                `${this.baseUrl}/api/voice/download/${filename}`,
                { 
                    headers: this.getHeaders(),
                    responseType: 'arraybuffer'
                }
            );

            if (response.status === 200) {
                const localFilename = `downloaded_${filename}`;
                fs.writeFileSync(localFilename, response.data);
                
                const fileSize = response.data.length;
                console.log('✅ 下载音频成功');
                console.log(`   本地文件: ${localFilename}`);
                console.log(`   文件大小: ${fileSize} bytes`);
                return true;
            }
        } catch (error) {
            console.log('❌ 下载音频失败:', error.response?.data?.message || error.message);
            return false;
        }
    }

    async testListAudioFiles() {
        console.log('\n📋 测试获取音频文件列表...');
        try {
            const response = await axios.get(
                `${this.baseUrl}/api/voice/list`,
                { headers: this.getHeaders() }
            );

            if (response.status === 200) {
                const data = response.data;
                const files = data.data;
                console.log('✅ 获取文件列表成功');
                console.log(`   文件数量: ${files.length}`);
                
                files.slice(0, 3).forEach((file, i) => {
                    console.log(`   ${i + 1}. ${file.filename} (${file.size} bytes)`);
                });
                
                return true;
            }
        } catch (error) {
            console.log('❌ 获取文件列表失败:', error.response?.data?.message || error.message);
            return false;
        }
    }

    async testStreamAudio(filename) {
        if (!filename) return false;

        console.log(`\n🎧 测试流式播放音频: ${filename}...`);
        try {
            const response = await axios.get(
                `${this.baseUrl}/api/voice/stream/${filename}`,
                { 
                    headers: this.getHeaders(),
                    responseType: 'stream'
                }
            );

            if (response.status === 200) {
                const contentLength = response.headers['content-length'] || 'Unknown';
                console.log('✅ 流式播放测试成功');
                console.log(`   Content-Length: ${contentLength}`);
                console.log(`   Content-Type: ${response.headers['content-type'] || 'Unknown'}`);
                return true;
            }
        } catch (error) {
            console.log('❌ 流式播放失败:', error.response?.data?.message || error.message);
            return false;
        }
    }

    async runAllTests() {
        console.log('🚀 开始语音合成API测试...');
        console.log('='.repeat(50));

        // 测试配置获取（不需要登录）
        await this.testGetConfig();

        // 尝试登录
        const loginSuccess = await this.login();
        if (!loginSuccess) {
            console.log('\n⚠️ 无法登录，跳过需要认证的测试');
            return;
        }

        // 测试文本验证
        await this.testValidateText();

        // 测试语音合成
        const filename = await this.testSynthesizeText();

        // 测试文件列表
        await this.testListAudioFiles();

        // 测试下载和流式播放
        if (filename) {
            await this.testDownloadAudio(filename);
            await this.testStreamAudio(filename);
        }

        console.log('\n' + '='.repeat(50));
        console.log('🏁 测试完成!');

        // 测试长文本
        console.log('\n📚 测试长文本...');
        const longText = '这是一个比较长的测试文本。'.repeat(20);
        await this.testValidateText(longText);

        // 测试超长文本
        console.log('\n📚 测试超长文本...');
        const veryLongText = '这是一个超长的测试文本。'.repeat(100);
        await this.testValidateText(veryLongText);
    }
}

// 运行测试
async function main() {
    const tester = new VoiceAPITester();
    await tester.runAllTests();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = VoiceAPITester;