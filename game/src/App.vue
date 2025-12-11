<script setup>
import { ref, onMounted } from 'vue'
import GameScene from './components/viewr/GameScene.vue'
import TabBar from './components/common/TabBar.vue'
import CardsPage from './components/viewr/CardsPage.vue'
import SocialPage from './components/viewr/SocialPage.vue'
import AuthContainer from './components/login/AuthContainer.vue'
import { getCurrentUser, logoutUser, isTokenExpired, getTokenRemainingTime, autoRefreshToken } from './api/auth.js'

const activeTab = ref('game')
const playerEnergy = ref(85)
const level = ref(1)
const coins = ref(120)
const forestHealth = ref(25)

// 认证状态管理
const isAuthenticated = ref(false)
const currentUser = ref(null)
const isLoading = ref(true)

// 检查用户登录状态
const checkAuthStatus = async () => {
  try {
    const token = localStorage.getItem('userToken')
    if (!token) {
      console.log('未找到Token，用户未登录')
      isLoading.value = false
      return
    }

    // 检查Token是否过期
    if (isTokenExpired()) {
      console.log('Token已过期，清除登录状态')
      localStorage.removeItem('userToken')
      localStorage.removeItem('tokenData')
      localStorage.removeItem('userId')
      isLoading.value = false
      return
    }

    // 获取用户信息
    const userInfo = await getCurrentUser()
    if (userInfo && userInfo.success) {
      currentUser.value = userInfo.data?.user || userInfo
      isAuthenticated.value = true
      console.log('自动登录成功，用户:', currentUser.value?.username)
      
      // 设置Token自动刷新检查
      setupTokenRefreshCheck()
    } else {
      console.log('获取用户信息失败，清除登录状态')
      localStorage.removeItem('userToken')
      localStorage.removeItem('tokenData')
      localStorage.removeItem('userId')
    }
  } catch (error) {
    console.error('检查认证状态失败:', error)
    localStorage.removeItem('userToken')
    localStorage.removeItem('tokenData')
    localStorage.removeItem('userId')
  } finally {
    isLoading.value = false
  }
}

// 设置Token刷新检查
const setupTokenRefreshCheck = () => {
  const remainingTime = getTokenRemainingTime()
  
  // 如果Token在1小时内过期，显示提醒
  if (remainingTime < 60 * 60 * 1000 && remainingTime > 0) {
    console.warn('Token即将过期，剩余时间:', Math.floor(remainingTime / 60000), '分钟')
  }
  
  // 设置定时检查（每5分钟检查一次）
  const refreshInterval = setInterval(async () => {
    if (!isAuthenticated.value) {
      clearInterval(refreshInterval)
      return
    }
    
    if (isTokenExpired()) {
      console.log('Token已过期，自动登出')
      handleLogout()
      clearInterval(refreshInterval)
      return
    }
    
    // 尝试自动刷新Token
    try {
      await autoRefreshToken()
    } catch (error) {
      console.error('自动刷新Token失败:', error)
    }
  }, 5 * 60 * 1000) // 5分钟
  
  // 监听Token过期事件
  const handleTokenExpired = () => {
    console.log('收到Token过期事件，自动登出')
    handleLogout()
  }
  
  window.addEventListener('tokenExpired', handleTokenExpired)
  
  // 清理函数
  return () => {
    clearInterval(refreshInterval)
    window.removeEventListener('tokenExpired', handleTokenExpired)
  }
}

// 处理登录成功
const handleLoginSuccess = (userInfo) => {
  currentUser.value = userInfo.data?.user || userInfo
  isAuthenticated.value = true
  console.log('登录成功，用户:', currentUser.value?.username)
  
  // 设置Token自动刷新检查
  setupTokenRefreshCheck()
}

// 处理登出
const handleLogout = async () => {
  try {
    await logoutUser()
    currentUser.value = null
    isAuthenticated.value = false
    // 清除所有认证相关的本地存储
    localStorage.removeItem('userToken')
    localStorage.removeItem('tokenData')
    localStorage.removeItem('userId')
    localStorage.removeItem('authToken')
    console.log('用户已登出')
  } catch (error) {
    console.error('登出失败:', error)
    // 即使登出失败也清除本地数据
    currentUser.value = null
    isAuthenticated.value = false
    localStorage.removeItem('userToken')
    localStorage.removeItem('tokenData')
    localStorage.removeItem('userId')
    localStorage.removeItem('authToken')
  }
}

// 处理切换到社交界面
const handleSwitchToSocial = () => {
  console.log('切换到社交界面')
  activeTab.value = 'social'
}

onMounted(() => {
  checkAuthStatus()
})
</script>

<template>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  
  <!-- 加载状态 -->
  <div v-if="isLoading" class="loading-container">
    <div class="loading-spinner">
      <i class="fas fa-spinner fa-spin"></i>
      <p>加载中...</p>
    </div>
  </div>
  
  <!-- 未认证状态 - 显示登录注册界面 -->
  <div v-else-if="!isAuthenticated" class="auth-container">
    <AuthContainer @login-success="handleLoginSuccess" />
  </div>
  
  <!-- 已认证状态 - 显示主应用 -->
  <div v-else class="app-container">
    <div class="main-area">
      <div v-if="activeTab==='game'" class="view-wrapper">
        <GameScene 
          :initial-forest-health="forestHealth" 
          :initial-player-energy="playerEnergy" 
          :initial-coins="coins"
          @switch-to-social="handleSwitchToSocial"
        />
      </div>
      <div v-else-if="activeTab==='cards'" class="view-wrapper">
        <CardsPage />
      </div>
      <div v-else class="view-wrapper">
        <SocialPage />
      </div>
    </div>
    <TabBar :active="activeTab" @update:active="val => activeTab = val" />
  </div>
</template>

<style scoped>
/* 加载状态样式 */
.loading-container {
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #a8e6cf 0%, #88d8a3 100%);
}

.loading-spinner {
  text-align: center;
  color: #fff;
}

.loading-spinner i {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.loading-spinner p {
  font-size: 1.1rem;
  margin: 0;
}

/* 认证容器样式 */
.auth-container {
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  margin: 0 auto;
  background: linear-gradient(135deg, #a8e6cf 0%, #88d8a3 100%);
}

/* 主应用容器样式 */
.app-container {
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  margin: 0 auto;
  background: #f8f9fa;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 用户信息栏样式已移除 */

.main-area {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.view-wrapper {
  position: absolute;
  inset: 0;
}

body {
  background: linear-gradient(135deg, #a8e6cf 0%, #88d8a3 100%);
}
</style>
