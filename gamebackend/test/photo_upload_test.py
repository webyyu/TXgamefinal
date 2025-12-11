#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
import os
from io import BytesIO
from PIL import Image
import time

# 配置
BASE_URL = "http://localhost:3000"
TEST_USER = {
    "phone": "13800138000",
    "password": "123456"
}

class PhotoUploadTester:
    def __init__(self):
        self.token = None
        self.user_id = None
        
    def register_and_login(self):
        """注册并登录用户"""
        print("=== 注册并登录用户 ===")
        
        # 注册用户
        register_url = f"{BASE_URL}/users/register"
        register_data = {
            "phone": TEST_USER["phone"],
            "password": TEST_USER["password"],
            "confirmPassword": TEST_USER["password"]
        }
        
        try:
            response = requests.post(register_url, json=register_data)
            if response.status_code == 201:
                print("✓ 用户注册成功")
            elif response.status_code == 400 and "已存在" in response.text:
                print("✓ 用户已存在，跳过注册")
            else:
                print(f"✗ 注册失败: {response.text}")
        except Exception as e:
            print(f"✗ 注册请求失败: {e}")
        
        # 登录用户
        login_url = f"{BASE_URL}/users/login"
        login_data = {
            "phone": TEST_USER["phone"],
            "password": TEST_USER["password"]
        }
        
        try:
            response = requests.post(login_url, json=login_data)
            if response.status_code == 200:
                data = response.json()
                self.token = data["data"]["token"]
                self.user_id = data["data"]["user"]["id"]
                print(f"✓ 登录成功，用户ID: {self.user_id}")
                return True
            else:
                print(f"✗ 登录失败: {response.text}")
                return False
        except Exception as e:
            print(f"✗ 登录请求失败: {e}")
            return False
    
    def create_test_image(self, width=100, height=100, color=(255, 0, 0)):
        """创建测试图片"""
        img = Image.new('RGB', (width, height), color)
        img_bytes = BytesIO()
        img.save(img_bytes, format='JPEG')
        img_bytes.seek(0)
        return img_bytes
    
    def upload_photo(self, image_data, filename="test.jpg"):
        """上传照片"""
        if not self.token:
            print("✗ 未登录，无法上传照片")
            return None
        
        upload_url = f"{BASE_URL}/api/photos/upload"
        headers = {
            "Authorization": f"Bearer {self.token}"
        }
        
        files = {
            "photo": (filename, image_data, "image/jpeg")
        }
        
        try:
            response = requests.post(upload_url, headers=headers, files=files)
            if response.status_code == 201:
                data = response.json()
                print(f"✓ 照片上传成功")
                print(f"  - 稀有度: {data['data']['photo']['rarity']}")
                print(f"  - 照片序号: {data['data']['photo']['userPhotoIndex']}")
                print(f"  - 稀有度信息: {data['data']['photo']['rarityInfo']['displayName']}")
                return data
            else:
                print(f"✗ 照片上传失败: {response.text}")
                return None
        except Exception as e:
            print(f"✗ 上传请求失败: {e}")
            return None
    
    def get_user_stats(self):
        """获取用户统计信息"""
        if not self.token:
            print("✗ 未登录，无法获取统计")
            return None
        
        stats_url = f"{BASE_URL}/api/photos/stats"
        headers = {
            "Authorization": f"Bearer {self.token}"
        }
        
        try:
            response = requests.get(stats_url, headers=headers)
            if response.status_code == 200:
                data = response.json()
                stats = data['data']['stats']
                cycle_info = data['data']['cycleInfo']
                
                print(f"=== 用户统计信息 ===")
                print(f"总照片数: {stats['total']}")
                print(f"SSR: {stats['SSR']} 张")
                print(f"SR: {stats['SR']} 张")
                print(f"R: {stats['R']} 张")
                print(f"当前周期: {cycle_info['currentCycle']}")
                print(f"周期进度: {cycle_info['cycleProgress']}/10")
                print(f"距离下次保底: {cycle_info['nextGuarantee']} 张")
                
                return data
            else:
                print(f"✗ 获取统计失败: {response.text}")
                return None
        except Exception as e:
            print(f"✗ 统计请求失败: {e}")
            return None
    
    def test_rarity_distribution(self, num_photos=20):
        """测试稀有度分配"""
        print(f"\n=== 测试稀有度分配 (上传{num_photos}张照片) ===")
        
        results = []
        for i in range(num_photos):
            print(f"\n--- 上传第 {i+1} 张照片 ---")
            
            # 创建不同颜色的测试图片
            colors = [(255, 0, 0), (0, 255, 0), (0, 0, 255), (255, 255, 0), (255, 0, 255)]
            color = colors[i % len(colors)]
            image_data = self.create_test_image(color=color)
            
            result = self.upload_photo(image_data, f"test_{i+1}.jpg")
            if result:
                results.append(result['data']['photo'])
            
            # 短暂延迟
            time.sleep(0.5)
        
        # 分析结果
        print(f"\n=== 稀有度分配结果分析 ===")
        rarity_count = {"SSR": 0, "SR": 0, "R": 0}
        
        for i, photo in enumerate(results):
            rarity_count[photo['rarity']] += 1
            print(f"第{photo['userPhotoIndex']}张: {photo['rarity']}")
        
        print(f"\n总计:")
        print(f"SSR: {rarity_count['SSR']} 张 ({rarity_count['SSR']/len(results)*100:.1f}%)")
        print(f"SR: {rarity_count['SR']} 张 ({rarity_count['SR']/len(results)*100:.1f}%)")
        print(f"R: {rarity_count['R']} 张 ({rarity_count['R']/len(results)*100:.1f}%)")
        
        # 检查保底机制
        print(f"\n=== 保底机制验证 ===")
        cycles = []
        for i in range(0, len(results), 10):
            cycle = results[i:i+10]
            if len(cycle) == 10:
                cycle_rarity = {"SSR": 0, "SR": 0, "R": 0}
                for photo in cycle:
                    cycle_rarity[photo['rarity']] += 1
                cycles.append(cycle_rarity)
                
                cycle_num = i // 10 + 1
                print(f"第{cycle_num}个周期 (第{i+1}-{i+10}张):")
                print(f"  SSR: {cycle_rarity['SSR']} (保底要求: ≥1)")
                print(f"  SR: {cycle_rarity['SR']} (保底要求: ≥2)")
                print(f"  R: {cycle_rarity['R']}")
                
                # 验证保底
                if cycle_rarity['SSR'] >= 1 and cycle_rarity['SR'] >= 2:
                    print(f"  ✓ 保底机制正常")
                else:
                    print(f"  ✗ 保底机制异常!")
        
        return results
    
    def run_tests(self):
        """运行所有测试"""
        print("开始照片上传接口测试...")
        
        # 1. 注册并登录
        if not self.register_and_login():
            print("✗ 登录失败，测试终止")
            return
        
        # 2. 获取初始统计
        print(f"\n=== 初始状态 ===")
        self.get_user_stats()
        
        # 3. 测试单张照片上传
        print(f"\n=== 测试单张照片上传 ===")
        test_image = self.create_test_image()
        self.upload_photo(test_image)
        
        # 4. 测试稀有度分配
        self.test_rarity_distribution(20)
        
        # 5. 获取最终统计
        print(f"\n=== 最终统计 ===")
        self.get_user_stats()
        
        print(f"\n✓ 测试完成!")

if __name__ == "__main__":
    tester = PhotoUploadTester()
    tester.run_tests()