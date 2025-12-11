const axios = require('axios');

class SpeciesRecognitionService {
  constructor() {
    this.apiKey = process.env.DASHSCOPE_API_KEY;
    this.baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
    
    if (!this.apiKey) {
      throw new Error('缺少DASHSCOPE_API_KEY环境变量');
    }
  }

  /**
   * 使用通义千问识别图片中的物种（仅返回物种名称）
   * @param {string} imageUrl - 图片URL
   * @returns {Promise<string>} 识别出的物种名称
   */
  async recognizeSpecies(imageUrl) {
    try {
      const prompt = `请仔细观察这张图片，识别出图片中的主要物种。请只返回物种的中文名称，不要包含任何其他描述或解释。

要求：
1. 如果是动物，请返回具体的动物名称，如：大熊猫、金毛犬、波斯猫、鹦鹉、蝴蝶等
2. 如果是植物，请返回具体的植物名称，如：玫瑰花、向日葵、松树、竹子、小草等
3. 如果图片中有多个物种，请返回最主要、最明显的那个物种
4. 如果无法识别出具体物种，请返回大类名称，如：鸟类、花卉、树木等
5. 只返回物种名称，不要包含"这是"、"图片中是"等前缀

请直接返回物种名称：`;

      const requestBody = {
        model: 'qwen-vl-max',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              },
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ],
        max_tokens: 50, // 限制返回长度，因为只需要物种名称
        temperature: 0.1, // 降低随机性，提高准确性
        top_p: 0.8
      };

      console.log('🔍 开始识别图片物种:', {
        imageUrl: imageUrl,
        model: requestBody.model
      });

