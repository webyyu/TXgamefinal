<script setup>
const props = defineProps({ card: { type: Object, required: true } })
const emit = defineEmits(['close'])
</script>

<template>
  <div class="modal" @click.self="emit('close')">
    <div class="modal-content">
      <button class="modal-close" @click="emit('close')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 6L6 18M6 6L18 18" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      
      <!-- 图片展示区 -->
      <div class="image-section">
        <img :src="card.image" :alt="card.name" class="card-image" />

      </div>

      <div class="modal-body">
        <h2 class="modal-title">{{ card.name }}</h2>
        
        <!-- 故事化生态位描述 -->
        <div class="story-section">
          <p class="ecology-text">
            {{ card.description }}
          </p>
        </div>

        <!-- 简化标签体系 -->
        <div class="simple-tags">
          <div class="tag rarity-tag">
            <span class="tag-icon">🏆</span>
            <span class="tag-text">{{ card.rarity }}</span>
          </div>
          <div class="tag location-tag">
            <span class="tag-icon">📍</span>
            <span class="tag-text">{{ card.habitat }}</span>
          </div>
        </div>
      </div>
    </div>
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
  background: white;
  width: 100%;
  max-width: 400px;
  border-radius: 20px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
}

.modal-close {
  position: absolute;
  top: 15px;
  right: 15px;
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  border: 2px solid rgba(0, 0, 0, 0.1);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.modal-close:hover {
  background: white;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-color: rgba(0, 0, 0, 0.2);
}

.modal-close svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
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
  font-size: 26px;
  font-weight: 700;
  color: #333;
  margin-bottom: 15px;
  text-align: center;
}

.story-section {
  margin-bottom: 20px;
}

.ecology-text {
  font-size: 15px;
  line-height: 1.8;
  color: #555;
  text-align: justify;
  font-family: 'Georgia', serif;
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


