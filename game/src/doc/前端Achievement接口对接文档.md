# Achievement接口前端对接文档

## 📋 概述

Achievement接口提供了**公开的**成就数据查看功能，所有用户都可以查看其他用户的成就记录。接口支持成就列表查询、详情查看、统计信息等功能。

## 🔗 基础信息

- **服务器地址**: `http://localhost:3000`
- **接口前缀**: `/api/achievements`
- **认证方式**: Bearer Token (用户登录后获取)
- **数据格式**: JSON

## 🚀 快速开始

### 1. 用户登录获取Token

```javascript
// 登录获取token
const loginResponse = await fetch('http://localhost:3000/users/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '18176606006',
    password: '123456'
  })
});

const loginData = await loginResponse.json();
const token = loginData.data.token;
```

## 📚 接口详情

### 1. 获取成就列表（公开查看）

**接口地址**: `GET /api/achievements`

**功能说明**: 获取成就列表，默认显示所有用户的成就，支持筛选和分页

#### 请求参数

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| page | number | 否 | 1 | 页码，从1开始 |
| limit | number | 否 | 10 | 每页数量，最大50 |
| round | number | 否 | - | 筛选特定轮次 |
| userId | string | 否 | - | 筛选特定用户的成就 |
| myOnly | boolean | 否 | false | 是否只查看自己的成就 |

#### 前端调用示例

```javascript
// 1. 查看所有用户的成就（公开模式）
const getAllAchievements = async (page = 1, limit = 10) => {
  const response = await fetch(`http://localhost:3000/api/achievements?page=${page}&limit=${limit}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};

