<template>
  <div v-if="visible" class="modal-overlay" @click="handleOverlayClick">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2 class="modal-title">🎉 分享你的成就</h2>
        <button class="close-btn" @click="closeModal">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-section">
          <div class="loading-spinner"></div>
          <p class="loading-text">正在获取你的成就数据...</p>
        </div>
        
        <!-- 成就展示 -->
        <div v-else-if="achievementData" class="achievement-section">
          <!-- 最高等级卡片 -->
          <div class="card-section">
            <h3 class="section-title">🏆 最高等级卡片</h3>
            <div class="card-display">
              <div class="card-image">
                <img :src="achievementData.highestRarityCard.imageUrl" :alt="achievementData.highestRarityCard.speciesName" />
                <div class="rarity-badge" :class="achievementData.highestRarityCard.rarity.toLowerCase()">
                  {{ achievementData.highestRarityCard.rarity }}
                </div>
              </div>
              <div class="card-info">
                <h4 class="species-name">{{ achievementData.highestRarityCard.speciesName }}</h4>
                <p class="habitat">📍 {{ achievementData.highestRarityCard.habitat }}</p>
                <p class="description">{{ achievementData.highestRarityCard.description }}</p>
              </div>
            </div>
          </div>
          
          <!-- 最新结局 -->
          <div class="ending-section">
            <h3 class="section-title">🎭 最新结局</h3>
            <div class="ending-display">
              <div class="ending-image">
                <img :src="achievementData.latestEndingPhoto.imageUrl" :alt="achievementData.latestEndingPhoto.ending" />
              </div>
              <div class="ending-info">
                <h4 class="ending-name">{{ achievementData.latestEndingPhoto.ending }}</h4>
                <p class="ending-round">第 {{ achievementData.latestEndingPhoto.round }} 轮</p>
                <p class="ending-transition">{{ achievementData.latestEndingPhoto.transition }}</p>
              </div>
            </div>
          </div>
          
          <!-- 用户感想输入 -->
          <div class="input-section">
            <h3 class="section-title">✍️ 分享你的感想</h3>
            <textarea 
              v-model="userDescription" 
              class="description-input"
              placeholder="分享一下这次森林探索的感受吧（请输入10个字以上）..."
              maxlength="1000"
              rows="2"
            ></textarea>
            <div class="char-count">{{ userDescription.length }}/1000</div>
            <div v-if="userDescription.length > 0 && userDescription.length < 10" class="input-warning">
              请输入至少10个字的感想
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <div class="action-buttons">
            <button class="cancel-btn" @click="closeModal">取消</button>
            <button 
              class="share-btn" 
              @click="handleShare"
              :disabled="!userDescription.trim() || userDescription.length < 10 || sharing"
            >
              <i v-if="sharing" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-share"></i>
              {{ sharing ? '分享中...' : '确认分享' }}
            </button>
          </div>
        </div>
        
        <!-- 错误状态 -->
        <div v-else-if="error" class="error-section">
          <div class="error-icon">❌</div>
          <p class="error-message">{{ error }}</p>
          <button class="retry-btn" @click="fetchAchievementData">重试</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getSummaryCards, confirmAchievement, validateUserDescription } from '../../api/achievement.js'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  round: {
    type: Number,
    default: 5
  }
})

const emit = defineEmits(['close', 'shared'])

// 响应式数据
const loading = ref(false)
const sharing = ref(false)
const error = ref('')
const achievementData = ref(null)
const userDescription = ref('')

// 监听弹窗显示状态
watch(() => props.visible, (newVal) => {
  if (newVal) {
    fetchAchievementData()
    userDescription.value = ''
    error.value = ''
  }
})

// 获取成就总结卡片数据
const fetchAchievementData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const result = await getSummaryCards()
    
    if (result.success) {
      achievementData.value = result.data
    } else {
      throw new Error(result.message || '获取成就数据失败')
    }
    
  } catch (err) {
    console.error('获取成就数据失败:', err)
    error.value = err.message || '网络连接失败，请检查网络后重试'
  } finally {
    loading.value = false
  }
}

