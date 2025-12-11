<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  chapterName: { type: String, default: '第一章：暮色森林' },
  currentRound: { type: Number, default: 1 },
  maxRounds: { type: Number, default: 5 }
})

const progress = computed(() => Math.min(props.currentRound, props.maxRounds))

// 监听进度变化并输出日志
watch(() => props.currentRound, (newVal, oldVal) => {
  console.log('[StoryProgress] 进度更新:', oldVal, '->', newVal)
})
</script>

<template>
  <div class="story-progress">
    <div class="progress-container">
      <div class="chapter-info">
        <div class="chapter-name">{{ chapterName }}</div>
        <div class="chapter-progress">
          进度: <span>{{ progress }}/{{ maxRounds }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.story-progress {
  position: relative;
  z-index: 2;
  padding: 10px 20px;
}

.progress-container {
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 12px 16px;
  border: 1px solid rgba(255,255,255,0.2);
}

.chapter-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chapter-name {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
}

.chapter-progress {
  font-size: 14px;
  color: rgba(255,255,255,0.9);
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
}

.chapter-progress span {
  font-weight: 600;
  color: #fff;
}
</style>