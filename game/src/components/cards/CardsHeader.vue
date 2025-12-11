<script setup>
const emit = defineEmits(['back'])
</script>

<template>
  <header class="header">
    <button class="icon-button" @click="emit('back')"><i class="fas fa-arrow-left"></i></button>
    <h1>我的卡片收藏</h1>
    <button class="icon-button"><i class="fas fa-search"></i></button>
  </header>
</template>

<style scoped>
.header { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; position: sticky; top: 0; z-index: 10; }
.icon-button { font-size: 20px; background: none; border: none; color: white; cursor: pointer; }
h1 { font-size: 20px; margin: 0; font-weight: 600; }
</style>


