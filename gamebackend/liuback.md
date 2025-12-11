# 游戏后端系统流程图

## 项目概述

这是一个基于Node.js + Express + MongoDB的游戏后端系统，主要功能包括用户管理、照片上传识别、故事生成、成就系统、语音合成等。游戏核心玩法是用户通过拍摄动植物照片来推进故事剧情，获得不同稀有度的卡牌奖励。

## 系统架构图

```mermaid
graph TB
    A[前端客户端] --> B[Express服务器]
    B --> C[认证中间件]
    B --> D[路由层]
    D --> E[控制器层]
    E --> F[业务逻辑层]
    F --> G[数据模型层]
    G --> H[MongoDB数据库]
    
    F --> I[外部服务]
    I --> J[阿里云OSS存储]
    I --> K[通义千问AI]
    I --> L[CosyVoice语音合成]
    
    subgraph "核心模块"
        M[用户系统]
        N[照片系统]
        O[故事系统]
        P[成就系统]
        Q[语音系统]
    end
```

## 用户注册登录流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 服务器
    participant DB as 数据库
    participant Auth as JWT认证
    
    Note over C,Auth: 用户注册流程
    C->>S: POST /users/register
    Note right of C: {phone, password, confirmPassword}
    S->>S: 验证手机号格式
    S->>S: 验证密码长度(≥6位)
    S->>S: 验证两次密码一致性
    S->>DB: 检查手机号是否已注册
    alt 手机号已存在
        S->>C: 返回错误：该手机号已被注册
    else 验证通过
        S->>S: SHA-256加密密码
        S->>DB: 创建用户记录
        Note right of DB: {phone, password, level:1, coins:120}
        S->>Auth: 生成JWT令牌(30天有效期)
        S->>C: 返回成功：{user, token}
    end
    
    Note over C,Auth: 用户登录流程
    C->>S: POST /users/login
    Note right of C: {phone, password}
    S->>S: 验证输入参数
    S->>DB: 查找用户(包含密码字段)
    alt 用户不存在
        S->>C: 返回错误：手机号或密码不正确
    else 用户存在
        S->>S: SHA-256验证密码
        alt 密码错误
            S->>C: 返回错误：手机号或密码不正确
        else 密码正确
            S->>Auth: 生成JWT令牌
            S->>C: 返回成功：{user, token}
        end
    end
```

## 照片上传识别流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 服务器
    participant OSS as 阿里云OSS
    participant AI as 通义千问AI
    participant DB as 数据库
    participant R as 稀有度系统
    
    C->>S: POST /api/photos/upload
    Note right of C: multipart/form-data + JWT token
    S->>S: 认证中间件验证JWT
    S->>S: Multer处理文件上传
    S->>S: 验证文件类型(jpg/png/gif/webp)
    S->>S: 验证文件大小(≤10MB)
    S->>DB: 验证用户是否存在
    S->>DB: 获取用户下一张照片序号
    
    S->>OSS: 上传图片到OSS
    Note right of OSS: 生成唯一文件名：photos/{userId}/{timestamp}_{random}.ext
    OSS->>S: 返回图片URL
    
    S->>AI: 调用物种识别API
    Note right of AI: 使用qwen-vl-max模型识别动植物
    AI->>S: 返回物种信息
    Note right of S: {speciesName, description, habitat}
    
    S->>R: 计算稀有度
    Note right of R: 基于用户照片序号和保底机制
    R->>S: 返回稀有度(SSR/SR/R)
    
    S->>DB: 保存照片记录
    Note right of DB: {userId, imageUrl, rarity, speciesName, description, habitat}
    S->>C: 返回完整照片信息
```

## 稀有度分配机制

```mermaid
flowchart TD
    A[用户上传照片] --> B[获取用户照片序号]
    B --> C[计算在10张周期中的位置]
    C --> D{是否第10张?}
    
    D -->|是| E[检查SSR保底]
    E --> F{SSR数量=0?}
    F -->|是| G[强制分配SSR]
    F -->|否| H[检查SR保底]
    H --> I{SR数量<2?}
    I -->|是| J[强制分配SR]
    I -->|否| K[按概率分配]
    
    D -->|否| L{是否第9张?}
    L -->|是| M[检查预留SSR位置]
    M --> N{SSR=0且SR≥2?}
    N -->|是| O[强制分配SSR]
    N -->|否| P[检查SR保底需求]
    
    L -->|否| Q{是否第8-9张?}
    Q -->|是| P[检查SR保底需求]
    Q -->|否| R[随机概率分配]
    
    P --> S{剩余位置不足满足SR保底?}
    S -->|是| T[强制分配SR]
    S -->|否| R
    
    R --> U[SSR: 10%概率]
    R --> V[SR: 20%概率]
    R --> W[R: 70%概率]
    
    G --> X[分配完成]
    J --> X
    K --> X
    O --> X
    T --> X
    U --> X
    V --> X
    W --> X
```

