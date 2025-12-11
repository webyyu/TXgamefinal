<script setup>
const props = defineProps({
  choices: { type: Array, required: true },
  visible: { type: Boolean, default: true }
})

const emit = defineEmits(['choice-selected', 'backend-choice', 'discovery-click'])

function handleChoiceClick(choice) {
  console.log('[ChoiceButtons] 用户点击选项:', choice)
  if (choice.type === 'discovery') {
    console.log('[ChoiceButtons] 用户点击"我发现了"按钮，发送choice-selected事件')
    emit('choice-selected', choice)
  } else if (choice.action && choice.action.startsWith('backend_choice_')) {
    console.log('[ChoiceButtons] 发送后端选项事件:', choice.action)
    emit('backend-choice', choice.action)
  } else {
    console.log('[ChoiceButtons] 发送选择事件，完整对象:', choice)
    emit('choice-selected', choice)
  }
}
</script>

<template>
  <div v-if="visible && choices.length > 0" class="choice-buttons">
    <button 
      v-for="choice in choices" 
      :key="choice.text" 
      class="choice-btn" 
      :class="choice.type" 
      @click="handleChoiceClick(choice)"
    >
      {{ choice.text }}
    </button>
  </div>
</template>

<style scoped>
.choice-buttons {
  padding: 0 15px;
  display: flex;
  gap: 15px;
  justify-content: space-between;
}

/* 当只有一个按钮且为discovery类型时，居中显示 */
.choice-buttons:has(.choice-btn.discovery:only-child) {
  justify-content: center;
}

.choice-buttons .choice-btn.discovery:only-child {
  flex: none;
  max-width: 200px;
}

.choice-btn {
  background: linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.92) 100%);
  backdrop-filter: blur(25px);
  border: 2px solid rgba(255,255,255,0.6);
  border-radius: 20px;
  padding: 15px 20px;
  font-size: 15px;
  font-weight: 600;
  color: #2d3748;
  cursor: pointer;
  transition: all .4s cubic-bezier(.175,.885,.32,1.275);
  box-shadow: 0 8px 25px rgba(0,0,0,0.12), 0 3px 10px rgba(0,0,0,0.08);
  min-height: 55px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

/* 为discovery按钮添加特殊样式，当它是唯一按钮时不占满宽度 */
.choice-btn.discovery:only-child {
  flex: none;
  min-width: 160px;
  max-width: 200px;
}

.choice-btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-color: rgba(102,126,234,0.6);
  box-shadow: 0 8px 25px rgba(102,126,234,0.25), 0 3px 10px rgba(118,75,162,0.15);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

.choice-btn.normal {
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
  color: #fff;
  border-color: rgba(33,150,243,0.6);
  box-shadow: 0 8px 25px rgba(33,150,243,0.25), 0 3px 10px rgba(25,118,210,0.15);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

.choice-btn:hover {
  transform: translateY(-2px);
}

.choice-btn:active {
  transform: translateY(0);
}

.choice-btn.discovery {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 15px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
  animation: buttonPulse 2s ease-in-out infinite;
  border-color: rgba(76, 175, 80, 0.6);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

.choice-btn.discovery:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}

.choice-btn.discovery:active {
  transform: translateY(0);
}

@keyframes buttonPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
</style>