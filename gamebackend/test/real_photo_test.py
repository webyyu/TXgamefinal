#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import os
import json

class RealPhotoUploadTest:
    def __init__(self):
        self.base_url = "http://localhost:3000"
        self.token = None
        self.user_id = None
        
    def register_user(self):
        """注册测试用户"""
        register_url = f"{self.base_url}/users/register"
        register_data = {
            "phone": "13800138001",
            "password": "123456",
            "confirmPassword": "123456"
        }
        
        try:
            response = requests.post(register_url, json=register_data)
            if response.status_code == 201:
                print("✓ 用户注册成功")
                return True
            else:
                print(f"注册失败: {response.text}")
                return False
        except Exception as e:
            print(f"注册请求失败: {e}")
            return False
    
    def login_user(self):
        """用户登录"""
        login_url = f"{self.base_url}/users/login"
        login_data = {
            "phone": "13800138001",
            "password": "123456"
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
                print(f"登录失败: {response.text}")
                return False
        except Exception as e:
            print(f"登录请求失败: {e}")
            return False
    
    def upload_real_photo(self, photo_path):
        """上传真实照片"""
        upload_url = f"{self.base_url}/api/photos/upload"
        
        headers = {
            "Authorization": f"Bearer {self.token}"
        }
        
        # 显示文件信息
        file_size = os.path.getsize(photo_path)
        print(f"  文件大小: {file_size} 字节 ({file_size/1024/1024:.2f} MB)")
        print(f"  文件路径: {photo_path}")
        
        try:
            with open(photo_path, 'rb') as f:
                files = {'photo': (os.path.basename(photo_path), f, 'image/jpeg')}
                response = requests.post(upload_url, files=files, headers=headers)
                
            print(f"  响应状态码: {response.status_code}")
            if response.status_code == 201:
                data = response.json()
                print(f"✓ 照片上传成功!")
                print(f"  - 照片ID: {data['data']['photo']['id']}")
                print(f"  - 照片URL: {data['data']['photo']['imageUrl']}")
                print(f"  - 稀有度: {data['data']['photo']['rarity']}")
                print(f"  - 稀有度信息: {data['data']['photo']['rarityInfo']['name']}")
                print(f"  - 照片序号: {data['data']['photo']['userPhotoIndex']}")
                print(f"  - 上传时间: {data['data']['photo']['uploadTime']}")
                return data['data']['photo']
            else:
                print(f"上传失败: {response.text}")
                return None
        except Exception as e:
            print(f"上传请求失败: {e}")
            return None
    
    def get_user_stats(self):
        """获取用户统计信息"""
        stats_url = f"{self.base_url}/api/photos/stats"
        
        headers = {
            "Authorization": f"Bearer {self.token}"
        }
        
        try:
            response = requests.get(stats_url, headers=headers)
            if response.status_code == 200:
                data = response.json()
                stats = data['data']['stats']
                cycle_info = data['data']['cycleInfo']
                print(f"\n=== 用户统计信息 ===")
                print(f"总照片数: {stats['total']}")
                print(f"SSR: {stats['SSR']} 张")
                print(f"SR: {stats['SR']} 张")
                print(f"R: {stats['R']} 张")
                print(f"当前周期: {cycle_info['currentCycle']}")
                print(f"周期进度: {cycle_info['cycleProgress']}/10")
                print(f"距离下次保底: {cycle_info['nextGuarantee']} 张")
                return stats
            else:
                print(f"获取统计失败: {response.text}")
                return None
        except Exception as e:
            print(f"统计请求失败: {e}")
            return None
    
    def get_photo_list(self):
        """获取照片列表"""
        list_url = f"{self.base_url}/api/photos"
        
        headers = {
            "Authorization": f"Bearer {self.token}"
        }
        
        try:
            response = requests.get(list_url, headers=headers)
            if response.status_code == 200:
                data = response.json()
                photos = data['data']['photos']
                print(f"\n=== 照片列表 ===")
                for photo in photos:
                    print(f"照片 #{photo['userPhotoIndex']}: {photo['rarity']} - {photo['imageUrl']}")
                return photos
            else:
                print(f"获取列表失败: {response.text}")
                return None
        except Exception as e:
            print(f"列表请求失败: {e}")
            return None
    
    def run_test(self):
        """运行测试"""
        print("=== 真实照片上传测试 ===\n")
        
        # 检查照片文件是否存在
        img_dir = "img"
        photo_files = []
        if os.path.exists(img_dir):
            for file in os.listdir(img_dir):
                if file.lower().endswith(('.jpg', '.jpeg', '.png', '.gif')):
                    photo_files.append(os.path.join(img_dir, file))
        
        if not photo_files:
            print("❌ 在img文件夹中没有找到图片文件")
            return
        
        print(f"找到 {len(photo_files)} 个图片文件:")
        for photo in photo_files:
            print(f"  - {photo}")
        print()
        
        # 登录用户（跳过注册，使用已存在的用户）
        if not self.login_user():
            print("登录失败，尝试注册新用户...")
            if not self.register_user():
                return
            if not self.login_user():
                return
        
        # 上传每张照片
        uploaded_photos = []
        for i, photo_path in enumerate(photo_files, 1):
            print(f"\n--- 上传第 {i} 张照片: {os.path.basename(photo_path)} ---")
            photo = self.upload_real_photo(photo_path)
            if photo:
                uploaded_photos.append(photo)
        
        # 获取用户统计
        self.get_user_stats()
        
        # 获取照片列表
        self.get_photo_list()
        
        print(f"\n✓ 测试完成! 成功上传 {len(uploaded_photos)} 张照片")

if __name__ == "__main__":
    test = RealPhotoUploadTest()
    test.run_test()