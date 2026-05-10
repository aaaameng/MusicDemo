# Claudio - AI 音乐电台

基于 AI 的个人音乐电台 Web 应用。

## 功能

- 🎵 音乐播放控制
- 🔍 网易云音乐搜索
- 💬 AI 对话推荐（Claude）

## 快速开始

1. 复制配置文件：
```bash
cp config/api-keys.json.example config/api-keys.json
```

2. 编辑 `config/api-keys.json`，填入你的 API Keys

3. 安装依赖：
```bash
npm run install:all
```

4. 启动服务：
```bash
npm run dev
```

5. 打开 http://localhost:5173

## 技术栈

- 前端: React + Vite + TypeScript
- 后端: Node.js + Express
- AI: Claude API
- 音乐: 网易云音乐 API
