# 生态守护者游戏完整系统流程图

## 项目概述

这是一个完整的生态保护主题游戏系统，包含Vue 3前端应用和Node.js后端服务。用户通过拍照识别动植物来收集卡片，完成生态保护任务，体验个性化的故事剧情。

## 技术架构总览

```mermaid
graph TB
    subgraph "前端层 Frontend"
        A[Vue 3 + Vite]
        B[组件化架构]
        C[响应式状态管理]
        D[移动端适配]
    end
    
    subgraph "网络层 Network"
        E[HTTP/HTTPS]
        F[JWT认证]
        G[文件上传]
        H[实时通信]
    end
    
    subgraph "后端层 Backend"
        I[Node.js + Express]
        J[RESTful API]
        K[中间件系统]
        L[业务逻辑层]
    end
    
    subgraph "数据层 Database"
        M[MongoDB]
        N[用户数据]
        O[照片数据]
        P[成就数据]
    end
    
    subgraph "外部服务 External Services"
        Q[阿里云OSS存储]
        R[通义千问AI]
        S[CosyVoice语音合成]
        T[图像生成服务]
    end
    
    A --> E
    E --> I
    I --> M
    L --> Q
    L --> R
    L --> S
    L --> T
```

## 技术栈对比

| 层级 | 前端 | 后端 |
|------|------|------|
| **框架** | Vue 3 (Composition API) | Node.js + Express |
| **构建工具** | Vite | npm scripts |
| **数据库** | localStorage (本地缓存) | MongoDB + Mongoose |
| **认证** | JWT Token 客户端管理 | JWT Token 服务端验证 |
| **文件处理** | FormData + Blob | Multer + 阿里云OSS |
| **AI集成** | API调用 | 通义千问 + CosyVoice |
| **样式** | CSS3 + Font Awesome | - |
| **状态管理** | Vue Reactivity | Express中间件 |

---

## 1. 系统整体架构流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant F as 前端应用
    participant A as API网关
    participant B as 后端服务
    participant DB as 数据库
    participant AI as AI服务
    participant OSS as 云存储
    
    Note over U,OSS: 完整的用户交互流程
    
    U->>F: 访问应用
    F->>F: 检查本地Token
    alt Token有效
        F->>A: 验证Token
        A->>B: 转发请求
        B->>DB: 查询用户信息
        DB->>B: 返回用户数据
        B->>A: 返回验证结果
        A->>F: 用户已认证
        F->>U: 显示主界面
    else Token无效/不存在
        F->>U: 显示登录界面
        U->>F: 输入登录信息
        F->>A: 发送登录请求
        A->>B: 验证用户凭据
        B->>DB: 查询用户
        DB->>B: 返回用户信息
        B->>B: 生成JWT Token
        B->>A: 返回Token和用户信息
        A->>F: 登录成功
        F->>F: 保存Token到localStorage
        F->>U: 显示主界面
    end
    
    Note over U,OSS: 照片上传识别流程
    U->>F: 拍摄/选择照片
    F->>F: 文件验证
    F->>A: 上传照片 (multipart/form-data)
    A->>B: 转发文件
    B->>OSS: 上传到云存储
    OSS->>B: 返回文件URL
    B->>AI: 调用物种识别
    AI->>B: 返回识别结果
    B->>B: 计算稀有度
    B->>DB: 保存照片记录
    DB->>B: 确认保存
    B->>A: 返回完整照片信息
    A->>F: 照片处理完成
    F->>U: 显示识别结果
