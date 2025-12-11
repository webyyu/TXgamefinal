// 照片相关API接口
// 默认使用相对地址 /api，生产可由网关/反向代理转发
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

/**
 * 获取用户照片列表
 * @param {string} token - 用户认证token
 * @returns {Promise<any>}
 */
export async function getUserPhotos(token) {
  console.log('=== getUserPhotos API调用详情 ===')
  console.log('请求URL:', `${API_BASE}/photos`)
  console.log('请求方法: GET')
  console.log('传入的token:', token)
  console.log('请求头 Authorization:', `Bearer ${token}`)
  console.log('请求头 Content-Type: application/json')
  
  const res = await fetch(`${API_BASE}/photos`, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  console.log('响应状态:', res.status)
  console.log('响应状态文本:', res.statusText)
  console.log('响应OK:', res.ok)
  
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('请求失败，响应内容:', text)
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`.trim());
  }
  
  const jsonData = await res.json();
  console.log('响应JSON数据:', jsonData)
  console.log('=== getUserPhotos API调用结束 ===')
  
  return jsonData;
}

/**
 * 获取用户照片统计信息
 * @param {string} token - 用户认证token
 * @returns {Promise<any>}
 */
export async function getUserPhotoStats(token) {
  const res = await fetch(`${API_BASE}/photos/stats`, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json();
}

/**
 * 根据用户ID获取照片列表
 * @param {string} userId - 用户ID
 * @param {string} token - 用户认证token
 * @returns {Promise<any>}
 */
export async function getPhotosByUserId(userId, token) {
  console.log('=== getPhotosByUserId API调用详情 ===')
  console.log('请求URL:', `${API_BASE}/photos/user/${userId}`)
  console.log('请求方法: GET')
  console.log('传入的userId:', userId)
  console.log('传入的token:', token)
  console.log('请求头 Authorization:', `Bearer ${token}`)
  console.log('请求头 Content-Type: application/json')
  
  const res = await fetch(`${API_BASE}/photos/user/${userId}`, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  console.log('响应状态:', res.status)
  console.log('响应状态文本:', res.statusText)
  console.log('响应OK:', res.ok)
  
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('请求失败，响应内容:', text)
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`.trim());
  }
  
  const jsonData = await res.json();
  console.log('响应JSON数据:', jsonData)
  console.log('=== getPhotosByUserId API调用结束 ===')
  
  return jsonData;
}

/**
 * 获取照片详情
 * @param {string} photoId - 照片ID
 * @param {string} token - 用户认证token
 * @returns {Promise<any>}
 */
export async function getPhotoDetail(photoId, token) {
  const res = await fetch(`${API_BASE}/photos/${photoId}`, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json();
}

/**
 * 上传照片
 * @param {File} file - 照片文件
 * @param {string} token - 用户认证token
 * @returns {Promise<any>}
 */
export async function uploadPhoto(file, token) {
  const formData = new FormData();
  formData.append('photo', file);

  const res = await fetch(`${API_BASE}/photos/upload`, {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json();
}