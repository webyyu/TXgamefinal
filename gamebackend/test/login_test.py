import requests
import json

def test_login():
    print("===== 登录测试 =====")
    
    # 登录数据
    login_data = {
        "phone": "17077593580",
        "password": "123456"
    }
    
    url = "http://localhost:3000/users/login"
    print(f"发送请求到: {url}")
    print(f"请求数据: {json.dumps(login_data)}")
    
    try:
        response = requests.post(url, json=login_data)
        print(f"响应状态码: {response.status_code}")
        print(f"响应内容: {response.text}")
        
        if response.status_code == 200:
            print("✅ 登录成功！")
            data = response.json()
            print(f"用户信息: {json.dumps(data, indent=2, ensure_ascii=False)}")
        else:
            print(f"❌ 登录失败: {response.status_code}")
            
    except Exception as e:
        print(f"❌ 请求失败: {e}")

if __name__ == "__main__":
    test_login()