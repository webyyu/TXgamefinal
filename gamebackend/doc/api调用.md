# API调用文档

## 照片上传系统 API

### 前提条件
- 用户需要先注册并登录获取JWT Token
- 所有照片相关接口都需要在请求头中携带认证信息
- 服务器地址：http://localhost:3000

### 1. 用户注册
**POST** `/users/register`

**请求体：**
```json
{
  "phone": "13800138001",
  "password": "123456",
  "confirmPassword": "123456"
}
```

**成功响应：**
```json
{
  "success": true,
  "message": "用户注册成功",
  "data": {
    "user": {
      "id": "用户ID",
      "phone": "13800138001"
    }
  }
}
```

### 2. 用户登录
**POST** `/users/login`

**请求体：**
```json
{
  "phone": "13800138001",
  "password": "123456"
}
```

**成功响应：**
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "user": {
      "id": "用户ID",
      "phone": "13800138001"
    },
    "token": "JWT_TOKEN_HERE"
  }
}
```

### 3. 照片上传
**POST** `/api/photos/upload`

**请求头：**
```
Authorization: Bearer JWT_TOKEN_HERE
Content-Type: multipart/form-data
```

**请求体：**
- `photo`: 图片文件 (支持JPG、PNG、GIF、WebP格式，最大10MB)

**成功响应：**
```json
{
  "success": true,
  "message": "照片上传成功",
  "data": {
    "photo": {
      "id": "照片ID",
      "imageUrl": "https://vitebucket.oss-cn-hangzhou.aliyuncs.com/photos/用户ID/文件名.jpg",
      "rarity": "R|SR|SSR",
      "rarityInfo": {
        "name": "普通|稀有|超稀有",
        "color": "#颜色代码",
        "probability": "概率百分比"
      },
      "userPhotoIndex": 1,
      "uploadTime": "2025-01-16T18:40:27.144Z",
      "speciesName": "大熊猫",
      "description": "大熊猫是中国特有的珍稀动物，以其黑白相间的毛色和憨态可掬的外表而闻名于世。",
      "habitat": "主要分布在中国四川、陕西和甘肃的山区，栖息在海拔1200-3400米的竹林中。"
    },
    "userStats": {
      "total": 1,
      "SSR": 0,
      "SR": 0,
      "R": 1
    },
    "uploadInfo": {
      "fileName": "文件名",
      "fileSize": 3570459,
      "mimeType": "image/jpeg"
    }
  }
}
```

**响应字段说明：**
- `photo.speciesName`: 识别出的物种名称
- `photo.description`: 物种的详细描述信息
- `photo.habitat`: 物种的生活地区和栖息环境

### 4. 获取照片列表
**GET** `/api/photos`

**请求头：**
```
Authorization: Bearer JWT_TOKEN_HERE
```

**查询参数：**
- `page`: 页码 (默认1)
- `limit`: 每页数量 (默认20)
- `rarity`: 稀有度筛选 (可选: R|SR|SSR)

**成功响应：**
```json
{
  "success": true,
  "data": {
    "photos": [
      {
        "id": "照片ID",
        "imageUrl": "图片URL",
        "rarity": "R|SR|SSR",
        "rarityInfo": {
          "name": "普通|稀有|超稀有",
          "color": "#颜色代码",
          "probability": "概率百分比"
        },
        "userPhotoIndex": 1,
        "uploadTime": "2025-01-16T18:40:27.144Z",
        "speciesName": "大熊猫"
      }
    ],
    "pagination": {
      "current": 1,
      "pageSize": 20,
      "total": 100,
      "pages": 5
    },
    "userStats": {
      "total": 100,
      "SSR": 10,
      "SR": 20,
      "R": 70
    }
  }
}
```

### 5. 获取用户统计信息
**GET** `/api/photos/stats`

**请求头：**
```
Authorization: Bearer JWT_TOKEN_HERE
```

**成功响应：**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 23,
      "SSR": 2,
      "SR": 5,
      "R": 16
    },
    "cycleInfo": {
      "currentCycle": 3,
      "cycleProgress": 3,
      "nextGuarantee": 7
    }
  }
}
```

