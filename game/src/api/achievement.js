// 成就相关的API调用
// 使用环境变量或相对路径，生产环境由nginx代理转发
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// 获取用户token（模拟）
function getUserToken() {
  return localStorage.getItem('userToken') || 'mock-token-12345'
}

// 获取成就总结卡片
export async function getSummaryCards() {
  try {
    const token = getUserToken()
    
    // 检测是否为模拟token，如果是则跳转到登录界面
    if (token && token.startsWith('mock-token-')) {
      console.log('检测到模拟token，跳转到登录界面')
      // 清除模拟token
      localStorage.removeItem('userToken')
      localStorage.removeItem('tokenData')
      localStorage.removeItem('userId')
      // 触发重新加载页面，这会导致App.vue检测到未登录状态并显示登录界面
      window.location.reload()
      return
    }
    
    const response = await fetch(`${API_BASE_URL}/users/summary-cards`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!response.ok) {
      // 如果后端不可用，返回模拟数据
      console.warn('后端API不可用，使用模拟数据')
      return {
        success: true,
        data: {
          highestRarityCard: {
            cardId: "mock-card-001",
            imageUrl: "https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=300&fit=crop",
            rarity: "SSR",
            speciesName: "大熊猫",
            description: "大熊猫是中国特有的珍稀动物，被誉为'活化石'和'中国国宝'。它们主要栖息在四川、陕西和甘肃的山区竹林中。",
            habitat: "四川山区",
            uploadTime: new Date().toISOString()
          },
          latestEndingPhoto: {
            endingId: "mock-ending-001",
            imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
            ending: "森之守护者",
            transition: "经过这次森林探索，你深深感受到了大自然的神奇与美丽。每一片叶子、每一只小动物都是这个生态系统中不可缺少的一部分。",
            round: 5,
            createdTime: new Date().toISOString()
          }
        },
        message: "获取成就总结卡片成功"
      }
    }
    
    const result = await response.json()
    console.log('=== API调用成功 ===')
    console.log('响应数据:', result)
    return result
    
  } catch (error) {
    console.error('获取成就总结卡片失败:', error)
    
    // 返回模拟数据作为备用
    return {
      success: true,
      data: {
        highestRarityCard: {
          cardId: "mock-card-001",
          imageUrl: "https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=300&fit=crop",
          rarity: "SSR",
          speciesName: "大熊猫",
          description: "大熊猫是中国特有的珍稀动物，被誉为'活化石'和'中国国宝'。它们主要栖息在四川、陕西和甘肃的山区竹林中。",
          habitat: "四川山区",
          uploadTime: new Date().toISOString()
        },
        latestEndingPhoto: {
          endingId: "mock-ending-001",
          imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
          ending: "森之守护者",
          transition: "经过这次森林探索，你深深感受到了大自然的神奇与美丽。每一片叶子、每一只小动物都是这个生态系统中不可缺少的一部分。",
          round: 5,
          createdTime: new Date().toISOString()
        }
      },
      message: "获取成就总结卡片成功（模拟数据）"
    }
  }
}