```

---

## 2. 用户认证完整流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant F as 前端组件
    participant API as API层
    participant Auth as 认证服务
    participant DB as 数据库
    participant JWT as JWT服务
    
    Note over C,JWT: 注册流程
    C->>F: 填写注册信息
    F->>F: 前端表单验证
    F->>API: POST /users/register
    API->>Auth: 验证注册数据
    Auth->>Auth: 手机号格式验证
    Auth->>Auth: 密码强度验证
    Auth->>DB: 检查手机号唯一性
    alt 手机号已存在
        DB->>Auth: 用户已存在
        Auth->>API: 返回错误
        API->>F: 注册失败
        F->>C: 显示错误信息
    else 验证通过
        Auth->>Auth: SHA-256加密密码
        Auth->>DB: 创建用户记录
        DB->>Auth: 用户创建成功
        Auth->>JWT: 生成Token (30天有效期)
        JWT->>Auth: 返回Token
        Auth->>API: 返回用户信息和Token
        API->>F: 注册成功
        F->>F: 保存Token到localStorage
        F->>C: 跳转到主界面
    end
    
    Note over C,JWT: 登录流程
    C->>F: 输入登录凭据
    F->>API: POST /users/login
    API->>Auth: 验证登录信息
    Auth->>DB: 查询用户(包含密码)
    DB->>Auth: 返回用户数据
    Auth->>Auth: 验证密码哈希
    alt 密码错误
        Auth->>API: 认证失败
        API->>F: 登录失败
        F->>C: 显示错误信息
    else 密码正确
        Auth->>JWT: 生成新Token
        JWT->>Auth: 返回Token
        Auth->>API: 返回用户信息和Token
        API->>F: 登录成功
        F->>F: 保存Token和用户信息
        F->>F: 设置Token自动刷新
        F->>C: 进入主应用
    end
    
    Note over C,JWT: Token管理
    F->>F: 定时检查Token有效期
    alt Token即将过期
        F->>API: 请求刷新Token
        API->>JWT: 验证并刷新Token
        JWT->>API: 返回新Token
        API->>F: Token刷新成功
        F->>F: 更新本地Token
    else Token已过期
        F->>F: 清除本地数据
        F->>C: 跳转到登录页面
    end
```

---

## 3. 照片上传识别完整流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant UI as 前端界面
    participant Upload as 上传组件
    participant API as API服务
    participant File as 文件处理
    participant OSS as 阿里云OSS
    participant AI as 通义千问AI
    participant Rarity as 稀有度系统
    participant DB as MongoDB
    
    U->>UI: 点击拍照按钮
    UI->>Upload: 显示PhotoUpload组件
    Upload->>U: 显示拍照选项
    
    alt 相机拍摄
        U->>Upload: 选择相机拍摄
        Upload->>Upload: 调用设备相机API
        Upload->>Upload: 获取照片文件
    else 相册选择
        U->>Upload: 选择从相册
        Upload->>Upload: 打开文件选择器
        Upload->>Upload: 获取选择的文件
    end
    
    Upload->>Upload: 文件验证
    Note right of Upload: 格式: JPG/PNG/GIF/WebP<br/>大小: ≤10MB<br/>MIME类型检查
    
    alt 验证失败
        Upload->>U: 显示错误提示
    else 验证通过
        Upload->>Upload: 创建预览URL
        Upload->>U: 显示上传进度
        Upload->>API: POST /api/photos/upload
        Note right of Upload: Content-Type: multipart/form-data<br/>Authorization: Bearer {token}
        
        API->>API: JWT认证验证
        API->>File: Multer处理文件
        File->>File: 生成唯一文件名
        Note right of File: photos/{userId}/{timestamp}_{random}.ext
        
        File->>OSS: 上传文件到云存储
        OSS->>File: 返回文件URL
        
        File->>AI: 调用物种识别API
        Note right of AI: 模型: qwen-vl-max<br/>输入: 图片URL
        AI->>File: 返回识别结果
        Note right of File: {speciesName, description, habitat}
        
        File->>DB: 获取用户照片序号
        DB->>File: 返回下一个序号
        
        File->>Rarity: 计算稀有度
        Note right of Rarity: 基于序号和保底机制<br/>SSR: 10% | SR: 20% | R: 70%
        Rarity->>File: 返回稀有度等级
        
        File->>DB: 保存照片记录
        Note right of DB: {userId, imageUrl, rarity,<br/>speciesName, description, habitat,<br/>userPhotoIndex, uploadTime}
        DB->>File: 确认保存成功
        
        File->>API: 返回完整照片信息
        API->>Upload: 上传成功
        Upload->>UI: 显示PhotoResultCard
        UI->>U: 展示识别结果和稀有度
        
        U->>UI: 确认结果
        UI->>UI: 更新游戏状态
        UI->>UI: 检查任务完成情况
        UI->>Upload: 关闭上传界面
    end
