const express = require('express');
const router = express.Router();
const { chat } = require('../services/claudeService');

router.post('/', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: '缺少消息' });
    }

    const stream = await chat(messages);
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    stream.on('data', (chunk) => {
      const text = chunk.toString();
      const lines = text.split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') {
            res.end();
            return;
          }
          try {
            const data = JSON.parse(dataStr);
            const content = data.choices?.[0]?.delta?.content;
            if (content) {
              res.write(content);
            }
          } catch {}
        }
      }
    });

    stream.on('end', () => res.end());
    stream.on('error', () => res.end());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;