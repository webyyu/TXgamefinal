# 前端API调用指南

## 概述

本文档专门为前端开发者提供故事生成和照片上传两个核心接口的详细调用说明。

**服务器地址：** `http://localhost:3000`

**认证方式：** 所有接口都需要JWT Token认证

---

## 1. 故事生成接口

### 接口信息
- **URL：** `POST /story/next`
- **功能：** 根据用户选择和前后文生成故事内容
- **认证：** 需要JWT Token

### 请求格式

**请求头：**
```javascript
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "application/json"
}
```

**请求体：**
```javascript
{
  "round": 1,                    // 当前轮次（1-5）
  "triggered": ["事件1", "事件2"], // 已触发的事件ID数组
  "lastSummary": "上一轮故事摘要"  // 上一轮的故事摘要（可选）
}
```

### 参数说明

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| round | number | 是 | 当前轮次，必须为1-5的正整数 |
| triggered | array | 是 | 已触发的事件ID数组，用于避免重复事件 |
| lastSummary | string | 否 | 上一轮的故事摘要，用于生成连贯的过渡文本 |

### 响应格式

#### 普通事件响应（轮次1-4）
```javascript
{
  "type": "event",
  "round": 1,
  "event": {
    "id": "事件3",
    "title": "森林守护者的考验",
    "npc": "智慧老树",
    "plot": "古老的智慧树向你发出挑战",
    "task": "收集三种不同的森林果实",
    "choices": ["接受挑战", "寻求帮助", "暂时离开"],
    "reward": "获得森林守护者称号"
  },
  "transition": "🌟 在这个充满奇迹的森林里，小朋友们即将遇到新的冒险..."
}
```

#### 结局响应（轮次5）
```javascript
{
  "type": "ending",
  "round": 5,
  "ending": "森之守护者",
  "transition": "小朋友们完成了这些精彩的冒险，现在迎来了美好的结局...",
  "imageUrl": "https://dashscope-result-xxx.oss-cn-xxx.aliyuncs.com/ending.png",
  "endingPhotoId": "60f7b3b3b3b3b3b3b3b3b3b3"
}
```

### 前端调用示例

```javascript
// 故事生成函数
async function getNextStory(round, triggeredEvents, lastSummary = '') {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('请先登录');
    }

    const response = await fetch('http://localhost:3000/story/next', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        round: round,
        triggered: triggeredEvents,
        lastSummary: lastSummary
      })
    });

    const result = await response.json();

    if (response.ok) {
      return result;
    } else {
      throw new Error(result.error || '故事生成失败');
    }
  } catch (error) {
    console.error('故事生成失败:', error);
    throw error;
  }
}

// 使用示例
async function handleStoryGeneration() {
  try {
    // 第一轮故事
    const story1 = await getNextStory(1, [], '开始冒险');
    console.log('第一轮故事:', story1);
    
    // 假设用户选择了第一个选项，触发了事件1
    const triggeredEvents = [story1.event.id];
    
    // 第二轮故事
    const story2 = await getNextStory(2, triggeredEvents, '完成了第一个任务');
    console.log('第二轮故事:', story2);
    
    // 继续游戏逻辑...
    
  } catch (error) {
    alert(`故事生成失败：${error.message}`);
  }
}
```

### React组件示例