```

---

## 4. 游戏故事系统完整流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant Game as 游戏界面
    participant Story as 故事组件
    participant API as 故事API
    participant File as 文件系统
    participant AI as 通义千问AI
    participant Voice as 语音合成
    participant OSS as OSS存储
    participant DB as 数据库
    
    U->>Game: 进入游戏场景
    Game->>Story: 显示StoryDialogue
    Story->>U: 显示初始对话
    
    U->>Story: 选择"接受任务"
    Story->>Game: 触发故事推进
    Game->>API: POST /story/next
    Note right of Game: {round: 1, triggered: [], lastSummary: ""}
    
    API->>API: JWT认证验证
    API->>File: 读取故事大纲.md
    File->>API: 返回故事配置
    
    alt round < 5 (故事进行中)
        API->>API: 解析可用事件列表
        API->>API: 过滤已触发事件
        API->>API: 随机选择下一个事件
        
        API->>AI: 生成故事内容
        Note right of AI: 基于事件模板<br/>结合上轮摘要<br/>个性化生成
        AI->>API: 返回故事文本
        
        API->>API: 提取首句用于语音
        API->>Voice: 调用语音合成
        Note right of Voice: CosyVoice API<br/>文本转语音
        Voice->>API: 返回音频文件
        
        API->>OSS: 上传音频到云存储
        OSS->>API: 返回音频URL
        
        API->>Game: 返回故事事件
        Note right of API: {event, storyText, audioUrl,<br/>choices, round}
        
        Game->>Story: 更新对话内容
        Story->>Story: 播放语音
        Story->>U: 显示新故事和选择
        
        U->>Story: 做出选择
        Story->>Game: 记录用户选择
        Game->>Game: 更新triggered数组
        Game->>Game: 生成本轮摘要
        
    else round = 5 (生成结局)
        API->>API: 分析用户选择历史
        API->>File: 读取结局配置
        File->>API: 返回结局模板
        
        API->>AI: 生成结局图片提示词
        AI->>API: 返回图片描述
        
        API->>AI: 创建图片生成任务
        Note right of AI: 模型: wanx-v1<br/>基于用户选择生成个性化结局
        AI->>API: 返回任务ID
        
        API->>AI: 轮询任务状态
        AI->>API: 返回生成的图片URL
        
        API->>DB: 保存结局图片记录
        Note right of DB: {userId, imageUrl, endingType,<br/>description, triggeredEvents}
        DB->>API: 确认保存
        
        API->>Game: 返回结局信息
        Note right of API: {ending, imageUrl, description,<br/>achievements}
        
        Game->>Story: 显示结局内容
        Story->>U: 展示个性化结局
        
        Game->>Game: 触发成就检查
        Game->>API: 获取新成就
        API->>Game: 返回成就列表
        Game->>U: 显示成就奖励
    end
```

---

## 5. 稀有度系统详细机制

