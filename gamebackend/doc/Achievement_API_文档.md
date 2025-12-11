# Achievement API 文档

## 概述

Achievement API 提供了查看游戏成就数据的功能，包括成就列表、详情查看、统计信息等。**所有成就数据现在都是公开的**，任何用户都可以查看其他用户的成就。

## 基础信息

- **基础URL**: `http://localhost:3000/api/achievements`
- **认证方式**: Bearer Token (需要在请求头中包含 `Authorization: Bearer <token>`)
- **数据格式**: JSON

## API 端点

### 1. 获取成就列表（公开接口）

**GET** `/api/achievements`

获取成就列表，支持查看所有用户或特定用户的成就，支持分页和按轮次筛选。

#### 请求参数

| 参数名 | 类型 | 必需 | 默认值 | 说明 |
|--------|------|------|--------|------|
| page | number | 否 | 1 | 页码，从1开始 |
| limit | number | 否 | 10 | 每页数量，最大50 |
| round | number | 否 | - | 筛选特定轮次的成就 |
| userId | string | 否 | - | 筛选特定用户的成就 |
| myOnly | boolean | 否 | false | 是否只查看自己的成就 |

#### 请求示例

```bash
# 查看所有用户的成就（公开查看）
GET /api/achievements?page=1&limit=5&round=6
Authorization: Bearer <your_token>

# 查看特定用户的成就
GET /api/achievements?userId=68ca372d101fe1e4b18a1532&page=1&limit=5
Authorization: Bearer <your_token>

# 只查看自己的成就
GET /api/achievements?myOnly=true&page=1&limit=5
Authorization: Bearer <your_token>
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "achievements": [
      {
        "_id": "68ca72f43d277f33cfd6644f",
        "userId": {
          "_id": "68ca372d101fe1e4b18a1532",
          "phone": "17707759358"
        },
        "highestRarityCard": {
          "cardId": "68ca7291a16442e5a600fba2",
          "imageUrl": "https://example.com/image.png",
          "rarity": "SSR",
          "speciesName": "珍稀鸟类",
          "description": "美丽的珍稀鸟类",
          "habitat": "森林"
        },
        "latestEndingPhoto": {
          "endingId": "68ca7291a16442e5a600fba3",
          "imageUrl": "https://example.com/ending.png",
          "ending": "暂时的平静",
          "transition": "森林又变得绿油油、亮晶晶啦！",
          "round": 5
        },
        "userDescription": "这是一次精彩的冒险",
        "round": 6,
        "status": "active",
        "createdTime": "2025-09-17T08:36:04.937Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalItems": 4,
      "itemsPerPage": 5
    },
    "queryInfo": {
      "isPublicView": true,
      "targetUserId": null
    }
  },
  "message": "获取成就列表成功"
}
```

### 2. 获取单个成就详情（公开接口）

**GET** `/api/achievements/:id`

获取指定ID的成就记录详细信息，可以查看任意用户的成就详情。

#### 请求参数

| 参数名 | 类型 | 必需 | 说明 |
|--------|------|------|------|
| id | string | 是 | 成就记录的MongoDB ObjectId |

#### 请求示例

```bash
GET /api/achievements/68ca72f43d277f33cfd6644f
Authorization: Bearer <your_token>
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "achievement": {
      "_id": "68ca72f43d277f33cfd6644f",
      "userId": {
        "_id": "68ca372d101fe1e4b18a1532",
        "phone": "17707759358",
        "username": "用户名"
      },
      "highestRarityCard": {
        "cardId": {
          "_id": "68ca7291a16442e5a600fba2",
          "imageUrl": "https://example.com/image.png",
          "rarity": "SSR",
          "speciesName": "珍稀鸟类"
        },
        "imageUrl": "https://example.com/image.png",
        "rarity": "SSR",
        "speciesName": "珍稀鸟类",
        "description": "美丽的珍稀鸟类",
        "habitat": "森林"
      },
      "latestEndingPhoto": {
        "endingId": {
          "_id": "68ca7291a16442e5a600fba3",
          "imageUrl": "https://example.com/ending.png",
          "ending": "暂时的平静"
        },
        "imageUrl": "https://example.com/ending.png",
        "ending": "暂时的平静",
        "transition": "森林又变得绿油油、亮晶晶啦！",
        "round": 5
      },
      "userDescription": "这是一次精彩的冒险",
      "round": 6,
      "status": "active",
      "createdTime": "2025-09-17T08:36:04.937Z",
      "isOwnAchievement": false
    }
  },
  "message": "获取成就详情成功"
}
```

### 3. 获取成就统计信息（公开接口）

**GET** `/api/achievements/stats`

获取成就统计信息，支持查看所有用户或特定用户的统计数据。

#### 请求参数

| 参数名 | 类型 | 必需 | 默认值 | 说明 |
|--------|------|------|--------|------|
| userId | string | 否 | - | 筛选特定用户的统计 |
| myOnly | boolean | 否 | false | 是否只查看自己的统计 |

#### 请求示例

