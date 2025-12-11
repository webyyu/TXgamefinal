<script setup>
import { ref, computed, onMounted } from 'vue'
import ProfileSection from '../cards/ProfileSection.vue'
import FilterTabs from '../cards/FilterTabs.vue'
import CategorySection from '../cards/CategorySection.vue'
import CardDetailModal from '../cards/CardDetailModal.vue'
import { getUserPhotos, getUserPhotoStats, getPhotosByUserId } from '../../api/photos.js'
import { getUserToken, getUserId } from '../../api/auth.js'

const allCards = ref([])
const loading = ref(true)
const error = ref(null)

// 稀有度映射函数
function mapRarityToLevel(rarity) {
  const rarityMap = {
    'R': { level: 'R', maxLevel: 3 },
    'SR': { level: 'SR', maxLevel: 4 },
    'SSR': { level: 'SSR', maxLevel: 5 }
  }
  return rarityMap[rarity] || { level: 'R', maxLevel: 3 }
}

// 将照片数据转换为卡片格式
function transformPhotoToCard(photo) {
  const rarityInfo = mapRarityToLevel(photo.rarity)
  return {
    id: photo.id,
    name: photo.speciesName || '未知生物',
    rarity: rarityInfo.level,
    level: 1,
    maxLevel: rarityInfo.maxLevel,
    fragments: 1,
    maxFragments: 5,
    image: photo.imageUrl,
    description: photo.description || `这是一张${photo.speciesName || '未知生物'}的照片，稀有度为${photo.rarityInfo?.displayName || photo.rarity}。`,
    habitat: photo.habitat || '野外发现',
    originalPhoto: photo // 保存原始照片数据
  }
}

// 模拟卡牌数据 - 用于填充缺失的等级（每个等级三张卡牌）
const mockCardData = {
  SSR: [
    {
      id: "mock-ssr-1",
      speciesName: "熊",
      rarity: "SSR",
      rarityInfo: {
        color: "#ff6b6b",
        description: "超级稀有，每10张保底1张",
        displayName: "超稀有",
        name: "SSR",
        probability: "10%"
      },
      description: "这是一只卡通风格的熊，外观圆润可爱，毛色为浅棕色，面部表情友好，眼睛大而明亮，嘴角上扬，显得非常开心。它穿着背带裤，可能是动画片中的角色。",
      habitat: "森林地区",
      imageUrl: "/img/金丝猴.jpg",
      uploadTime: "2025-09-17T09:22:58.462Z",
      userPhotoIndex: 1
    },
    {
      id: "mock-ssr-2",
      speciesName: "大熊猫",
      rarity: "SSR",
      rarityInfo: {
        color: "#ff6b6b",
        description: "超级稀有，每10张保底1张",
        displayName: "超稀有",
        name: "SSR",
        probability: "10%"
      },
      description: "大熊猫是中国的国宝，也是世界自然基金会的标志。它们主要生活在中国四川、陕西和甘肃的山区，以竹子为主食。黑白相间的毛色和憨态可掬的外表深受人们喜爱。",
      habitat: "竹林山区",
      imageUrl: "/img/熊猫.jpg",
      uploadTime: "2025-09-17T10:15:30.123Z",
      userPhotoIndex: 2
    },
    {
      id: "mock-ssr-3",
      speciesName: "金丝猴",
      rarity: "SSR",
      rarityInfo: {
        color: "#ff6b6b",
        description: "超级稀有，每10张保底1张",
        displayName: "超稀有",
        name: "SSR",
        probability: "10%"
      },
      description: "金丝猴是中国特有的珍稀灵长类动物，以其金黄色的毛发而得名。它们生活在高海拔的森林中，是国家一级保护动物，具有极高的保护价值。",
      habitat: "高山森林",
      imageUrl: "/img/金丝猴.jpg",
      uploadTime: "2025-09-17T11:30:45.789Z",
      userPhotoIndex: 3
    }
  ],
  SR: [
    {
      id: "mock-sr-1",
      speciesName: "朱鹮",
      rarity: "SR", 
      rarityInfo: {
        color: "#ab47bc",
        description: "稀有，每5张保底1张",
        displayName: "稀有",
        name: "SR", 
        probability: "20%"
      },
      description: "朱鹮被认为是'东方宝石'，是世界上最濒危的鸟类之一。它们有着美丽的粉红色羽毛和优雅的身姿。",
      habitat: "湿地沼泽",
      imageUrl: "/img/朱鹮.jpg",
      uploadTime: "2025-09-17T11:20:15.456Z",
      userPhotoIndex: 4
    },
    {
      id: "mock-sr-2",
      speciesName: "丹顶鹤",
      rarity: "SR",
      rarityInfo: {
        color: "#ab47bc",
        description: "稀有，每5张保底1张",
        displayName: "稀有",
        name: "SR",
        probability: "20%"
      },
      description: "丹顶鹤是优雅的大型涉禽，头顶有鲜红色的肉冠，象征着长寿和吉祥。它们在中国文化中有着特殊的地位，常出现在传统艺术作品中。",
      habitat: "湿地草原",
      imageUrl: "/img/丹顶鹤.jpg",
      uploadTime: "2025-09-17T12:45:22.234Z",
      userPhotoIndex: 5
    },
    {
      id: "mock-sr-3",
      speciesName: "白鹭",
      rarity: "SR",
      rarityInfo: {
        color: "#ab47bc",
        description: "稀有，每5张保底1张",
        displayName: "稀有",
        name: "SR",
        probability: "20%"
      },
      description: "白鹭是优美的水鸟，全身洁白如雪，姿态优雅。它们常在水边觅食，是湿地生态系统的重要组成部分，也是环境质量的指示物种。",
      habitat: "河流湖泊",
      imageUrl: "/img/海鸥.jpg",
      uploadTime: "2025-09-17T13:10:18.567Z",
      userPhotoIndex: 6
    }
  ],
  R: [
    {
      id: "mock-r-1",
      speciesName: "银杏",
      rarity: "R",
      rarityInfo: {
        color: "#42a5f5", 
        description: "普通稀有，每3张保底1张",
        displayName: "普通稀有",
        name: "R",
        probability: "33%"
      },
      description: "银杏是世界上最古老的树种之一，被称为'活化石'。它们的叶子在秋天会变成金黄色，非常美丽。",
      habitat: "温带地区",
      imageUrl: "/img/银杏.jpg",
      uploadTime: "2025-09-17T13:45:20.012Z",
      userPhotoIndex: 7
    },
    {
      id: "mock-r-2",
      speciesName: "梧桐",
      rarity: "R",
      rarityInfo: {
        color: "#42a5f5",
        description: "普通稀有，每3张保底1张",
        displayName: "普通稀有",
        name: "R",
        probability: "33%"
      },
      description: "梧桐是落叶乔木，叶片宽大，秋季叶色金黄。在中国传统文化中，梧桐象征着高洁和吉祥，常与凤凰联系在一起。",
      habitat: "城市公园",
      imageUrl: "/img/猴面包树.jpg",
      uploadTime: "2025-09-17T14:20:35.890Z",
      userPhotoIndex: 8
    },
    {
      id: "mock-r-3",
      speciesName: "樱花",
      rarity: "R",
      rarityInfo: {
        color: "#42a5f5",
        description: "普通稀有，每3张保底1张",
        displayName: "普通稀有",
        name: "R",
        probability: "33%"
      },
      description: "樱花是春天的象征，花朵粉嫩美丽，花期短暂而珍贵。樱花盛开时如云似霞，是最受欢迎的观赏植物之一。",
      habitat: "温带园林",
      imageUrl: "/img/樱花.jpg",
      uploadTime: "2025-09-17T15:05:42.345Z",
      userPhotoIndex: 9
    }
  ]
}