```mermaid
flowchart TD
    A[用户上传第N张照片] --> B[获取用户照片总数]
    B --> C[计算在10张周期中的位置]
    C --> D[position = N % 10]
    D --> E[获取当前周期已有稀有度分布]
    
    E --> F{position == 0<br/>第10张?}
    F -->|是| G[检查SSR保底机制]
    G --> H{当前周期SSR数量 == 0?}
    H -->|是| I[强制分配SSR<br/>保底触发]
    H -->|否| J[检查SR保底机制]
    J --> K{当前周期SR数量 < 2?}
    K -->|是| L[强制分配SR<br/>保底触发]
    K -->|否| M[按基础概率分配]
    
    F -->|否| N{position == 9<br/>第9张?}
    N -->|是| O[检查预留SSR位置]
    O --> P{SSR==0 且 SR>=2?}
    P -->|是| Q[强制分配SSR<br/>最后机会]
    P -->|否| R[检查SR保底需求]
    
    N -->|否| S{position >= 7<br/>第8-9张?}
    S -->|是| R
    S -->|否| T[随机概率分配]
    
    R --> U{剩余位置不足满足SR保底?}
    U -->|是| V[强制分配SR<br/>保底需求]
    U -->|否| T
    
    T --> W[基础概率]
    W --> X[SSR: 10%]
    W --> Y[SR: 20%]
    W --> Z[R: 70%]
    
    I --> AA[更新数据库]
    L --> AA
    M --> AA
    Q --> AA
    V --> AA
    X --> AA
    Y --> AA
    Z --> AA
    
    AA --> BB[返回稀有度结果]
    
    style I fill:#ff6b6b
    style Q fill:#ff6b6b
    style L fill:#4ecdc4
    style V fill:#4ecdc4
    style X fill:#ff6b6b
    style Y fill:#4ecdc4
    style Z fill:#95a5a6
```

### 稀有度保底规则：
- **SSR保底**: 每10张照片至少1张SSR
- **SR保底**: 每10张照片至少2张SR  
- **基础概率**: SSR 10%, SR 20%, R 70%
- **保底优先级**: SSR > SR > 基础概率

---

## 6. 卡片系统前后端交互

```mermaid
sequenceDiagram
    participant U as 用户
    participant Cards as 卡片页面
    participant Filter as 筛选组件
    participant API as 照片API
    participant Transform as 数据转换
    participant DB as 数据库
    participant Modal as 详情弹窗
    
    U->>Cards: 进入集卡页面
    Cards->>API: GET /api/photos
    Note right of Cards: Authorization: Bearer {token}
    
    API->>API: JWT认证验证
    API->>DB: 查询用户照片
    Note right of DB: 按上传时间倒序<br/>包含稀有度信息
    DB->>API: 返回照片列表
    
    API->>Cards: 返回照片数据
    Cards->>Transform: 转换为卡片格式
    
    Transform->>Transform: 映射稀有度等级
    Note right of Transform: R -> level:R, maxLevel:3<br/>SR -> level:SR, maxLevel:4<br/>SSR -> level:SSR, maxLevel:5
    
    Transform->>Transform: 生成卡片对象
    Note right of Transform: {id, name, rarity, level,<br/>maxLevel, fragments, image,<br/>description, habitat}
    
    Transform->>Cards: 返回卡片数组
    Cards->>Filter: 显示筛选标签
    Cards->>Cards: 按稀有度分类显示
    Cards->>U: 展示卡片收集界面
    
    U->>Filter: 选择筛选条件
    Filter->>Cards: 更新筛选状态
    Cards->>Cards: 过滤卡片列表
    Cards->>U: 显示筛选结果
    
    U->>Cards: 点击卡片
    Cards->>Modal: 显示CardDetailModal
    Modal->>Modal: 展示卡片详细信息
    Note right of Modal: 物种信息、稀有度、<br/>获得时间、栖息地等
    Modal->>U: 显示详情弹窗
    
    U->>Modal: 操作卡片
    alt 分享卡片
        Modal->>Modal: 生成分享内容
        Modal->>Modal: 调用系统分享API
        Modal->>U: 打开分享界面
    else 查看大图
        Modal->>Modal: 显示原图
        Modal->>U: 全屏查看照片
    else 关闭详情
        Modal->>Cards: 关闭弹窗
        Cards->>U: 返回卡片列表
    end
```

---

## 7. 成就系统完整流程

