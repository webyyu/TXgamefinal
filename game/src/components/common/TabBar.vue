<script setup>
const props = defineProps({ active: { type: String, default: 'game' } })
const emit = defineEmits(['update:active'])
</script>

<template>
  <div class="tab-bar">
    <div class="tab-item" :class="{ active: active==='game', inactive: active!=='game' }" @click="emit('update:active','game')">
      <div class="tab-icon"><i class="fas fa-gamepad"></i></div>
      <div class="tab-label">游戏</div>
    </div>
    <div class="tab-item" :class="{ active: active==='cards', inactive: active!=='cards' }" @click="emit('update:active','cards')">
      <div class="tab-icon"><i class="fas fa-images"></i></div>
      <div class="tab-label">集卡</div>
    </div>
    <div class="tab-item" :class="{ active: active==='social', inactive: active!=='social' }" @click="emit('update:active','social')">
      <div class="tab-icon"><i class="fas fa-users"></i></div>
      <div class="tab-label">社交</div>
    </div>
  </div>
</template>

<style scoped>
.tab-bar { position: relative; width: 100%; height: 72px; background: rgba(255,255,255,0.95); backdrop-filter: blur(20px); border-top: 1px solid rgba(0,0,0,0.1); display: flex; justify-content: space-around; align-items: center; padding-bottom: 8px; }
.tab-item { display: flex; flex-direction: column; align-items: center; cursor: pointer; transition: transform 0.2s ease; }
.tab-item:hover { transform: scale(1.1); }
.tab-item.active { color: #667eea; }
.tab-item.inactive { color: #bdbdbd; }
.tab-icon { font-size: 24px; margin-bottom: 4px; }
.tab-label { font-size: 10px; font-weight: 500; }
</style>