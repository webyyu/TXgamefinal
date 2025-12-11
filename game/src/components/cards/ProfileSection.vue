<script setup>
defineProps({ stats: { type: Object, required: true } })
</script>

<template>
  <div class="profile-section">
    <div class="profile-header">
      <div class="avatar"></div>
      <div class="profile-info">
        <div class="user-info-row">
          <p class="username">生态守护者</p>
          <div class="legendary-count"><i class="fas fa-crown"></i> 传说卡: <span class="legendary-count-number">{{ stats.legendary }}</span></div>
        </div>
        <div class="profile-stats">
          <span class="level"><i class="fas fa-star"></i> Lv. 5</span>
          <span class="eco-coins"><i class="fas fa-coins"></i> 1,280</span>
        </div>
      </div>
    </div>
    <div class="collection-progress">
      <div class="progress-labels">
        <span>收集进度</span>
        <span class="progress-text">{{ stats.collected }} / {{ stats.total }}</span>
      </div>
      <div class="progress-bar-container"><div class="progress-bar" :style="{ width: stats.progress + '%' }"></div></div>
    </div>
  </div>
</template>

<style scoped>
.profile-section { padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 0 0 30px 30px; }
.profile-header { display: flex; align-items: center; margin-bottom: 15px; }
.avatar { width: 50px; height: 50px; border-radius: 50%; background-color: #fff; margin-right: 15px; background-image: url('https://snakesnakeeee.oss-us-west-1.aliyuncs.com/picture.jpg'); background-size: cover; background-position: center; border: 2px solid white; }
.profile-info { flex-grow: 1; }
.user-info-row {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 8px;
}

.username { 
  font-size: 18px; 
  font-weight: 600; 
  margin: 0; 
}

.legendary-count { 
  font-size: 14px; 
  font-weight: 600; 
  margin: 0;
}

.legendary-count i { 
  color: #ffd700; 
}

.profile-stats { 
  display: flex; 
  align-items: center; 
  gap: 15px; 
}

.profile-stats .level, 
.profile-stats .eco-coins { 
  font-size: 14px; 
  display: flex; 
  align-items: center; 
  gap: 5px; 
  background-color: rgba(255,255,255,0.2); 
  padding: 3px 8px; 
  border-radius: 12px; 
}

.collection-progress { 
  margin-top: 15px; 
}

.progress-labels { 
  display: flex; 
  justify-content: space-between; 
  font-size: 12px; 
  margin-top: 5px; 
}

.progress-bar-container { 
  background-color: rgba(0, 0, 0, 0.2); 
  border-radius: 10px; 
  height: 12px; 
  overflow: hidden; 
  margin-top: 5px; 
}

.progress-bar { 
  height: 100%; 
  background: linear-gradient(90deg, #f6d365 0%, #fda085 100%); 
  border-radius: 10px; 
  transition: width 0.3s ease; 
}
</style>