```jsx
import React, { useState } from 'react';

const StoryComponent = () => {
  const [currentStory, setCurrentStory] = useState(null);
  const [round, setRound] = useState(1);
  const [triggeredEvents, setTriggeredEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const generateStory = async (lastSummary = '') => {
    setLoading(true);
    try {
      const story = await getNextStory(round, triggeredEvents, lastSummary);
      setCurrentStory(story);
      
      if (story.type === 'event') {
        // 用户可以选择事件
        console.log('新事件:', story.event);
      } else if (story.type === 'ending') {
        // 游戏结束，显示结局
        console.log('游戏结局:', story.ending);
      }
    } catch (error) {
      console.error('故事生成失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChoice = (choice) => {
    // 用户做出选择后，更新触发的事件
    if (currentStory && currentStory.event) {
      setTriggeredEvents([...triggeredEvents, currentStory.event.id]);
      setRound(round + 1);
      
      // 生成下一轮故事
      generateStory(`用户选择了：${choice}`);
    }
  };

  return (
    <div>
      {loading && <p>正在生成故事...</p>}
      
      {currentStory && currentStory.type === 'event' && (
        <div>
          <h3>{currentStory.event.title}</h3>
          <p>{currentStory.transition}</p>
          <p><strong>NPC:</strong> {currentStory.event.npc}</p>
          <p><strong>剧情:</strong> {currentStory.event.plot}</p>
          <p><strong>任务:</strong> {currentStory.event.task}</p>
          
          <div>
            <h4>选择你的行动：</h4>
            {currentStory.event.choices.map((choice, index) => (
              <button key={index} onClick={() => handleChoice(choice)}>
                {choice}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {currentStory && currentStory.type === 'ending' && (
        <div>
          <h3>游戏结局：{currentStory.ending}</h3>
          <p>{currentStory.transition}</p>
          {currentStory.imageUrl && (
            <img src={currentStory.imageUrl} alt="结局图片" />
          )}
        </div>
      )}
      
      {!currentStory && (
        <button onClick={() => generateStory('开始冒险')}>
          开始故事
        </button>
      )}
    </div>
  );
};

export default StoryComponent;
```

---

## 2. 照片上传接口

### 接口信息
- **URL：** `POST /api/photos/upload`
- **功能：** 上传照片并进行物种识别
- **认证：** 需要JWT Token

### 请求格式

**请求头：**
```javascript
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "Content-Type": "multipart/form-data"
}
```

**请求体：**
```javascript
// FormData格式
const formData = new FormData();
formData.append('photo', fileInput.files[0]);
```

### 文件要求

| 要求 | 说明 |
|------|------|
| 文件格式 | JPG、PNG、GIF、WebP |
| 文件大小 | 最大10MB |
| 字段名 | photo |

### 响应格式

```javascript
{
  "success": true,
  "message": "照片上传成功",
  "data": {
    "photo": {
      "id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "imageUrl": "https://vitebucket.oss-cn-hangzhou.aliyuncs.com/photos/用户ID/文件名.jpg",
      "rarity": "SSR",
      "rarityInfo": {
        "name": "超稀有",
        "color": "#ff6b6b",
        "probability": "1%"
      },
      "userPhotoIndex": 1,
      "uploadTime": "2025-01-16T18:40:27.144Z",
      "speciesName": "大熊猫",
      "description": "大熊猫是中国特有的珍稀动物，以其黑白相间的毛色和憨态可掬的外表而闻名于世。",
      "habitat": "主要分布在中国四川、陕西和甘肃的山区，栖息在海拔1200-3400米的竹林中。"
    },
    "userStats": {
      "total": 1,
      "SSR": 1,
      "SR": 0,
      "R": 0
    },
    "uploadInfo": {
      "fileName": "panda.jpg",
      "fileSize": 3570459,
      "mimeType": "image/jpeg"
    }
  }
}
```

### 前端调用示例

```javascript
// 照片上传函数
async function uploadPhoto(file) {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('请先登录');
    }

    // 文件验证
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('不支持的文件类型，请上传 JPG、PNG、GIF 或 WebP 格式的图片');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error('文件大小不能超过10MB');
    }

    // 创建FormData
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
      return result.data;
    } else {
      throw new Error(result.message || '上传失败');
    }
  } catch (error) {
    console.error('照片上传失败:', error);
    throw error;
  }
}

// 使用示例
async function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const result = await uploadPhoto(file);
    console.log('上传成功:', result);
    alert(`上传成功！识别到的物种：${result.photo.speciesName} (${result.photo.rarity})`);
  } catch (error) {
    alert(`上传失败：${error.message}`);
  }
}
```

### React组件示例

