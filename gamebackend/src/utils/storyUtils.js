const fs = require('fs');
const path = require('path');
const axios = require('axios');

// 解析故事大纲文件，提取事件
function parseEventsFromOutline(markdown) {
  // Return array of { id, title, npc, plot, task, choices, reward, tags }
  if (!markdown) return [];
  const lines = markdown.split(/\r?\n/);
  const events = [];
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const eventHeader = line.match(/^####\s*\*\*事件(\d+)：([^*]+)\*\*/);
    if (eventHeader) {
      if (current) events.push(current);
      current = {
        id: `事件${eventHeader[1]}`,
        title: eventHeader[2].trim(),
        npc: '',
        plot: '',
        task: '',
        choices: [],
        reward: '',
      };
      continue;
    }
    if (!current) continue;
    if (line.startsWith('* **触发NPC:**')) {
      current.npc = line.replace('* **触发NPC:**', '').trim();
      continue;
    }
    if (line.startsWith('* **剧情:**')) {
      current.plot = line.replace('* **剧情:**', '').trim();
      continue;
    }
    if (line.startsWith('* **任务:**')) {
      current.task = line.replace('* **任务:**', '').trim();
      continue;
    }
    if (line.startsWith('* **选择:**')) {
      // subsequent indented options lines begin with * or - with brackets
      let j = i + 1;
      while (j < lines.length && lines[j].trim().startsWith('*') && !lines[j].trim().startsWith('* **')) {
        let choice = lines[j].trim().replace(/^\*\s*/, '');
        // 移除选项A/B标识，如【选项A：内容】或【选项B：内容】
        choice = choice.replace(/^【选项[AB]：/, '').replace(/】$/, '');
        // 移除括号内的标识，如（积极）、（谨慎）等
        choice = choice.replace(/（[^）]*）$/, '').trim();
        current.choices.push(choice);
        j++;
      }
      continue;
    }
    if (line.startsWith('* **奖励:**')) {
      current.reward = line.replace('* **奖励:**', '').trim();
      continue;
    }
    // 分支任务等保持在 task 扩展
    if (line.startsWith('* **分支任务:**') || line.startsWith('    *')) {
      // append to task
      if (current.task) current.task += ' ' + line.replace(/^\*\s*/, '').trim();
      continue;
    }
  }
  if (current) events.push(current);
  return events;
}

// 解析故事大纲文件，提取结局
function parseEndingsFromOutline(markdown) {
  // Very simple extraction of ending labels
  if (!markdown) return [];
  const endings = [];
  const regex = /\*\s*\*\*结局[一二三四五]：([^*]+)\*\*\s*\(([^)]+)\)/g;
  let m;
  while ((m = regex.exec(markdown)) !== null) {
    endings.push({ name: m[1].trim(), condition: m[2].trim() });
  }
  // include 新结局四 if present
  const alt = markdown.match(/\*\s*\*\*新结局四：([^*]+)\*\*[\s\S]*?\*\*触发条件:\*\*\s*([^\n]+)/);
  if (alt) {
    endings.push({ name: alt[1].trim(), condition: alt[2].trim() });
  }
  return endings;
}