### 6. 获取照片详情
**GET** `/api/photos/:id`

**请求头：**
```
Authorization: Bearer JWT_TOKEN_HERE
```

**成功响应：**
```json
{
  "success": true,
  "data": {
    "photo": {
      "id": "照片ID",
      "imageUrl": "图片URL",
      "rarity": "R|SR|SSR",
      "rarityInfo": {
        "name": "普通|稀有|超稀有",
        "color": "#颜色代码",
        "probability": "概率百分比"
      },
      "userPhotoIndex": 1,
      "uploadTime": "2025-01-16T18:40:27.144Z"
    }
  }
}
```

### 7. 删除照片
**DELETE** `/api/photos/:id`

**请求头：**
```
Authorization: Bearer JWT_TOKEN_HERE
```

**成功响应：**
```json
{
  "success": true,
  "message": "照片删除成功"
}
```

### 8. 根据用户ID查看照片
**GET** `/api/photos/user/:userId`

**请求头：**
```
Authorization: Bearer JWT_TOKEN_HERE
```

**路径参数：**
- `userId`: 用户ID (必需)

**查询参数：**
- `page`: 页码 (默认1)
- `limit`: 每页数量 (默认20)
- `rarity`: 稀有度筛选 (可选: R|SR|SSR)

**成功响应：**
```json
{
  "success": true,
  "data": {
    "userId": "用户ID",
    "userPhone": "13800138001",
    "photos": [
      {
        "id": "照片ID",
        "imageUrl": "图片URL",
        "rarity": "R|SR|SSR",
        "rarityInfo": {
          "name": "普通|稀有|超稀有",
          "color": "#颜色代码",
          "probability": "概率百分比"
        },
        "userPhotoIndex": 1,
        "uploadTime": "2025-01-16T18:40:27.144Z",
        "speciesName": "大熊猫"
      }
    ],
    "pagination": {
      "current": 1,
      "pageSize": 20,
      "total": 100,
      "pages": 5
    },
    "userStats": {
      "total": 100,
      "SSR": 10,
      "SR": 20,
      "R": 70
    }
  }
}
```

### 稀有度系统说明
- **保底机制**：每10张照片中保证至少1张SSR、2张SR
- **稀有度分布**：
  - **R (普通)**：约70%概率，绿色 #4CAF50
  - **SR (稀有)**：约20%概率，蓝色 #2196F3  
  - **SSR (超稀有)**：约10%概率，紫色 #9C27B0
- **周期计算**：每10张照片为一个周期，系统自动保证保底

### 错误响应格式
```json
{
  "success": false,
  "message": "错误描述信息"
}
```

### 常见错误情况及处理

#### 1. 认证相关错误
- **401 Unauthorized**: Token无效或已过期
  - 处理方式：重新登录获取新的Token
  - 错误信息：`"Token无效或已过期"`

- **403 Forbidden**: 权限不足
  - 处理方式：检查用户权限或联系管理员
  - 错误信息：`"权限不足"`

#### 2. 照片上传错误
- **400 Bad Request**: 请求参数错误
  - 文件未选择：`"请选择要上传的图片文件"`
  - 文件类型不支持：`"不支持的文件类型，请上传 JPG、PNG、GIF 或 WebP 格式的图片"`
  - 文件过大：`"文件大小超过限制，最大支持10MB"`

- **500 Internal Server Error**: 服务器内部错误
  - OSS上传失败：`"图片上传失败，请重试"`
  - 数据库错误：`"服务器内部错误"`

#### 3. 照片查询错误
- **404 Not Found**: 资源不存在
  - 照片不存在：`"照片不存在"`
  - 用户不存在：`"用户不存在"`

