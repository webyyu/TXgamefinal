# 生态守护者游戏前端流程图

## 项目概述

这是一个基于Vue 3的生态保护主题游戏应用，用户通过拍照识别动植物来收集卡片，完成生态保护任务。

## 技术栈
- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **HTTP客户端**: Axios + Fetch API
- **样式**: CSS3 + Font Awesome图标
- **认证**: JWT Token
- **文件上传**: FormData + Blob

---

## 1. 应用启动流程

```mermaid
graph TD
    A[应用启动] --> B[main.js 初始化Vue应用]
    B --> C[挂载App.vue组件]
    C --> D[检查认证状态 checkAuthStatus]
    D --> E{Token存在?}
    E -->|否| F[显示登录界面]
    E -->|是| G{Token有效?}
    G -->|否| H[清除Token数据]
    H --> F
    G -->|是| I[获取用户信息 getCurrentUser]
    I --> J{获取成功?}
    J -->|否| H
    J -->|是| K[设置用户状态]
    K --> L[启动Token刷新检查]
    L --> M[显示主应用界面]
```

### 技术细节：
- **Token管理**: 使用localStorage存储token和过期时间
- **自动刷新**: 每5分钟检查token状态，自动刷新
- **过期处理**: 监听tokenExpired事件，自动登出

---

## 2. 用户认证流程

```mermaid
graph TD
    A[用户访问应用] --> B{已登录?}
    B -->|否| C[显示AuthContainer]
    C --> D[默认显示Login组件]
    D --> E[用户输入账号密码]
    E --> F[点击登录按钮]
    F --> G[调用登录API]
    G --> H{登录成功?}
    H -->|否| I[显示错误信息]
    I --> D
    H -->|是| J[保存Token到localStorage]
    J --> K[触发login-success事件]
    K --> L[设置用户状态]
    L --> M[进入主应用]
    
    D --> N[点击注册链接]
    N --> O[显示Register组件]
    O --> P[用户填写注册信息]
    P --> Q[调用注册API]
    Q --> R{注册成功?}
    R -->|否| S[显示错误信息]
    S --> O
    R -->|是| T[切换到登录页面]
    T --> D
```

### API接口：
- **登录**: `POST /auth/login`
- **注册**: `POST /auth/register`
- **获取用户信息**: `GET /auth/user`
- **登出**: `POST /auth/logout`

---

## 3. 主应用界面结构

```mermaid
graph TD
    A[App.vue 主容器] --> B[TabBar 底部导航]
    A --> C[主内容区域]
    C --> D{当前Tab}
    D -->|game| E[GameScene 游戏场景]
    D -->|cards| F[CardsPage 卡片页面]
    D -->|social| G[SocialPage 社交页面]
    
    B --> H[游戏Tab]
    B --> I[集卡Tab]
    B --> J[社交Tab]
    
    H --> K[切换到游戏场景]
    I --> L[切换到卡片页面]
    J --> M[切换到社交页面]
```

### 状态管理：
- **activeTab**: 当前激活的标签页
- **playerEnergy**: 玩家能量值
- **level**: 玩家等级
- **coins**: 游戏币数量
- **forestHealth**: 森林健康度

---

## 4. 游戏场景流程

```mermaid
graph TD
    A[进入GameScene] --> B[初始化游戏状态]
    B --> C[显示故事对话 StoryDialogue]
    C --> D[显示选择按钮 ChoiceButtons]
    D --> E{用户选择}
    E -->|接受任务| F[更新故事状态]
    E -->|询问详情| G[显示详细信息]
    E -->|开始探索| H[显示拍照按钮]
    
    F --> I[显示任务目标]
    I --> H
    G --> D
    H --> J[用户点击拍照]
    J --> K[打开PhotoUpload组件]
    K --> L[用户选择/拍摄照片]
    L --> M[上传照片到服务器]
    M --> N{上传成功?}
    N -->|否| O[显示错误信息]
    O --> K
    N -->|是| P[AI识别照片内容]
    P --> Q[显示PhotoResultCard]
    Q --> R[更新游戏状态]
    R --> S[检查任务完成情况]
    S --> T{任务完成?}
    T -->|否| U[继续游戏]
    T -->|是| V[显示成就奖励]
    U --> H
    V --> W[解锁新内容]
```

