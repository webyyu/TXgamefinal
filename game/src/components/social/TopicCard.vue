<script setup>
import { ref } from 'vue'
const props = defineProps({ topic: { type: Object, required: true } })
const emit = defineEmits(['topicClick'])

const handleTopicClick = () => {
  emit('topicClick', props.topic)
}
</script>

<template>
  <div class="topic-card" @click="handleTopicClick">
    <div class="card-header">
      <div class="organization-info">
        <div class="org-logo">
          <i :class="topic.icon"></i>
        </div>
        <div class="org-details">
          <div class="org-name">联合发起</div>
        </div>
      </div>
    </div>
    
    <div class="card-content">
      <div class="activity-info">
        <div class="activity-header">
          <h3 class="activity-title">{{ topic.title }}</h3>
          <div class="activity-tags">
            <span class="activity-type">{{ topic.type }}</span>
            <span v-if="topic.subtitle" class="activity-subtitle">{{ topic.subtitle }}</span>
          </div>
        </div>
        
        <div class="activity-meta">
          <div class="meta-text">{{ topic.meta }}</div>
        </div>
        
        <div class="activity-stats">
          <div class="stat-item">
            <i class="fas fa-fire"></i>
            <span>同意参加数 {{ topic.stats.people }}人</span>
          </div>
          <div class="stat-item">
            <i class="fas fa-chart-line"></i>
            <span>记录数 {{ topic.stats.photos }}条</span>
          </div>
        </div>
      </div>
      
      <div class="activity-image">
        <img :src="topic.images[0]" alt="活动图片" />
      </div>
    </div>
    

  </div>
</template>

<style scoped>
.topic-card {
  background: linear-gradient(135deg, #e8f5e8 0%, #d4f1d4 100%);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(76, 175, 80, 0.2);
}

.topic-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.organization-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.org-logo {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #4CAF50;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
}

.org-name {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.card-content {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.activity-info {
  flex: 1;
}

.activity-header {
  margin-bottom: 8px;
}

.activity-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 6px 0;
  line-height: 1.3;
}

.activity-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}

.activity-type {
  background: #4CAF50;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.activity-subtitle {
  background: rgba(76, 175, 80, 0.1);
  color: #4CAF50;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.activity-meta {
  margin-bottom: 8px;
}

.meta-text {
  font-size: 12px;
  color: #666;
  line-height: 1.4;
}

.activity-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.stat-item i {
  color: #FF9800;
  font-size: 11px;
}

.activity-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.activity-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}


</style>


