const axios = require('axios');
const { createDashScopeImageTask, pollDashScopeTask } = require('../utils/storyUtils');

// 创建图像生成任务
const createImageTask = async (req, res) => {
  try {
    const {
      prompt,
      negative_prompt,
      size = '1024*1024',
      n = 1,
      seed,
      prompt_extend = true,
      watermark = false,
      model = 'wan2.2-t2i-flash',
    } = req.body || {};

    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'prompt 必须为非空字符串' });
    }
    if (!process.env.DASHSCOPE_API_KEY) {
      return res.status(500).json({ error: '未配置 DASHSCOPE_API_KEY' });
    }

    const options = {
      model,
      size,
      n,
      prompt_extend,
      watermark,
      negative_prompt: negative_prompt,
      seed: seed
    };

    const { taskId, requestId } = await createDashScopeImageTask(prompt.trim(), options);
    
    return res.json({
      request_id: requestId,
      output: { task_id: taskId }
    });
  } catch (err) {
    const status = err.response?.status || 500;
    const data = err.response?.data;
    console.error('/ai/image create error:', err.message, data || '');
    return res.status(status).json({
      error: '创建任务失败',
      detail: data || err.message,
    });
  }
};

// 查询图像生成任务结果
const getImageTaskResult = async (req, res) => {
  try {
    const { taskId } = req.params;
    if (!taskId) return res.status(400).json({ error: '缺少 taskId' });
    if (!process.env.DASHSCOPE_API_KEY) {
      return res.status(500).json({ error: '未配置 DASHSCOPE_API_KEY' });
    }

    const result = await axios.get(
      `https://dashscope.aliyuncs.com/api/v1/tasks/${encodeURIComponent(taskId)}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
        },
        timeout: 30000,
      }
    );
    return res.json(result.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const data = err.response?.data;
    console.error('/ai/image query error:', err.message, data || '');
    return res.status(status).json({
      error: '查询任务失败',
      detail: data || err.message,
    });
  }
};

module.exports = {
  createImageTask,
  getImageTaskResult
};