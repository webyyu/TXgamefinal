<template>
  <div class="login-page">
    <div class="login-container">
      <div class="logo">
        <div class="logo-icon">🐻</div>
        <h1>森林守护者</h1>
        <p>与熊大一起保护绿色家园</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">手机号</label>
          <div class="input-wrapper">
            <input 
              type="text" 
              id="username" 
              v-model="loginForm.username" 
              placeholder="请输入账号" 
              required
            >
            <i class="fas fa-user input-icon"></i>
          </div>
        </div>

        <div class="form-group">
          <label for="password">密码</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              id="password" 
              v-model="loginForm.password" 
              placeholder="请输入密码" 
              required
            >
            <i class="fas fa-lock input-icon"></i>
          </div>
        </div>

        <button type="submit" class="login-btn" :disabled="!isFormValid || isLoading">
          <i v-if="!isLoading" class="fas fa-sign-in-alt"></i>
          <i v-else class="fas fa-spinner fa-spin"></i>
          {{ isLoading ? '登录中...' : '开始守护森林' }}
        </button>
      </form>

      <div class="register-link">
        还没有账号？<a href="#" @click.prevent="goToRegister">立即注册</a>
      </div>
      
      <div class="footer-text">
        本项目由CodeBuddy集成
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { loginUser, validateLoginForm } from '../../api/auth.js'

export default {
  name: 'Login',
  emits: ['login-success', 'switch-to-register'],
  setup(props, { emit }) {
    const loginForm = ref({
      username: '',
      password: ''
    })

    const isLoading = ref(false)

    const isFormValid = computed(() => {
      return loginForm.value.username.trim() !== '' && 
             loginForm.value.password.trim() !== ''
    })

    const handleLogin = async () => {
      const { username, password } = loginForm.value
      
      // 验证表单
      const validation = validateLoginForm(username, password)
      if (!validation.isValid) {
        alert(validation.errors.join('\n'))
        return
      }

      isLoading.value = true
      
      try {
        const result = await loginUser(username, password)
        
        if (result.success) {
          emit('login-success', result.data.user)
        } else {
          alert(result.message || '登录失败，请检查账号密码')
        }
      } catch (error) {
        console.error('登录错误:', error)
        alert('登录失败，请稍后重试')
      } finally {
        isLoading.value = false
      }
    }

    const goToRegister = () => {
      emit('switch-to-register')
    }

    return {
      loginForm,
      isFormValid,
      isLoading,
      handleLogin,
      goToRegister
    }
  }
}
</script>

<style scoped>
.login-page {
  font-family: system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #a8e6cf 0%, #88d8a3 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(168, 230, 207, 0.3);
}

.logo {
  text-align: center;
  margin-bottom: 30px;
}

.logo-icon {
  width: 80px;
  height: 80px;
  background: #a8e6cf;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  margin-bottom: 15px;
}

.logo h1 {
  color: #2d5a3d;
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 5px;
}

.logo p {
  color: #5a7c69;
  font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: #374151;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
}

.input-wrapper {
  position: relative;
}

.form-group input {
  width: 100%;
  padding: 15px 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 16px;
  background: #f8f9fa;
  color: #000000;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #a8e6cf;
  background: white;
  box-shadow: 0 0 0 3px rgba(168, 230, 207, 0.1);
}

.input-icon {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #a8e6cf;
  font-size: 18px;
}

.login-btn {
  width: 100%;
  padding: 15px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.login-btn:hover:not(:disabled) {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
}

.login-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.register-link {
  text-align: center;
  margin-top: 30px;
  color: #6b7280;
  font-size: 14px;
}

.register-link a {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.register-link a:hover {
  text-decoration: underline;
}

.footer-text {
  text-align: center;
  margin-top: 20px;
  color: #9ca3af;
  font-size: 12px;
}

@media (max-width: 480px) {
  .login-container {
    padding: 30px 20px;
  }
}
</style>