### 游戏状态管理：
```javascript
gameState = {
  forestHealth: 25,        // 森林健康度
  playerEnergy: 85,        // 玩家能量
  ecoCoins: 120,          // 生态币
  currentStory: 'intro',   // 当前故事节点
  photosCollected: 0,      // 收集的照片数量
  missions: {
    photographer: { current: 0, target: 1, completed: false },
    observer: { current: 0, target: 3, completed: false },
    guardian: { current: 25, target: 50, completed: false }
  }
}
```

---

## 5. 照片上传与识别流程

```mermaid
graph TD
    A[用户点击拍照按钮] --> B[显示PhotoUpload模态框]
    B --> C[用户选择照片来源]
    C --> D{选择方式}
    D -->|相机拍摄| E[调用设备相机]
    D -->|相册选择| F[打开文件选择器]
    
    E --> G[获取照片文件]
    F --> G
    G --> H[文件验证]
    H --> I{验证通过?}
    I -->|否| J[显示错误提示]
    J --> C
    I -->|是| K[创建预览URL]
    K --> L[显示上传进度]
    L --> M[调用uploadPhoto API]
    M --> N[发送FormData到服务器]
    N --> O{上传成功?}
    O -->|否| P[显示上传失败]
    P --> C
    O -->|是| Q[服务器AI识别]
    Q --> R[返回识别结果]
    R --> S[显示PhotoResultCard]
    S --> T[展示识别信息]
    T --> U[用户确认结果]
    U --> V[更新游戏数据]
    V --> W[关闭上传界面]
```

### 文件验证规则：
- **支持格式**: JPG, PNG, GIF, WebP
- **文件大小**: 最大10MB
- **安全检查**: MIME类型验证

### API调用：
```javascript
// 上传照片
POST /api/photos/upload
Content-Type: multipart/form-data
Authorization: Bearer {token}

// 响应格式
{
  success: true,
  data: {
    id: "photo_id",
    imageUrl: "https://...",
    speciesName: "识别的物种名称",
    rarity: "R|SR|SSR",
    description: "物种描述",
    habitat: "栖息地信息"
  }
}
```

---

## 6. 卡片收集系统流程

```mermaid
graph TD
    A[进入CardsPage] --> B[获取用户照片数据]
    B --> C[调用getUserPhotos API]
    C --> D[转换照片为卡片格式]
    D --> E[按稀有度分类]
    E --> F[显示ProfileSection]
    F --> G[显示FilterTabs]
    G --> H[显示CategorySection]
    H --> I[用户筛选卡片]
    I --> J{筛选条件}
    J -->|全部| K[显示所有卡片]
    J -->|按稀有度| L[显示对应稀有度卡片]
    J -->|按类型| M[显示对应类型卡片]
    
    K --> N[用户点击卡片]
    L --> N
    M --> N
    N --> O[显示CardDetailModal]
    O --> P[展示卡片详细信息]
    P --> Q[用户操作]
    Q --> R{操作类型}
    R -->|升级| S[消耗材料升级]
    R -->|分享| T[打开分享功能]
    R -->|关闭| U[返回卡片列表]
```

### 卡片数据结构：
```javascript
card = {
  id: "unique_id",
  name: "物种名称",
  rarity: "R|SR|SSR",
  level: 1,
  maxLevel: 3-5,
  fragments: 1,
  maxFragments: 5,
  image: "图片URL",
  description: "描述信息",
  habitat: "栖息地",
  originalPhoto: {} // 原始照片数据
}
```

---

## 7. 社交功能流程