// 获取用户照片数据
async function loadUserPhotos() {
  try {
    loading.value = true
    error.value = null
    
    const token = getUserToken()
    const userId = getUserId()
    
    if (!token || !userId) {
      throw new Error('用户未登录')
    }

    // 检测是否为模拟token，如果是则跳转到登录界面
    if (token && token.startsWith('mock-token-')) {
      console.log('检测到模拟token，跳转到登录界面')
      // 清除模拟token
      localStorage.removeItem('userToken')
      localStorage.removeItem('tokenData')
      localStorage.removeItem('userId')
      // 触发重新加载页面，这会导致App.vue检测到未登录状态并显示登录界面
      window.location.reload()
      return
    }

    const response = await getUserPhotos(token)
    
    if (response.success && response.data) {
      // 转换真实照片数据
      const realCards = response.data.photos.map(transformPhotoToCard)
      
      // 检查缺失的稀有度等级并添加模拟数据
      const existingRarities = new Set(realCards.map(card => card.rarity))
      const allRarities = ['SSR', 'SR', 'R']
      
      let mockCards = []
      
      // 为每个缺失的稀有度添加模拟卡牌
      allRarities.forEach(rarity => {
        if (!existingRarities.has(rarity)) {
          const mockCardsForRarity = mockCardData[rarity].map(transformPhotoToCard)
          mockCards = [...mockCards, ...mockCardsForRarity]
        }
      })
      
      // 合并真实卡牌和模拟卡牌
      allCards.value = [...realCards, ...mockCards]
      
      // 更新统计数据
      stats.value = {
        total: allCards.value.length,
        legendary: allCards.value.filter(c => c.rarity === 'SSR').length,
        epic: allCards.value.filter(c => c.rarity === 'SR').length, 
        rare: allCards.value.filter(c => c.rarity === 'R').length
      }
    } else {
      // 如果没有真实数据，使用所有模拟数据
      const allMockCards = [
        ...mockCardData.SSR.map(transformPhotoToCard),
        ...mockCardData.SR.map(transformPhotoToCard), 
        ...mockCardData.R.map(transformPhotoToCard)
      ]
      
      allCards.value = allMockCards
      
      stats.value = {
        total: allMockCards.length,
        legendary: mockCardData.SSR.length,
        epic: mockCardData.SR.length,
        rare: mockCardData.R.length
      }
    }
  } catch (err) {
    console.error('加载用户照片失败:', err)
    error.value = err.message || '加载失败'
    
    // 发生错误时也提供模拟数据
    const allMockCards = [
      ...mockCardData.SSR.map(transformPhotoToCard),
      ...mockCardData.SR.map(transformPhotoToCard),
      ...mockCardData.R.map(transformPhotoToCard)
    ]
    
    allCards.value = allMockCards
    
    stats.value = {
      total: allMockCards.length,
      legendary: mockCardData.SSR.length,
      epic: mockCardData.SR.length, 
      rare: mockCardData.R.length
    }
  } finally {
    loading.value = false
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadUserPhotos()
})