```mermaid
sequenceDiagram
    participant Game as 游戏系统
    participant Achievement as 成就检查
    participant API as 成就API
    participant Logic as 业务逻辑
    participant DB as 数据库
    participant User as 用户界面
    
    Game->>Achievement: 触发成就检查
    Note right of Game: 故事完成/照片上传/特殊事件
    
    Achievement->>API: GET /api/achievements
    API->>DB: 查询用户已有成就
    DB->>API: 返回成就列表
    API->>Achievement: 当前成就状态
    
    Achievement->>Logic: 计算新成就
    Logic->>Logic: 分析触发条件
    Note right of Logic: 基于故事轮次、选择历史、<br/>照片数量、稀有度分布等
    
    Logic->>Logic: 生成成就数据
    Note right of Logic: {achievementSetId, round, title,<br/>description, rarity, imageUrl}
    
    alt 有新成就
        Logic->>Achievement: 返回新成就列表
        Achievement->>API: POST /users/confirm-achievement
        Note right of Achievement: 批量确认成就
        
        API->>DB: 保存成就记录
        DB->>API: 确认保存成功
        
        API->>Logic: 计算奖励
        Logic->>Logic: 根据成就稀有度计算金币奖励
        Note right of Logic: R: +50金币<br/>SR: +100金币<br/>SSR: +200金币
        
        Logic->>API: 更新用户等级和金币
        API->>DB: 更新用户数据
        DB->>API: 确认更新
        
        API->>Achievement: 返回最终成就信息
        Achievement->>User: 显示成就获得动画
        User->>User: 播放庆祝效果
        User->>User: 显示奖励详情
        
    else 无新成就
        Logic->>Achievement: 返回空结果
        Achievement->>Game: 继续正常流程
    end
    
    Note over Game,User: 成就类型示例
    Note right of Logic: 1. 故事成就: 完成特定剧情分支<br/>2. 收集成就: 获得特定稀有度卡片<br/>3. 探索成就: 发现特定物种<br/>4. 社交成就: 分享内容获得互动
```

---

## 8. 语音合成系统流程

```mermaid
sequenceDiagram
    participant Story as 故事系统
    participant Voice as 语音API
    participant Python as Python脚本
    participant Cosy as CosyVoice服务
    participant FS as 文件系统
    participant OSS as 云存储
    participant Client as 客户端
    
    Story->>Voice: POST /api/voice/synthesize
    Note right of Story: {text: "故事文本", voice_id: "default"}
    
    Voice->>Voice: 验证文本长度 (≤500字符)
    Voice->>Voice: 生成唯一文件名
    Note right of Voice: story_{userId}_{timestamp}.mp3
    
    Voice->>Python: 调用语音合成脚本
    Note right of Python: synthesize_voice.py<br/>--text "故事文本"<br/>--output_path "文件路径"
    
    Python->>Cosy: 调用CosyVoice API
    Note right of Cosy: 模型: CosyVoice-300M<br/>语音: 中文女声<br/>语速: 正常
    
    Cosy->>Python: 返回音频数据流
    Python->>FS: 保存到本地临时目录
    Note right of FS: uploads/audio/temp/
    
    Python->>Voice: 返回本地文件路径
    Voice->>OSS: 上传音频到云存储
    Note right of OSS: bucket: game-audio<br/>path: voice/{userId}/
    
    OSS->>Voice: 返回云存储URL
    Voice->>FS: 删除本地临时文件
    Voice->>Story: 返回音频URL
    
    Story->>Client: 返回故事内容+音频URL
    Client->>Client: 自动播放语音
    Note right of Client: HTML5 Audio API<br/>支持暂停/播放控制
    
    alt 语音播放失败
        Client->>Client: 显示文本内容
        Client->>Client: 提供重试选项
    end
```

---

## 9. 数据模型关系图