## 故事系统流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 服务器
    participant F as 故事大纲文件
    participant AI as 通义千问AI
    participant Voice as 语音合成
    participant OSS as OSS存储
    participant DB as 数据库
    
    C->>S: POST /story/next
    Note right of C: {round, triggered[], lastSummary}
    S->>S: 认证中间件验证JWT
    S->>S: 验证参数(round>0, triggered为数组)
    
    alt round < 5 (故事进行中)
        S->>F: 读取故事大纲.md
        S->>S: 解析事件列表
        S->>S: 过滤已触发事件
        S->>S: 随机选择下一个事件
        
        S->>AI: 生成故事内容
        Note right of AI: 基于事件模板和上轮摘要
        AI->>S: 返回故事文本
        
        S->>S: 提取第一句话用于语音合成
        S->>Voice: 合成语音文件
        Voice->>S: 返回本地音频文件路径
        S->>OSS: 上传音频到OSS
        OSS->>S: 返回音频URL
        
        S->>C: 返回故事事件
        Note right of C: {event, storyText, audioUrl, choices}
        
    else round = 5 (生成结局)
        S->>F: 读取结局配置
        S->>S: 根据triggered事件决定结局
        
        S->>AI: 生成结局图片提示词
        AI->>S: 返回图片描述
        
        S->>AI: 创建图片生成任务
        Note right of AI: 使用wan2.2-t2i-flash模型
        AI->>S: 返回任务ID
        
        S->>AI: 轮询图片生成结果
        AI->>S: 返回图片URL
        
        S->>DB: 保存结局图片记录
        S->>C: 返回结局信息
        Note right of C: {ending, imageUrl, description}
    end
```

## 成就系统流程

```mermaid
flowchart TD
    A[用户完成故事] --> B[触发成就检查]
    B --> C[获取用户已有成就]
    C --> D[根据故事轮次和选择计算新成就]
    
    D --> E{是否有新成就?}
    E -->|否| F[返回空结果]
    E -->|是| G[生成成就数据]
    
    G --> H[创建成就记录]
    H --> I{成就类型}
    
    I -->|普通成就| J[直接保存到数据库]
    I -->|特殊成就| K[需要用户确认]
    
    J --> L[返回成就信息]
    K --> M[返回待确认成就]
    
    M --> N[用户确认成就]
    N --> O[POST /users/confirm-achievement]
    O --> P[保存确认的成就]
    P --> Q[更新用户等级和金币]
    Q --> R[返回最终成就信息]
```

## 语音合成流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 服务器
    participant Python as Python脚本
    participant Cosy as CosyVoice
    participant OSS as OSS存储
    participant FS as 文件系统
    
    C->>S: POST /api/voice/synthesize
    Note right of C: {text, voice_id?, speed?, volume?}
    S->>S: 认证中间件验证
    S->>S: 验证文本长度(≤500字符)
    
    S->>S: 生成唯一文件名
    Note right of S: {type}_{userId}_{timestamp}.mp3
    
    S->>Python: 调用语音合成脚本
    Note right of Python: synthesize_voice.py
    Python->>Cosy: 调用CosyVoice API
    Cosy->>Python: 返回音频数据
    Python->>FS: 保存到本地uploads/audio/
    Python->>S: 返回本地文件路径
    
    S->>OSS: 上传音频文件到OSS
    OSS->>S: 返回OSS URL
    
    S->>FS: 删除本地临时文件
    S->>C: 返回音频URL和文件信息
```

## 数据模型关系图

