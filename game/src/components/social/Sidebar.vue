<template>
  <div class="sidebar-overlay" v-if="show" @click="$emit('close')">
    <div class="sidebar" @click.stop>
      <div class="sidebar-header">
        <h3>设置</h3>
        <button @click="$emit('close')" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="sidebar-content">
        <div class="user-section">
          <div class="user-info">
            <i class="fas fa-user-circle"></i>
            <span>{{ currentUser?.username || '用户' }}</span>
          </div>
        </div>
        
        <div class="menu-section">
          <button @click="handleLogout" class="logout-btn">
            <i class="fas fa-sign-out-alt"></i>
            退出登录
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { logoutUser, getCurrentUser } from '../../api/auth.js'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])
const currentUser = ref(null)

// 获取当前用户信息
const fetchCurrentUser = async () => {
  try {
    const userInfo = await getCurrentUser()
    if (userInfo && userInfo.success) {
      currentUser.value = userInfo.data?.user || userInfo
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

// 处理退出登录
const handleLogout = async () => {
  try {
    await logoutUser()
    // 清除所有认证相关的本地存储
    localStorage.removeItem('userToken')
    localStorage.removeItem('tokenData')
    localStorage.removeItem('userId')
    localStorage.removeItem('authToken')
    console.log('用户已登出')
    
    // 关闭侧边栏
    emit('close')
    
    // 刷新页面回到登录状态
    window.location.reload()
  } catch (error) {
    console.error('登出失败:', error)
    // 即使登出失败也清除本地数据
    localStorage.removeItem('userToken')
    localStorage.removeItem('tokenData')
    localStorage.removeItem('userId')
    localStorage.removeItem('authToken')
    
    // 关闭侧边栏
    emit('close')
    
    // 刷新页面回到登录状态
    window.location.reload()
  }
}

onMounted(() => {
  fetchCurrentUser()
})
</script>

<style scoped>
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  justify-content: flex-start;
  align-items: stretch;
}

.sidebar {
  width: 280px;
  background: white;
  height: 100%;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.close-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}

.sidebar-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.user-section {
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #495057;
}

.user-info i {
  font-size: 24px;
  color: #28a745;
}

.menu-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.logout-btn {
  width: 100%;
  background: #dc3545;
  color: white;
  border: none;
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.logout-btn:hover {
  background: #c82333;
}

.logout-btn i {
  font-size: 16px;
}
</style>