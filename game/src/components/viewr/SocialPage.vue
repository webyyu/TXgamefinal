<script setup>
import { ref, onMounted } from 'vue'
import TopicCard from '../social/TopicCard.vue'
import TopicDetail from '../social/TopicDetail.vue'
import Sidebar from '../social/Sidebar.vue'
import { getAchievementSets } from '../../api/achievement.js'

const emit = defineEmits(['back'])
const currentView = ref('list') // 'list' 或 'detail'
const selectedTopic = ref(null)
const achievementSets = ref([])
const loading = ref(false)
const showSidebar = ref(false)

// 切换侧边栏显示状态
const toggleSidebar = () => {
  showSidebar.value = !showSidebar.value
}

const handleTopicClick = (topic) => {
  selectedTopic.value = topic
  currentView.value = 'detail'
}

const handleBackToList = () => {
  currentView.value = 'list'
  selectedTopic.value = null
}

// 获取成就集列表
async function fetchAchievementSets() {
  console.log('=== SocialPage fetchAchievementSets 开始 ===')
  loading.value = true
  
  try {
    const response = await getAchievementSets()
    console.log('SocialPage 获取成就集列表响应:', response)
    
    if (response.success && response.data && response.data.achievementSets) {
      achievementSets.value = response.data.achievementSets
      console.log('SocialPage 成功获取成就集列表:', achievementSets.value.length, '个')
      
      // 将获取到的成就集数据转换为topics格式
      updateTopicsFromAchievementSets(response.data.achievementSets)
    } else {
      console.warn('SocialPage 获取成就集列表失败，使用默认数据')
    }
  } catch (error) {
    console.error('SocialPage 获取成就集列表出错:', error)
  } finally {
    loading.value = false
  }
}

// 将成就集数据转换为topics格式
function updateTopicsFromAchievementSets(sets) {
  console.log('SocialPage 转换成就集数据为topics格式:', sets)
  
  // 将真实的成就集数据转换为topics格式
  const realTopics = sets.map((set, index) => {
    console.log(`成就集 ${index + 1}:`, {
      id: set._id,
      name: set.name,
      description: set.description,
      address: set.address,
      participants: set.participants,
      records: set.records
    })
    
    // 为不同的成就集分配不同的图片组合和图标
    const imageGroups = [
      {
        icon: 'fas fa-seedling',
        images: [
          'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?w=100&h=100&fit=crop'
        ]
      },
      {
        icon: 'fas fa-school',
        images: [
          'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1565011523534-747a8601f10b?w=100&h=100&fit=crop'
        ]
      },
      {
        icon: 'fas fa-users',
        images: [
          'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=100&h=100&fit=crop'
        ]
      },
      {
        icon: 'fas fa-tree',
        images: [
          'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100&h=100&fit=crop',
          'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=100&h=100&fit=crop'
        ]
      }
    ]
    
    const imageGroup = imageGroups[index % imageGroups.length]
    
    return {
      id: set._id, // 使用真实的成就集ID
      icon: imageGroup.icon,
      title: set.name,
      meta: `📍 ${set.address} · ${formatDateRange(set.startDate, set.endDate)}`,
      stats: { people: set.participants, photos: set.records },
      type: set.type || '出门调查',
      subtitle: set.description,
      images: imageGroup.images,
      counts: [Math.floor(Math.random() * 20) + 5, Math.floor(Math.random() * 15) + 3, Math.floor(Math.random() * 10) + 2]
    }
  })
  
  // 更新topics数组
  topics.value = realTopics
  console.log('SocialPage topics已更新为真实数据:', topics.value)
}

