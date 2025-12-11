import requests
import json
import time
import os

class VoiceAPITester:
    def __init__(self, base_url="http://localhost:3000"):
        self.base_url = base_url
        self.token = None
        
    def login(self, username="testuser", password="testpass"):
        """登录获取token"""
        try:
            response = requests.post(f"{self.base_url}/users/login", json={
                "username": username,
                "password": password
            })
            
            if response.status_code == 200:
                data = response.json()
                self.token = data.get('token')
                print(f"✅ 登录成功，获取到token")
                return True
            else:
                print(f"❌ 登录失败: {response.text}")
                return False
        except Exception as e:
            print(f"❌ 登录异常: {e}")
            return False
    
    def get_headers(self):
        """获取请求头"""
        if not self.token:
            return {"Content-Type": "application/json"}
        return {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.token}"
        }
    
    def test_get_config(self):
        """测试获取配置信息"""
        print("\n🔧 测试获取配置信息...")
        try:
            response = requests.get(f"{self.base_url}/api/voice/config")
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ 获取配置成功")
                print(f"   支持的格式: {len(data['data']['supportedFormats'])}种")
                print(f"   最大文本长度: {data['data']['maxTextLength']}")
                print(f"   音色ID: {data['data']['voiceId']}")
                print(f"   模型: {data['data']['model']}")
                return True
            else:
                print(f"❌ 获取配置失败: {response.text}")
                return False
        except Exception as e:
            print(f"❌ 获取配置异常: {e}")
            return False
    
    def test_validate_text(self, text="你好，这是一个测试文本。"):
        """测试文本验证"""
        print(f"\n📝 测试文本验证: '{text}'...")
        try:
            response = requests.post(
                f"{self.base_url}/api/voice/validate",
                headers=self.get_headers(),
                json={"text": text}
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ 文本验证成功")
                print(f"   字符数: {data['data']['charCount']}")
                print(f"   文本长度: {data['data']['length']}")
                return True
            else:
                print(f"❌ 文本验证失败: {response.text}")
                return False
        except Exception as e:
            print(f"❌ 文本验证异常: {e}")
            return False
    
    def test_synthesize_text(self, text="你好，这是CosyVoice语音合成测试。"):
        """测试语音合成"""
        print(f"\n🎵 测试语音合成: '{text}'...")
        try:
            response = requests.post(
                f"{self.base_url}/api/voice/synthesize",
                headers=self.get_headers(),
                json={
                    "text": text,
                    "options": {
                        "volume": 60,
                        "speechRate": 1.0,
                        "pitchRate": 1.0
                    }
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ 语音合成成功")
                print(f"   文件名: {data['data']['filename']}")
                print(f"   文件大小: {data['data']['size']} bytes")
                print(f"   下载URL: {data['data']['downloadUrl']}")
                return data['data']['filename']
            else:
                print(f"❌ 语音合成失败: {response.text}")
                return None
        except Exception as e:
            print(f"❌ 语音合成异常: {e}")
            return None
    
    def test_download_audio(self, filename):
        """测试下载音频文件"""
        if not filename:
            return False
            
        print(f"\n⬇️ 测试下载音频文件: {filename}...")
        try:
            response = requests.get(
                f"{self.base_url}/api/voice/download/{filename}",
                headers=self.get_headers()
            )
            
            if response.status_code == 200:
                # 保存文件到本地
                local_filename = f"downloaded_{filename}"
                with open(local_filename, 'wb') as f:
                    f.write(response.content)
                
                file_size = len(response.content)
                print(f"✅ 下载音频成功")
                print(f"   本地文件: {local_filename}")
                print(f"   文件大小: {file_size} bytes")
                return True
            else:
                print(f"❌ 下载音频失败: {response.text}")
                return False
        except Exception as e:
            print(f"❌ 下载音频异常: {e}")
            return False
    
    def test_list_audio_files(self):
        """测试获取音频文件列表"""
        print(f"\n📋 测试获取音频文件列表...")
        try:
            response = requests.get(
                f"{self.base_url}/api/voice/list",
                headers=self.get_headers()
            )
            
            if response.status_code == 200:
                data = response.json()
                files = data['data']
                print(f"✅ 获取文件列表成功")
                print(f"   文件数量: {len(files)}")
                
                for i, file in enumerate(files[:3]):  # 只显示前3个文件
                    print(f"   {i+1}. {file['filename']} ({file['size']} bytes)")
                
                return True
            else:
                print(f"❌ 获取文件列表失败: {response.text}")
                return False
        except Exception as e:
            print(f"❌ 获取文件列表异常: {e}")
            return False
    
    def test_stream_audio(self, filename):
        """测试流式播放音频"""
        if not filename:
            return False
            
        print(f"\n🎧 测试流式播放音频: {filename}...")
        try:
            response = requests.get(
                f"{self.base_url}/api/voice/stream/{filename}",
                headers=self.get_headers(),
                stream=True
            )
            
            if response.status_code == 200:
                content_length = response.headers.get('Content-Length', 'Unknown')
                print(f"✅ 流式播放测试成功")
                print(f"   Content-Length: {content_length}")
                print(f"   Content-Type: {response.headers.get('Content-Type', 'Unknown')}")
                return True
            else:
                print(f"❌ 流式播放失败: {response.text}")
                return False
        except Exception as e:
            print(f"❌ 流式播放异常: {e}")
            return False
    
    def run_all_tests(self):
        """运行所有测试"""
        print("🚀 开始语音合成API测试...")
        print("=" * 50)
        
        # 测试配置获取（不需要登录）
        config_success = self.test_get_config()
        
        # 尝试登录
        login_success = self.login()
        if not login_success:
            print("\n⚠️ 无法登录，跳过需要认证的测试")
            return
        
        # 测试文本验证
        validate_success = self.test_validate_text()
        
        # 测试语音合成
        filename = self.test_synthesize_text()
        
        # 测试文件列表
        list_success = self.test_list_audio_files()
        
        # 测试下载
        if filename:
            download_success = self.test_download_audio(filename)
            stream_success = self.test_stream_audio(filename)
        
        print("\n" + "=" * 50)
        print("🏁 测试完成!")
        
        # 测试长文本
        print("\n📚 测试长文本...")
        long_text = "这是一个比较长的测试文本。" * 20  # 重复20次
        self.test_validate_text(long_text)
        
        # 测试超长文本
        print("\n📚 测试超长文本...")
        very_long_text = "这是一个超长的测试文本。" * 100  # 重复100次，应该会失败
        self.test_validate_text(very_long_text)

if __name__ == "__main__":
    tester = VoiceAPITester()
    tester.run_all_tests()