```mermaid
graph TD
    A[进入SocialPage] --> B[显示话题列表]
    B --> C[用户浏览话题]
    C --> D[点击话题卡片]
    D --> E[显示TopicDetail]
    E --> F[加载话题详情]
    F --> G[显示评论列表]
    G --> H[用户交互]
    H --> I{交互类型}
    I -->|点赞| J[发送点赞请求]
    I -->|评论| K[显示评论输入框]
    I -->|分享| L[打开分享选项]
    
    J --> M[更新点赞状态]
    K --> N[用户输入评论]
    N --> O[提交评论]
    O --> P[刷新评论列表]
    L --> Q[调用系统分享]
    
    B --> R[侧边栏Sidebar]
    R --> S[用户信息]
    S --> T[成就展示]
    T --> U[好友列表]
```

---

## 8. 数据流与状态管理

```mermaid
graph TD
    A[用户操作] --> B[组件事件触发]
    B --> C[调用API接口]
    C --> D[发送HTTP请求]
    D --> E[服务器处理]
    E --> F[返回响应数据]
    F --> G[更新本地状态]
    G --> H[触发视图更新]
    H --> I[用户看到变化]
    
    J[localStorage] --> K[Token管理]
    K --> L[请求头添加Authorization]
    L --> D
    
    M[错误处理] --> N[显示错误提示]
    N --> O[用户重试或返回]
    
    P[加载状态] --> Q[显示Loading动画]
    Q --> R[禁用用户操作]
    R --> S[请求完成后恢复]
```

### API基础配置：
```javascript
// 环境配置
const API_BASE_URL = 'http://localhost:3000'
const API_BASE = '/api'

// 请求拦截器
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

---

## 9. 错误处理与用户体验

```mermaid
graph TD
    A[API请求] --> B{请求成功?}
    B -->|是| C[处理响应数据]
    B -->|否| D[错误类型判断]
    D --> E{错误类型}
    E -->|401 未授权| F[清除Token]
    E -->|403 禁止访问| G[显示权限错误]
    E -->|404 未找到| H[显示资源不存在]
    E -->|500 服务器错误| I[显示服务器错误]
    E -->|网络错误| J[显示网络错误]
    
    F --> K[跳转到登录页]
    G --> L[显示错误提示]
    H --> L
    I --> L
    J --> M[提供重试选项]
    
    L --> N[用户确认]
    M --> O[用户选择重试]
    O --> A
```

### 用户体验优化：
- **加载状态**: 显示Loading动画和进度提示
- **错误反馈**: 友好的错误信息和解决建议
- **离线处理**: 检测网络状态，提供离线提示
- **性能优化**: 图片懒加载，组件按需加载

---

## 10. 移动端适配

```mermaid
graph TD
    A[响应式设计] --> B[CSS媒体查询]
    B --> C[移动端优先]
    C --> D[触摸事件处理]
    D --> E[手势支持]
    E --> F[设备API调用]
    
    F --> G{设备功能}
    G -->|相机| H[调用设备相机]
    G -->|GPS| I[获取位置信息]
    G -->|传感器| J[陀螺仪数据]
    
    K[性能优化] --> L[图片压缩]
    L --> M[懒加载]
    M --> N[缓存策略]
    N --> O[离线支持]
```

### 移动端特性：
- **最大宽度**: 430px容器
- **触摸优化**: 44px最小点击区域
- **手势支持**: 滑动、缩放、长按
- **设备集成**: 相机、GPS、传感器

---

## 总结

这个前端应用采用现代化的Vue 3架构，通过组件化设计实现了完整的游戏体验。主要特点包括：

1. **模块化架构**: 清晰的组件分层和职责分离
2. **状态管理**: 响应式数据流和本地存储
3. **用户体验**: 流畅的交互和友好的错误处理
4. **移动优先**: 针对移动设备优化的界面和交互
5. **安全性**: JWT认证和文件上传安全验证

整个应用围绕"拍照识别-收集卡片-社交分享"的核心循环，为用户提供了寓教于乐的生态保护体验。