// 格式化日期范围
function formatDateRange(startDate, endDate) {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const formatDate = (date) => {
    const year = date.getFullYear().toString().slice(-2)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  return `${formatDate(start)} 至 ${formatDate(end)}`
}

// 组件挂载时获取成就集列表
onMounted(() => {
  console.log('SocialPage 组件挂载，开始获取成就集列表')
  fetchAchievementSets()
})

const topics = ref([
  { 
    id: 1, 
    icon: 'fas fa-seedling', 
    title: '自然打卡·滨海共栖花园', 
    meta: '📍 广东省深圳市南山区滨海大道 · 25-07-07 至 26-07-07', 
    stats: { people: 421, photos: 349 }, 
    type: '出门调查',
    subtitle: '持续的自然发现',
    images: [
      'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?w=100&h=100&fit=crop'
    ], 
    counts: [7,5,3] 
  },
  { 
    id: 2, 
    icon: 'fas fa-school', 
    title: '北京师范大学南山附属学校共栖花园', 
    meta: '📍 广东省深圳市南山区北京师范大学南山附属学校 · 25-06-26 至 25-12-31', 
    stats: { people: 216, photos: 483 }, 
    type: '出门调查',
    subtitle: '记录深圳原住民',
    images: [
      'https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1565011523534-747a8601f10b?w=100&h=100&fit=crop'
    ], 
    counts: [23,18,12] 
  },
  { 
    id: 3, 
    icon: 'fas fa-users', 
    title: '四海社区人与自然共栖花园', 
    meta: '📍 广东省深圳市南山区四海小区西南门 · 25-06-26 至 25-12-31', 
    stats: { people: 58, photos: 356 }, 
    type: '出门调查',
    subtitle: '记录深圳原住民',
    images: [
      'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=100&h=100&fit=crop'
    ], 
    counts: [8,5,3] 
  },
  { 
    id: 4, 
    icon: 'fas fa-tree', 
    title: '深圳小梅沙生态公园公民科学计划', 
    meta: '📍 广东省深圳市盐田区小梅沙 · 25-08-09 至 26-07-31', 
    stats: { people: 51, photos: 310 }, 
    type: '出门调查',
    subtitle: '公园生物与通道调查',
    images: [
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=100&h=100&fit=crop'
    ], 
    counts: [12,8,6] 
  }
])
</script>

<template>
  <div class="social-page">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <button @click="toggleSidebar" class="icon-button">
          <i class="fas fa-cog"></i>
        </button>
        <h1 class="header-title">营地</h1>
        <button class="icon-button">
          <i class="fas fa-bell"></i>
        </button>
      </div>
    </div>

    <!-- 侧边栏 -->
    <Sidebar :show="showSidebar" @close="showSidebar = false" />
    
    <!-- 话题列表视图 -->
    <div v-if="currentView === 'list'">
      <div class="content-area">
        <div class="topic-list">
          <TopicCard v-for="t in topics" :key="t.id" :topic="t" @topicClick="handleTopicClick" />
        </div>
      </div>
    </div>
    
    <!-- 话题详情视图 -->
    <div v-else-if="currentView === 'detail' && selectedTopic">
      <TopicDetail :topic="selectedTopic" @back="handleBackToList" />
    </div>
  </div>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
</template>

<style scoped>
.social-page { 
  width: 100%; 
  height: 100%; 
  display: flex; 
  flex-direction: column; 
  background: #f5f5f5;
}

.header { 
  background: white;
  color: #333;
  position: sticky; 
  top: 0; 
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.header-content {
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 12px 16px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.app-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #4CAF50;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
}

.app-details h1 {
  font-size: 18px;
  margin: 0;
  font-weight: 600;
  color: #333;
}

.location {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.icon-button { 
  font-size: 18px; 
  background: none; 
  border: none; 
  color: #666; 
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.icon-button:hover {
  background: rgba(0,0,0,0.05);
}

.tab-navigation {
  display: flex;
  padding: 0 16px;
  border-top: 1px solid #eee;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: #999;
  font-size: 12px;
  gap: 4px;
}

.tab-item.active {
  color: #4CAF50;
  border-bottom: 2px solid #4CAF50;
}

.tab-item i {
  font-size: 16px;
}

.content-area { 
  flex: 1; 
  overflow-y: auto; 
  padding: 16px; 
  background: #f5f5f5;
}

.topic-list { 
  display: flex; 
  flex-direction: column; 
  gap: 0;
}

/* 自定义滚动条样式 */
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