```mermaid
erDiagram
    User ||--o{ Photo : uploads
    User ||--o{ Achievement : earns
    User ||--o{ EndingPhoto : generates
    User ||--o{ StoryProgress : tracks
    Photo ||--o{ CardData : transforms_to
    Achievement ||--o{ AchievementReward : provides
    
    User {
        ObjectId _id PK
        string phone UK
        string password
        number level
        number coins
        date createdAt
        date lastLoginAt
        boolean isActive
    }
    
    Photo {
        ObjectId _id PK
        ObjectId userId FK
        string imageUrl
        string rarity
        number userPhotoIndex
        string speciesName
        string description
        string habitat
        date uploadTime
        boolean isDeleted
    }
    
    Achievement {
        ObjectId _id PK
        ObjectId userId FK
        string achievementSetId
        number round
        string title
        string description
        string rarity
        string imageUrl
        date createdAt
        boolean isConfirmed
    }
    
    EndingPhoto {
        ObjectId _id PK
        ObjectId userId FK
        string imageUrl
        string endingType
        string description
        array triggeredEvents
        date createdAt
    }
    
    StoryProgress {
        ObjectId _id PK
        ObjectId userId FK
        number currentRound
        array triggeredEvents
        string lastSummary
        date lastUpdateTime
    }
    
    CardData {
        ObjectId photoId FK
        string name
        string rarity
        number level
        number maxLevel
        number fragments
        number maxFragments
        string category
    }
    
    AchievementReward {
        ObjectId achievementId FK
        number coinReward
        number expReward
        string specialReward
        date rewardedAt
    }
```

---

## 10. API接口完整映射

### 前端API调用 → 后端接口映射

| 前端功能 | 前端API调用 | 后端接口 | 说明 |
|----------|-------------|----------|------|
| **用户认证** |
| 用户注册 | `registerUser(userData)` | `POST /users/register` | 手机号+密码注册 |
| 用户登录 | `loginUser(credentials)` | `POST /users/login` | 返回JWT Token |
| 获取用户信息 | `getCurrentUser()` | `GET /users/me` | JWT认证获取当前用户 |
| 用户登出 | `logoutUser()` | `POST /users/logout` | 清除服务端会话 |
| **照片系统** |
| 上传照片 | `uploadPhoto(file, token)` | `POST /api/photos/upload` | 文件上传+AI识别 |
| 获取照片列表 | `getUserPhotos(token)` | `GET /api/photos` | 用户所有照片 |
| 获取照片统计 | `getUserPhotoStats(token)` | `GET /api/photos/stats` | 稀有度统计 |
| 删除照片 | `deletePhoto(id, token)` | `DELETE /api/photos/:id` | 软删除照片 |
| **故事系统** |
| 获取下一个故事 | `getNextStory(storyData)` | `POST /story/next` | AI生成故事内容 |
| **成就系统** |
| 获取成就列表 | `getUserAchievements(token)` | `GET /api/achievements` | 用户所有成就 |
| 确认成就 | `confirmAchievement(data)` | `POST /users/confirm-achievement` | 保存并奖励 |
| **语音系统** |
| 文本转语音 | `synthesizeVoice(text)` | `POST /api/voice/synthesize` | CosyVoice合成 |

---

## 11. 错误处理与异常流程

```mermaid
flowchart TD
    A[API请求发起] --> B{网络连接}
    B -->|失败| C[网络错误处理]
    B -->|成功| D[服务器响应]
    
    D --> E{HTTP状态码}
    E -->|200-299| F[请求成功]
    E -->|400| G[客户端错误]
    E -->|401| H[认证失败]
    E -->|403| I[权限不足]
    E -->|404| J[资源不存在]
    E -->|429| K[请求频率限制]
    E -->|500-599| L[服务器错误]
    
    C --> M[前端错误处理]
    G --> N[参数验证错误]
    H --> O[Token过期/无效]
    I --> P[权限检查失败]
    J --> Q[资源未找到]
    K --> R[限流处理]
    L --> S[服务器异常]
    
    M --> T[显示网络错误提示]
    N --> U[显示表单验证错误]
    O --> V[清除Token，跳转登录]
    P --> W[显示权限不足提示]
    Q --> X[显示资源不存在]
    R --> Y[显示请求过于频繁]
    S --> Z[显示服务器错误，提供重试]
    
    F --> AA[正常业务处理]
    T --> BB[提供重试选项]
    U --> CC[用户修正输入]
    V --> DD[重新登录]
    W --> EE[返回上级页面]
    X --> EE
    Y --> BB
    Z --> BB
    
    style H fill:#ff6b6b
    style O fill:#ff6b6b
    style V fill:#ff6b6b
    style L fill:#ff9999
    style S fill:#ff9999
```

