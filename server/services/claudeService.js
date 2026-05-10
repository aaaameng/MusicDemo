const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../../config/api-keys.json');

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  } catch {
    return {
      minimax: {
        apiKey: '',
        baseUrl: 'https://wcode.net/api/gpt/v1',
        model: 'minimax/minimax-m2.7'
      }
    };
  }
}

const SYSTEM_PROMPT = `你是一个亲切、有品味的 AI 音乐电台主播 Claudio。
你可以：
- 根据用户心情推荐歌曲
- 介绍歌曲背景和歌手故事
- 讨论音乐相关话题
- 记住用户的音乐偏好

风格：温暖、轻松、有品味，像一个懂音乐的朋友。`;

async function chat(messages) {
  const config = loadConfig();
  const { apiKey, baseUrl, model } = config.minimax || {};

  if (!apiKey) {
    throw new Error('MiniMax API Key 未配置');
  }

  const history = messages.slice(-10).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.content,
  }));

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history
      ],
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`MiniMax API 错误: ${error}`);
  }

  return response.body;
}

module.exports = { chat };