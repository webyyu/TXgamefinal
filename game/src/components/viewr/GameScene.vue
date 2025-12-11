<script setup>
import { onMounted, ref } from 'vue'
import { getNextStory, isUserLoggedIn } from '../../api/story'
import RpgStatusBar from '../common/RpgStatusBar.vue'
import StoryDialogue from '../game/StoryDialogue.vue'
import ChoiceButtons from '../game/ChoiceButtons.vue'
import StoryProgress from '../game/StoryProgress.vue'
import PhotoUpload from '../game/PhotoUpload.vue'
import PhotoResultCard from '../game/PhotoResultCard.vue'
import ShareModal from '../game/ShareModal.vue'

const props = defineProps({
  initialForestHealth: { type: Number, default: 25 },
  initialPlayerEnergy: { type: Number, default: 85 },
  initialCoins: { type: Number, default: 120 }
})

const emit = defineEmits(['switch-to-social'])

// 直接复用原型的部分状态与逻辑（精简版，保持可运行体验）
const gameState = ref({
  forestHealth: props.initialForestHealth,
  playerEnergy: props.initialPlayerEnergy,
  ecoCoins: props.initialCoins,
  currentStory: 'intro',
  photosCollected: 0,
  missions: {
    photographer: { current: 0, target: 1, completed: false }, // 第n轮需要n张照片
    observer: { current: 0, target: 3, completed: false },
    guardian: { current: props.initialForestHealth, target: 50, completed: false }
  }
})

