<template>
  <div class="auth-container">
    <Login 
      v-if="currentView === 'login'"
      @login-success="handleLoginSuccess"
      @switch-to-register="currentView = 'register'"
    />
    <Register 
      v-else
      @register-success="handleRegisterSuccess"
      @switch-to-login="currentView = 'login'"
    />
  </div>
</template>

<script>
import { ref } from 'vue'
import Login from './Login.vue'
import Register from './Register.vue'

export default {
  name: 'AuthContainer',
  components: {
    Login,
    Register
  },
  emits: ['login-success'],
  setup(props, { emit }) {
    const currentView = ref('login')

    const handleLoginSuccess = (user) => {
      emit('login-success', user)
    }

    const handleRegisterSuccess = (user) => {
      // 注册成功后切换到登录页面
      currentView.value = 'login'
      // 也可以直接触发登录成功事件
      // emit('login-success', user)
    }

    return {
      currentView,
      handleLoginSuccess,
      handleRegisterSuccess
    }
  }
}
</script>

<style scoped>
.auth-container {
  width: 100%;
  height: 100%;
}
</style>