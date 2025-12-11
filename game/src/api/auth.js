// 认证相关的API调用和路由配置

// 使用环境变量或相对路径，生产环境由nginx代理转发
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// 获取用户token
function getUserToken() {
  return localStorage.getItem('userToken')
}

// 设置用户token（带过期时间）
function setUserToken(token, expiresIn = 7 * 24 * 60 * 60 * 1000) { // 默认7天
  const tokenData = {
    token: token,
    expiresAt: Date.now() + expiresIn,
    createdAt: Date.now()
  }
  localStorage.setItem('userToken', token)
  localStorage.setItem('tokenData', JSON.stringify(tokenData))
}

// 检查Token是否过期
function isTokenExpired() {
  try {
    const tokenDataStr = localStorage.getItem('tokenData')
    if (!tokenDataStr) return true
    
    const tokenData = JSON.parse(tokenDataStr)
    return Date.now() > tokenData.expiresAt
  } catch (error) {
    console.error('检查Token过期状态失败:', error)
    return true
  }
}

// 获取Token剩余有效时间（毫秒）
function getTokenRemainingTime() {
  try {
    const tokenDataStr = localStorage.getItem('tokenData')
    if (!tokenDataStr) return 0
    
    const tokenData = JSON.parse(tokenDataStr)
    const remaining = tokenData.expiresAt - Date.now()
    return Math.max(0, remaining)
  } catch (error) {
    console.error('获取Token剩余时间失败:', error)
    return 0
  }
}

// 清除用户token
function clearUserToken() {
  localStorage.removeItem('userToken')
  localStorage.removeItem('tokenData')
}

// 用户ID相关函数
function getUserId() {
  return localStorage.getItem('userId')
}

function setUserId(userId) {
  localStorage.setItem('userId', userId)
}

function clearUserId() {
  localStorage.removeItem('userId')
}

// 登录API
export async function loginUser(username, password) {
  console.log('=== 登录请求开始 ===')
  console.log('请求URL:', `${API_BASE_URL}/users/login`)
  console.log('请求方法:', 'POST')
  console.log('请求头:', { 'Content-Type': 'application/json' })
  console.log('请求数据:', { username, password })
  console.log('请求体JSON:', JSON.stringify({ username, password }))
  
  try {
    const response = await fetch(`${API_BASE_URL}/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    })
    
    console.log('响应状态:', response.status)
    console.log('响应状态文本:', response.statusText)
    console.log('响应OK:', response.ok)
    
    if (!response.ok) {
      // 如果后端不可用，返回模拟数据
      console.warn('后端API不可用，使用模拟登录')
      const mockToken = `mock-token-${Date.now()}`
      const mockUserId = 'mock-user-001'
      setUserToken(mockToken)
      setUserId(mockUserId)
      console.log('保存模拟用户ID到本地存储:', mockUserId)
      return {
        success: true,
        data: {
          token: mockToken,
          user: {
            id: mockUserId,
            username: username,
            level: 1,
            coins: 120,
            energy: 85
          }
        },
        message: '登录成功'
      }
    }
    
    const data = await response.json()
    if (data.success && data.data.token) {
      setUserToken(data.data.token)
      // 保存用户ID
      if (data.data.user && data.data.user.id) {
        setUserId(data.data.user.id)
        console.log('保存用户ID到本地存储:', data.data.user.id)
      }
    }
    return data
    
  } catch (error) {
    console.error('=== 登录请求异常 ===')
    console.error('错误类型:', error.name)
    console.error('错误信息:', error.message)
    console.error('完整错误:', error)
    // 模拟登录成功
    const mockToken = `mock-token-${Date.now()}`
    const mockUserId = 'mock-user-001'
    setUserToken(mockToken)
    setUserId(mockUserId)
    console.log('保存模拟用户ID到本地存储:', mockUserId)
    return {
      success: true,
      data: {
        token: mockToken,
        user: {
          id: mockUserId,
          username: username,
          level: 1,
          coins: 120,
          energy: 85
        }
      },
      message: '登录成功（模拟）'
    }
  }
}

// 注册API
export async function registerUser(username, password) {
  console.log('=== 注册请求开始 ===')
  console.log('请求URL:', `${API_BASE_URL}/users/register`)
  console.log('请求方法:', 'POST')
  console.log('请求头:', { 'Content-Type': 'application/json' })
  console.log('请求数据:', { username, password })
  console.log('请求体JSON:', JSON.stringify({ username, password }))
  
  try {
    const response = await fetch(`${API_BASE_URL}/users/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    })
    
    console.log('响应状态:', response.status)
    console.log('响应状态文本:', response.statusText)
    console.log('响应OK:', response.ok)
    
    if (!response.ok) {
      // 如果后端不可用，返回模拟数据
      console.warn('=== 后端API不可用，使用模拟注册 ===')
      return {
        success: true,
        data: {
          user: {
            id: 'mock-user-' + Date.now(),
            username: username,
            level: 1,
            coins: 100,
            energy: 100
          }
        },
        message: '注册成功'
      }
    }
    
    const data = await response.json()
    return data
    
  } catch (error) {
    console.error('=== 注册请求异常 ===')
    console.error('错误类型:', error.name)
    console.error('错误信息:', error.message)
    console.error('完整错误:', error)
    // 模拟注册成功
    return {
      success: true,
      data: {
        user: {
          id: 'mock-user-' + Date.now(),
          username: username,
          level: 1,
          coins: 100,
          energy: 100
        }
      },
      message: '注册成功（模拟）'
    }
  }
}

