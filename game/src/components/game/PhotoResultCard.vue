<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  photoData: { type: Object, required: false, default: () => ({}) },
  cardData: { type: Object, required: false, default: () => ({}) }
})

const emit = defineEmits(['close', 'confirm'])

// 动画相关状态
const isAnimating = ref(false)
const modalContentRef = ref(null)

// 音效相关状态
const audioElement = ref(null)
const userHasInteracted = ref(false)
const pendingAudioUrl = ref('')

// 音效URL映射
const rarityAudioMap = {
  'R': 'https://snakesnakeeee.oss-us-west-1.aliyuncs.com/R.mp3',
  'SR': 'https://snakesnakeeee.oss-us-west-1.aliyuncs.com/SR.mp3',
  'SSR': 'https://snakesnakeeee.oss-us-west-1.aliyuncs.com/SSR.mp3'
}

// 播放音效函数
async function playRarityAudio(rarity) {
  console.log('[PhotoResultCard] 尝试播放音效，稀有度:', rarity)
  
  const audioUrl = rarityAudioMap[rarity]
  if (!audioUrl) {
    console.log('[PhotoResultCard] 未找到对应稀有度的音效URL:', rarity)
    return
  }

  if (!userHasInteracted.value) {
    console.log('[PhotoResultCard] 用户尚未交互，保存待播放音效URL:', audioUrl)
    pendingAudioUrl.value = audioUrl
    return
  }

  try {
    if (audioElement.value) {
      audioElement.value.src = audioUrl
      await audioElement.value.play()
      console.log('[PhotoResultCard] 音效播放成功:', rarity)
    }
  } catch (error) {
    console.error('[PhotoResultCard] 音效播放失败:', error)
  }
}

// 启用音频播放
async function enableAudioPlayback() {
  console.log('[PhotoResultCard] 检测到用户交互，启用音频播放')
  userHasInteracted.value = true
  
  // 如果有待播放的音效，立即播放
  if (pendingAudioUrl.value && audioElement.value) {
    try {
      audioElement.value.src = pendingAudioUrl.value
      await audioElement.value.play()
      console.log('[PhotoResultCard] 播放待播放音效成功')
      pendingAudioUrl.value = ''
    } catch (error) {
      console.error('[PhotoResultCard] 播放待播放音效失败:', error)
    }
  }
}

// 开始收集动画
const startCollectAnimation = () => {
  if (!modalContentRef.value) return
  
  isAnimating.value = true
  
  // 获取底部导航栏集卡按钮的位置
  const tabBar = document.querySelector('.tab-bar')
  const collectTab = tabBar?.querySelector('.tab-item:nth-child(2)') // 集卡是第二个tab
  
  if (collectTab) {
    const collectRect = collectTab.getBoundingClientRect()
    const modalRect = modalContentRef.value.getBoundingClientRect()
    
    // 计算目标位置
    const targetX = collectRect.left + collectRect.width / 2 - modalRect.left - modalRect.width / 2
    const targetY = collectRect.top + collectRect.height / 2 - modalRect.top - modalRect.height / 2
    
    // 应用动画样式
    modalContentRef.value.style.transform = `translate(${targetX}px, ${targetY}px) scale(0.1)`
    modalContentRef.value.style.opacity = '0'
    
    // 动画完成后触发确认收集
    setTimeout(() => {
      emit('confirm')
      isAnimating.value = false
    }, 800) // 动画持续时间
  } else {
    // 如果找不到目标位置，直接触发确认收集
    emit('confirm')
    isAnimating.value = false
  }
}

// 监听visible变化，当弹窗显示时自动触发确认收集
watch(() => props.visible, (newVisible) => {
  if (newVisible && props.photoData.previewUrl) {
    isAnimating.value = false
    
    // 播放对应稀有度的音效
    if (props.cardData?.rarity) {
      setTimeout(() => {
        playRarityAudio(props.cardData.rarity)
      }, 300)
    }
    
    // 延迟一下确保DOM渲染完成
    nextTick(() => {
      setTimeout(() => {
        startCollectAnimation()
      }, 3000) // 延迟3000ms（3秒）让用户能看到弹窗内容
    })
  }
})

// 组件挂载时添加用户交互监听器
onMounted(() => {
  const handleUserInteraction = () => {
    enableAudioPlayback()
    // 移除监听器，只需要检测一次交互
    document.removeEventListener('click', handleUserInteraction)
    document.removeEventListener('touchstart', handleUserInteraction)
  }
  
  document.addEventListener('click', handleUserInteraction)
  document.addEventListener('touchstart', handleUserInteraction)
})

// 组件卸载时清理
onUnmounted(() => {
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.src = ''
  }
})
</script>

<template>
  <div v-if="visible" class="modal" @click.self="emit('close')">
    <div ref="modalContentRef" class="modal-content" :class="{ 'collecting': isAnimating }">
      <button class="modal-close" @click="emit('close')">&times;</button>
      
      <!-- 图片展示区 -->
      <div class="image-section">
        <img :src="photoData.previewUrl" :alt="cardData.name" class="card-image" />

      </div>

      <div class="modal-body">
        <h2 class="modal-title">{{ cardData.name }}</h2>
        
        <!-- 故事化生态位描述 -->
        <div class="story-section">
          <p class="ecology-text">
            {{ cardData.description }}
          </p>
        </div>

        <!-- 简化标签体系 -->
        <div class="simple-tags">
          <div class="tag rarity-tag">
            <span class="tag-icon">🏆</span>
            <span class="tag-text">{{ cardData.rarity }}</span>
          </div>
          <div class="tag location-tag">
            <span class="tag-icon">📍</span>
            <span class="tag-text">{{ cardData.habitat }}</span>
          </div>
        </div>



      </div>
    </div>
    
    <!-- 音频元素 -->
    <audio ref="audioElement" preload="auto" style="display: none;"></audio>
  </div>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: rgba(255,255,255,0.92);
  width: 100%;
  max-width: 400px;
  border-radius: 20px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform-origin: center center;
}

.modal-content.collecting {
  pointer-events: none;
}

.modal-close {
  position: absolute;
  top: 15px;
  right: 15px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 20px;
  z-index: 10;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: white;
  transform: scale(1.1);
}

.image-section {
  position: relative;
  width: 100%;
  height: 250px;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.modal-content:hover .card-image {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 15px;
  right: 15px;
}

.level-badge {
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
  backdrop-filter: blur(10px);
}

.modal-body {
  padding: 25px;
}

.modal-title {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin-bottom: 15px;
  text-align: center;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.story-section {
  margin-bottom: 20px;
}

.ecology-text {
  font-size: 15px;
  line-height: 1.8;
  color: #555;
  text-align: justify;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.simple-tags {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 500;
  transition: transform 0.3s ease;
}

.tag:hover {
  transform: translateY(-2px);
}

.rarity-tag {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.location-tag {
  background: linear-gradient(135deg, #4caf50, #66bb6a);
  color: white;
}

.tag-icon {
  font-size: 16px;
}

.tag-text {
  font-weight: 600;
}



</style>