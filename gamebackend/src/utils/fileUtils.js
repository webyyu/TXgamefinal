const fs = require('fs');
const path = require('path');

// 从key.md加载环境变量（仅当.env中不存在时）
const loadKeysFromFile = () => {
  const keyFilePath = path.join(process.cwd(), 'key.md');
  if (fs.existsSync(keyFilePath)) {
    const keyText = fs.readFileSync(keyFilePath, 'utf-8');
    keyText.split(/\r?\n/).forEach((line) => {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match) {
        const k = match[1];
        const v = match[2];
        // 只有当环境变量不存在时才设置，确保.env文件中的值优先
        if (!process.env[k]) process.env[k] = v;
      }
    });
  }
  // 输出日志，方便调试
  console.log('DASHSCOPE_API_KEY来源于:', process.env.DASHSCOPE_API_KEY === 'sk-2904b4f09f5f4a29b2cdcc748e27da9e' ? '.env文件' : 'key.md文件');
};

module.exports = {
  loadKeysFromFile
};