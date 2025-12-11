<script setup>
import { ref, onMounted } from 'vue'
import { getAchievementsBySetId } from '../../api/achievement.js'

const props = defineProps({
  topic: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['back'])

// 响应式数据
const achievements = ref([])
const loading = ref(false)
const error = ref(null)
const showStaticData = ref(true) // 控制是否显示静态数据

// 静态数据（当接口返回空数据时显示）
const staticPosts = ref([
  {
    id: 'static-1',
    user: { name: '小草莓', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop&crop=face' },
    time: '2小时前',
    content: '今天在城市公园发现了超级美丽的樱花！粉粉的花朵像云朵一样，还有好多勤劳的小蜜蜂在采蜜～分享我的SSR樱花卡片给大家！',
    endingImage: 'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=300&h=400&fit=crop',
    sharedImages: [
      'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=200&fit=crop',
      'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=300&h=200&fit=crop'
    ],
    likes: 42,
    comments: 8
  }
])

const handleBack = () => {
  emit('back')
}

// 获取成就数据
const fetchAchievements = async () => {
  console.log('=== TopicDetail fetchAchievements 开始 ===')
  console.log('props.topic:', props.topic)
  console.log('props.topic.id:', props.topic?.id)
  
  if (!props.topic?.id) {
    console.log('topic.id 不存在，退出函数')
    return
  }
  
  loading.value = true
  error.value = null
  
  try {
    console.log('准备调用 getAchievementsBySetId，参数:', {
      setId: props.topic.id,
      options: { page: 1, limit: 10 }
    })
    
    const response = await getAchievementsBySetId(props.topic.id, {
      page: 1,
      limit: 10
    })
    
    console.log('getAchievementsBySetId 返回结果:', response)
    
    if (response.success && response.data.achievements.length > 0) {
      achievements.value = response.data.achievements
      console.log('成就数据详情:', response.data.achievements)
      response.data.achievements.forEach((achievement, index) => {
        console.log(`成就 ${index + 1}:`, {
          _id: achievement._id,
          userId: achievement.userId,
          userIdType: typeof achievement.userId,
          userDescription: achievement.userDescription,
          createdTime: achievement.createdTime
        })
      })
      showStaticData.value = false // 有数据时隐藏静态数据
    } else {
      // 接口返回空数据或失败时，显示静态数据
      achievements.value = []
      showStaticData.value = true
      console.log('接口返回空数据，显示静态内容')
    }
  } catch (err) {
    console.error('获取成就数据失败:', err)
    error.value = err.message
    showStaticData.value = true // 出错时显示静态数据
  } finally {
    loading.value = false
  }
}

// 格式化时间
const formatTime = (timeString) => {
  const date = new Date(timeString)
  const now = new Date()
  const diff = now - date
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (hours < 1) return '刚刚'
  if (hours < 24) return `${hours}小时前`
  return `${Math.floor(hours / 24)}天前`
}

// 组件挂载时获取数据
onMounted(() => {
  fetchAchievements()
})
</script>

<template>
  <div class="app-container">
    <!-- 头部 -->
    <div class="header">
      <!-- 返回按钮 -->
      <button class="back-button" @click="handleBack">
        <i class="fas fa-arrow-right"></i>
      </button>
      
      <!-- 主内容区域 -->
      <div class="header-content">
        <!-- 标题区域 -->
        <div class="topic-title-section">
          <div class="topic-title">{{ topic.title }}</div>
          <div class="topic-subtitle">
            <span class="subtitle-tag">出门调查</span>
            <span>发现身边的生物多样性</span>
          </div>
        </div>

        <!-- 信息区域 -->
        <div class="topic-info">
          <div class="info-item">
            <i class="far fa-calendar-alt"></i>
            <span>25-09-01 至 26-08-31</span>
          </div>
          <div class="info-item">
            <i class="fas fa-map-marker-alt"></i>
            <span>{{ topic.meta }}</span>
          </div>
        </div>
        
        <!-- 统计数据区域 -->
        <div class="topic-stats">
          <div class="stat-item participants">
            <i class="fas fa-fire"></i>
            <span>附近参加数</span>
            <span class="stat-number">{{ topic.stats.people }}人</span>
          </div>
          <div class="stat-item">
            <i class="far fa-file-alt"></i>
            <span>记录数</span>
            <span class="stat-number">{{ topic.stats.photos }}条</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 话题描述 -->
      <div class="topic-description">
        <div class="description-title">🌸 话题介绍</div>
        <div class="description-text">
          春天的城市公园藏着无数小秘密！分享你在公园里发现的美丽花朵、可爱昆虫、有趣植物。让我们一起记录春天的美好，守护身边的绿色家园！
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <div class="loading-text">正在加载成就数据...</div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error && !loading" class="error-container">
        <div class="error-icon">⚠️</div>
        <div class="error-text">{{ error }}</div>
        <button class="retry-button" @click="fetchAchievements">重试</button>
      </div>
      
      <!-- 动态成就数据 -->
      <div v-if="!loading && !showStaticData && achievements.length > 0">
        <div v-for="achievement in achievements" :key="achievement._id" class="post-item">
          <div class="post-header">
            <div class="user-avatar" style="background-image: url('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop&crop=face')"></div>
            <div class="user-info">
              <h4>用户{{ (() => {
                if (typeof achievement.userId === 'string') {
                  return achievement.userId.slice(-3)
                } else if (achievement.userId && typeof achievement.userId._id === 'string') {
                  return achievement.userId._id.slice(-3)
                } else if (achievement.userId && achievement.userId.username) {
                  return achievement.userId.username
                } else {
                  return '匿名'
                }
              })() }}</h4>
              <div class="post-time">{{ formatTime(achievement.createdTime) }}</div>
            </div>
          </div>
          
          <div class="post-content">
            {{ achievement.userDescription || '用户分享了一个精彩的发现！' }}
          </div>
          
          <div class="combined-media-section">
            <div class="media-content">
              <div class="story-ending" v-if="achievement.latestEndingPhoto">
                <div class="story-title">结局图片</div>
                <div class="ending-image" :style="`background-image: url('${achievement.latestEndingPhoto?.imageUrl || 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=400&fit=crop'}')`"></div>
                <div class="ending-name">{{ achievement.latestEndingPhoto?.ending || '森林探索者' }}</div>
              </div>
              <div class="shared-content" v-if="achievement.highestRarityCard">
                <div class="shared-title">分享的卡片</div>
                <div class="shared-images">
                  <div class="shared-image main-card" :style="`background-image: url('${achievement.highestRarityCard?.imageUrl || 'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=200&fit=crop'}')`">
                    <div class="rarity-badge" :class="(achievement.highestRarityCard?.rarity || 'R').toLowerCase()">
                      {{ achievement.highestRarityCard?.rarity || 'R' }}
                    </div>
                  </div>
                </div>
                <div class="card-info">
                  <div class="species-name">{{ achievement.highestRarityCard?.speciesName || '神秘生物' }}</div>
                  <div class="habitat">{{ achievement.highestRarityCard?.habitat || '未知栖息地' }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="post-actions">
            <div class="action-buttons">
              <div class="action-button">
                <i class="fas fa-heart"></i>
                <span>{{ Math.floor(Math.random() * 50) + 10 }}</span>
              </div>
              <div class="action-button">
                <i class="fas fa-comment"></i>
                <span>{{ Math.floor(Math.random() * 20) + 1 }}</span>
              </div>
              <div class="action-button">
                <i class="fas fa-share"></i>
                <span>分享</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 静态数据（当接口返回空数据时显示） -->
      <div v-if="!loading && showStaticData">
        <div v-for="post in staticPosts" :key="post.id" class="post-item">
          <div class="post-header">
            <div class="user-avatar" :style="`background-image: url('${post.user.avatar}')`"></div>
            <div class="user-info">
              <h4>{{ post.user.name }}</h4>
              <div class="post-time">{{ post.time }}</div>
            </div>
          </div>
          
          <div class="post-content">
            {{ post.content }}
          </div>
          
          <div class="combined-media-section">
            <div class="media-content">
              <div class="story-ending">
                <div class="story-title">结局图片</div>
                <div class="ending-image" :style="`background-image: url('${post.endingImage}')`"></div>
              </div>
              <div class="shared-content">
                <div class="shared-title">分享的卡片</div>
                <div class="shared-images">
                  <div v-for="(image, index) in post.sharedImages" :key="index" 
                       class="shared-image" :style="`background-image: url('${image}')`"></div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="post-actions">
            <div class="action-buttons">
              <div class="action-button liked">
                <i class="fas fa-heart"></i>
                <span>{{ post.likes }}</span>
              </div>
              <div class="action-button">
                <i class="fas fa-comment"></i>
                <span>{{ post.comments }}</span>
              </div>
              <div class="action-button">
                <i class="fas fa-share"></i>
                <span>分享</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 输入区域 -->
    <div class="input-area">
      <input class="input-box" placeholder="分享你的发现..." />
      <button class="input-button">
        <i class="fas fa-paper-plane"></i>
      </button>
    </div>
  </div>
  
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  position: relative;
}

.back-button {
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.3s ease;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.header-content {
  margin-right: 60px;
}

.topic-title-section {
  margin-bottom: 20px;
}

.topic-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
  line-height: 1.3;
}

.topic-subtitle {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  opacity: 0.9;
}

.subtitle-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.topic-info {
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
  opacity: 0.9;
}

.info-item i {
  width: 16px;
  text-align: center;
}

.topic-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.stat-item i {
  width: 16px;
  text-align: center;
}

.stat-number {
  font-weight: bold;
  margin-left: 4px;
}

.participants {
  color: #FFD700;
}

.content-area {
  flex: 1;
  overflow-y: auto;
  background: #f8f9fa;
  padding: 20px;
}

.topic-description {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.description-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 12px;
  color: #333;
}

.description-text {
  color: #666;
  line-height: 1.6;
  font-size: 14px;
}

.post-item {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.post-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  margin-right: 12px;
}

.user-info h4 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.post-time {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

.post-content {
  color: #333;
  line-height: 1.6;
  margin-bottom: 15px;
  font-size: 14px;
}

.combined-media-section {
  margin-bottom: 15px;
}

.media-content {
  display: flex;
  gap: 15px;
}

.story-ending {
  flex: 1;
}

.story-title, .shared-title {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  font-weight: 500;
}

.ending-image {
  width: 100%;
  height: 200px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
}

.shared-content {
  flex: 1;
}

.shared-images {
  display: flex;
  gap: 8px;
}

.shared-image {
  flex: 1;
  height: 96px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
}

.post-images {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
}

.post-image {
  flex: 1;
  height: 120px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
}

.post-actions {
  border-top: 1px solid #eee;
  padding-top: 15px;
}

.action-buttons {
  display: flex;
  gap: 20px;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  cursor: pointer;
  font-size: 14px;
  transition: color 0.3s ease;
}

.action-button:hover {
  color: #667eea;
}

.action-button.liked {
  color: #e74c3c;
}

.action-button i {
  font-size: 16px;
}

.input-area {
  background: white;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-top: 1px solid #eee;
}

.input-box {
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 20px;
  padding: 10px 15px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.3s ease;
}

.input-box:focus {
  border-color: #667eea;
}

.input-button {
  background: #667eea;
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.input-button:hover {
  background: #5a67d8;
  transform: scale(1.1);
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: white;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  color: #666;
  font-size: 14px;
}

/* 错误状态样式 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: white;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.error-icon {
  font-size: 32px;
  margin-bottom: 12px;
}

.error-text {
  color: #e74c3c;
  font-size: 14px;
  margin-bottom: 16px;
  text-align: center;
}

.retry-button {
  background: #667eea;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s ease;
}

.retry-button:hover {
  background: #5a67d8;
}

/* 结局名称样式 */
.ending-name {
  font-size: 12px;
  color: #667eea;
  font-weight: 600;
  margin-top: 8px;
  text-align: center;
}

/* 卡片信息样式 */
.card-info {
  margin-top: 8px;
}

.species-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.habitat {
  font-size: 12px;
  color: #666;
}

/* 主卡片样式 */
.main-card {
  position: relative;
  width: 100% !important;
  height: 120px !important;
}

/* 稀有度徽章样式 */
.rarity-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.rarity-badge.ssr {
  background: linear-gradient(45deg, #ff6b6b, #feca57);
  box-shadow: 0 2px 8px rgba(255, 107, 107, 0.4);
}

.rarity-badge.sr {
  background: linear-gradient(45deg, #a29bfe, #6c5ce7);
  box-shadow: 0 2px 8px rgba(162, 155, 254, 0.4);
}

.rarity-badge.r {
  background: linear-gradient(45deg, #74b9ff, #0984e3);
  box-shadow: 0 2px 8px rgba(116, 185, 255, 0.4);
}

.rarity-badge.n {
  background: linear-gradient(45deg, #81ecec, #00b894);
  box-shadow: 0 2px 8px rgba(129, 236, 236, 0.4);
}

/* 滚动条样式 */
.content-area::-webkit-scrollbar {
  width: 6px;
}

.content-area::-webkit-scrollbar-track {
  background: rgba(241, 241, 241, 0.5);
  border-radius: 10px;
}

.content-area::-webkit-scrollbar-thumb {
  background: rgba(136, 136, 136, 0.7);
  border-radius: 10px;
}

.content-area::-webkit-scrollbar-thumb:hover {
  background: rgba(85, 85, 85, 0.8);
}
</style>