// 2. 只查看自己的成就
const getMyAchievements = async (page = 1, limit = 10) => {
  const response = await fetch(`http://localhost:3000/api/achievements?myOnly=true&page=${page}&limit=${limit}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};

// 3. 查看特定用户的成就
const getUserAchievements = async (userId, page = 1, limit = 10) => {
  const response = await fetch(`http://localhost:3000/api/achievements?userId=${userId}&page=${page}&limit=${limit}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};

// 4. 按轮次筛选成就
const getAchievementsByRound = async (round, page = 1, limit = 10) => {
  const response = await fetch(`http://localhost:3000/api/achievements?round=${round}&page=${page}&limit=${limit}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "achievements": [
      {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "userId": {
          "_id": "68ca372d101fe1e4b18a1532",
          "phone": "181****6006",
          "username": "玩家001"
        },
        "round": 6,
        "score": 85,
        "highestRarityCard": {
          "cardId": "64f8a1b2c3d4e5f6a7b8c9d2",
          "rarity": "legendary"
        },
        "latestEndingPhoto": {
          "endingId": "64f8a1b2c3d4e5f6a7b8c9d3",
          "photoUrl": "https://example.com/photo.jpg"
        },
        "createdTime": "2025-09-17T08:36:04.937Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalItems": 4,
      "itemsPerPage": 10
    },
    "queryInfo": {
      "isPublicView": true,
      "targetUserId": null
    }
  },
  "message": "获取成就列表成功"
}
```

### 2. 获取成就详情（公开查看）

**接口地址**: `GET /api/achievements/:id`

**功能说明**: 获取指定成就的详细信息，可以查看任意用户的成就

#### 前端调用示例

```javascript
const getAchievementDetail = async (achievementId) => {
  const response = await fetch(`http://localhost:3000/api/achievements/${achievementId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "userId": {
      "_id": "68ca372d101fe1e4b18a1532",
      "phone": "181****6006",
      "username": "玩家001"
    },
    "round": 6,
    "score": 85,
    "highestRarityCard": {
      "cardId": "64f8a1b2c3d4e5f6a7b8c9d2",
      "rarity": "legendary"
    },
    "latestEndingPhoto": {
      "endingId": "64f8a1b2c3d4e5f6a7b8c9d3",
      "photoUrl": "https://example.com/photo.jpg"
    },
    "createdTime": "2025-09-17T08:36:04.937Z",
    "isOwnAchievement": false
  },
  "message": "获取成就详情成功"
}
```

### 3. 获取成就统计信息（公开查看）

**接口地址**: `GET /api/achievements/stats`

**功能说明**: 获取成就统计信息，支持查看全局统计或特定用户统计

#### 请求参数

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| userId | string | 否 | - | 筛选特定用户的统计 |
| myOnly | boolean | 否 | false | 是否只查看自己的统计 |

#### 前端调用示例

```javascript
// 1. 获取全局统计信息
const getGlobalStats = async () => {
  const response = await fetch('http://localhost:3000/api/achievements/stats', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};

// 2. 获取自己的统计信息
const getMyStats = async () => {
  const response = await fetch('http://localhost:3000/api/achievements/stats?myOnly=true', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};

// 3. 获取特定用户的统计信息
const getUserStats = async (userId) => {
  const response = await fetch(`http://localhost:3000/api/achievements/stats?userId=${userId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "totalAchievements": 4,
    "totalScore": 340,
    "avgScore": 85.0,
    "maxScore": 98,
    "minScore": 72,
    "uniqueUsersCount": 1,
    "roundStats": [
      {
        "round": 5,
        "score": 78,
        "createdTime": "2025-09-17T08:01:56.304Z",
        "userId": "68ca372d101fe1e4b18a1532"
      },
      {
        "round": 6,
        "score": 85,
        "createdTime": "2025-09-17T08:04:17.523Z",
        "userId": "68ca372d101fe1e4b18a1532"
      }
    ],
    "queryInfo": {
      "isPublicView": true,
      "targetUserId": null
    }
  },
  "message": "获取成就统计信息成功"
}
```

## 🎯 前端实现建议

### 1. 成就列表页面

```javascript
// 成就列表组件示例
const AchievementList = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({});
  const [viewMode, setViewMode] = useState('all'); // 'all', 'mine', 'user'
  const [currentPage, setCurrentPage] = useState(1);

  // 获取成就列表
  const fetchAchievements = async (page = 1, mode = 'all', userId = null) => {
    setLoading(true);
    try {
      let url = `http://localhost:3000/api/achievements?page=${page}&limit=10`;
      
      if (mode === 'mine') {
        url += '&myOnly=true';
      } else if (mode === 'user' && userId) {
        url += `&userId=${userId}`;
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setAchievements(data.data.achievements);
        setPagination(data.data.pagination);
      }
    } catch (error) {
      console.error('获取成就列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 切换查看模式
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    setCurrentPage(1);
    fetchAchievements(1, mode);
  };

  return (
    <div>
      {/* 查看模式切换 */}
      <div className="view-mode-tabs">
        <button 
          className={viewMode === 'all' ? 'active' : ''}
          onClick={() => handleViewModeChange('all')}
        >
          所有成就
        </button>
        <button 
          className={viewMode === 'mine' ? 'active' : ''}
          onClick={() => handleViewModeChange('mine')}
        >
          我的成就
        </button>
      </div>

      {/* 成就列表 */}
      <div className="achievement-list">
        {achievements.map(achievement => (
          <div key={achievement._id} className="achievement-item">
            <h3>轮次 {achievement.round}</h3>
            <p>分数: {achievement.score}</p>
            <p>玩家: {achievement.userId.username || achievement.userId.phone}</p>
            <p>时间: {new Date(achievement.createdTime).toLocaleString()}</p>
          </div>
        ))}
      </div>

      {/* 分页 */}
      <div className="pagination">
        <button 
          disabled={currentPage === 1}
          onClick={() => {
            const newPage = currentPage - 1;
            setCurrentPage(newPage);
            fetchAchievements(newPage, viewMode);
          }}
        >
          上一页
        </button>
        <span>{currentPage} / {pagination.totalPages}</span>
        <button 
          disabled={currentPage === pagination.totalPages}
          onClick={() => {
            const newPage = currentPage + 1;
            setCurrentPage(newPage);
            fetchAchievements(newPage, viewMode);
          }}
        >
          下一页
        </button>
      </div>
    </div>
  );
};
```

### 2. 统计信息组件

```javascript
const AchievementStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/achievements/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('获取统计信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <div>加载中...</div>;
  if (!stats) return <div>暂无数据</div>;

  return (
    <div className="stats-container">
      <h2>成就统计</h2>
      <div className="stats-grid">
        <div className="stat-item">
          <h3>总成就数</h3>
          <p>{stats.totalAchievements}</p>
        </div>
        <div className="stat-item">
          <h3>参与用户数</h3>
          <p>{stats.uniqueUsersCount}</p>
        </div>
        <div className="stat-item">
          <h3>平均分数</h3>
          <p>{stats.avgScore || 0}</p>
        </div>
        <div className="stat-item">
          <h3>最高分数</h3>
          <p>{stats.maxScore || 0}</p>
        </div>
      </div>
    </div>
  );
};
```

## ⚠️ 注意事项

1. **认证Token**: 所有接口都需要在请求头中携带有效的Bearer Token
2. **错误处理**: 请妥善处理网络错误和API错误响应
3. **分页处理**: 成就列表支持分页，建议实现分页组件
4. **权限标识**: 响应中的`isOwnAchievement`字段可用于区分是否为当前用户的成就
5. **查看模式**: `queryInfo`字段提供了当前查看模式的信息，可用于UI状态管理

## 🔧 调试建议

1. 使用浏览器开发者工具查看网络请求
2. 检查Token是否正确设置
3. 确认服务器地址和端口号
4. 查看控制台错误信息

## 📞 技术支持

如有问题，请检查：
1. 服务器是否正常运行 (`http://localhost:3000`)
2. 用户是否已正确登录并获取Token
3. 请求参数格式是否正确
4. 网络连接是否正常