// 确认分享
const handleShare = async () => {
  console.log('=== ShareModal handleShare 开始 ===')
  console.log('用户输入描述:', userDescription.value)
  console.log('当前轮次:', props.round)
  
  // 验证用户输入
  const validation = validateUserDescription(userDescription.value)
  console.log('输入验证结果:', validation)
  
  if (!validation.valid) {
    error.value = validation.message
    console.log('输入验证失败，停止分享')
    return
  }
  
  sharing.value = true
  error.value = ''
  
  try {
    console.log('开始调用 confirmAchievement API...')
    const result = await confirmAchievement(userDescription.value.trim(), props.round)
    console.log('confirmAchievement 返回结果:', result)
    
    if (result.success) {
      console.log('分享成功，准备关闭弹窗')
      console.log('分享数据:', result.data)
      emit('shared', result.data)
      closeModal()
    } else {
      console.log('API返回失败状态:', result)
      throw new Error(result.message || '分享失败')
    }
    
  } catch (err) {
    console.error('=== ShareModal 分享过程出错 ===')
    console.error('错误对象:', err)
    console.error('错误信息:', err.message)
    error.value = err.message || '分享失败，请重试'
  } finally {
    sharing.value = false
    console.log('=== ShareModal handleShare 结束 ===')
  }
}

// 关闭弹窗
const closeModal = () => {
  emit('close')
}

// 点击遮罩层关闭
const handleOverlayClick = () => {
  closeModal()
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-container {
  background: white;
  border-radius: 20px;
  max-width: 400px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  border-bottom: 1px solid #eee;
}

.modal-title {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin: 0;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #999;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #666;
}

.modal-body {
  padding: 25px;
}

.loading-section {
  text-align: center;
  padding: 40px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4caf50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  color: #666;
  font-size: 16px;
  margin: 0;
}

.achievement-section {
  space-y: 25px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 15px 0;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.card-section {
  margin-bottom: 25px;
}

.card-display {
  display: flex;
  gap: 15px;
  background: #f8f9fa;
  border-radius: 12px;
  padding: 15px;
}

.card-image {
  position: relative;
  flex-shrink: 0;
}

.card-image img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.rarity-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 700;
  color: white;
}

.rarity-badge.ssr {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
}

.rarity-badge.sr {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.rarity-badge.r {
  background: linear-gradient(135deg, #4caf50, #66bb6a);
}

.card-info {
  flex: 1;
}

.species-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.habitat {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
}

.description {
  font-size: 13px;
  color: #777;
  line-height: 1.4;
  margin: 0;
}

.ending-section {
  margin-bottom: 25px;
}

.ending-display {
  display: flex;
  gap: 15px;
  background: #f8f9fa;
  border-radius: 12px;
  padding: 15px;
}

.ending-image {
  flex-shrink: 0;
}

.ending-image img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.ending-info {
  flex: 1;
}

.ending-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.ending-round {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
}

.ending-transition {
  font-size: 13px;
  color: #777;
  line-height: 1.4;
  margin: 0;
}

.input-section {
  margin-bottom: 25px;
}

.description-input {
  width: 100%;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 10px;
  font-size: 14px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  resize: vertical;
  min-height: 60px;
  transition: border-color 0.3s ease;
  background: white;
  color: #333;
}

.description-input:focus {
  outline: none;
  border-color: #4caf50;
}

.char-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

.input-warning {
  color: #e74c3c;
  font-size: 12px;
  margin-top: 5px;
  text-align: left;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.cancel-btn, .share-btn {
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
}

.cancel-btn {
  background: #f5f5f5;
  color: #666;
}

.cancel-btn:hover {
  background: #e0e0e0;
}

.share-btn {
  background: linear-gradient(135deg, #4caf50, #66bb6a);
  color: white;
  display: flex;
  align-items: center;
  gap: 8px;
}

.share-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.share-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.error-section {
  text-align: center;
  padding: 40px 20px;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.error-message {
  color: #e74c3c;
  font-size: 16px;
  margin: 0 0 20px 0;
}

.retry-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* 滚动条样式 */
.modal-container::-webkit-scrollbar {
  width: 6px;
}

.modal-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.modal-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 10px;
}

.modal-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>