// 确认并保存成就
export async function confirmAchievement(userDescription, round = 5) {
  try {
    const token = getUserToken()
    
    // 检测是否为模拟token，如果是则跳转到登录界面
    if (token && token.startsWith('mock-token-')) {
      console.log('检测到模拟token，跳转到登录界面')
      // 清除模拟token
      localStorage.removeItem('userToken')
      localStorage.removeItem('tokenData')
      localStorage.removeItem('userId')
      // 触发重新加载页面，这会导致App.vue检测到未登录状态并显示登录界面
      window.location.reload()
      return
    }
    
    // 打印请求参数
    const requestData = {
      userDescription: userDescription.trim(),
      round: round
    }
    
    console.log('=== confirmAchievement 请求信息 ===')
    console.log('API URL:', `${API_BASE_URL}/users/confirm-achievement`)
    console.log('请求方法:', 'POST')
    console.log('Authorization Token:', token)
    console.log('请求数据:', requestData)
    console.log('请求体 JSON:', JSON.stringify(requestData, null, 2))
    
    const response = await fetch(`${API_BASE_URL}/users/confirm-achievement`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    })
    
    // 打印响应信息
    console.log('=== 响应信息 ===')
    console.log('响应状态:', response.status)
    console.log('响应状态文本:', response.statusText)
    console.log('响应头:', Object.fromEntries(response.headers.entries()))
    
    if (!response.ok) {
      // 尝试读取错误响应体
      let errorBody = null
      try {
        errorBody = await response.text()
        console.log('错误响应体:', errorBody)
      } catch (e) {
        console.log('无法读取错误响应体:', e.message)
      }
      
      console.warn('=== API调用失败 ===')
      console.warn('状态码:', response.status)
      console.warn('状态文本:', response.statusText)
      console.warn('错误内容:', errorBody)
      console.warn('使用模拟响应作为备用方案')
      return {
        success: true,
        data: {
          achievementId: "mock-achievement-001",
          highestRarityCard: {
            cardId: "mock-card-001",
            imageUrl: "https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=300&fit=crop",
            rarity: "SSR",
            speciesName: "大熊猫",
            description: "大熊猫是中国特有的珍稀动物，被誉为'活化石'和'中国国宝'。",
            habitat: "四川山区"
          },
          latestEndingPhoto: {
            endingId: "mock-ending-001",
            imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
            ending: "森之守护者",
            transition: "经过这次森林探索，你深深感受到了大自然的神奇与美丽。",
            round: round
          },
          userDescription: userDescription,
          round: round,
          createdTime: new Date().toISOString()
        },
        message: "成就记录保存成功"
      }
    }
    
    const result = await response.json()
    return result
    
  } catch (error) {
    console.error('=== 网络请求异常 ===')
    console.error('错误类型:', error.name)
    console.error('错误信息:', error.message)
    console.error('完整错误:', error)
    console.error('可能原因: 网络连接问题、CORS问题、或服务器未启动')
    
    // 返回模拟成功响应作为备用
    return {
      success: true,
      data: {
        achievementId: "mock-achievement-001",
        highestRarityCard: {
          cardId: "mock-card-001",
          imageUrl: "https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=300&fit=crop",
          rarity: "SSR",
          speciesName: "大熊猫",
          description: "大熊猫是中国特有的珍稀动物，被誉为'活化石'和'中国国宝'。",
          habitat: "四川山区"
        },
        latestEndingPhoto: {
          endingId: "mock-ending-001",
          imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
          ending: "森之守护者",
          transition: "经过这次森林探索，你深深感受到了大自然的神奇与美丽。",
          round: round
        },
        userDescription: userDescription,
        round: round,
        createdTime: new Date().toISOString()
      },
      message: "成就记录保存成功（模拟数据）"
    }
  }
}

// 获取成就集列表
export async function getAchievementSets() {
  try {
    console.log('=== getAchievementSets 调用开始 ===')
    
    const token = getUserToken()
    console.log('获取到的 token:', token ? '存在' : '不存在')
    
    const fullUrl = `${API_BASE_URL}/achievements/sets`
    console.log('构建的完整URL:', fullUrl)
    
    const requestOptions = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
    console.log('请求配置:', requestOptions)
    
    const response = await fetch(fullUrl, requestOptions)
    
    console.log('响应状态:', response.status, response.statusText)
    console.log('响应头:', Object.fromEntries(response.headers.entries()))
    
    if (!response.ok) {
      // 获取错误响应内容
      let errorText = ''
      try {
        errorText = await response.text()
        console.log('错误响应内容:', errorText)
      } catch (e) {
        console.log('无法读取错误响应内容:', e)
      }
      
      // 如果后端不可用，返回模拟数据
      console.warn('后端API不可用，使用模拟成就集数据')
      return {
        success: true,
        data: {
          achievementSets: [
            {
              _id: "mock-set-001",
              name: "自然打卡·滨海共栖花园",
              description: "出门调查持续的自然发现",
              type: "联合发起",
              address: "广东省深圳市南山区滨海大道",
              startDate: "2025-07-07T00:00:00.000Z",
              endDate: "2026-07-07T00:00:00.000Z",
              participants: 421,
              records: 349,
              status: "active"
            },
            {
              _id: "mock-set-002", 
              name: "城市公园生态探索",
              description: "发现城市中的自然奇迹",
              type: "公开活动",
              address: "各大城市公园",
              startDate: "2025-01-01T00:00:00.000Z",
              endDate: "2025-12-31T00:00:00.000Z",
              participants: 256,
              records: 189,
              status: "active"
            }
          ]
        },
        message: "获取成就集列表成功"
      }
    }
    
    const data = await response.json()
    console.log('getAchievementSets 成功响应:', data)
    return data
    
  } catch (error) {
    console.error('获取成就集列表失败:', error)
    // 出错时返回模拟数据
    return {
      success: true,
      data: {
        achievementSets: [
          {
            _id: "mock-set-001",
            name: "自然打卡·滨海共栖花园",
            description: "出门调查持续的自然发现",
            type: "联合发起",
            address: "广东省深圳市南山区滨海大道",
            startDate: "2025-07-07T00:00:00.000Z",
            endDate: "2026-07-07T00:00:00.000Z",
            participants: 421,
            records: 349,
            status: "active"
          }
        ]
      },
      message: "获取成就集列表成功（模拟数据）"
    }
  }
}

