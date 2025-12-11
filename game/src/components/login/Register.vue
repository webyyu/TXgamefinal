<template>
  <div class="register-page">
    <div class="register-container">
      <div class="logo">
        <div class="logo-icon">🌱</div>
        <h1>创造专属生态童话</h1>
        <p>定制角色·沉浸式AI剧情·探索式科普<br>让每一次户外旅行成为孩子的专属生态童话游戏</p>
      </div>

      <form @submit.prevent="handleRegister" class="register-form">
        <div class="form-group">
          <label for="username">手机号</label>
          <div class="input-wrapper">
            <input 
              type="text" 
              id="username" 
              v-model="registerForm.username" 
              placeholder="请输入账号" 
              required
              @input="validateForm"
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
              v-model="registerForm.password" 
              placeholder="请输入密码" 
              required
              @input="checkPasswordMatch"
            >
            <i class="fas fa-lock input-icon"></i>
          </div>
          <div class="password-hint">密码长度至少6位</div>
        </div>

        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              id="confirmPassword" 
              v-model="registerForm.confirmPassword" 
              placeholder="请再次输入密码" 
              required
              @input="checkPasswordMatch"
            >
            <i 
              class="input-icon" 
              :class="confirmIconClass"
            ></i>
          </div>
        </div>

        <button type="submit" class="register-btn" :disabled="!isFormValid || isLoading">
          <i v-if="!isLoading" class="fas fa-user-plus"></i>
          <i v-else class="fas fa-spinner fa-spin"></i>
          {{ isLoading ? '注册中...' : '成为森林守护者' }}
        </button>
      </form>

      <div class="login-link">
        已有账号？<a href="#" @click.prevent="goToLogin">立即登录</a>
      </div>
      
      <div class="footer-text">
        本项目由CodeBuddy集成
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { registerUser, validateRegisterForm } from '../../api/auth.js'

export default {
  name: 'Register',
  emits: ['register-success', 'switch-to-login'],
  setup(props, { emit }) {
    const registerForm = ref({
      username: '',
      password: '',
      confirmPassword: ''
    })

    const passwordMatch = ref(null)
    const isLoading = ref(false)

    const isFormValid = computed(() => {
      return registerForm.value.username.length >= 3 && 
             registerForm.value.password.length >= 6 && 
             registerForm.value.password === registerForm.value.confirmPassword
    })

    const confirmIconClass = computed(() => {
      if (registerForm.value.confirmPassword === '') {
        return 'fas fa-check-circle'
      }
      
      if (passwordMatch.value) {
        return 'fas fa-check-circle password-match'
      } else {
        return 'fas fa-times-circle password-mismatch'
      }
    })

    const checkPasswordMatch = () => {
      const password = registerForm.value.password
      const confirmPassword = registerForm.value.confirmPassword
      
      if (confirmPassword === '') {
        passwordMatch.value = null
        return
      }
      
      passwordMatch.value = password === confirmPassword
      validateForm()
    }

    const validateForm = () => {
      // 表单验证逻辑已在computed中处理
    }

    const handleRegister = async () => {
      const { username, password, confirmPassword } = registerForm.value
      
      // 验证表单
      const validation = validateRegisterForm(username, password, confirmPassword)
      if (!validation.isValid) {
        alert(validation.errors.join('\n'))
        return
      }

      isLoading.value = true
      
      try {
        const result = await registerUser(username, password)
        
        if (result.success) {
          emit('register-success', result.data.user)
        } else {
          alert(result.message || '注册失败，请稍后重试')
        }
      } catch (error) {
        console.error('注册错误:', error)
        alert('注册失败，请稍后重试')
      } finally {
        isLoading.value = false
      }
    }

    const goToLogin = () => {
      emit('switch-to-login')
    }

    return {
      registerForm,
      isFormValid,
      isLoading,
      confirmIconClass,
      checkPasswordMatch,
      validateForm,
      handleRegister,
      goToLogin
    }
  }
}
</script>

<style scoped>
.register-page {
  font-family: system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #a8e6cf 0%, #88d8a3 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-container {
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
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 10px;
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

.password-match {
  color: #10b981 !important;
}

.password-mismatch {
  color: #ef4444 !important;
}

.register-btn {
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

.register-btn:hover:not(:disabled) {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
}

.register-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.login-link {
  text-align: center;
  margin-top: 30px;
  color: #6b7280;
  font-size: 14px;
}

.login-link a {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.login-link a:hover {
  text-decoration: underline;
}

.password-hint {
  font-size: 12px;
  color: #6b7280;
  margin-top: 5px;
}

.footer-text {
  text-align: center;
  margin-top: 20px;
  color: #9ca3af;
  font-size: 12px;
}

@media (max-width: 480px) {
  .register-container {
    padding: 30px 20px;
  }
}
</style>