/**
 * 稀有度分配工具
 * 规则：
 * - SSR: 10% 概率，每10张保底1张
 * - SR: 20% 概率，每10张保底2张
 * - R: 70% 概率
 */

/**
 * 基础概率配置
 */
const RARITY_CONFIG = {
  SSR: { probability: 0.10, guarantee: 1, per: 10 },
  SR: { probability: 0.20, guarantee: 2, per: 10 },
  R: { probability: 0.70, guarantee: 7, per: 10 }
};

/**
 * 生成随机数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number} 随机数
 */
function getRandomNumber(min = 0, max = 1) {
  return Math.random() * (max - min) + min;
}

/**
 * 根据概率随机选择稀有度
 * @returns {string} 稀有度 (SSR, SR, R)
 */
function getRandomRarity() {
  const random = getRandomNumber();
  
  if (random < RARITY_CONFIG.SSR.probability) {
    return 'SSR';
  } else if (random < RARITY_CONFIG.SSR.probability + RARITY_CONFIG.SR.probability) {
    return 'SR';
  } else {
    return 'R';
  }
}

/**
 * 计算用户在当前10张周期内的稀有度统计
 * @param {Array} recentPhotos - 最近的照片记录
 * @returns {Object} 稀有度统计
 */
function calculateCycleStats(recentPhotos) {
  const stats = { SSR: 0, SR: 0, R: 0 };
  
  recentPhotos.forEach(photo => {
    if (stats[photo.rarity] !== undefined) {
      stats[photo.rarity]++;
    }
  });
  
  return stats;
}

/**
 * 检查是否需要保底
 * @param {Object} stats - 当前周期统计
 * @param {number} cyclePosition - 在周期中的位置 (1-10)
 * @returns {string|null} 需要保底的稀有度，如果不需要返回null
 */
function checkGuarantee(stats, cyclePosition) {
  // 如果是第10张，必须检查保底
  if (cyclePosition === 10) {
    // 检查SSR保底
    if (stats.SSR === 0) {
      return 'SSR';
    }
    // 检查SR保底（如果SSR已满足但SR不足）
    if (stats.SR < RARITY_CONFIG.SR.guarantee) {
      return 'SR';
    }
  }
  
  // 如果是第9张，检查是否需要预留SSR位置
  if (cyclePosition === 9) {
    if (stats.SSR === 0 && stats.SR >= RARITY_CONFIG.SR.guarantee) {
      // 如果SSR还没有但SR已经够了，第9张必须是SSR
      return 'SSR';
    }
  }
  
  // 如果是第8张或第9张，检查SR保底
  if (cyclePosition >= 8) {
    const remainingSlots = 10 - cyclePosition + 1;
    const neededSSR = stats.SSR === 0 ? 1 : 0;
    const neededSR = Math.max(0, RARITY_CONFIG.SR.guarantee - stats.SR);
    
    // 如果剩余位置不足以满足SR保底（考虑SSR占位）
    if (remainingSlots - neededSSR <= neededSR && neededSR > 0) {
      return 'SR';
    }
  }
  
  return null;
}

/**
 * 为用户分配照片稀有度
 * @param {string} userId - 用户ID
 * @param {number} userPhotoIndex - 用户照片序号
 * @param {Array} recentPhotos - 用户最近的照片记录（当前周期内）
 * @returns {string} 分配的稀有度
 */
function assignRarity(userId, userPhotoIndex, recentPhotos = []) {
  // 计算在10张周期中的位置 (1-10)
  const cyclePosition = ((userPhotoIndex - 1) % 10) + 1;
  
  // 获取当前周期的统计
  const cycleStats = calculateCycleStats(recentPhotos);
  
  // 检查是否需要保底
  const guaranteedRarity = checkGuarantee(cycleStats, cyclePosition);
  
  if (guaranteedRarity) {
    console.log(`用户 ${userId} 第 ${userPhotoIndex} 张照片触发保底: ${guaranteedRarity}`);
    return guaranteedRarity;
  }
  
  // 正常随机分配
  const randomRarity = getRandomRarity();
  console.log(`用户 ${userId} 第 ${userPhotoIndex} 张照片随机分配: ${randomRarity}`);
  
  return randomRarity;
}

/**
 * 获取稀有度的显示信息
 * @param {string} rarity - 稀有度
 * @returns {Object} 显示信息
 */
function getRarityInfo(rarity) {
  const rarityInfo = {
    SSR: {
      name: 'SSR',
      displayName: '超稀有',
      color: '#ff6b6b',
      probability: '10%',
      description: '超级稀有，每10张保底1张'
    },
    SR: {
      name: 'SR',
      displayName: '稀有',
      color: '#4ecdc4',
      probability: '20%',
      description: '稀有，每10张保底2张'
    },
    R: {
      name: 'R',
      displayName: '普通',
      color: '#95a5a6',
      probability: '70%',
      description: '普通稀有度'
    }
  };
  
  return rarityInfo[rarity] || rarityInfo.R;
}

/**
 * 验证稀有度分配是否符合规则（用于测试）
 * @param {Array} rarities - 稀有度数组（10个元素）
 * @returns {boolean} 是否符合规则
 */
function validateRarityDistribution(rarities) {
  if (rarities.length !== 10) {
    return false;
  }
  
  const stats = calculateCycleStats(rarities.map(r => ({ rarity: r })));
  
  return stats.SSR >= RARITY_CONFIG.SSR.guarantee && 
         stats.SR >= RARITY_CONFIG.SR.guarantee;
}

module.exports = {
  assignRarity,
  getRarityInfo,
  calculateCycleStats,
  validateRarityDistribution,
  RARITY_CONFIG
};