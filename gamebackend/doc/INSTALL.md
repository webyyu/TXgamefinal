# 项目安装指南

## 环境要求

- Node.js (推荐 v18 或更高版本)
- Python 3.7+ (用于语音合成功能)
- MongoDB (数据库)

## 安装步骤

### 1. 安装Node.js依赖

```bash
npm install
```

这个命令会自动：
- 安装所有Node.js依赖包
- 通过postinstall脚本自动安装Python依赖

### 2. 手动安装Python依赖（如果自动安装失败）

```bash
npm run install-python-deps
```

或者直接使用pip：

```bash
pip install -r requirements.txt
```

### 3. 配置环境变量

创建 `.env` 文件并配置以下变量：

```env
DASHSCOPE_API_KEY=your_dashscope_api_key
MONGODB_URI=mongodb://localhost:27017/gamebackend
JWT_SECRET=your_jwt_secret
OSS_ACCESS_KEY_ID=your_oss_access_key
OSS_ACCESS_KEY_SECRET=your_oss_secret
OSS_BUCKET=your_oss_bucket
OSS_REGION=your_oss_region
```

### 4. 启动项目

开发模式：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

## 依赖说明

### Node.js依赖
- express: Web框架
- mongoose: MongoDB ODM
- axios: HTTP客户端
- ali-oss: 阿里云OSS SDK
- dotenv: 环境变量管理
- jsonwebtoken: JWT认证
- multer: 文件上传处理
- cors: 跨域处理

### Python依赖
- dashscope: 阿里云语音合成SDK

## 功能模块

- 用户认证和管理
- 图片上传和处理
- 语音合成 (CosyVoice)
- 故事生成
- 文件管理

## API测试

运行语音合成测试：
```bash
node test/voice_test.js
```

## 故障排除

如果遇到Python依赖安装问题：
1. 确保Python已正确安装并添加到PATH
2. 手动运行：`pip install dashscope`
3. 检查Python版本：`python --version`

如果遇到语音合成问题：
1. 确保DASHSCOPE_API_KEY已正确配置
2. 检查网络连接
3. 查看服务器日志获取详细错误信息