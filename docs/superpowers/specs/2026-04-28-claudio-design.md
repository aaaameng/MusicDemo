# Claudio AI 音乐电台 - 设计文档

**日期**：2026-04-28
**状态**：已批准

---

## 1. 概述

### 项目目标
构建一个基于 AI 的个人音乐电台 Web 应用，通过 Claude 大脑理解用户音乐偏好，实现智能推荐与自然对话交互。

### 核心价值
- 音乐播放 + AI 陪伴的融合体验
- 理解用户当下想听什么，而非简单播放列表

### 范围（第一期）
- ✅ 音乐播放控制（播放/暂停/切歌/音量）
- ✅ 网易云音乐歌曲搜索与播放
- ✅ AI 对话界面（Claude API）
- ✅ 本地数据存储

---

## 2. 技术架构

### 技术栈
| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React 18 + Vite + TypeScript | 组件化，快速构建 |
| 后端 | Node.js + Express | 本地 API 服务 |
| 存储 | 本地 JSON 文件 | 轻量，无数据库依赖 |
| AI | Claude API (Anthropic) | 对话与推荐能力 |
| 音乐源 | 网易云音乐 API | 搜索、播放链接获取 |

### 项目结构

```
MusicDemo/
├── client/                    # React 前端
│   ├── src/
│   │   ├── components/        # UI 组件
│   │   │   ├── Player/         # 播放器组件
│   │   │   ├── Playlist/       # 歌单组件
│   │   │   ├── Chat/           # AI 对话组件
│   │   │   └── common/         # 通用组件
│   │   ├── hooks/              # 自定义 Hooks
│   │   ├── services/           # API 调用
│   │   ├── stores/             # 状态管理
│   │   ├── types/              # TypeScript 类型
│   │   └── styles/             # 全局样式
│   ├── index.html
│   └── vite.config.ts
├── server/                    # Node.js 后端
│   ├── index.js               # 服务入口
│   ├── routes/                # API 路由
│   │   ├── music.js           # 音乐相关 API
│   │   └── chat.js            # AI 对话 API
│   ├── services/              # 业务逻辑
│   │   ├── musicService.js    # 网易云音乐
│   │   └── claudeService.js   # Claude AI
│   └── data/                  # JSON 存储
│       ├── playlist.json      # 歌单
│       └── preferences.json    # 用户偏好
├── config/
│   └── api-keys.json.example  # API Keys 模板
├── package.json
└── README.md
```

---

## 3. 功能详细设计

### 3.1 播放器模块

#### 组件结构
```
PlayerView
├── AlbumCover               # 专辑封面（大图）
├── TrackInfo                 # 歌曲/歌手信息
├── ProgressBar               # 播放进度条
├── Controls                  # 控制按钮组
└── VolumeControl              # 音量控制
```

#### 功能清单
- **播放/暂停**：点击切换，图标动画
- **上一首/下一首**：从当前歌单切歌
- **进度条**：可拖拽，显示当前时间/总时长
- **音量控制**：滑块 + 静音按钮
- **单曲循环/随机播放**：切换模式

#### 数据模型
```typescript
interface Track {
  id: string;           // 网易云歌曲 ID
  name: string;          // 歌曲名
  artists: string[];     // 歌手列表
  album: string;         // 专辑名
  duration: number;      // 时长（秒）
  coverUrl: string;      // 封面图
  playUrl: string;       // 播放地址
}
```

### 3.2 歌单模块

#### 组件结构
```
PlaylistPanel
├── PlaylistHeader          # 歌单标题
├── SearchInput              # 搜索框
└── TrackList                # 歌曲列表
    └── TrackItem (循环)    # 单首歌项
```

#### 功能清单
- **歌曲搜索**：输入关键词，调用网易云搜索 API
- **搜索结果展示**：显示歌名、歌手、封面
- **添加到歌单**：搜索结果可点击添加到播放列表
- **歌单展示**：当前播放列表，支持点击播放
- **移除歌曲**：从歌单删除