```mermaid
erDiagram
    User ||--o{ Photo : uploads
    User ||--o{ Achievement : earns
    User ||--o{ EndingPhoto : generates
    
    User {
        ObjectId _id
        string phone
        string password
        number level
        number coins
        date createdAt
    }
    
    Photo {
        ObjectId _id
        ObjectId userId
        string imageUrl
        string rarity
        number userPhotoIndex
        string speciesName
        string description
        string habitat
        date uploadTime
    }
    
    Achievement {
        ObjectId _id
        ObjectId userId
        string achievementSetId
        number round
        string title
        string description
        string rarity
        string imageUrl
        date createdAt
    }
    
    EndingPhoto {
        ObjectId _id
        ObjectId userId
        string imageUrl
        string endingType
        string description
        array triggeredEvents
        date createdAt
    }
```

## API接口总览

### 用户相关接口
- `POST /users/register` - 用户注册
- `POST /users/login` - 用户登录
- `GET /users/me` - 获取当前用户信息
- `GET /users/summary-cards` - 获取用户成就总结卡片
- `POST /users/confirm-achievement` - 确认并保存成就
- `GET /users/level-coins` - 获取用户等级和金币
- `PUT /users/level-coins` - 更新用户等级和金币
- `POST /users/coins/add` - 增加金币
- `POST /users/coins/deduct` - 扣除金币

### 照片相关接口
- `POST /api/photos/upload` - 上传照片
- `GET /api/photos` - 获取用户照片列表
- `GET /api/photos/stats` - 获取用户照片统计
- `GET /api/photos/user/:userId` - 获取指定用户照片
- `GET /api/photos/:id` - 获取单张照片详情
- `DELETE /api/photos/:id` - 删除照片

### 故事相关接口
- `POST /story/next` - 获取下一个故事事件

### 成就相关接口
- `GET /api/achievements` - 获取用户成就列表
- `GET /api/achievements/stats` - 获取成就统计
- `GET /api/achievements/sets` - 获取成就集列表
- `GET /api/achievements/set/:setId` - 通过成就集ID获取成就
- `GET /api/achievements/:id` - 获取单个成就详情
- `DELETE /api/achievements/:id` - 删除成就

### 结局图片接口
- `GET /api/ending-photos` - 获取用户结局图片列表
- `GET /api/ending-photos/stats` - 获取结局图片统计
- `GET /api/ending-photos/:id` - 获取单张结局图片详情
- `DELETE /api/ending-photos/:id` - 删除结局图片

### 语音相关接口
- `GET /api/voice/config` - 获取语音配置
- `POST /api/voice/synthesize` - 文本转语音
- `POST /api/voice/validate` - 验证文本
- `GET /api/voice/download/:filename` - 下载音频文件
- `GET /api/voice/stream/:filename` - 流式播放音频
- `DELETE /api/voice/delete/:filename` - 删除音频文件
- `GET /api/voice/list` - 获取音频文件列表

### 图片生成接口
- `POST /ai/image` - 创建图像生成任务
- `GET /ai/image/:taskId` - 查询图像生成任务结果

## 核心业务逻辑

### 1. 用户游戏流程
1. 用户注册/登录获得JWT令牌
2. 用户拍摄动植物照片上传
3. 系统识别物种并分配稀有度
4. 用户进入故事模式，根据拍摄任务推进剧情
5. 完成5轮故事后生成个性化结局图片
6. 获得成就奖励，提升等级和金币

### 2. 稀有度保底机制
- 每10张照片为一个周期
- SSR保底：每10张至少1张SSR
- SR保底：每10张至少2张SR
- 基础概率：SSR 10%，SR 20%，R 70%

### 3. 故事生成机制
- 基于预设的故事大纲文件
- 每轮随机选择未触发的事件
- 使用AI生成个性化故事内容
- 第5轮根据选择历史生成结局

### 4. 成就系统
- 基于故事选择和轮次自动触发
- 支持普通成就和需确认的特殊成就
- 成就分为不同稀有度等级

## 技术栈

- **后端框架**: Node.js + Express
- **数据库**: MongoDB + Mongoose
- **认证**: JWT
- **文件上传**: Multer
- **云存储**: 阿里云OSS
- **AI服务**: 通义千问 (图像识别、文本生成、图像生成)
- **语音合成**: CosyVoice
- **其他**: CORS、dotenv、axios

## 部署和运行

1. 安装依赖：`npm install`
2. 安装Python依赖：`npm run install-python-deps`
3. 配置环境变量（.env文件）
4. 启动服务：`npm start` 或 `npm run dev`
5. 服务运行在端口3000

## 安全特性

- JWT令牌认证，30天有效期
- 密码SHA-256加密存储
- 文件类型和大小验证
- API请求参数验证
- 错误信息脱敏处理