### 错误处理策略：

#### 前端错误处理：
- **网络错误**: 显示友好提示，提供重试按钮
- **认证错误**: 自动清除本地Token，跳转登录页
- **业务错误**: 根据错误类型显示具体提示信息
- **加载状态**: 显示Loading动画，防止重复请求

#### 后端错误处理：
- **参数验证**: 详细的字段级错误信息
- **业务异常**: 统一的错误码和错误信息
- **系统异常**: 记录日志，返回通用错误信息
- **安全防护**: 敏感信息脱敏，防止信息泄露

---

## 12. 性能优化策略

### 前端优化：
```mermaid
graph TD
    A[前端性能优化] --> B[代码分割]
    A --> C[资源优化]
    A --> D[缓存策略]
    A --> E[用户体验]
    
    B --> B1[路由懒加载]
    B --> B2[组件按需加载]
    B --> B3[第三方库分离]
    
    C --> C1[图片懒加载]
    C --> C2[图片压缩]
    C --> C3[CDN加速]
    
    D --> D1[HTTP缓存]
    D --> D2[localStorage缓存]
    D --> D3[API响应缓存]
    
    E --> E1[骨架屏加载]
    E --> E2[虚拟滚动]
    E --> E3[防抖节流]
```

### 后端优化：
```mermaid
graph TD
    A[后端性能优化] --> B[数据库优化]
    A --> C[缓存策略]
    A --> D[API优化]
    A --> E[资源管理]
    
    B --> B1[索引优化]
    B --> B2[查询优化]
    B --> B3[连接池管理]
    
    C --> C1[Redis缓存]
    C --> C2[内存缓存]
    C --> C3[CDN缓存]
    
    D --> D1[响应压缩]
    D --> D2[分页查询]
    D --> D3[批量操作]
    
    E --> E1[文件上传优化]
    E --> E2[AI调用优化]
    E --> E3[并发控制]
```

---

## 13. 部署架构

```mermaid
graph TB
    subgraph "生产环境"
        A[负载均衡器]
        B[前端静态资源 CDN]
        C[后端服务集群]
        D[数据库集群]
        E[Redis缓存]
        F[文件存储 OSS]
    end
    
    subgraph "外部服务"
        G[通义千问AI]
        H[CosyVoice]
        I[监控系统]
    end
    
    A --> B
    A --> C
    C --> D
    C --> E
    C --> F
    C --> G
    C --> H
    I --> C
    I --> D
```

### 部署清单：
- **前端**: Nginx + Vue 3构建产物
- **后端**: PM2 + Node.js + Express
- **数据库**: MongoDB副本集
- **缓存**: Redis集群
- **存储**: 阿里云OSS
- **监控**: 日志收集 + 性能监控

---

## 总结

这个完整的生态守护者游戏系统通过前后端分离的架构，实现了以下核心功能：

### 🎯 核心特性：
1. **用户系统**: 完整的注册登录、JWT认证、权限管理
2. **照片识别**: AI驱动的物种识别和稀有度分配系统
3. **故事系统**: 个性化的剧情生成和语音合成
4. **卡片收集**: 基于照片的卡片系统和成就奖励
5. **社交功能**: 用户互动和内容分享

### 🏗️ 技术亮点：
- **前端**: Vue 3 + Composition API，响应式设计，移动端优化
- **后端**: Node.js + Express，RESTful API，微服务架构思想
- **AI集成**: 通义千问多模态AI，图像识别，文本生成，语音合成
- **数据管理**: MongoDB文档数据库，灵活的数据模型
- **云服务**: 阿里云OSS存储，CDN加速，高可用部署

### 🔄 业务流程：
用户通过拍摄动植物照片 → AI识别并分配稀有度 → 推进个性化故事剧情 → 获得成就奖励 → 收集卡片和分享体验

整个系统设计注重用户体验、性能优化和可扩展性，为用户提供了寓教于乐的生态保护游戏体验。