<script setup>
const props = defineProps({ active: { type: String, default: 'all' } })
const emit = defineEmits(['update:active'])
function setActive(val) { emit('update:active', val) }
</script>

<template>
  <div class="filter-tabs">
    <div class="filter-tab" :class="{ active: active==='all' }" @click="setActive('all')">全部</div>
    <div class="filter-tab" :class="{ active: active==='legendary' }" @click="setActive('legendary')">传说</div>
    <div class="filter-tab" :class="{ active: active==='epic' }" @click="setActive('epic')">史诗</div>
    <div class="filter-tab" :class="{ active: active==='rare' }" @click="setActive('rare')">稀有</div>
  </div>
</template>

<style scoped>
.filter-tabs { display: flex; justify-content: space-around; padding: 15px 10px; background-color: #fff; position: sticky; top: 65px; z-index: 9; }
.filter-tab { padding: 8px 18px; border-radius: 20px; font-size: 16px; font-weight: 500; cursor: pointer; transition: all 0.3s ease; background-color: #e4e6eb; color: #333; }
.filter-tab.active { background-color: #667eea; color: white; box-shadow: 0 4px 10px rgba(102,126,234,0.5); }
</style>


