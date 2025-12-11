// 轻量 fetch 封装，避免新增依赖
// 默认使用相对地址 /api，生产可由网关/反向代理转发
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

/**
 * 获取用户token
 * @returns {string|null}
 */
function getToken() {
  return localStorage.getItem('userToken');
}

/**
 * 获取下一步剧情
 * @param {{ round: number; triggered: string[]; lastSummary?: string }} body
 * @returns {Promise<any>}
 */
export async function getNextStory(body) {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json'
  };
  
  // 如果有token，添加Authorization头
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // 使用API_BASE配置
  const res = await fetch(`${API_BASE}/story/next`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
  
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`.trim());
  }
  return res.json();
}

/**
 * 检查用户是否已登录
 * @returns {boolean}
 */
export function isUserLoggedIn() {
  const token = getToken();
  return !!token;
}