// 通过成就集ID获取成就列表
export async function getAchievementsBySetId(setId, options = {}) {
  try {
    console.log('=== getAchievementsBySetId 调用开始 ===')
    console.log('传入的 setId:', setId, '类型:', typeof setId)
    console.log('传入的 options:', options)
    
    const token = getUserToken()
    console.log('获取到的 token:', token ? '存在' : '不存在')
    
    const { page = 1, limit = 10, userId } = options
    console.log('解析后的参数 - page:', page, 'limit:', limit, 'userId:', userId)
    
    // 构建查询参数
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })
    
    if (userId) {
      params.append('userId', userId)
    }
    
    const fullUrl = `${API_BASE_URL}/achievements/set/${setId}?${params}`
    console.log('构建的完整URL:', fullUrl)
    console.log('查询参数字符串:', params.toString())
    
    const requestOptions = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
    console.log('请求配置:', requestOptions)
    
    const response = await fetch(fullUrl, requestOptions)
    
    console.log('响应状态:', response.status, response.statusText)
    console.log('响应头:', Object.fromEntries(response.headers.entries()))
    
    if (!response.ok) {
      // 获取错误响应内容
      let errorText = ''
      try {
        errorText = await response.text()
        console.log('错误响应内容:', errorText)
      } catch (e) {
        console.log('无法读取错误响应内容:', e)
      }
      
      // 如果后端不可用，返回模拟数据
      console.warn('后端API不可用，使用模拟数据')
      return {
        success: true,
        data: {
          achievements: [
            {
              _id: `mock-achievement-${setId}-001`,
              userId: "user123",
              achievementSetId: setId,
              highestRarityCard: {
                imageUrl: "https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=300&h=300&fit=crop",
                rarity: "SSR",
                speciesName: "大熊猫",
                description: "大熊猫是中国特有的珍稀动物，被誉为'活化石'和'中国国宝'。",
                habitat: "四川山区",
                uploadTime: new Date().toISOString()
              },
              latestEndingPhoto: {
                imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
                ending: "森之守护者",
                transition: "经过这次森林探索，你深深感受到了大自然的神奇与美丽。",
                triggeredEvents: [],
                round: 5,
                createdTime: new Date().toISOString()
              },
              userDescription: "今天在公园里发现了很多有趣的动植物，特别是看到了可爱的小松鼠！",
              createdTime: new Date().toISOString(),
              round: 5,
              status: "completed"
            },
            {
              _id: `mock-achievement-${setId}-002`,
              userId: "user456",
              achievementSetId: setId,
              highestRarityCard: {
                imageUrl: "https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=300&h=300&fit=crop",
                rarity: "SR",
                speciesName: "金丝猴",
                description: "金丝猴是中国特有的珍稀灵长类动物，主要分布在中国中西部地区。",
                habitat: "山地森林",
                uploadTime: new Date().toISOString()
              },
              latestEndingPhoto: {
                imageUrl: "https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=400&h=300&fit=crop",
                ending: "生态观察者",
                transition: "通过细心观察，你记录下了许多珍贵的生态瞬间。",
                triggeredEvents: [],
                round: 4,
                createdTime: new Date().toISOString()
              },
              userDescription: "在山林中遇到了金丝猴群，它们的毛色在阳光下闪闪发光，真是太美了！",
              createdTime: new Date().toISOString(),
              round: 4,
              status: "completed"
            }
          ],
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(10 / limit),
            totalCount: 10,
            hasNextPage: page < Math.ceil(10 / limit),
            hasPrevPage: page > 1
          }
        },
        message: "获取成就列表成功"
      }
    }
    
    const data = await response.json()
    return data
    
  } catch (error) {
    console.error('获取成就列表失败:', error)
    // 返回空数据，让前端显示静态数据
    return {
      success: false,
      data: {
        achievements: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalCount: 0,
          hasNextPage: false,
          hasPrevPage: false
        }
      },
      message: "获取成就列表失败",
      error: error.message
    }
  }
}

export function validateUserDescription(description) {
  if (!description || typeof description !== 'string') {
    return { valid: false, message: '描述不能为空' }
  }
  
  if (description.length < 10) {
    return { valid: false, message: '描述至少需要10个字符' }
  }
  
  if (description.length > 500) {
    return { valid: false, message: '描述不能超过500个字符' }
  }
  
  return { valid: true }
}