- **400 Bad Request**: 参数格式错误
  - 用户ID格式错误：`"无效的用户ID格式"`
  - 分页参数错误：`"页码必须大于0"`

#### 4. 网络相关错误
- **超时错误**: 请求超时
  - 处理方式：重试请求或检查网络连接
  
- **网络连接错误**: 无法连接到服务器
  - 处理方式：检查服务器状态和网络连接

#### 5. 错误处理最佳实践
```javascript
// 统一错误处理函数
function handleApiError(error) {
  if (error.message.includes('Token无效') || error.message.includes('已过期')) {
    // Token过期，重新登录
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    window.location.href = '/login';
  } else if (error.message.includes('网络')) {
    // 网络错误
    alert('网络连接异常，请检查网络后重试');
  } else {
    // 其他错误
    alert('操作失败：' + error.message);
  }
}

// 在API调用中使用
async function uploadPhotoWithErrorHandling(fileInput) {
  try {
    return await uploadPhoto(fileInput);
  } catch (error) {
    handleApiError(error);
    throw error;
  }
}
```

## 前端调用示例

### JavaScript 调用示例

#### 1. 用户登录获取Token
```javascript
// 用户登录
async function loginUser(phone, password) {
  try {
    const response = await fetch('http://localhost:3000/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone: phone,
        password: password
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      // 保存token到localStorage
      localStorage.setItem('authToken', result.data.token);
      localStorage.setItem('userId', result.data.user.id);
      console.log('登录成功:', result.data.user);
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('登录失败:', error);
    throw error;
  }
}
```

#### 2. 照片上传
```javascript
// 照片上传
async function uploadPhoto(fileInput) {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('请先登录');
    }
    
    const file = fileInput.files[0];
    if (!file) {
      throw new Error('请选择要上传的图片');
    }
    
    // 检查文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('不支持的文件类型，请上传 JPG、PNG、GIF 或 WebP 格式的图片');
    }
    
    // 检查文件大小 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('文件大小不能超过10MB');
    }
    
    const formData = new FormData();
    formData.append('photo', file);
    
    const response = await fetch('http://localhost:3000/api/photos/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('照片上传成功:', result.data);
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('照片上传失败:', error);
    throw error;
  }
}

// HTML中的使用示例
/*
<input type="file" id="photoInput" accept="image/*">
<button onclick="handleUpload()">上传照片</button>

<script>
async function handleUpload() {
  const fileInput = document.getElementById('photoInput');
  try {
    const result = await uploadPhoto(fileInput);
    alert(`上传成功！识别到的物种：${result.photo.speciesName}`);
  } catch (error) {
    alert(`上传失败：${error.message}`);
  }
}
</script>
*/
```

