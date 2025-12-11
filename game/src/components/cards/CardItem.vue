<script setup>
const props = defineProps({ card: { type: Object, required: true }, rarityClass: { type: String, default: '' } })
const emit = defineEmits(['select','upgrade'])

function onClickCard(e) {
  if (e.target && e.target.classList && e.target.classList.contains('upgrade-btn')) return
  emit('select')
}

function progressText(card) { return card.level >= card.maxLevel ? 'MAX' : `${card.fragments}/${card.maxFragments}` }
</script>

<template>
  <div class="card" :class="rarityClass" :data-name="card.name" @click="onClickCard">
    <div class="card-image" :style="{ backgroundImage: `url(${card.image})` }"></div>
    <div class="card-info">
      <p class="card-name">{{ card.name }}</p>
      <p class="card-rarity" :class="{ ssr: card.rarity==='SSR', sr: card.rarity==='SR', r: card.rarity==='R' }">{{ card.rarity==='SSR'?'传说级 - SSR':card.rarity==='SR'?'史诗级 - SR':'稀有级 - R' }}</p>
    </div>
    <div class="card-progress">{{ progressText(card) }}</div>

  </div>
</template>

<style scoped>
.card { 
  flex: 1; 
  min-width: 140px; 
  max-width: 160px; 
  background-color: #fff; 
  border-radius: 15px; 
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); 
  overflow: hidden; 
  position: relative; 
  transition: transform 0.3s ease; 
  cursor: pointer; 
  border: 2px solid transparent;
}

.card:hover { 
  transform: translateY(-5px); 
}

.card.legendary { 
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%); 
  box-shadow: 0 8px 25px rgba(255, 215, 0, 0.3); 
  border-color: #ffd700;
  border-width: 3px;
}

.card.epic { 
  background: linear-gradient(135deg, #ab47bc 0%, #ce93d8 100%); 
  box-shadow: 0 8px 25px rgba(171, 71, 188, 0.3); 
  border-color: #ab47bc;
  border-width: 3px;
}

.card.rare { 
  background: linear-gradient(135deg, #42a5f5 0%, #90caf9 100%); 
  box-shadow: 0 8px 25px rgba(66, 165, 245, 0.3); 
  border-color: #ffffff;
  border-width: 2px;
}

.card-info { 
  padding: 10px; 
  background: white; 
}

.card.legendary .card-info { 
  background: rgba(255, 255, 255, 0.95); 
}

.card.epic .card-info { 
  background: rgba(255, 255, 255, 0.95); 
}

.card.rare .card-info { 
  background: rgba(255, 255, 255, 0.95); 
}

.card-image { 
  width: 100%; 
  height: 120px; 
  background-color: #e0e0e0; 
  background-size: cover; 
  background-position: center; 
}

.card-name { 
  font-size: 14px; 
  font-weight: 600; 
  margin: 0; 
  white-space: nowrap; 
  overflow: hidden; 
  text-overflow: ellipsis; 
  color: #000000;
}

.card-rarity { 
  font-size: 12px; 
  margin-top: 4px; 
  font-weight: 500; 
  color: #000000;
}

.card-rarity.ssr { color: #000000; }
.card-rarity.sr { color: #000000; }
.card-rarity.r { color: #000000; }
.card-progress { position: absolute; top: 8px; right: 8px; background-color: rgba(0, 0, 0, 0.6); color: white; padding: 2px 6px; border-radius: 10px; font-size: 10px; font-weight: 600; }
.upgrade-section { padding: 8px; background: rgba(255, 255, 255, 0.9); border-top: 1px solid #eee; }
.upgrade-text { font-size: 10px; color: #666; margin-bottom: 3px; }
.upgrade-progress { background: #e0e0e0; height: 4px; border-radius: 2px; margin: 5px 0; overflow: hidden; }
.upgrade-fill { height: 100%; background: linear-gradient(90deg, #4caf50, #66bb6a); border-radius: 2px; transition: width 0.3s ease; }
.upgrade-btn { width: 100%; padding: 4px; background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; border: none; border-radius: 6px; font-size: 10px; cursor: pointer; transition: all 0.3s ease; }
.upgrade-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3); }
.upgrade-btn:disabled { background: #ccc; cursor: not-allowed; transform: none; box-shadow: none; }
</style>


