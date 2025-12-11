<script setup>
import { computed } from 'vue'

const props = defineProps({
  playerEnergy: { type: Number, default: 85 },
  level: { type: Number, default: 1 },
  coins: { type: Number, default: 120 },
  forestHealth: { type: Number, default: 25 }
})

const healthPercent = computed(() => Math.max(0, Math.min(100, props.forestHealth)))
</script>

<template>
  <div class="rpg-status-bar">
    
    <div class="status-group player-stats">
      <div class="stat-item health">
        <i class="fas fa-heart"></i>
        <span class="stat-value">{{ playerEnergy }}/100</span>
      </div>
      <div class="stat-item level">
        <i class="fas fa-star"></i>
        <span class="stat-value">Lv.{{ level }}</span>
      </div>
      <div class="stat-item coins">
        <i class="fas fa-coins"></i>
        <span class="stat-value">{{ coins }}</span>
      </div>
    </div>
    <div class="status-group world-progress">
      <div class="forest-health-bar">
        <div class="forest-label">
          <i class="fas fa-tree"></i>
          <span>森林生命力</span>
        </div>
        <div class="health-bar-container">
          <div class="health-bar-bg">
            <div class="health-bar-fill" :style="{ width: healthPercent + '%' }"></div>
          </div>
          <span class="health-percentage">{{ healthPercent }}%</span>
        </div>
      </div>
    </div>
  </div>
  
</template>

<style scoped>
.rpg-status-bar {
  background: linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(22, 33, 62, 0.95));
  backdrop-filter: blur(20px);
  padding: 12px 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4), 0 2px 10px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 10;
}
.status-group { margin-bottom: 8px; }
.status-group:last-child { margin-bottom: 0; }
.player-stats { display: flex; justify-content: space-around; align-items: center; }
.stat-item { display: flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.25); padding: 6px 12px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.4); backdrop-filter: blur(8px); transition: all 0.3s ease; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
.stat-item:hover { transform: translateY(-1px); box-shadow: 0 6px 15px rgba(0,0,0,0.3), 0 2px 8px rgba(0,0,0,0.2); }
.stat-item i { font-size: 14px; }
.stat-item.health i { color: #ff6b6b; }
.stat-item.level i { color: #ffd93d; }
.stat-item.coins i { color: #ffb74d; }
.stat-value { font-size: 13px; font-weight: 600; color: white; text-shadow: 0 1px 2px rgba(0,0,0,0.3); }
.world-progress { margin-top: 8px; }
.forest-health-bar { display: flex; align-items: center; gap: 12px; }
.forest-label { display: flex; align-items: center; gap: 6px; color: #fff; font-size: 13px; font-weight: 600; text-shadow: 0 1px 2px rgba(0,0,0,0.3); min-width: 80px; }
.forest-label i { color: #4caf50; font-size: 14px; }
.health-bar-container { flex: 1; display: flex; align-items: center; gap: 8px; }
.health-bar-bg { flex: 1; height: 8px; background: rgba(255,255,255,0.3); border-radius: 4px; overflow: hidden; border: 1px solid rgba(255,255,255,0.2); }
.health-bar-fill { height: 100%; background: linear-gradient(90deg, #ff6b6b 0%, #ffa726 50%, #4caf50 100%); border-radius: 3px; transition: width 0.8s ease; position: relative; }
.health-bar-fill:after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%); animation: shimmer 2s infinite; }
.health-percentage { font-size: 12px; font-weight: 600; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.3); min-width: 30px; }
@keyframes shimmer { 0% { transform: translateX(-100%);} 100% { transform: translateX(100%);} }
</style>