```jsx
import React, { useState } from 'react';

const PhotoUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await uploadPhoto(file);
      setUploadResult(result);
    } catch (error) {
      alert(`上传失败：${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={uploading}
        />
        {uploading && <p>正在上传...</p>}
      </div>

      {uploadResult && (
        <div style={{ marginTop: '20px' }}>
          <h3>上传成功！</h3>
          <img 
            src={uploadResult.photo.imageUrl} 
            alt={uploadResult.photo.speciesName}
            style={{ maxWidth: '300px', height: 'auto' }}
          />
          <div>
            <p><strong>物种：</strong>{uploadResult.photo.speciesName}</p>
            <p><strong>稀有度：</strong>
              <span style={{ color: uploadResult.photo.rarityInfo.color }}>
                {uploadResult.photo.rarityInfo.name} ({uploadResult.photo.rarity})
              </span>
            </p>
            <p><strong>编号：</strong>#{uploadResult.photo.userPhotoIndex}</p>
            <p><strong>描述：</strong>{uploadResult.photo.description}</p>
            <p><strong>栖息地：</strong>{uploadResult.photo.habitat}</p>
          </div>
          
          <div>
            <h4>用户统计：</h4>
            <p>总计：{uploadResult.userStats.total} 张</p>
            <p>SSR：{uploadResult.userStats.SSR} 张</p>
            <p>SR：{uploadResult.userStats.SR} 张</p>
            <p>R：{uploadResult.userStats.R} 张</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
```

### 拖拽上传示例

```jsx
import React, { useState, useRef } from 'react';

const DragDropUpload = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await handleUpload(files[0]);
    }
  };

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const result = await uploadPhoto(file);
      console.log('上传成功:', result);
    } catch (error) {
      alert(`上传失败：${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      style={{
        border: `2px dashed ${isDragging ? '#007bff' : '#ccc'}`,
        borderRadius: '8px',
        padding: '40px',
        textAlign: 'center',
        cursor: 'pointer',
        backgroundColor: isDragging ? '#f8f9fa' : 'white'
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files[0] && handleUpload(e.target.files[0])}
        style={{ display: 'none' }}
      />
      
      {uploading ? (
        <p>正在上传...</p>
      ) : (
        <div>
          <p>拖拽图片到这里或点击选择文件</p>
          <p style={{ fontSize: '12px', color: '#666' }}>
            支持 JPG、PNG、GIF、WebP 格式，最大10MB
          </p>
        </div>
      )}
    </div>
  );
};

export default DragDropUpload;
```

---

## 错误处理

### 常见错误码

| 状态码 | 错误信息 | 解决方案 |
|--------|----------|----------|
| 401 | 未授权 | 检查JWT Token是否有效 |
| 400 | 参数错误 | 检查请求参数格式 |
| 413 | 文件过大 | 压缩图片或选择更小的文件 |
| 415 | 不支持的文件类型 | 使用支持的图片格式 |
| 500 | 服务器错误 | 联系后端开发者 |

### 错误处理示例

```javascript
// 统一错误处理函数
function handleApiError(error) {
  if (error.response) {
    // 服务器返回错误状态码
    const status = error.response.status;
    const message = error.response.data?.message || error.message;
    
    switch (status) {
      case 401:
        alert('登录已过期，请重新登录');
        // 跳转到登录页面
        window.location.href = '/login';
        break;
      case 413:
        alert('文件太大，请选择小于10MB的图片');
        break;
      case 415:
        alert('不支持的文件格式，请上传JPG、PNG、GIF或WebP格式的图片');
        break;
      default:
        alert(`操作失败：${message}`);
    }
  } else {
    // 网络错误或其他错误
    alert(`网络错误：${error.message}`);
  }
}
```

---

## 注意事项

1. **认证Token：** 所有接口都需要有效的JWT Token，请确保在调用前已获取并存储Token
2. **文件大小：** 照片上传限制为10MB，建议在前端进行文件大小检查
3. **文件格式：** 只支持常见的图片格式，建议在选择文件时设置accept属性
4. **错误处理：** 请妥善处理各种错误情况，提供友好的用户提示
5. **加载状态：** 上传和故事生成可能需要较长时间，请显示加载状态
6. **网络超时：** 建议设置合理的请求超时时间，特别是文件上传操作

---

## 完整示例项目

以上示例代码可以组合成一个完整的前端应用。建议的项目结构：

```
src/
├── components/
│   ├── StoryComponent.jsx
│   ├── PhotoUpload.jsx
│   └── DragDropUpload.jsx
├── services/
│   ├── storyApi.js
│   ├── photoApi.js
│   └── authApi.js
├── utils/
│   └── errorHandler.js
└── App.jsx
```

这样的结构可以让代码更加模块化和易于维护。