      const response = await axios.post(this.baseURL, requestBody, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30秒超时
      });

      if (response.data.choices && response.data.choices.length > 0) {
        const choice = response.data.choices[0];
        let speciesName = choice.message.content.trim();
        
        // 清理返回结果，去除可能的前缀和后缀
        speciesName = speciesName.replace(/^(这是|图片中是|识别为|物种是|是)\s*/, '');
        speciesName = speciesName.replace(/[。！？.!?]$/, '');
        speciesName = speciesName.trim();
        
        console.log('✅ 物种识别成功:', speciesName);
        return speciesName;
      } else {
        throw new Error('API返回结果格式异常');
      }
      
    } catch (error) {
      console.error('❌ 物种识别失败:', {
        error: error.message,
        imageUrl: imageUrl,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });

      if (error.response) {
        const errorData = error.response.data;
        throw new Error(`物种识别API错误: ${errorData.message || errorData.code || '未知错误'}`);
      } else if (error.request) {
        throw new Error(`网络请求失败: ${error.message}`);
      } else {
        throw error;
      }
    }
  }

  /**
   * 使用通义千问获取物种的详细信息（包括描述和生活地区）
   * @param {string} imageUrl - 图片URL
   * @returns {Promise<Object>} 包含物种名称、描述和生活地区的对象
   */
  async recognizeSpeciesWithDetails(imageUrl) {
    try {
      const prompt = `请仔细观察这张图片，识别出图片中的主要物种，并用故事化、童趣的语言来描述它们在森林生态中的角色。

请按照以下JSON格式返回结果：
{
  "speciesName": "物种的中文名称",
  "description": "用童趣、故事化的语言描述这个物种的作用和特点（50-100字）",
  "habitat": "主要生活地区（不超过9个字，如：四川山区）"
}

描述风格要求：
1. 用拟人化、童话般的语言，把动植物描述成森林中的角色
2. 强调它们在生态环境中的重要作用和贡献
3. 使用温暖、友好的词汇，如"好朋友"、"守护者"、"小精灵"等
4. 突出它们的可爱特点和环保价值

参考示例：
- 大熊猫：是大家都喜欢的好朋友，是维护环境的重要角色
- 松鼠：是森林的骑士，勤劳地收集坚果，为森林播撒希望的种子
- 蝴蝶：是花园里的小精灵，翩翩起舞传播花粉，让世界更加美丽
- 小鸟：是天空的歌唱家，用美妙的歌声唤醒沉睡的森林
- 树木：是森林的守护神，张开绿色的怀抱保护着所有小动物

要求：
1. 如果是动物，请返回具体的动物名称和童趣化描述
2. 如果是植物，请返回具体的植物名称和童趣化描述
3. 如果图片中有多个物种，请返回最主要、最明显的那个物种
4. 描述要体现物种的生态价值和可爱特点
5. habitat字段必须不超过9个中文字符，要简洁明了（如：四川山区、东北森林、华南地区等）
6. 必须返回有效的JSON格式

请返回JSON格式的结果：`;

      const requestBody = {
        model: 'qwen-vl-max',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              },
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ],
        max_tokens: 300, // 增加token限制以容纳更多信息
        temperature: 0.1, // 降低随机性，提高准确性
        top_p: 0.8
      };

      console.log('🔍 开始识别图片物种详细信息:', {
        imageUrl: imageUrl,
        model: requestBody.model
      });

      const response = await axios.post(this.baseURL, requestBody, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30秒超时
      });

      if (response.data.choices && response.data.choices.length > 0) {
        const choice = response.data.choices[0];
        let content = choice.message.content.trim();
        
        try {
          // 尝试解析JSON响应
          const result = JSON.parse(content);
          
          // 验证返回的数据结构
          if (result.speciesName && result.description && result.habitat) {
            console.log('✅ 物种详细信息识别成功:', result);
            
            // 确保habitat不超过9个字符
            let habitat = result.habitat.trim();
            if (habitat.length > 9) {
              console.log(`⚠️ habitat字段过长(${habitat.length}字)，进行截断: ${habitat}`);
              habitat = habitat.substring(0, 9);
              console.log(`✂️ 截断后的habitat: ${habitat}`);
            }
            
            return {
              speciesName: result.speciesName.trim(),
              description: result.description.trim(),
              habitat: habitat
            };
          } else {
            throw new Error('返回的JSON格式不完整');
          }
        } catch (parseError) {
          console.warn('⚠️ JSON解析失败，尝试从文本中提取信息:', content);
          
          // 尝试提取JSON代码块
          const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
          if (jsonMatch) {
            try {
              const result = JSON.parse(jsonMatch[1]);
              if (result.speciesName && result.description && result.habitat) {
                console.log('✅ 从代码块中成功解析JSON:', result);
                
                // 确保habitat不超过9个字符
                let habitat = result.habitat.trim();
                if (habitat.length > 9) {
                  console.log(`⚠️ habitat字段过长(${habitat.length}字)，进行截断: ${habitat}`);
                  habitat = habitat.substring(0, 9);
                  console.log(`✂️ 截断后的habitat: ${habitat}`);
                }
                
                return {
                  speciesName: result.speciesName.trim(),
                  description: result.description.trim(),
                  habitat: habitat
                };
              }
            } catch (blockParseError) {
              console.warn('⚠️ 代码块JSON解析也失败');
            }
          }
          
          // 如果JSON解析失败，尝试从文本中提取基本信息
          const fallbackResult = this.extractInfoFromText(content);
          if (fallbackResult.speciesName && fallbackResult.speciesName !== '未知物种') {
            return fallbackResult;
          } else {
            throw new Error('无法从响应中提取有效信息');
          }
        }
      } else {
        throw new Error('API返回结果格式异常');
      }
      
    } catch (error) {
      console.error('❌ 物种详细信息识别失败:', {
        error: error.message,
        imageUrl: imageUrl,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });

      // 如果详细识别失败，回退到基本识别
      try {
        const basicSpeciesName = await this.recognizeSpecies(imageUrl);
        return {
          speciesName: basicSpeciesName,
          description: '暂无详细描述',
          habitat: '暂无生活地区信息'
        };
      } catch (basicError) {
        throw new Error(`物种识别失败: ${error.message}`);
      }
    }
  }

  /**
   * 从文本中提取物种信息的辅助方法
   * @param {string} text - 包含物种信息的文本
   * @returns {Object} 提取的物种信息
   */
  extractInfoFromText(text) {
    const result = {
      speciesName: '未知物种',
      description: '暂无详细描述',
      habitat: '暂无生活地区信息'
    };

    // 简单的文本解析逻辑
    const lines = text.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      if (line.includes('物种') || line.includes('名称')) {
        const match = line.match(/[:：]\s*(.+)/);
        if (match) {
          result.speciesName = match[1].trim();
        }
      } else if (line.includes('描述') || line.includes('特征')) {
        const match = line.match(/[:：]\s*(.+)/);
        if (match) {
          result.description = match[1].trim();
        }
      } else if (line.includes('地区') || line.includes('栖息') || line.includes('分布')) {
        const match = line.match(/[:：]\s*(.+)/);
        if (match) {
          result.habitat = match[1].trim();
        }
      }
    }

    return result;
  }
}

// 创建服务实例
const speciesRecognitionService = new SpeciesRecognitionService();

/**
 * 识别图片中的物种（仅返回物种名称，保持向后兼容）
 * @param {string} imageUrl - 图片URL
 * @returns {Promise<string>} 识别出的物种名称
 */
async function recognizeSpecies(imageUrl) {
  try {
    return await speciesRecognitionService.recognizeSpecies(imageUrl);
  } catch (error) {
    console.error('物种识别失败:', error.message);
    // 如果识别失败，返回默认值
    return '未知物种';
  }
}

/**
 * 识别图片中的物种并获取详细信息
 * @param {string} imageUrl - 图片URL
 * @returns {Promise<Object>} 包含物种名称、描述和生活地区的对象
 */
async function recognizeSpeciesWithDetails(imageUrl) {
  try {
    return await speciesRecognitionService.recognizeSpeciesWithDetails(imageUrl);
  } catch (error) {
    console.error('物种详细信息识别失败:', error.message);
    // 如果识别失败，返回默认值
    return {
      speciesName: '未知物种',
      description: '暂无详细描述',
      habitat: '暂无生活地区信息'
    };
  }
}

module.exports = {
  recognizeSpecies,
  recognizeSpeciesWithDetails,
  SpeciesRecognitionService
};