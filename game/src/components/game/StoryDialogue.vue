<script setup>
import { ref, watch, onMounted, onUnmounted, toRefs } from 'vue'

const props = defineProps({
  npcName: { type: String, default: '熊大' },
  dialogue: { type: String, required: true },
  npcAvatarUrl: { type: String, default: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20brown%20bear%20character%20worried%20expression%20cartoon%20style%20forest%20guardian&image_size=square' },
  voiceUrl: { type: String, default: '' }
})

// 解构props
const { voiceUrl } = toRefs(props)

// 语音播放相关状态
const audioElement = ref(null)
const userHasInteracted = ref(false)
const pendingVoiceUrl = ref('')

// 检测用户交互
const enableAudioPlayback = () => {
  userHasInteracted.value = true
  console.log('[StoryDialogue] 用户已交互，启用语音播放')
  
  // 如果有待播放的语音，立即播放
  if (pendingVoiceUrl.value) {
    playVoice(pendingVoiceUrl.value)
    pendingVoiceUrl.value = ''
  }
}

// 播放语音
const playVoice = async (url) => {
  if (!url || !audioElement.value) return
  
  try {
    audioElement.value.src = url
    await audioElement.value.play()
    console.log('[StoryDialogue] 语音播放开始:', url)
  } catch (error) {
    console.error('[StoryDialogue] 语音播放失败:', error)
  }
}

// 尝试自动播放语音
const autoPlayVoice = async () => {
  if (!voiceUrl.value) return
  
  if (userHasInteracted.value) {
    // 用户已交互，直接播放
    await playVoice(voiceUrl.value)
  } else {
    // 用户未交互，保存待播放的URL
    pendingVoiceUrl.value = voiceUrl.value
    console.log('[StoryDialogue] 等待用户交互后播放语音:', voiceUrl.value)
  }
}

// 停止语音
const stopVoice = () => {
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.currentTime = 0
  }
}

// 监听语音URL变化，自动播放新语音
watch(voiceUrl, (newUrl) => {
  console.log('[StoryDialogue] 语音URL变化:', newUrl)
  if (newUrl) {
    stopVoice() // 先停止当前播放
    setTimeout(() => {
      autoPlayVoice() // 自动播放新语音
    }, 100)
  } else {
    stopVoice()
  }
}, { immediate: true })

// 组件挂载时添加用户交互监听
onMounted(() => {
  // 添加全局点击事件监听器
  const handleUserInteraction = () => {
    if (!userHasInteracted.value) {
      enableAudioPlayback()
      // 移除监听器，只需要检测一次交互
      document.removeEventListener('click', handleUserInteraction)
      document.removeEventListener('touchstart', handleUserInteraction)
    }
  }
  
  document.addEventListener('click', handleUserInteraction)
  document.addEventListener('touchstart', handleUserInteraction)
})

// 组件卸载时停止播放和清理事件监听器
onUnmounted(() => {
  stopVoice()
  // 清理事件监听器
  document.removeEventListener('click', enableAudioPlayback)
  document.removeEventListener('touchstart', enableAudioPlayback)
})
</script>

<template>
  <div class="story-content">
    <div class="npc-character">
      <div class="npc-avatar" :style="{ backgroundImage: `url(${npcAvatarUrl})` }"></div>
      <div class="npc-name">{{ npcName }}</div>
    </div>
    <div class="current-dialogue">
      <div class="dialogue-text">{{ dialogue }}</div>
    </div>
    
    <!-- 音频元素 -->
    <audio 
      v-if="voiceUrl"
      ref="audioElement"
      preload="metadata"
    ></audio>
  </div>
</template>

<style scoped>
.story-content {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 20px;
}

.npc-character {
  text-align: center;
  margin-bottom: 20px;
}

.npc-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin: 0 auto 15px;
  background-size: cover;
  background-position: center;
  border: 4px solid rgba(255,255,255,0.9);
  box-shadow: 0 8px 25px rgba(0,0,0,0.3);
  animation: breathe 3s ease-in-out infinite;
}

.npc-name {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
}

.current-dialogue {
  background: rgba(255,255,255,0.85);
  border-radius: 25px;
  padding: 25px 20px;
  margin: 20px 0px;
  box-shadow: 0 12px 35px rgba(0,0,0,0.15), 0 4px 15px rgba(0,0,0,0.1);
  position: relative;
  border: 2px solid rgba(255,255,255,0.8);
  animation: dialogueAppear 0.6s ease-out;
}

.dialogue-text {
  font-size: 16px;
  line-height: 1.8;
  color: #2d3748;
  text-align: left;
  font-weight: 500;
  letter-spacing: 0.5px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

@keyframes breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

@keyframes dialogueAppear {
  0% { opacity: 0; transform: translateY(20px) scale(.95); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}




</style>