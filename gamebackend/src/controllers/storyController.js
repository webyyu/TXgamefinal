const { pickNextEvent, decideEnding, callTongyiForTransition, createDashScopeImageTask, pollDashScopeTask } = require('../utils/storyUtils');
const EndingPhoto = require('../models/endingPhotoModel');
const CosyVoiceUtils = require('../utils/cosyVoiceUtils');
const { uploadVoiceToOSS } = require('../utils/ossUtils');
const path = require('path');

// 初始化语音合成工具
const cosyVoice = new CosyVoiceUtils();

// 提取文本的第一句话
function extractFirstSentence(text) {
  if (!text) return '';
  
  // 移除引号和其他标点符号开头
  const cleanText = text.replace(/^["'"'「『]*/, '');
  
  // 匹配第一句话，以。！？结尾
  const match = cleanText.match(/^[^。！？]*[。！？]/);
  
  if (match) {
    return match[0].trim();
  }
  
  // 如果没有找到句号等，返回前50个字符
  return cleanText.substring(0, 50).trim();
}

// 获取下一个故事事件
const getNextStory = async (req, res) => {
  try {
    const { round, triggered = [], lastSummary = '' } = req.body || {};
    
    // 在终端输出接口被调用的信息
    console.log('\n===== 故事生成接口被调用 =====');
    console.log(`请求时间: ${new Date().toLocaleString()}`);
    console.log(`用户ID: ${req.user ? req.user._id : '未登录'}`);
    console.log(`当前轮次: ${round}`);
    console.log(`已触发事件: ${JSON.stringify(triggered)}`);
    console.log(`上一轮摘要: ${lastSummary || '无'}`);
    
    if (typeof round !== 'number' || round <= 0) {
      console.log('❌ 参数错误: round 必须为正整数');
      return res.status(400).json({ error: 'round 必须为正整数' });
    }
    if (!Array.isArray(triggered)) {
      console.log('❌ 参数错误: triggered 必须为字符串数组');
      return res.status(400).json({ error: 'triggered 必须为字符串数组' });
    }

    // 当轮次为5：生成过渡词并输出最合适结局
    if (round === 5) {
      console.log('🎬 生成故事结局...');
      const ending = decideEnding(triggered);
      console.log(`选择的结局: ${ending}`);
      
      console.log('🔄 调用通义千问生成过渡文本...');
      const transition = await callTongyiForTransition(
        `小朋友们完成了这些精彩的冒险: ${triggered.join('、')}。现在是时候迎来我们故事的美好结局《${ending}》了！请用充满童趣和正能量的语言，为孩子们描述这个温暖的结局。`,
        process.env.DASHSCOPE_API_KEY
      );
      console.log(`✅ 过渡文本生成成功: ${transition.substring(0, 50)}...`);

      // 生成transition的语音（只生成第一句话）
        let transitionVoiceUrl = null;
        try {
          console.log('🎵 开始生成结局过渡语音...');
          const firstSentence = extractFirstSentence(transition);
          console.log(`提取的第一句话: ${firstSentence}`);
          
          if (firstSentence) {
            const voiceResult = await cosyVoice.textToSpeechFile(firstSentence, `ending_transition_${Date.now()}`);
            if (voiceResult.success) {
              // 上传到OSS
              const localFilePath = path.join(__dirname, '../../uploads/audio', voiceResult.filename);
              const userId = req.user ? req.user._id.toString() : 'anonymous';
              
              try {
                const ossResult = await uploadVoiceToOSS(localFilePath, userId, voiceResult.filename);
                transitionVoiceUrl = ossResult.url;
                console.log(`✅ 结局过渡语音生成并上传OSS成功: ${transitionVoiceUrl}`);
              } catch (ossErr) {
                console.error('结局过渡语音OSS上传失败:', ossErr.message);
                // 如果OSS上传失败，使用本地路径作为备选
                transitionVoiceUrl = `/uploads/audio/${voiceResult.filename}`;
                console.log(`⚠️ 使用本地路径作为备选: ${transitionVoiceUrl}`);
              }
            }
          } else {
            console.log('未找到有效的第一句话，跳过语音生成');
          }
        } catch (voiceErr) {
          console.error('结局过渡语音生成失败:', voiceErr.message);
        }

      let imageUrl = null;
      let endingPhotoId = null;
      
      try {
        console.log('🖼️ 开始生成结局图像...');
        // 为不同结局创建专门的动植物风景描述
        const endingScenes = {
          '森之守护者': '茂密的古老森林，参天大树环绕，各种小动物和谐共处，蝴蝶飞舞，花朵盛开，阳光透过树叶洒下斑驳光影，展现完美的生态平衡',
          '和谐共生': '温馨的森林场景，不同种类的动物友好相处，藤蔓植物与大树共生，色彩柔和，体现自然的和谐美好',
          '失落的平衡': '略显萧瑟的森林，稀疏的植被，少数动物在觅食，色调偏冷，但仍有希望的绿意点缀其中',
          '野性的复苏': '原始野性的森林，茂盛的野生植物，强壮的野生动物，充满生命力的绿色植被，展现大自然的原始力量',
          '暂时的平静': '宁静的森林小径，温和的动物在休息，简单的植被，色彩温暖但不过分鲜艳，传达平静祥和的氛围'
        };
        
        const sceneDescription = endingScenes[ending] || '美丽的森林风景，动植物和谐共处';
        console.log(`选择的场景描述: ${ending} - ${sceneDescription.substring(0, 30)}...`);
        
        // 构建卡通风格的动植物风景图prompt
        const prompt = `卡通风格，儿童绘本插画风格，竖向构图，森林动植物风景图。${sceneDescription}。要求：只包含动物和植物，不要出现人物或建筑物，色彩温暖明亮，适合儿童观看，画面充满生机和童趣。`;
        console.log('🚀 创建DashScope图像生成任务...');
        const { taskId } = await createDashScopeImageTask(prompt, { size: '1024*1440', n: 1, watermark: false });
        console.log(`任务ID: ${taskId}`);
        
        console.log('⏳ 等待图像生成结果...');
        const result = await pollDashScopeTask(taskId, { timeoutMs: 120000, intervalMs: 2500 });
        const results = result?.output?.results || [];
        if (results.length > 0 && results[0]?.url) {
          imageUrl = results[0].url;
          console.log(`✅ 图像生成成功: ${imageUrl}`);
          
          // 如果有用户信息，将结局图片存储到数据库
          if (req.user && req.user._id) {
            try {
              const endingPhoto = new EndingPhoto({
                userId: req.user._id,
                imageUrl: imageUrl,
                ending: ending,
                transition: transition,
                triggeredEvents: triggered,
                round: round
              });
              
              const savedPhoto = await endingPhoto.save();
              endingPhotoId = savedPhoto._id;
              console.log(`结局图片已保存到数据库，用户ID: ${req.user._id}, 结局: ${ending}`);
            } catch (saveErr) {
              console.error('保存结局图片到数据库失败:', saveErr.message);
              // 不影响主流程，继续返回结果
            }
          }
        }
      } catch (imgErr) {
        console.error('结局图生成失败:', imgErr.message);
      }

      console.log('📤 返回结局数据给客户端');
      return res.json({
        type: 'ending',
        round,
        ending,
        transition,
        transitionVoiceUrl,
        imageUrl,
        endingPhotoId,
      });
    }

    console.log('🎲 选择下一个故事事件...');
    const next = pickNextEvent(round, triggered);
    if (!next) {
      console.log('❌ 没有可用的新事件，可能已经全部触发');
      return res.json({ type: 'message', round, message: '没有可用的新事件，可能已经全部触发。' });
    }
    console.log(`✅ 选择的事件: ${next.id} - ${next.title}`);

    // 组织上下文让通义千问写串词
    console.log('🔄 调用通义千问生成过渡文本...');
    const context = `上一轮摘要：${lastSummary || '无'}；即将触发的事件：${next.id}《${next.title}》；NPC：${next.npc}；任务：${next.task}`;
    const transition = await callTongyiForTransition(context, process.env.DASHSCOPE_API_KEY);
    console.log(`✅ 过渡文本生成成功: ${transition.substring(0, 50)}...`);

    // 生成transition的语音（只生成第一句话）
    let transitionVoiceUrl = null;
    try {
      console.log('🎵 开始生成过渡语音...');
      const firstSentence = extractFirstSentence(transition);
      console.log(`提取的第一句话: ${firstSentence}`);
      
      if (firstSentence) {
        const voiceResult = await cosyVoice.textToSpeechFile(firstSentence, `transition_${round}_${Date.now()}`);
        if (voiceResult.success) {
          // 上传到OSS
          const localFilePath = path.join(__dirname, '../../uploads/audio', voiceResult.filename);
          const userId = req.user ? req.user._id.toString() : 'anonymous';
          
          try {
            const ossResult = await uploadVoiceToOSS(localFilePath, userId, voiceResult.filename);
            transitionVoiceUrl = ossResult.url;
            console.log(`✅ 过渡语音生成并上传OSS成功: ${transitionVoiceUrl}`);
          } catch (ossErr) {
            console.error('过渡语音OSS上传失败:', ossErr.message);
            // 如果OSS上传失败，使用本地路径作为备选
            transitionVoiceUrl = `/uploads/audio/${voiceResult.filename}`;
            console.log(`⚠️ 使用本地路径作为备选: ${transitionVoiceUrl}`);
          }
        }
      } else {
        console.log('未找到有效的第一句话，跳过语音生成');
      }
    } catch (voiceErr) {
      console.error('过渡语音生成失败:', voiceErr.message);
    }

    // 生成plot的语音（只生成第一句话）
    let plotVoiceUrl = null;
    try {
      console.log('🎵 开始生成剧情语音...');
      const plotFirstSentence = extractFirstSentence(next.plot);
      console.log(`提取的剧情第一句话: ${plotFirstSentence}`);
      
      if (plotFirstSentence) {
        const plotVoiceResult = await cosyVoice.textToSpeechFile(plotFirstSentence, `plot_${round}_${Date.now()}`);
        if (plotVoiceResult.success) {
          // 上传到OSS
          const localFilePath = path.join(__dirname, '../../uploads/audio', plotVoiceResult.filename);
          const userId = req.user ? req.user._id.toString() : 'anonymous';
          
          try {
            const ossResult = await uploadVoiceToOSS(localFilePath, userId, plotVoiceResult.filename);
            plotVoiceUrl = ossResult.url;
            console.log(`✅ 剧情语音生成并上传OSS成功: ${plotVoiceUrl}`);
          } catch (ossErr) {
            console.error('剧情语音OSS上传失败:', ossErr.message);
            // 如果OSS上传失败，使用本地路径作为备选
            plotVoiceUrl = `/uploads/audio/${plotVoiceResult.filename}`;
            console.log(`⚠️ 使用本地路径作为备选: ${plotVoiceUrl}`);
          }
        }
      } else {
        console.log('未找到有效的剧情第一句话，跳过语音生成');
      }
    } catch (plotVoiceErr) {
      console.error('剧情语音生成失败:', plotVoiceErr.message);
    }

    console.log('📤 返回事件数据给客户端');
    res.json({ 
      type: 'event', 
      round, 
      event: next, 
      transition,
      transitionVoiceUrl,
      plotVoiceUrl
    });
  } catch (e) {
    console.error('/story/next error:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getNextStory
};