#### 3. 获取照片列表
```javascript
// 获取当前用户的照片列表
async function getUserPhotos(page = 1, limit = 20, rarity = null) {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('请先登录');
    }
    
    let url = `http://localhost:3000/api/photos?page=${page}&limit=${limit}`;
    if (rarity) {
      url += `&rarity=${rarity}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('照片列表获取成功:', result.data);
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('获取照片列表失败:', error);
    throw error;
  }
}

// 使用示例
/*
// 获取第一页照片
getUserPhotos(1, 20).then(data => {
  console.log('照片总数:', data.userStats.total);
  data.photos.forEach(photo => {
    console.log(`照片${photo.userPhotoIndex}: ${photo.speciesName} (${photo.rarity})`);
  });
});

// 只获取SSR稀有度的照片
getUserPhotos(1, 20, 'SSR').then(data => {
  console.log('SSR照片:', data.photos);
});
*/
```

#### 4. 根据用户ID查看照片
```javascript
// 查看指定用户的照片列表
async function getPhotosByUserId(userId, page = 1, limit = 20, rarity = null) {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('请先登录');
    }
    
    let url = `http://localhost:3000/api/photos/user/${userId}?page=${page}&limit=${limit}`;
    if (rarity) {
      url += `&rarity=${rarity}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('用户照片列表获取成功:', result.data);
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('获取用户照片列表失败:', error);
    throw error;
  }
}
```

#### 5. 获取用户统计信息
```javascript
// 获取用户照片统计信息
async function getUserPhotoStats() {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('请先登录');
    }
    
    const response = await fetch('http://localhost:3000/api/photos/stats', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('用户统计信息:', result.data);
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('获取统计信息失败:', error);
    throw error;
  }
}
```

### 完整的前端页面示例
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>照片上传系统</title>
    <style>
        .photo-item {
            border: 1px solid #ddd;
            padding: 10px;
            margin: 10px;
            border-radius: 5px;
        }
        .rarity-R { border-color: #4CAF50; }
        .rarity-SR { border-color: #2196F3; }
        .rarity-SSR { border-color: #9C27B0; }
    </style>
</head>
<body>
    <div id="loginSection">
        <h2>用户登录</h2>
        <input type="text" id="phone" placeholder="手机号">
        <input type="password" id="password" placeholder="密码">
        <button onclick="handleLogin()">登录</button>
    </div>
    
    <div id="uploadSection" style="display:none;">
        <h2>照片上传</h2>
        <input type="file" id="photoInput" accept="image/*">
        <button onclick="handleUpload()">上传照片</button>
        
        <h2>我的照片</h2>
        <div id="photoList"></div>
    </div>

    <script>
        // 这里包含上面所有的JavaScript函数
        
        async function handleLogin() {
            const phone = document.getElementById('phone').value;
            const password = document.getElementById('password').value;
            
            try {
                await loginUser(phone, password);
                document.getElementById('loginSection').style.display = 'none';
                document.getElementById('uploadSection').style.display = 'block';
                loadPhotos();
            } catch (error) {
                alert('登录失败：' + error.message);
            }
        }
        
        async function handleUpload() {
            const fileInput = document.getElementById('photoInput');
            try {
                const result = await uploadPhoto(fileInput);
                alert(`上传成功！识别到的物种：${result.photo.speciesName}`);
                loadPhotos(); // 重新加载照片列表
            } catch (error) {
                alert('上传失败：' + error.message);
            }
        }
        
        async function loadPhotos() {
            try {
                const data = await getUserPhotos();
                const photoList = document.getElementById('photoList');
                photoList.innerHTML = '';
                
                data.photos.forEach(photo => {
                    const div = document.createElement('div');
                    div.className = `photo-item rarity-${photo.rarity}`;
                    div.innerHTML = `
                        <img src="${photo.imageUrl}" style="max-width: 200px;">
                        <p>物种：${photo.speciesName}</p>
                        <p>稀有度：${photo.rarityInfo.name}</p>
                        <p>序号：${photo.userPhotoIndex}</p>
                    `;
                    photoList.appendChild(div);
                });
            } catch (error) {
                console.error('加载照片失败:', error);
            }
        }
    </script>
</body>
</html>
```

---

## 文生图 API (阿里云百炼)

### 前提条件
文生图V2版API支持通过HTTP和DashScope SDK进行调用。

在调用前，您需要开通模型服务并获取API Key，再配置API Key到环境变量。

如需通过SDK进行调用，请安装DashScope SDK。目前，该SDK已支持Python和Java。

HTTP调用
图像模型处理时间较长，为了避免请求超时，HTTP调用仅支持异步获取模型结果。您需要发起两个请求：

创建任务获取任务ID：首先发起创建任务请求，该请求会返回任务ID（task_id）。

根据任务ID查询结果：使用上一步获得的任务ID，查询任务状态及结果。任务成功执行时将返回图像URL，有效期24小时。

说明
创建任务后，该任务将被加入到排队队列，等待调度执行。后续需要调用“根据任务ID查询结果接口”获取任务状态及结果。

步骤1：创建任务获取任务ID
POST https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis

请求参数
文生图文生图（使用反向提示词）
根据prompt生成图像。

 
curl -X POST https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis \
    -H 'X-DashScope-Async: enable' \
    -H "Authorization: Bearer $DASHSCOPE_API_KEY" \
    -H 'Content-Type: application/json' \
    -d '{
    "model": "wan2.2-t2i-flash",
    "input": {
        "prompt": "一间有着精致窗户的花店，漂亮的木质门，摆放着花朵"
    },
    "parameters": {
        "size": "1024*1024",
        "n": 1
    }
}'    
请求头（Headers）
Content-Type string （必选）

请求内容类型。此参数必须设置为application/json。

Authorization string（必选）

请求身份认证。接口使用阿里云百炼API-Key进行身份认证。示例值：Bearer sk-xxxx。

X-DashScope-Async string （必选）

异步处理配置参数。HTTP请求只支持异步，必须设置为enable。

请求体（Request Body）
model string （必选）

模型名称。示例值：wan2.2-t2i-flash。

input object （必选）

输入的基本信息，如提示词等。

属性

prompt string （必选）

正向提示词，用来描述生成图像中期望包含的元素和视觉特点。

支持中英文，长度不超过800个字符，每个汉字/字母占一个字符，超过部分会自动截断。

示例值：一只坐着的橘黄色的猫，表情愉悦，活泼可爱，逼真准确。

提示词的使用技巧请参见文生图Prompt指南。

negative_prompt string （可选）

反向提示词，用来描述不希望在画面中看到的内容，可以对画面进行限制。

支持中英文，长度不超过500个字符，超过部分会自动截断。

示例值：低分辨率、错误、最差质量、低质量、残缺、多余的手指、比例不良等。

parameters object （可选）

图像处理参数。

属性

size string （可选）

输出图像的分辨率。默认值是1024*1024。

图像宽高边长的像素范围为：[512, 1440]，单位像素。可任意组合以设置不同的图像分辨率，最高可达200万像素。

n integer （可选）

生成图片的数量。取值范围为1~4张，默认为4。

seed integer （可选）

随机数种子，用于控制模型生成内容的随机性。seed参数取值范围是[0, 2147483647]。

如果不提供，则算法自动生成一个随机数作为种子。如果给定了，则根据n的值分别为n张图片生成seed参数，例如n=4，算法将分别生成seed、seed+1、seed+2、seed+3作为参数的图片。

如果您希望生成内容保持相对稳定，请使用相同的seed参数值。

prompt_extend bool （可选）

是否开启prompt智能改写。开启后会使用大模型对输入prompt进行智能改写，仅对正向提示词有效。对于较短的输入prompt生成效果提升明显，但会增加3-4秒耗时。

true：默认值，开启智能改写。

false：不开启智能改写。

watermark bool （可选）

是否添加水印标识，水印位于图片右下角，文案为“AI生成”。

false：默认值，不添加水印。

true：添加水印。

响应参数
成功响应异常响应
任务已提交，状态为 PENDING（等待执行）。接下来，使用 task_id 调用查询接口获取最终结果。

此状态为提交任务后的正常中间状态，请勿重复提交。
 
{
    "output": {
        "task_status": "PENDING",
        "task_id": "0385dc79-5ff8-4d82-bcb6-xxxxxx"
    },
    "request_id": "4909100c-7b5a-9f92-bfe5-xxxxxx"
}
output object

任务输出信息。

属性

task_id string

任务ID。

task_status string

任务状态。

枚举值

PENDING：任务排队中

RUNNING：任务处理中

SUCCEEDED：任务执行成功

FAILED：任务执行失败

CANCELED：任务取消成功

UNKNOWN：任务不存在或状态未知

request_id string

请求唯一标识。可用于请求明细溯源和问题排查。

code string

请求失败的错误码。请求成功时不会返回此参数，详情请参见错误信息。

message string

请求失败的详细信息。请求成功时不会返回此参数，详情请参见错误信息。

步骤2：根据任务ID查询结果
GET https://dashscope.aliyuncs.com/api/v1/tasks/{task_id}

请求参数
查询任务结果
您需要将86ecf553-d340-4e21-xxxxxxxxx替换为真实的task_id。

 
curl -X GET https://dashscope.aliyuncs.com/api/v1/tasks/86ecf553-d340-4e21-xxxxxxxxx \
--header "Authorization: Bearer $DASHSCOPE_API_KEY"
请求头（Headers）
Authorization string（必选）

请求身份认证。接口使用阿里云百炼API-Key进行身份认证。示例值：Bearer sk-xxxx。

URL路径参数（Path parameters）
task_id string（必选）

任务ID。

响应参数
任务执行成功任务执行失败任务部分失败
任务数据（如任务状态、图像URL等）仅保留24小时，超时后会被自动清除。请您务必及时保存生成的图像。

 
{
    "request_id": "f767d108-7d50-908b-a6d9-xxxxxx",
    "output": {
        "task_id": "d492bffd-10b5-4169-b639-xxxxxx",
        "task_status": "SUCCEEDED",
        "submit_time": "2025-01-08 16:03:59.840",
        "scheduled_time": "2025-01-08 16:03:59.863",
        "end_time": "2025-01-08 16:04:10.660",
        "results": [
            {
                "orig_prompt": "一间有着精致窗户的花店，漂亮的木质门，摆放着花朵",
                "actual_prompt": "一间有着精致雕花窗户的花店，漂亮的深色木质门上挂着铜制把手。店内摆放着各式各样的鲜花，包括玫瑰、百合和向日葵，色彩鲜艳，生机勃勃。背景是温馨的室内场景，透过窗户可以看到街道。高清写实摄影，中景构图。",
                "url": "https://dashscope-result-wlcb.oss-cn-wulanchabu.aliyuncs.com/1.png"
            }
        ],
        "task_metrics": {
            "TOTAL": 1,
            "SUCCEEDED": 1,
            "FAILED": 0
        }
    },
    "usage": {
        "image_count": 1
    }
}
output object

任务输出信息。

属性

task_id string

任务ID。

task_status string

任务状态。

枚举值

PENDING：任务排队中

RUNNING：任务处理中

SUCCEEDED：任务执行成功

FAILED：任务执行失败

CANCELED：任务取消成功

UNKNOWN：任务不存在或状态未知

submit_time string

任务提交时间。格式为 YYYY-MM-DD HH:mm:ss.SSS。

scheduled_time string

任务执行时间。格式为 YYYY-MM-DD HH:mm:ss.SSS。

end_time string

任务完成时间。格式为 YYYY-MM-DD HH:mm:ss.SSS。

results array object

任务结果列表，包括图像URL、prompt、部分任务执行失败报错信息等。

数据结构

属性

orig_prompt string

原始的输入prompt。

actual_prompt string

开启prompt智能改写后实际使用的prompt。当不开启prompt智能改写时，该字段不会返回。

url string

模型生成图片的URL地址。

code string

图像错误码。部分任务执行失败时会返回该字段。

message string

图像错误信息。部分任务执行失败时会返回该字段。

task_metrics object

任务结果统计。

属性

TOTAL integer

总的任务数。

SUCCEEDED integer

任务状态为成功的任务数。

FAILED integer

任务状态为失败的任务数。

code string

请求失败的错误码。请求成功时不会返回此参数，详情请参见错误信息。

message string

请求失败的详细信息。请求成功时不会返回此参数，详情请参见错误信息。

usage object

输出信息统计。只对成功的结果计数。

属性

image_count integer

模型生成图片的数量。

request_id string

请求唯一标识。可用于请求明细溯源和问题排查。