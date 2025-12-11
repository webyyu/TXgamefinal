import requests
import json

# 服务器地址
BASE_URL = "http://localhost:3000"

def simple_register_test():
    """简单的注册测试"""
    print("===== 简单注册测试 =====")
    
    # 测试注册手机号 17077593580
    user_data = {
        "phone": "17077593580",
        "password": "123456",
        "confirmPassword": "123456"
    }
    
    try:
        print(f"发送请求到: {BASE_URL}/users/register")
        print(f"请求数据: {json.dumps(user_data, ensure_ascii=False)}")
        
        response = requests.post(f"{BASE_URL}/users/register", json=user_data, timeout=10)
        
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {response.text}")
        
        if response.status_code == 201:
            result = response.json()
            print(f"✅ 注册成功！")
            print(f"用户信息: {json.dumps(result, indent=2, ensure_ascii=False)}")
            return True
        elif response.status_code == 400:
            result = response.json()
            print(f"⚠️ 客户端错误: {result.get('message', '未知错误')}")
            return False
        else:
            print(f"❌ 服务器错误: {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器")
        return False
    except Exception as e:
        print(f"❌ 发生错误: {str(e)}")
        return False

if __name__ == "__main__":
    simple_register_test()