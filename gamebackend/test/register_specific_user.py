import requests
import json

# 服务器地址
BASE_URL = "http://localhost:3000"

def register_specific_user():
    """注册指定的用户账号"""
    print("===== 注册指定用户账号 =====")
    
    # 用户信息 - 修改为符合中国手机号格式的11位号码
    user_data = {
        "phone": "17077593580",
        "password": "123456",
        "confirmPassword": "123456"
    }
    
    try:
        # 发送注册请求
        print(f"发送请求到: {BASE_URL}/users/register")
        print(f"请求数据: {json.dumps(user_data, ensure_ascii=False)}")
        
        response = requests.post(f"{BASE_URL}/users/register", json=user_data)
        
        print(f"响应状态码: {response.status_code}")
        print(f"响应头: {dict(response.headers)}")
        print(f"响应内容: {response.text}")
        
        if response.status_code == 200:
            try:
                result = response.json()
                print(f"解析后的JSON: {json.dumps(result, indent=2, ensure_ascii=False)}")
                
                if result.get("success"):
                    print(f"✅ 账号 {user_data['phone']} 注册成功！")
                    return True
                else:
                    print(f"❌ 注册失败: {result.get('message', '未知错误')}")
                    return False
            except json.JSONDecodeError as e:
                print(f"❌ JSON解析错误: {str(e)}")
                return False
        else:
            print(f"❌ HTTP错误: {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保服务器正在运行")
        return False
    except Exception as e:
        print(f"❌ 发生错误: {str(e)}")
        return False

def test_login():
    """测试登录指定账号"""
    print("\n===== 测试登录指定账号 =====")
    
    login_data = {
        "phone": "17077593580",
        "password": "123456"
    }
    
    try:
        print(f"发送登录请求到: {BASE_URL}/users/login")
        response = requests.post(f"{BASE_URL}/users/login", json=login_data)
        
        print(f"登录响应状态码: {response.status_code}")
        print(f"登录响应内容: {response.text}")
        
        if response.status_code == 200:
            try:
                result = response.json()
                print(f"登录结果: {json.dumps(result, indent=2, ensure_ascii=False)}")
                
                if result.get("success"):
                    print(f"✅ 账号 {login_data['phone']} 登录成功！")
                    return result.get("data", {}).get("token")
                else:
                    print(f"❌ 登录失败: {result.get('message', '未知错误')}")
                    return None
            except json.JSONDecodeError as e:
                print(f"❌ 登录JSON解析错误: {str(e)}")
                return None
        else:
            print(f"❌ 登录HTTP错误: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ 登录时发生错误: {str(e)}")
        return None

if __name__ == "__main__":
    # 注册账号
    register_success = register_specific_user()
    
    # 如果注册成功或账号已存在，尝试登录
    if register_success or True:  # 即使注册失败也尝试登录（可能账号已存在）
        token = test_login()
        if token:
            print(f"\n🎉 账号 1707759358 已可正常使用！")
        else:
            print(f"\n⚠️ 账号可能存在问题，请检查")