// 从未触发的事件中随机选择一个
function pickNextEvent(round, triggeredIds) {
  const outlinePath = path.join(process.cwd(), '故事大纲.md');
  let outlineRaw = '';
  try {
    outlineRaw = fs.readFileSync(outlinePath, 'utf-8');
  } catch (e) {
    console.error('无法读取故事大纲.md:', e.message);
    return null;
  }
  
  const EVENTS = parseEventsFromOutline(outlineRaw);
  
  const triggeredSet = new Set(triggeredIds || []);
  const candidates = EVENTS.filter((e) => !triggeredSet.has(e.id));
  if (candidates.length === 0) return null;
  // 随机从未触发的候选中抽取一个
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

// 基于已触发事件决定结局
function decideEnding(triggeredIds) {
  // 基于核心完成度（事件1、2、10）、分歧事件（5、8）与总进度做规则判定
  const has1 = triggeredIds.includes('事件1');
  const has2 = triggeredIds.includes('事件2');
  const has10 = triggeredIds.includes('事件10');
  const has5 = triggeredIds.includes('事件5');
  const has8 = triggeredIds.includes('事件8');
  const progress = triggeredIds.length;
  const coreCompleted = [has1, has2, has10].filter(Boolean).length;

  const candidates = [];

  // 强条件：全核心 + 高完成度 → 森之守护者
  if (coreCompleted === 3 && progress >= 7) {
    candidates.push('森之守护者');
  }

  // 分歧组合：5 与 8 同时存在 → 野性的复苏
  if (has5 && has8) {
    candidates.push('野性的复苏');
  }

  // 中高完成度且核心>=2 且非激烈分歧 → 和谐共生
  if (progress >= 6 && coreCompleted >= 2 && !(has5 && has8)) {
    candidates.push('和谐共生');
  }

  // 低完成度或核心完成少 → 暂时的平静
  if (progress <= 3 || coreCompleted <= 1) {
    candidates.push('暂时的平静');
  }

  // 若无任何候选，则回退为失落的平衡
  if (candidates.length === 0) {
    candidates.push('失落的平衡');
  }

  const unique = Array.from(new Set(candidates));
  const idx = Math.floor(Math.random() * unique.length);
  return unique[idx];
}

// 调用通义千问生成过渡文本
async function callTongyiForTransition(contextText, apiKey) {
  // 通义千问（DashScope）文本生成简化调用，若未配置则降级为模板串词
  if (!apiKey) {
    return `🌟 在这个充满奇迹的森林里，${contextText}。小朋友们，让我们继续这个美妙的冒险故事吧！`;
  }
  try {
    const resp = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        model: 'qwen-plus',
        input: {
          prompt: `你是一位专门为8-16岁青少年和儿童创作故事的作家。请用温暖、充满童趣且富有教育意义的语言，为这个关于森林保护的冒险故事写一段不超过100字的过渡串词。

要求：
1. 语言要生动活泼，适合青少年和儿童阅读
2. 体现环保、友爱、勇敢、团结等正面价值观
3. 使用一些拟声词和生动的描述
4. 让孩子们感受到大自然的美好和神奇
5. 鼓励孩子们保护环境、爱护动植物

故事上下文：${contextText}

请创作一段充满童趣和正能量的过渡文字：`,
        },
        parameters: { result_format: 'text' },
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 12000,
      }
    );
    const data = resp.data;
    // 兼容不同返回结构
    const text = data?.output?.text || data?.result || JSON.stringify(data);
    return text;
  } catch (err) {
    console.error('通义千问调用失败:', err.message);
    return `🌟 在这个充满奇迹的森林里，小动物们正在等待着你的帮助。让我们一起用爱心和勇气，守护这片美丽的家园吧！`;
  }
}

// 创建图像生成任务
async function createDashScopeImageTask(prompt, options) {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('未配置 DASHSCOPE_API_KEY');
  const payload = {
    model: options?.model || 'wan2.2-t2i-flash',
    input: { prompt },
    parameters: {
      size: options?.size || '1024*1024',
      n: options?.n ?? 1,
      prompt_extend: options?.prompt_extend ?? true,
      watermark: options?.watermark ?? false,
    },
  };
  if (options?.negative_prompt) payload.input.negative_prompt = options.negative_prompt;
  if (typeof options?.seed === 'number') payload.parameters.seed = options.seed;

  const resp = await axios.post(
    'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis',
    payload,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-DashScope-Async': 'enable',
      },
      timeout: 30000,
    }
  );
  const taskId = resp?.data?.output?.task_id;
  if (!taskId) throw new Error('创建任务失败，未返回 task_id');
  return { taskId, requestId: resp?.data?.request_id };
}

// 轮询图像生成任务状态
async function pollDashScopeTask(taskId, opts) {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) throw new Error('未配置 DASHSCOPE_API_KEY');
  const timeoutMs = opts?.timeoutMs ?? 120000;
  const intervalMs = opts?.intervalMs ?? 2500;
  const endTime = Date.now() + timeoutMs;
  while (Date.now() < endTime) {
    const resp = await axios.get(`https://dashscope.aliyuncs.com/api/v1/tasks/${encodeURIComponent(taskId)}`, {
      headers: { 'Authorization': `Bearer ${apiKey}` },
      timeout: 30000,
    });
    const out = resp?.data?.output || {};
    const status = out.task_status;
    if (['SUCCEEDED', 'FAILED', 'CANCELED', 'UNKNOWN'].includes(status)) {
      return resp.data;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error('轮询超时');
}

module.exports = {
  parseEventsFromOutline,
  parseEndingsFromOutline,
  pickNextEvent,
  decideEnding,
  callTongyiForTransition,
  createDashScopeImageTask,
  pollDashScopeTask
};