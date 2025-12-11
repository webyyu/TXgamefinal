<script setup>
import CardItem from './CardItem.vue'
defineProps({ title: String, icon: String, rarityClass: String, cards: { type: Array, default: () => [] } })
const emit = defineEmits(['select','upgrade'])
</script>

<template>
  <div class="category-section" :class="rarityClass + '-section'">
    <h2 class="category-title" :class="rarityClass"><i :class="icon"></i>{{ title }}</h2>
    <div class="card-carousel">
      <CardItem v-for="card in cards" :key="card.name" :card="card" :rarity-class="rarityClass" @select="emit('select', card)" @upgrade="emit('upgrade', card)" />
    </div>
  </div>
  
</template>

<style scoped>
.category-section { margin-bottom: 25px; }
.category-title { font-size: 18px; font-weight: 600; margin-bottom: 15px; display: flex; align-items: center; }
.category-title i { margin-right: 8px; }
.category-title.legendary i { color: #ffd700; }
.category-title.epic i { color: #ab47bc; }
.category-title.rare i { color: #42a5f5; }
.card-carousel { display: flex; overflow-x: auto; gap: 15px; padding-bottom: 15px; -ms-overflow-style: none; scrollbar-width: none; }
.card-carousel::-webkit-scrollbar { display: none; }
</style>