```bash
# 查看所有用户的统计（公开查看）
GET /api/achievements/stats
Authorization: Bearer <your_token>

# 查看特定用户的统计
GET /api/achievements/stats?userId=68ca372d101fe1e4b18a1532
Authorization: Bearer <your_token>

# 只查看自己的统计
GET /api/achievements/stats?myOnly=true
Authorization: Bearer <your_token>
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "totalCount": 4,
    "roundStats": [
      {
        "_id": 5,
        "count": 2,
        "latestCreated": "2025-09-17T08:36:04.937Z"
      },
      {
        "_id": 6,
        "count": 1,
        "latestCreated": "2025-09-17T08:04:17.523Z"
      }
    ],
    "rarityStats": [
      {
        "_id": "SSR",
        "count": 4
      }
    ],
    "latestAchievement": {
      "_id": "68ca72f43d277f33cfd6644f",
      "userId": {
        "_id": "68ca372d101fe1e4b18a1532",
        "phone": "17707759358"
      },
      "userDescription": "最新的成就记录",
      "round": 6,
      "createdTime": "2025-09-17T08:36:04.937Z"
    },
    "queryInfo": {
      "isPublicView": true,
      "targetUserId": null
    }
  },
  "message": "获取成就统计信息成功"
}
```

### 4. 删除成就记录

**DELETE** `/api/achievements/:id`

删除指定的成就记录（仅能删除自己的记录）。

#### 请求参数

| 参数名 | 类型 | 必需 | 说明 |
|--------|------|------|------|
| id | string | 是 | 成就记录的MongoDB ObjectId |

#### 请求示例

```bash
DELETE /api/achievements/68ca72f43d277f33cfd6644f
Authorization: Bearer <your_token>
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "deletedAchievementId": "68ca72f43d277f33cfd6644f"
  },
  "message": "成就记录删除成功"
}
```

## 错误响应

### 常见错误状态码

- **400 Bad Request**: 请求参数无效
- **401 Unauthorized**: 未提供有效的认证token
- **404 Not Found**: 请求的资源不存在或无权访问
- **500 Internal Server Error**: 服务器内部错误

### 错误响应格式

```json
{
  "success": false,
  "message": "错误描述信息"
}
```

## 数据模型

### Achievement 模型结构

```javascript
{
  _id: ObjectId,                    // 成就记录ID
  userId: ObjectId,                 // 用户ID
  highestRarityCard: {              // 最高等级卡牌信息
    cardId: ObjectId,               // 卡牌ID
    imageUrl: String,               // 卡牌图片URL
    rarity: String,                 // 稀有度 (SSR/SR/R)
    speciesName: String,            // 物种名称
    description: String,            // 描述
    habitat: String                 // 栖息地
  },
  latestEndingPhoto: {              // 最新结局图片信息
    endingId: ObjectId,             // 结局图片ID
    imageUrl: String,               // 结局图片URL
    ending: String,                 // 结局名称
    transition: String,             // 过渡文本
    round: Number                   // 轮次
  },
  userDescription: String,          // 用户描述
  round: Number,                    // 轮次
  status: String,                   // 状态 (active/archived)
  createdTime: Date                 // 创建时间
}
```

## 使用示例

### JavaScript/Node.js

```javascript
const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const token = 'your_jwt_token';

// 获取成就列表
async function getAchievements() {
  try {
    const response = await axios.get(`${BASE_URL}/api/achievements`, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      params: {
        page: 1,
        limit: 10,
        round: 6
      }
    });
    
    console.log('成就列表:', response.data);
  } catch (error) {
    console.error('获取失败:', error.response.data);
  }
}

// 获取成就统计
async function getStats() {
  try {
    const response = await axios.get(`${BASE_URL}/api/achievements/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('统计信息:', response.data);
  } catch (error) {
    console.error('获取失败:', error.response.data);
  }
}
```

### cURL

```bash
# 获取成就列表
curl -X GET "http://localhost:3000/api/achievements?page=1&limit=5" \
  -H "Authorization: Bearer your_jwt_token" \
  -H "Content-Type: application/json"

# 获取成就统计
curl -X GET "http://localhost:3000/api/achievements/stats" \
  -H "Authorization: Bearer your_jwt_token" \
  -H "Content-Type: application/json"

# 获取成就详情
curl -X GET "http://localhost:3000/api/achievements/68ca72f43d277f33cfd6644f" \
  -H "Authorization: Bearer your_jwt_token" \
  -H "Content-Type: application/json"
```

## 注意事项

1. **认证要求**: 所有接口都需要有效的JWT token
2. **权限控制**: 用户只能查看和操作自己的成就记录
3. **分页限制**: 每页最多返回50条记录
4. **数据关联**: 成就记录会自动关联用户的最高等级卡牌和最新结局图片
5. **错误处理**: 建议在客户端实现适当的错误处理逻辑

## 测试

项目中包含了完整的测试文件 `test/achievement_test.js`，可以运行以下命令进行测试：

```bash
node test/achievement_test.js
```

测试将验证所有接口的功能，包括正常情况和异常情况的处理。