const storyData = {
  intro: {
    npc: { name: '熊大', avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' },
    dialogue: '小朋友，我需要你的帮助！😢 光头强把我们的森林破坏得很严重，空气变得浑浊，许多小动物都失去了家园。你愿意帮我收集生态能量，让森林重新焕发生机吗？',
    choices: [
      { text: '🌱 我愿意成为生态守护者！', action: 'acceptMission', type: 'primary' },
      { text: '🤔 告诉我更多详情', action: 'askMore', type: 'normal' }
    ]
  },
  mission_assigned: {
    npc: { name: '熊大', avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' },
    dialogue: '太好了！你的勇气让森林重燃希望之光！🐻✨ 现在我给你分配一个重要任务：\n\n🎯 任务目标：拍摄5种植物获得摄影师徽章，发现3种动物成为观察家！\n\n我有一个神奇的AI助手，它能帮你识别各种生物。每次成功识别都能获得珍贵的生态能量和知识卡片！准备好开始你的生态探索之旅了吗？',
    showDiscoveryButton: true
  },
  mission_start: {
    npc: { name: '熊大', avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' },
    dialogue: '太好了！你的勇气让森林重燃希望之光！🐻✨ 我有一个神奇的AI助手，它能帮你识别各种生物。每次成功识别都能获得珍贵的生态能量和知识卡片！',
    mission: '🎯 任务目标：拍摄5种植物获得摄影师徽章，发现3种动物成为观察家！',
    showPhotoAction: true
  },
  photo_success: {
    npc: { name: '熊大', avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' },
    dialogue: '哇！你的AI识别技能越来越厉害了！🎉 每一次发现都让森林更加生机勃勃。我能感受到大自然的感激之情！',
    choices: [
      { text: '🔍 继续探索森林深处', action: 'continueMission', type: 'primary' },
      { text: '🗺️ 查看森林地图', action: 'showMap', type: 'normal' },
      { text: '🎴 查看收集的卡片', action: 'showCards', type: 'normal' }
    ]
  },
  detailed_info: {
    npc: { name: '熊大', avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' },
    dialogue: '森林正面临前所未有的危机！🌲💔 空气污染、栖息地破坏、生物多样性丧失...但是，通过AI技术和你的帮助，我们可以重建生态平衡！',
    choices: [
      { text: '💪 我准备好了！', action: 'acceptMission', type: 'primary' },
      { text: '🤔 告诉我更多详情', action: 'askMore', type: 'normal' }
    ]
  }
}

const currentStory = ref(storyData.intro)
const showChoices = ref(true)
const choices = ref([])

// 后端剧情状态
const round = ref(1)
const triggered = ref([])
const lastSummary = ref('玩家初到森林')
const loading = ref(false)
const eventData = ref(null)
const endingData = ref(null)
const systemMsg = ref('')

// 章节信息
const chapterName = ref('第一章：暮色森林')
const currentRound = ref(1)
const maxRounds = ref(5)

// 拍照上传状态
const showPhotoUpload = ref(false)
const showPhotoResult = ref(false)
const currentPhotoData = ref(null)
const currentCardData = ref(null)

// 分享相关状态
const showShareModal = ref(false)

// 语音相关状态
const currentVoiceUrl = ref('')
const transitionVoiceUrl = ref('')
const plotVoiceUrl = ref('')

function updateStory(key) {
  console.log('[GameScene] updateStory 开始更新故事，key:', key)
  const story = storyData[key]
  if (!story) {
    console.log('[GameScene] ❌ 未找到故事数据，key:', key)
    return
  }
  
  console.log('[GameScene] 📖 找到故事数据:', story)
  currentStory.value = story
  gameState.value.currentStory = key
  console.log('[GameScene] ✅ 当前故事状态已更新')
  
  if (story.choices) {
    console.log('[GameScene] 🔘 故事包含选择项，准备显示按钮')
    showChoices.value = true
    choices.value = story.choices.slice(0, 2).map((c, i) => ({
      ...c,
      text: labelChoiceText(c.text, i)
    }))
    console.log('[GameScene] ✅ 选择按钮已准备就绪:', choices.value)
  } else if (story.showDiscoveryButton) {
    console.log('[GameScene] 🔍 故事包含发现按钮，准备显示发现按钮')
    showChoices.value = true
    choices.value = [{
      text: '🔍 我发现了！',
      action: 'discovery',
      type: 'discovery'
    }]
    console.log('[GameScene] ✅ 发现按钮已准备就绪:', choices.value)
  } else {
    console.log('[GameScene] ℹ️ 故事不包含选择项，隐藏按钮')
    showChoices.value = false
  }
}

function handleChoice(action) {
  console.log('[GameScene] handleChoice 开始处理选项:', action)
  switch (action) {
    case 'acceptMission':
      console.log('[GameScene] ✅ 用户接受任务，准备更新故事到 mission_assigned')
      updateStory('mission_assigned')
      console.log('[GameScene] ✅ 故事已更新到任务分配状态')
      break
    case 'askMore':
      console.log('[GameScene] ℹ️ 用户请求更多信息')
      updateStory('detailed_info')
      break
    case 'continueMission':
      console.log('[GameScene] 🚀 用户继续任务')
      updateStory('mission_start')
      break
    case 'showMap':
      console.log('[GameScene] 🗺️ 用户查看地图')
      alert('🗺️ 森林地图：\n\n🌲 暮色森林 - 当前位置\n🏞️ 清澈溪流 - 未解锁\n🌸 花海草原 - 未解锁\n🏔️ 雪山之巅 - 未解锁')
      break
    case 'showCards':
      console.log('[GameScene] 🎴 用户查看卡片')
      alert('前往集卡页（占位）')
      break
    default:
      console.log('[GameScene] ⚠️ 未知的选项动作:', action)
  }
}



onMounted(() => {
  // 游戏开始时直接调用故事生成API
  console.log('[GameScene] 游戏开始，调用故事生成API')
  nextRound()
})

// 检查用户是否已登录
function checkLogin() {
  const loggedIn = isUserLoggedIn();
  if (!loggedIn) {
    console.log('[GameScene] 用户未登录，需要先登录');
    systemMsg.value = '请先登录后再开始游戏';
    return false;
  }
  return true;
}

async function nextRound() {
  console.log('[GameScene] 请求下一轮故事，当前轮次:', round.value)
  
  // 更新任务目标：每轮都只需要1张照片（简化测试版本）
  gameState.value.missions.photographer.target = 1
  gameState.value.missions.photographer.current = 0
  gameState.value.missions.photographer.completed = false
  gameState.value.photosCollected = 0
  console.log('[GameScene] 更新任务目标，第', round.value, '轮需要1张照片（简化版本）')
  
  loading.value = true
  systemMsg.value = ''
  
  // 确保用户已登录
  const isLoggedIn = checkLogin();
  if (!isLoggedIn) {
    loading.value = false;
    return;
  }
  
  try {
    const reqBody = {
      round: round.value,
      triggered: triggered.value,
      lastSummary: lastSummary.value
    }
    console.log('[GameScene] 发送请求到后端:', reqBody)
    const res = await getNextStory(reqBody)
    console.log('[GameScene] 收到后端响应:', res)

    if (res.type === 'event') {
      eventData.value = res.event
      endingData.value = null
      
      // 保存语音URL
      transitionVoiceUrl.value = res.transitionVoiceUrl || ''
      plotVoiceUrl.value = res.plotVoiceUrl || ''
      
      console.log('[GameScene] 保存语音URL - transition:', transitionVoiceUrl.value, 'plot:', plotVoiceUrl.value)
      
      // 更新已触发事件列表
      if (!triggered.value.includes(res.event.id)) {
        triggered.value.push(res.event.id)
      }
      
      // 更新故事摘要
      lastSummary.value = res.transition || lastSummary.value
      
      // 先只显示transition和选项，并设置转场语音
      const ev = res.event
      currentStory.value = {
        npc: { 
          name: ev.npc || '熊大', 
          avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' 
        },
        dialogue: `🌟 ${res.transition || ''}`
      }
      
      // 设置当前语音为转场语音
      currentVoiceUrl.value = transitionVoiceUrl.value
      console.log('[GameScene] 设置转场语音URL:', currentVoiceUrl.value)
      
      // 保存完整故事内容，供选择后显示
      gameState.value.fullStoryContent = {
        title: ev.title,
        plot: ev.plot,
        task: ev.task
      }
      
      // 显示选择按钮
      tryActivateChoicesForCurrentEvent()
      
    } else if (res.type === 'ending') {
      eventData.value = null
      endingData.value = { 
        name: res.ending, 
        transition: res.transition, 
        imageUrl: res.imageUrl 
      }
      
      currentStory.value = {
        npc: { 
          name: '熊大', 
          avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' 
        },
        dialogue: `🎉 结局：${res.ending}\n\n${res.transition}`
      }
      
      showChoices.value = false
      
    } else if (res.type === 'message') {
      systemMsg.value = res.message
    }

    // 更新轮次
    currentRound.value = round.value
    round.value += 1
    
  } catch (e) {
    console.error('[GameScene] 故事生成API请求失败:', e)
    
    // 如果API调用失败，回退到静态故事作为备用
    console.log('[GameScene] 回退到静态故事')
    systemMsg.value = '🔄 连接故事服务器失败，使用本地故事模式'
    
    // 重置状态并使用静态故事
    eventData.value = null
    endingData.value = null
    updateStory('intro')
    
    // 3秒后清除错误消息
    setTimeout(() => {
      systemMsg.value = ''
    }, 3000)
  } finally {
    loading.value = false
  }
}



function tryActivateChoicesForCurrentEvent() {
  if (!eventData.value) return
  const ev = eventData.value
  if (Array.isArray(ev.choices) && ev.choices.length) {
    const filtered = ev.choices.filter((t) => {
      if (!t || typeof t !== 'string') return false
      const s = t.replace(/\*/g, '')
      return !(s.includes('奖励') || s.includes('卡牌'))
    })
    const base = (filtered.length ? filtered : ['继续']).slice(0, 2)
    choices.value = base.map((text, idx) => ({ text: labelChoiceText(text, idx), action: `backend_choice_${idx}`, type: 'primary', _idx: idx }))
  } else {
    choices.value = [{ text: labelChoiceText('继续', 0), action: 'backend_choice_0', type: 'primary', _idx: 0 }]
  }
  showChoices.value = true
}

function handleBackendOption(action) {
  console.log('[GameScene] 用户点击后端选项:', action)
  const m = /^backend_choice_(\d+)$/.exec(action)
  if (!m) return
  const idx = Number(m[1])
  console.log('[GameScene] 处理后端选项，索引:', idx)
  
  // 隐藏选项
  showChoices.value = false;
  
  // 显示完整故事内容（不包含transition，因为transition已经显示过了）
  if (gameState.value.fullStoryContent) {
    const fullContent = gameState.value.fullStoryContent;
    currentStory.value.dialogue = `📖 ${fullContent.title}\n\n${fullContent.plot}\n\n🎯 任务：${fullContent.task}`;
    
    // 切换到剧情语音
    currentVoiceUrl.value = plotVoiceUrl.value
    console.log('[GameScene] 切换到剧情语音URL:', currentVoiceUrl.value)
    
    // 显示拍照按钮
    setTimeout(() => {
      choices.value = [{
        text: '🔍 我发现了！',
        action: 'discovery',
        type: 'discovery'
      }];
      showChoices.value = true;
    }, 500);
  }
  
  // 不自动进入下一轮，等待用户完成任务（拍照）
}

function restartGame() {
  // 重启游戏逻辑
  round.value = 1
  currentRound.value = 1
  triggered.value = []
  lastSummary.value = '玩家初到森林'
  eventData.value = null
  endingData.value = null
  updateStory('intro')
}

function onChoiceClick(actionOrChoice) {
  console.log('[GameScene] onChoiceClick 被调用，接收到参数:', actionOrChoice)
  
  // 参数类型检查和处理
  let action
  if (typeof actionOrChoice === 'string') {
    // 如果是字符串，直接使用
    action = actionOrChoice
    console.log('[GameScene] 接收到字符串参数:', action)
  } else if (actionOrChoice && typeof actionOrChoice === 'object' && actionOrChoice.action) {
    // 如果是对象且有action属性，提取action
    action = actionOrChoice.action
    console.log('[GameScene] 接收到对象参数，提取action:', action)
  } else {
    console.error('[GameScene] 无效的参数格式:', actionOrChoice)
    return
  }
  
  if (action === 'discovery') {
    console.log('[GameScene] 这是发现按钮，调用 handleDiscoveryClick')
    handleDiscoveryClick()
  } else if (action.startsWith('backend_choice_')) {
    console.log('[GameScene] 这是后端选项，调用 handleBackendOption')
    handleBackendOption(action)
  } else {
    console.log('[GameScene] 这是普通选项，调用 handleChoice')
    handleChoice(action)
  }
}

function labelChoiceText(text, index) {
  // 如果已经有格式化的文本，直接提取内容部分
  if (/^【选项[AB]：(.+)】$/.test(text)) {
    return RegExp.$1
  }
  // 直接返回选项内容，不添加前缀
  return `【${text}】`
}

function handleDiscoveryClick() {
  console.log('[GameScene] 🔍 用户点击"我发现了"按钮')
  console.log('[GameScene] 📸 准备显示照片上传组件')
  showPhotoUpload.value = true
  console.log('[GameScene] ✅ 照片上传组件已激活，showPhotoUpload:', showPhotoUpload.value)
}

function handlePhotoUploadClose() {
  console.log('[GameScene] 用户关闭照片上传弹窗')
  showPhotoUpload.value = false
}

function handlePhotoSelected(photoData) {
  console.log('[GameScene] 用户选择照片:', photoData)
  showPhotoUpload.value = false
  
  // 使用API返回的结果或模拟数据
  let cardData
  
  if (photoData.apiResult) {
    console.log('[GameScene] 使用API返回的结果:', photoData.apiResult)
    
    // 检查API返回的数据结构
    const apiData = photoData.apiResult.data?.photo || photoData.apiResult;
    console.log('[GameScene] 处理后的API数据:', apiData)
    
    // 使用API返回的数据构建卡片
    cardData = {
      name: apiData.speciesName || '已识别生物',
      rarity: apiData.rarity || '常见',
      habitat: apiData.habitat || '神秘森林',
      description: apiData.description || '这是一种生态系统中的生物。'
    }
  } else {
    // 备用方案：如果没有API结果，使用默认数据
    console.log('[GameScene] 没有API返回结果，使用默认数据')
    cardData = {
      name: '神秘森林生物',
      rarity: '稀有',
      habitat: '神秘森林',
      description: '这是一种生活在森林深处的神奇生物，它们对环境变化非常敏感，是生态系统健康的重要指标。'
    }
  }
  
  // 保存照片和卡片数据
  currentPhotoData.value = photoData
  currentCardData.value = cardData
  
  // 显示结果卡片
  showPhotoResult.value = true
  console.log('[GameScene] 照片处理成功，显示结果卡片')
}

function handlePhotoResultClose() {
  console.log('[GameScene] 用户关闭照片结果卡片')
  showPhotoResult.value = false
  currentPhotoData.value = null
  currentCardData.value = null
}

function handlePhotoResultConfirm() {
  console.log('[GameScene] 用户确认收集卡片')
  
  // 更新游戏状态
  gameState.value.missions.photographer.current += 1
  gameState.value.photosCollected += 1
  gameState.value.ecoCoins += 10
  
  // 关闭结果卡片
  showPhotoResult.value = false
  currentPhotoData.value = null
  currentCardData.value = null
  
  // 获取任务目标数量
  const targetPhotos = gameState.value.missions.photographer.target
  const currentPhotos = gameState.value.missions.photographer.current
  
  console.log('[GameScene] 简化版本：一张照片完成任务，当前照片数:', currentPhotos, '目标:', targetPhotos)
  
  // 简化版本：一张照片就完成任务并推进阶段
  gameState.value.missions.photographer.completed = true
  systemMsg.value = `🎉 恭喜！摄影师任务完成！已收集 ${currentPhotos}/${targetPhotos} 张照片，准备进入下一阶段...`
  console.log('[GameScene] 摄影师任务完成，准备进入下一阶段')
  
  // 2秒后自动进入下一阶段（缩短等待时间）
  setTimeout(() => {
    systemMsg.value = ''
    console.log('[GameScene] 任务完成，自动进入下一阶段')
    // 触发下一个故事（nextRound函数会处理轮次递增）
    nextRound()
  }, 2000)
}

// 分享相关方法
function handleShareClick() {
  console.log('[GameScene] 用户点击分享按钮')
  showShareModal.value = true
}

function handleShareModalClose() {
  console.log('[GameScene] 用户关闭分享弹窗')
  showShareModal.value = false
}

function handleShareSuccess(data) {
  console.log('[GameScene] 分享成功:', data)
  showShareModal.value = false
  systemMsg.value = '🎉 成就分享成功！正在跳转到社交界面...'
  
  // 1秒后跳转到社交界面
  setTimeout(() => {
    systemMsg.value = ''
    emit('switch-to-social')
  }, 1000)
}
</script>

<template>
  <div class="game-scene">
    <RpgStatusBar 
      :player-energy="gameState.playerEnergy" 
      :level="1" 
      :coins="gameState.ecoCoins" 
      :forest-health="gameState.forestHealth" 
    />
    <div class="scene-background"></div>

    <!-- 故事进度 -->
    <StoryProgress 
      :chapterName="chapterName"
      :currentRound="currentRound"
      :maxRounds="maxRounds"
    />

    <!-- 内容区域 - 包含对话和系统消息 -->
    <div class="dialogue-area">
      <div class="story-content">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <div class="loading-text">🌟 故事生成中，请稍候...</div>
        </div>
        
        <!-- 结局显示 -->
        <div v-else-if="endingData && endingData.imageUrl" class="ending-container">
          <div class="ending-image-wrapper">
            <img :src="endingData.imageUrl" alt="结局图片" class="ending-image" />
            <div class="ending-overlay">
              <h2 class="ending-title">🎉 {{ endingData.name }}</h2>
              <p class="ending-description">{{ endingData.transition }}</p>
              <button class="share-btn" @click="handleShareClick">
                <i class="fas fa-share"></i>
                分享成就
              </button>
            </div>
          </div>
        </div>
        
        <!-- 故事对话 -->
        <StoryDialogue 
          v-else
          :npcName="currentStory.npc?.name || '熊大'"
          :dialogue="currentStory.dialogue"
          :npcAvatarUrl="currentStory.npc?.avatar || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square'"
          :voice-url="currentVoiceUrl"
        />
      </div>

      <!-- 系统消息显示 -->
      <div v-if="systemMsg" style="padding: 0 20px; z-index: 3;">
        <div style="color:#fff; background: rgba(0,0,0,0.45); border-radius: 12px; padding: 10px 15px; font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; font-size: 15px; letter-spacing: 0.5px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
          {{ systemMsg }}
        </div>
      </div>
    </div>

    <!-- 选择按钮区域 -->
    <div class="choices-area">
      <ChoiceButtons 
        v-if="showChoices && !loading"
        :choices="choices"
        @choice-selected="onChoiceClick"
        @backend-choice="handleBackendOption"
      />
    </div>
    
    <!-- 拍照上传组件 -->
    <PhotoUpload 
      :visible="showPhotoUpload"
      @close="handlePhotoUploadClose"
      @photo-selected="handlePhotoSelected"
    />
    
    <!-- 照片结果卡片 -->
    <PhotoResultCard 
      :visible="showPhotoResult"
      :photoData="currentPhotoData"
      :cardData="currentCardData"
      @close="handlePhotoResultClose"
      @confirm="handlePhotoResultConfirm"
    />
    
    <!-- 分享弹窗 -->
    <ShareModal 
      :visible="showShareModal"
      :round="currentRound"
      @close="handleShareModalClose"
      @shared="handleShareSuccess"
    />
  </div>
</template>

<style scoped>
.game-scene { 
  position: absolute; 
  inset: 0; 
  background: transparent; 

  display: flex; 
  flex-direction: column; 
}

/* 自定义滚动条为透明（WebKit 内核） */
.game-scene::-webkit-scrollbar { 
  width: 8px; 
  background: transparent; 
}

.game-scene::-webkit-scrollbar-track { 
  background: transparent; 
}

.game-scene::-webkit-scrollbar-thumb { 
  background: rgba(255,255,255,0.0); 
  border-radius: 8px; 
}

.game-scene:hover::-webkit-scrollbar-thumb { 
  background: rgba(255,255,255,0.15); 
}

/* Firefox 隐藏滚动条占位 */
.game-scene { 
  scrollbar-width: thin; 
  scrollbar-color: transparent transparent; 
}

.scene-background { 
  position: absolute; 
  inset: 0; 
  background: url('https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=dark%20damaged%20forest%20with%20fallen%20trees%20and%20pollution%20cartoon%20style%20mobile%20game%20background&image_size=landscape_16_9') center/cover no-repeat; 
  opacity: 0.7; 
  z-index: 0; 
}

.dialogue-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
  margin-bottom: 90px; /* 为下方的选择按钮留出空间 */
}

.story-content { 
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  justify-content: center; 
  padding: 20px;
}

.choices-area {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 3;
  padding-bottom: 15px;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

.loading-text {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 结局显示样式 */
.ending-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  height: 100%;
}

.ending-image-wrapper {
  position: relative;
  max-width: 90%;
  max-height: 80vh;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  animation: fadeInScale 1s ease-out;
}

.ending-image {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}

.ending-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 30px 20px 20px;
  color: white;
  text-align: center;
}

.ending-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 15px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 1px;
}

.ending-description {
  font-size: 16px;
  line-height: 1.6;
  margin: 0 0 20px 0;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

.share-btn {
  background: linear-gradient(135deg, #4caf50, #66bb6a);
  color: white;
  border: none;
  border-radius: 25px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 auto;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
  text-shadow: none;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.share-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
  background: linear-gradient(135deg, #45a049, #5cb85c);
}

.share-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
}

.share-btn i {
  font-size: 14px;
}

@keyframes fadeInScale {
  0% {
    opacity: 0;
    transform: scale(0.8);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ending-image-wrapper {
    max-width: 95%;
    max-height: 70vh;
  }
  
  .ending-title {
    font-size: 24px;
  }
  
  .ending-description {
    font-size: 14px;
    margin: 0 0 15px 0;
  }
  
  .ending-overlay {
    padding: 20px 15px 15px;
  }
  
  .share-btn {
    padding: 10px 20px;
    font-size: 14px;
  }
}

</style>