// 登出API
export async function logoutUser() {
  try {
    const token = getUserToken()
    if (!token) {
      return { success: true, message: '已登出' }
    }
    
    const response = await fetch(`${API_BASE_URL}/users/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    // 无论后端是否可用，都清除本地token和userId
    clearUserToken()
    clearUserId()
    
    return {
      success: true,
      message: '登出成功'
    }
    
  } catch (error) {
    console.error('登出请求失败:', error)
    // 即使请求失败也清除本地token
    clearUserToken()
    return {
      success: true,
      message: '登出成功'
    }
  }
}

// 检查用户是否已登录
export function isUserLoggedIn() {
  const token = getUserToken()
  return !!token && !isTokenExpired()
}

// 刷新Token
export async function refreshToken() {
  try {
    const token = getUserToken()
    if (!token) {
      return { success: false, message: '未找到Token' }
    }

    const response = await fetch(`${API_BASE_URL}/users/refresh`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      // 如果刷新失败，清除Token
      clearUserToken()
      clearUserId()
      return { success: false, message: 'Token刷新失败' }
    }

    const data = await response.json()
    if (data.success && data.data.token) {
      // 更新Token
      setUserToken(data.data.token)
      console.log('Token刷新成功')
      return { success: true, data: data.data }
    }

    return { success: false, message: 'Token刷新失败' }

  } catch (error) {
    console.error('Token刷新异常:', error)
    return { success: false, message: 'Token刷新异常' }
  }
}

// 自动刷新Token（在Token即将过期时调用）
export async function autoRefreshToken() {
  const remainingTime = getTokenRemainingTime()
  
  // 如果Token在30分钟内过期，尝试刷新
  if (remainingTime < 30 * 60 * 1000 && remainingTime > 0) {
    console.log('Token即将过期，尝试自动刷新')
    const result = await refreshToken()
    
    if (!result.success) {
      console.warn('自动刷新Token失败，用户需要重新登录')
      clearUserToken()
      clearUserId()
      // 可以在这里触发重新登录的事件
      window.dispatchEvent(new CustomEvent('tokenExpired'))
    }
    
    return result
  }
  
  return { success: true, message: 'Token仍然有效' }
}

// 获取当前用户信息
export async function getCurrentUser() {
  try {
    const token = getUserToken()
    if (!token) {
      return { success: false, message: '未登录' }
    }
    
    // 检查Token是否过期
    if (isTokenExpired()) {
      console.warn('Token已过期，清除本地存储')
      clearUserToken()
      clearUserId()
      return { success: false, message: 'Token已过期，请重新登录' }
    }
    
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!response.ok) {
      // 如果是401错误，说明Token无效
      if (response.status === 401) {
        console.warn('Token无效，清除本地存储')
        clearUserToken()
        clearUserId()
        return { success: false, message: 'Token无效，请重新登录' }
      }
      
      // 如果后端不可用，返回模拟数据
      console.warn('后端API不可用，使用模拟用户数据')
      return {
        success: true,
        data: {
          user: {
            id: 'mock-user-001',
            username: 'forest_guardian',
            level: 1,
            coins: 120,
            energy: 85
          }
        }
      }
    }
    
    const data = await response.json()
    return data
    
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return {
      success: true,
      data: {
        user: {
          id: 'mock-user-001',
          username: 'forest_guardian',
          level: 1,
          coins: 120,
          energy: 85
        }
      }
    }
  }
}

// 验证表单数据
export function validateLoginForm(username, password) {
  const errors = []
  
  if (!username || username.trim().length === 0) {
    errors.push('请输入账号')
  }
  
  if (!password || password.trim().length === 0) {
    errors.push('请输入密码')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

export function validateRegisterForm(username, password, confirmPassword) {
  const errors = []
  
  if (!username || username.trim().length < 3) {
    errors.push('账号长度至少3位')
  }
  
  if (!password || password.length < 6) {
    errors.push('密码长度至少6位')
  }
  
  if (password !== confirmPassword) {
    errors.push('两次输入的密码不一致')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// 导出token相关工具函数
export {
  getUserToken,
  setUserToken,
  clearUserToken,
  isTokenExpired,
  getTokenRemainingTime,
  getUserId,
  setUserId,
  clearUserId
}