const activeCategory = ref('all')
const showModal = ref(false)
const selected = ref(null)

const stats = computed(() => {
  const collected = allCards.value.length
  const total = 35
  const legendary = allCards.value.filter(c => c.rarity === 'SSR').length
  const progress = Math.round((collected / total) * 100)
  return { collected, total, legendary, progress }
})

function onSelectCard(card) {
  selected.value = card
  showModal.value = true
}

function onCloseModal() { showModal.value = false }

function onUpgrade(card) {
  if (card.level >= card.maxLevel) return
  if (card.fragments < card.maxFragments) return
  card.level += 1
  card.fragments = 0
  if (card.level < card.maxLevel) card.maxFragments = Math.min(card.maxFragments + 5, 25)
}

const grouped = computed(() => ({
  legendary: allCards.value.filter(c => c.rarity === 'SSR'),
  epic: allCards.value.filter(c => c.rarity === 'SR'),
  rare: allCards.value.filter(c => c.rarity === 'R')
}))
</script>

<template>
  <div class="cards-page">
    <ProfileSection :stats="stats" />
    <FilterTabs v-model:active="activeCategory" />
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>正在加载您的卡片收藏...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <div class="error-icon">⚠️</div>
      <p>加载失败: {{ error }}</p>
      <button @click="loadUserPhotos" class="retry-btn">重试</button>
    </div>
    
    <!-- 空状态 -->
    <div v-else-if="allCards.length === 0" class="empty-container">
      <div class="empty-icon">📷</div>
      <p>您还没有收集到任何卡片</p>
      <p class="empty-hint">快去拍照收集您的第一张卡片吧！</p>
    </div>
    
    <!-- 正常内容 -->
    <div v-else class="collection-grid">
      <CategorySection v-show="activeCategory==='all' || activeCategory==='legendary'" title="传说级 - SSR" icon="fas fa-crown" rarity-class="legendary" :cards="grouped.legendary" @select="onSelectCard" @upgrade="onUpgrade" />
      <CategorySection v-show="activeCategory==='all' || activeCategory==='epic'" title="史诗级 - SR" icon="fas fa-gem" rarity-class="epic" :cards="grouped.epic" @select="onSelectCard" @upgrade="onUpgrade" />
      <CategorySection v-show="activeCategory==='all' || activeCategory==='rare'" title="稀有级 - R" icon="fas fa-leaf" rarity-class="rare" :cards="grouped.rare" @select="onSelectCard" @upgrade="onUpgrade" />
    </div>
    
    <CardDetailModal v-if="showModal && selected" :card="selected" @close="onCloseModal" />
  </div>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  
</template>

<style scoped>
.cards-page { 
  background: #f0f2f5; 
  height: 100%; 
  display: flex; 
  flex-direction: column; 
  overflow: hidden; 
}

.collection-grid { 
  padding: 0 15px 80px 15px; 
  flex: 1; 
  overflow-y: auto; 
  background: #f0f2f5;
}

/* 自定义滚动条样式 */
.collection-grid::-webkit-scrollbar {
  width: 6px;
}

.collection-grid::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.collection-grid::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 10px;
}

.collection-grid::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 40px 20px;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误状态样式 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 40px 20px;
  color: #dc3545;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.retry-btn {
  margin-top: 16px;
  padding: 8px 16px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.retry-btn:hover {
  background: #0056b3;
}

/* 空状态样式 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 40px 20px;
  color: #666;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-hint {
  font-size: 14px;
  color: #999;
  margin-top: 8px;
}
</style>


