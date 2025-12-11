const express = require('express');
const cors = require('cors');
// 首先加载.env文件中的环境变量
require('dotenv').config();
// 如果需要，再从key.md加载缺失的环境变量（不会覆盖已有的.env变量）
const { loadKeysFromFile } = require('./src/utils/fileUtils');
loadKeysFromFile();

const connectDB = require('./src/config/db');

// 路由导入
const imageRoutes = require('./src/routes/imageRoutes');
const storyRoutes = require('./src/routes/storyRoutes');
const userRoutes = require('./src/routes/userRoutes');
const photoRoutes = require('./src/routes/photoRoutes');
const voiceRoutes = require('./src/routes/voiceRoutes');
const endingPhotoRoutes = require('./src/routes/endingPhotoRoutes');
const achievementRoutes = require('./src/routes/achievementRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 静态文件服务 - 提供音频文件访问
app.use('/uploads', express.static('uploads'));

// 连接数据库
connectDB();

// 基础路由
app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

app.get('/db-status', (req, res) => {
  const mongoose = require('mongoose');
  const state = mongoose.connection.readyState; // 0=disconnected,1=connected,2=connecting,3=disconnecting
  res.json({ readyState: state });
});

// API路由
app.use('/ai', imageRoutes);
app.use('/api/story', storyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/ending-photos', endingPhotoRoutes);
app.use('/api/achievements', achievementRoutes);

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
