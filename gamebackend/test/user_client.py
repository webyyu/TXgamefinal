import json
import requests

# 服务器地址
BASE_URL = 'http://localhost:3000'

def register_user(phone, password, confirm_password):
    """用户注册"""
    url = f"{BASE_URL}/users/register"
    data = {
        "phone": phone,
        "password": password,
        "confirmPassword": confirm_password
    }
    response = requests.post(url, json=data)
    return response.json()

def login_user(phone, password):
    """用户登录"""
    url = f"{BASE_URL}/users/login"
    data = {
        "phone": phone,
        "password": password
    }
    response = requests.post(url, json=data)
    return response.json()

def get_current_user(token):
    """获取当前用户信息"""
    url = f"{BASE_URL}/users/me"
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = requests.get(url, headers=headers)
    return response.json()

def main():
    # 测试用户信息
    phone = "13800138000"
    password = "password123"
    
    # 1. 测试注册
    print("===== 测试用户注册 =====")
    register_result = register_user(phone, password, password)
    print(json.dumps(register_result, indent=2, ensure_ascii=False))
    
    # 如果注册成功，获取token
    if register_result.get('success'):
        token = register_result['data']['token']
    else:
        # 如果注册失败（可能是用户已存在），尝试登录
        print("\n===== 测试用户登录 =====")
        login_result = login_user(phone, password)
        print(json.dumps(login_result, indent=2, ensure_ascii=False))
        
        if login_result.get('success'):
            token = login_result['data']['token']
        else:
            print("注册和登录都失败，无法继续测试")
            return
    
    # 3. 测试获取当前用户信息
    print("\n===== 测试获取当前用户信息 =====")
    user_info = get_current_user(token)
    print(json.dumps(user_info, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()