### 3.3 AI 对话模块

#### 组件结构
```
ChatPanel
├── ChatHeader               # AI 状态栏（Claudio 头像）
├── MessageList              # 对话消息列表
│   └── MessageItem          # 单条消息（用户/AI）
└── InputArea                # 输入区域
    ├── TextInput            # 输入框
    └── SendButton           # 发送按钮
```

#### 功能清单
- **对话展示**：消息列表，流式显示 AI 回复
- **发送消息**：回车或点击按钮发送
- **流式响应**：Claude 回复逐字显示
- **上下文记忆**：携带最近 10 条对话上下文
- **快捷指令**：支持 "/search 歌曲名" 快速搜索

#### 数据模型
```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
```

### 3.4 配置管理

#### API Keys 配置
文件：`config/api-keys.json`

```json
{
  "claude": {
    "apiKey": "YOUR_CLAUDE_API_KEY",
    "model": "claude-3-5-haiku-20241127"
  },
  "netease": {
    "cookie": "YOUR_NETEASE_COOKIE"
  }
}
```

---

## 4. API 设计

### 后端路由

#### 音乐相关
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/music/search?q={keyword}` | 搜索歌曲 |
| GET | `/api/music/track/:id` | 获取歌曲详情（含播放链接） |
| GET | `/api/music/playlist` | 获取播放列表 |
| POST | `/api/music/playlist/add` | 添加歌曲到歌单 |
| DELETE | `/api/music/playlist/:id` | 从歌单删除 |

#### AI 对话
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/chat` | 发送消息，返回 AI 回复 |
| GET | `/api/chat/history` | 获取对话历史 |

#### 配置
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/config` | 获取配置状态 |
| POST | `/api/config` | 更新配置 |

### Claude Prompt 设计

```
你是一个亲切、有品味的 AI 音乐电台主播 Claudio。
你可以：
- 根据用户心情推荐歌曲
- 介绍歌曲背景和歌手故事
- 讨论音乐相关话题
- 记住用户的音乐偏好

风格：温暖、轻松、有品味，像一个懂音乐的朋友。
```

---

## 5. 状态管理

使用 React Context + useReducer 管理全局状态：

```typescript
interface AppState {
  player: {
    currentTrack: Track | null;
    isPlaying: boolean;
    volume: number;
    progress: number;
    mode: 'order' | 'loop' | 'shuffle';
  };
  playlist: Track[];
  chat: {
    messages: Message[];
    isLoading: boolean;
  };
  ui: {
    chatPanelOpen: boolean;
    currentView: 'player' | 'playlist';
  };
}
```

---

## 6. 样式设计

### 主题
- **主色调**：深色背景 (#121212)
- **强调色**：紫色渐变（#8B5CF6 → #A855F7）
- **文字色**：白色 (#FFFFFF) + 次要灰 (#A1A1AA)
- **卡片色**：深灰 (#1E1E1E)

### 布局
- **桌面端**：三栏布局（歌单 | 播放器 | AI对话）
- **AI 对话面板**：可收起，默认展开

### 动效
- 播放按钮：脉冲动画
- 歌曲切换：淡入淡出
- AI 回复：打字机效果

---

## 7. 错误处理

| 场景 | 处理方式 |
|------|----------|
| 网易云 API 失败 | 显示 Toast 提示，尝试降级方案 |
| Claude API 失败 | 显示错误消息，保留用户输入 |
| 无网络 | 提示离线，禁用搜索 |
| 歌曲播放失败 | 自动跳过，提示"该歌曲暂时无法播放" |

---

## 8. 部署

- **开发**：客户端 `npm run dev`，服务端 `node server/index.js`
- **生产**：Vite 构建静态文件，Express 服务
- **端口**：客户端 5173，服务端 3001

---

## 9. 后续扩展（不在本期范围）

- 语音合成（Fish Audio）
- 天气/时间感知推荐
- 飞书日历集成
- UPnP 投放到家庭音响
- PWA 离线支持