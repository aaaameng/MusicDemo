# Claudio AI 音乐电台 - 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建 Claudio AI 音乐电台第一期功能 - 音乐播放 + AI 对话

**Architecture:** React + Vite 前端搭配 Node.js + Express 后端，本地 JSON 存储歌单和配置，网易云音乐 API 获取歌曲，Claude API 实现 AI 对话。

**Tech Stack:** React 18, Vite, TypeScript, Express, Node.js, Anthropic Claude API, 网易云音乐 API

---

## 文件结构

```
MusicDemo/
├── client/                         # React 前端
│   ├── src/
│   │   ├── components/
│   │   │   ├── Player/             # 播放器组件
│   │   │   │   └── Player.tsx
│   │   │   ├── Playlist/           # 歌单组件
│   │   │   │   └── PlaylistPanel.tsx
│   │   │   ├── Chat/              # AI 对话组件
│   │   │   │   └── ChatPanel.tsx
│   │   │   └── common/            # 通用组件
│   │   │       └── Toast.tsx
│   │   ├── hooks/
│   │   │   └── useAudioPlayer.ts
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── stores/
│   │   │   └── AppContext.tsx
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── server/                         # Node.js 后端
│   ├── index.js                   # 服务入口
│   ├── routes/
│   │   ├── music.js              # 音乐 API
│   │   └── chat.js              # AI 对话 API
│   ├── services/
│   │   ├── musicService.js       # 网易云音乐
│   │   └── claudeService.js      # Claude AI
│   └── data/
│       ├── playlist.json         # 歌单
│       └── preferences.json      # 用户偏好
├── config/
│   └── api-keys.json.example     # API Keys 模板
├── package.json
└── README.md
```

---

## Task 1: 项目初始化

**Files:**
- Create: `package.json` (根)
- Create: `client/package.json`
- Create: `client/vite.config.ts`
- Create: `client/index.html`
- Create: `client/tsconfig.json`

- [ ] **Step 1: 创建根目录 package.json**

```json
{
  "name": "claudio-music",
  "version": "1.0.0",
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "client": "cd client && npm run dev",
    "server": "node server/index.js",
    "build": "cd client && npm run build"
  },
  "dependencies": {
    "concurrently": "^8.2.0",
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "node-fetch": "^2.7.0"
  }
}
```

- [ ] **Step 2: 创建 client/package.json**

```json
{
  "name": "claudio-client",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

- [ ] **Step 3: 创建 client/vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
```

- [ ] **Step 4: 创建 client/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Claudio - AI 音乐电台</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: 创建 client/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

- [ ] **Step 6: 安装依赖**

Run: `cd D:/Code/MusicDemo && npm install && cd client && npm install`
Expected: 依赖安装完成，无报错

---

## Task 2: TypeScript 类型定义

**Files:**
- Create: `client/src/types/index.ts`

- [ ] **Step 1: 创建类型定义**

```typescript
export interface Track {
  id: string;
  name: string;
  artists: string[];
  album: string;
  duration: number;
  coverUrl: string;
  playUrl: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AppState {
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
  };
}

export interface SearchResult {
  id: string;
  name: string;
  artists: string[];
  album: string;
  duration: number;
  coverUrl: string;
}
```

- [ ] **Step 2: 验证文件**

Run: `cd D:/Code/MusicDemo/client && npx tsc --noEmit src/types/index.ts`
Expected: 无编译错误

---

## Task 3: 全局样式

**Files:**
- Create: `client/src/styles/global.css`

- [ ] **Step 1: 创建全局样式**

```css
:root {
  --bg-primary: #121212;
  --bg-secondary: #1E1E1E;
  --bg-card: #282828;
  --text-primary: #FFFFFF;
  --text-secondary: #A1A1AA;
  --accent: #8B5CF6;
  --accent-hover: #A855F7;
  --danger: #EF4444;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.6;
  overflow: hidden;
}

#root {
  height: 100vh;
  width: 100vw;
}

button {
  cursor: pointer;
  border: none;
  background: transparent;
  color: inherit;
  font-family: inherit;
}

button:hover {
  opacity: 0.8;
}

input {
  border: none;
  background: transparent;
  color: inherit;
  font-family: inherit;
  outline: none;
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: var(--bg-secondary);
}

::-webkit-scrollbar-thumb {
  background: var(--bg-card);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-secondary);
}
```

- [ ] **Step 2: 验证文件**

Run: `ls D:/Code/MusicDemo/client/src/styles/global.css`
Expected: 文件存在

---

## Task 4: 状态管理 (Context)

**Files:**
- Create: `client/src/stores/AppContext.tsx`

- [ ] **Step 1: 创建 AppContext**

```tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, Track, Message } from '../types';

type Action =
  | { type: 'SET_TRACK'; track: Track | null }
  | { type: 'SET_PLAYING'; isPlaying: boolean }
  | { type: 'SET_VOLUME'; volume: number }
  | { type: 'SET_PROGRESS'; progress: number }
  | { type: 'SET_MODE'; mode: 'order' | 'loop' | 'shuffle' }
  | { type: 'SET_PLAYLIST'; playlist: Track[] }
  | { type: 'ADD_TO_PLAYLIST'; track: Track }
  | { type: 'REMOVE_FROM_PLAYLIST'; trackId: string }
  | { type: 'ADD_MESSAGE'; message: Message }
  | { type: 'SET_LOADING'; isLoading: boolean }
  | { type: 'TOGGLE_CHAT_PANEL' };

const initialState: AppState = {
  player: {
    currentTrack: null,
    isPlaying: false,
    volume: 0.8,
    progress: 0,
    mode: 'order',
  },
  playlist: [],
  chat: {
    messages: [],
    isLoading: false,
  },
  ui: {
    chatPanelOpen: true,
  },
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_TRACK':
      return { ...state, player: { ...state.player, currentTrack: action.track } };
    case 'SET_PLAYING':
      return { ...state, player: { ...state.player, isPlaying: action.isPlaying } };
    case 'SET_VOLUME':
      return { ...state, player: { ...state.player, volume: action.volume } };
    case 'SET_PROGRESS':
      return { ...state, player: { ...state.player, progress: action.progress } };
    case 'SET_MODE':
      return { ...state, player: { ...state.player, mode: action.mode } };
    case 'SET_PLAYLIST':
      return { ...state, playlist: action.playlist };
    case 'ADD_TO_PLAYLIST':
      return { ...state, playlist: [...state.playlist, action.track] };
    case 'REMOVE_FROM_PLAYLIST':
      return { ...state, playlist: state.playlist.filter(t => t.id !== action.trackId) };
    case 'ADD_MESSAGE':
      return { ...state, chat: { ...state.chat, messages: [...state.chat.messages, action.message] } };
    case 'SET_LOADING':
      return { ...state, chat: { ...state.chat, isLoading: action.isLoading } };
    case 'TOGGLE_CHAT_PANEL':
      return { ...state, ui: { ...state.ui, chatPanelOpen: !state.ui.chatPanelOpen } };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
```

---

## Task 5: API 服务层

**Files:**
- Create: `client/src/services/api.ts`

- [ ] **Step 1: 创建 API 服务**

```typescript
import { Track, SearchResult, Message } from '../types';

const BASE = '/api';

export async function searchMusic(keyword: string): Promise<SearchResult[]> {
  const res = await fetch(`${BASE}/music/search?q=${encodeURIComponent(keyword)}`);
  if (!res.ok) throw new Error('搜索失败');
  return res.json();
}

export async function getTrack(id: string): Promise<Track> {
  const res = await fetch(`${BASE}/music/track/${id}`);
  if (!res.ok) throw new Error('获取歌曲失败');
  return res.json();
}

export async function getPlaylist(): Promise<Track[]> {
  const res = await fetch(`${BASE}/music/playlist`);
  if (!res.ok) throw new Error('获取歌单失败');
  return res.json();
}

export async function addToPlaylist(track: Track): Promise<void> {
  const res = await fetch(`${BASE}/music/playlist/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(track),
  });
  if (!res.ok) throw new Error('添加失败');
}

export async function removeFromPlaylist(trackId: string): Promise<void> {
  const res = await fetch(`${BASE}/music/playlist/${trackId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('删除失败');
}

export async function sendMessage(
  messages: Message[],
  onChunk: (text: string) => void
): Promise<void> {
  const res = await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });
  if (!res.ok) throw new Error('发送失败');

  const reader = res.body?.getReader();
  if (!reader) throw new Error('流式响应不可用');

  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value));
  }
}

export async function getConfig(): Promise<{ configured: boolean }> {
  const res = await fetch(`${BASE}/config`);
  return res.json();
}
```

---

## Task 6: 播放器 Hook

**Files:**
- Create: `client/src/hooks/useAudioPlayer.ts`

- [ ] **Step 1: 创建 useAudioPlayer Hook**

```typescript
import { useRef, useEffect, useCallback } from 'react';
import { useApp } from '../stores/AppContext';

export function useAudioPlayer() {
  const { state, dispatch } = useApp();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      dispatch({ type: 'SET_PROGRESS', progress: audio.currentTime });
    };

    const onEnded = () => {
      dispatch({ type: 'SET_PLAYING', isPlaying: false });
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [dispatch]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = state.player.volume;
  }, [state.player.volume]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play();
    dispatch({ type: 'SET_PLAYING', isPlaying: true });
  }, [dispatch]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    dispatch({ type: 'SET_PLAYING', isPlaying: false });
  }, [dispatch]);

  const togglePlay = useCallback(() => {
    if (state.player.isPlaying) {
      pause();
    } else {
      play();
    }
  }, [state.player.isPlaying, play, pause]);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    dispatch({ type: 'SET_PROGRESS', progress: time });
  }, [dispatch]);

  const loadTrack = useCallback((playUrl: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = playUrl;
    audio.load();
    play();
  }, [play]);

  return {
    audioRef,
    isPlaying: state.player.isPlaying,
    currentTrack: state.player.currentTrack,
    progress: state.player.progress,
    volume: state.player.volume,
    togglePlay,
    seek,
    loadTrack,
    play,
    pause,
  };
}
```

---

## Task 7: Toast 组件

**Files:**
- Create: `client/src/components/common/Toast.tsx`

- [ ] **Step 1: 创建 Toast 组件**

```tsx
import React, { useState, useCallback, useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'info' | 'error' | 'success';
  duration?: number;
}

export function Toast({ message, type = 'info', duration = 3000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  const bgColor = type === 'error' ? '#EF4444' : type === 'success' ? '#10B981' : '#8B5CF6';

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: bgColor,
        color: 'white',
        padding: '12px 24px',
        borderRadius: '8px',
        zIndex: 1000,
        fontSize: '14px',
      }}
    >
      {message}
    </div>
  );
}

interface ToastHook {
  showToast: (message: string, type?: 'info' | 'error' | 'success') => void;
}

export function useToast(): ToastHook {
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'error' | 'success' } | null>(null);

  const showToast = useCallback((message: string, type: 'info' | 'error' | 'success' = 'info') => {
    setToast({ message, type });
  }, []);

  return { showToast };
}
```

---

## Task 8: 播放器组件

**Files:**
- Create: `client/src/components/Player/Player.tsx`

- [ ] **Step 1: 创建 Player 组件**

```tsx
import React from 'react';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useApp } from '../../stores/AppContext';
import './Player.css';

export function Player() {
  const { audioRef, isPlaying, currentTrack, progress, volume, togglePlay, seek } = useAudioPlayer();
  const { dispatch } = useApp();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const time = percent * (currentTrack?.duration || 0);
    seek(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_VOLUME', volume: parseFloat(e.target.value) });
  };

  const handleModeChange = () => {
    const modes: Array<'order' | 'loop' | 'shuffle'> = ['order', 'loop', 'shuffle'];
    const currentIndex = modes.indexOf(useApp().state.player.mode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    dispatch({ type: 'SET_MODE', mode: nextMode });
  };

  const currentTime = currentTrack ? progress : 0;
  const totalTime = currentTrack?.duration || 0;

  return (
    <div className="player">
      <audio ref={audioRef} />

      <div className="player-cover">
        {currentTrack ? (
          <img src={currentTrack.coverUrl} alt={currentTrack.name} />
        ) : (
          <div className="cover-placeholder">无歌曲</div>
        )}
      </div>

      <div className="player-info">
        <h2 className="track-name">{currentTrack?.name || '等待播放'}</h2>
        <p className="track-artist">{currentTrack?.artists.join(', ') || '---'}</p>
      </div>

      <div className="player-progress" onClick={handleProgressClick}>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${totalTime ? (currentTime / totalTime) * 100 : 0}%` }} />
        </div>
        <div className="progress-time">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalTime)}</span>
        </div>
      </div>

      <div className="player-controls">
        <button className="control-btn" onClick={handleModeChange}>
          {useApp().state.player.mode === 'order' && '▶'}
          {useApp().state.player.mode === 'loop' && '🔂'}
          {useApp().state.player.mode === 'shuffle' && '🔀'}
        </button>
        <button className="control-btn play-btn" onClick={togglePlay}>
          {isPlaying ? '⏸' : '▶'}
        </button>
        <div className="volume-control">
          <span>🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
          />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 创建 Player.css**

```css
.player {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  height: 100%;
  background: var(--bg-secondary);
}

.player-cover {
  width: 280px;
  height: 280px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  margin-bottom: 24px;
}

.player-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  background: var(--bg-card);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.player-info {
  text-align: center;
  margin-bottom: 24px;
}

.track-name {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.track-artist {
  color: var(--text-secondary);
  font-size: 16px;
}

.player-progress {
  width: 100%;
  max-width: 400px;
  cursor: pointer;
  margin-bottom: 24px;
}

.progress-bar {
  height: 4px;
  background: var(--bg-card);
  border-radius: 2px;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.1s linear;
}

.progress-time {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 24px;
}

.control-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-card);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: transform 0.2s;
}

.control-btn:hover {
  transform: scale(1.1);
}

.play-btn {
  width: 56px;
  height: 56px;
  background: var(--accent);
  font-size: 20px;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.volume-control input {
  width: 80px;
  height: 4px;
  cursor: pointer;
}
```

---

## Task 9: 歌单组件

**Files:**
- Create: `client/src/components/Playlist/PlaylistPanel.tsx`
- Create: `client/src/components/Playlist/PlaylistPanel.css`

- [ ] **Step 1: 创建 PlaylistPanel 组件**

```tsx
import React, { useState, useEffect } from 'react';
import { useApp } from '../../stores/AppContext';
import { getPlaylist, addToPlaylist, removeFromPlaylist, searchMusic } from '../../services/api';
import { useToast } from '../common/Toast';
import { Track, SearchResult } from '../../types';
import './PlaylistPanel.css';

export function PlaylistPanel() {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadPlaylist();
  }, []);

  const loadPlaylist = async () => {
    try {
      const playlist = await getPlaylist();
      dispatch({ type: 'SET_PLAYLIST', playlist });
    } catch {
      showToast('加载歌单失败', 'error');
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchMusic(searchKeyword);
      setSearchResults(results);
    } catch {
      showToast('搜索失败', 'error');
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddTrack = async (result: SearchResult) => {
    const track: Track = {
      ...result,
      id: result.id,
      playUrl: '', // 播放 URL 需要单独获取
    };
    try {
      await addToPlaylist(track);
      dispatch({ type: 'ADD_TO_PLAYLIST', track });
      showToast('已添加到歌单', 'success');
      setSearchResults([]);
      setSearchKeyword('');
    } catch {
      showToast('添加失败', 'error');
    }
  };

  const handleRemoveTrack = async (trackId: string) => {
    try {
      await removeFromPlaylist(trackId);
      dispatch({ type: 'REMOVE_FROM_PLAYLIST', trackId });
    } catch {
      showToast('删除失败', 'error');
    }
  };

  const handlePlayTrack = (track: Track) => {
    dispatch({ type: 'SET_TRACK', track });
  };

  return (
    <div className="playlist-panel">
      <div className="playlist-header">
        <h2>歌单</h2>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="搜索歌曲..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch} disabled={isSearching}>
          {isSearching ? '...' : '搜索'}
        </button>
      </div>

      {searchResults.length > 0 && (
        <div className="search-results">
          <h3>搜索结果</h3>
          {searchResults.map((result) => (
            <div key={result.id} className="search-result-item">
              <img src={result.coverUrl} alt={result.name} />
              <div className="result-info">
                <span className="result-name">{result.name}</span>
                <span className="result-artist">{result.artists.join(', ')}</span>
              </div>
              <button onClick={() => handleAddTrack(result)}>+</button>
            </div>
          ))}
        </div>
      )}

      <div className="track-list">
        {state.playlist.map((track) => (
          <div
            key={track.id}
            className={`track-item ${state.player.currentTrack?.id === track.id ? 'active' : ''}`}
            onClick={() => handlePlayTrack(track)}
          >
            <img src={track.coverUrl} alt={track.name} />
            <div className="track-info">
              <span className="track-name">{track.name}</span>
              <span className="track-artist">{track.artists.join(', ')}</span>
            </div>
            <button className="remove-btn" onClick={(e) => { e.stopPropagation(); handleRemoveTrack(track.id); }}>
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 创建 PlaylistPanel.css**

```css
.playlist-panel {
  width: 320px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--bg-card);
  display: flex;
  flex-direction: column;
  height: 100%;
}

.playlist-header {
  padding: 20px;
  border-bottom: 1px solid var(--bg-card);
}

.playlist-header h2 {
  font-size: 18px;
  font-weight: 600;
}

.search-box {
  padding: 16px;
  display: flex;
  gap: 8px;
}

.search-box input {
  flex: 1;
  padding: 10px 12px;
  background: var(--bg-card);
  border-radius: 8px;
  color: var(--text-primary);
}

.search-box button {
  padding: 10px 16px;
  background: var(--accent);
  border-radius: 8px;
  font-weight: 500;
}

.search-box button:disabled {
  opacity: 0.5;
}

.search-results {
  padding: 0 16px 16px;
}

.search-results h3 {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 8px;
  text-transform: uppercase;
}

.search-result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
}

.search-result-item:hover {
  background: var(--bg-card);
}

.search-result-item img {
  width: 40px;
  height: 40px;
  border-radius: 4px;
}

.search-result-item .result-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.result-name {
  font-size: 14px;
}

.result-artist {
  font-size: 12px;
  color: var(--text-secondary);
}

.search-result-item button {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--accent);
  font-size: 18px;
}

.track-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px;
}

.track-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
}

.track-item:hover {
  background: var(--bg-card);
}

.track-item.active {
  background: var(--bg-card);
  border-left: 3px solid var(--accent);
}

.track-item img {
  width: 48px;
  height: 48px;
  border-radius: 4px;
}

.track-item .track-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.track-name {
  font-size: 14px;
  font-weight: 500;
}

.track-artist {
  font-size: 12px;
  color: var(--text-secondary);
}

.track-item .remove-btn {
  position: absolute;
  right: 12px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--danger);
  opacity: 0;
  transition: opacity 0.2s;
  font-size: 16px;
}

.track-item:hover .remove-btn {
  opacity: 1;
}
```

---

## Task 10: AI 对话组件

**Files:**
- Create: `client/src/components/Chat/ChatPanel.tsx`
- Create: `client/src/components/Chat/ChatPanel.css`

- [ ] **Step 1: 创建 ChatPanel 组件**

```tsx
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../stores/AppContext';
import { sendMessage } from '../../services/api';
import { Message } from '../../types';
import './ChatPanel.css';

export function ChatPanel() {
  const { state, dispatch } = useApp();
  const [input, setInput] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chat.messages, streamingContent]);

  const handleSend = async () => {
    if (!input.trim() || state.chat.isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    dispatch({ type: 'ADD_MESSAGE', message: userMessage });
    setInput('');
    dispatch({ type: 'SET_LOADING', isLoading: true });
    setStreamingContent('');

    try {
      const messagesToSend = [...state.chat.messages, userMessage];
      let fullResponse = '';

      await sendMessage(messagesToSend, (chunk) => {
        fullResponse += chunk;
        setStreamingContent(fullResponse);
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fullResponse,
        timestamp: Date.now(),
      };

      dispatch({ type: 'ADD_MESSAGE', message: assistantMessage });
    } catch (err) {
      console.error('发送失败:', err);
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
      setStreamingContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="claudio-avatar">C</div>
        <div className="claudio-info">
          <span className="claudio-name">Claudio</span>
          <span className="claudio-status">AI 主播</span>
        </div>
      </div>

      <div className="chat-messages">
        {state.chat.messages.map((msg) => (
          <div key={msg.id} className={`message ${msg.role}`}>
            {msg.role === 'assistant' && <div className="msg-avatar">C</div>}
            <div className="msg-content">{msg.content}</div>
          </div>
        ))}

        {streamingContent && (
          <div className="message assistant">
            <div className="msg-avatar">C</div>
            <div className="msg-content">{streamingContent}</div>
          </div>
        )}

        {state.chat.isLoading && !streamingContent && (
          <div className="message assistant">
            <div className="msg-avatar">C</div>
            <div className="msg-content typing">思考中...</div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="和 Claudio 聊聊..."
          rows={1}
        />
        <button onClick={handleSend} disabled={state.chat.isLoading || !input.trim()}>
          发送
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 创建 ChatPanel.css**

```css
.chat-panel {
  flex: 1;
  background: var(--bg-secondary);
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--bg-card);
  min-width: 360px;
}

.chat-header {
  padding: 20px;
  border-bottom: 1px solid var(--bg-card);
  display: flex;
  align-items: center;
  gap: 12px;
}

.claudio-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--accent-hover));
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 18px;
}

.claudio-info {
  display: flex;
  flex-direction: column;
}

.claudio-name {
  font-weight: 600;
}

.claudio-status {
  font-size: 12px;
  color: var(--text-secondary);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 85%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.assistant {
  align-self: flex-start;
}

.msg-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--accent-hover));
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  flex-shrink: 0;
}

.msg-content {
  padding: 12px 16px;
  border-radius: 16px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.message.user .msg-content {
  background: var(--accent);
  border-bottom-right-radius: 4px;
}

.message.assistant .msg-content {
  background: var(--bg-card);
  border-bottom-left-radius: 4px;
}

.msg-content.typing {
  color: var(--text-secondary);
}

.chat-input-area {
  padding: 16px;
  border-top: 1px solid var(--bg-card);
  display: flex;
  gap: 12px;
}

.chat-input-area textarea {
  flex: 1;
  padding: 12px 16px;
  background: var(--bg-card);
  border-radius: 24px;
  resize: none;
  max-height: 120px;
  line-height: 1.5;
}

.chat-input-area button {
  padding: 12px 20px;
  background: var(--accent);
  border-radius: 24px;
  font-weight: 500;
}

.chat-input-area button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

---

## Task 11: App 主组件

**Files:**
- Create: `client/src/App.tsx`

- [ ] **Step 1: 创建 App.tsx**

```tsx
import React from 'react';
import { AppProvider } from './stores/AppContext';
import { Player } from './components/Player/Player';
import { PlaylistPanel } from './components/Playlist/PlaylistPanel';
import { ChatPanel } from './components/Chat/ChatPanel';
import './styles/global.css';

function AppContent() {
  return (
    <div className="app-layout">
      <PlaylistPanel />
      <Player />
      <ChatPanel />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
```

- [ ] **Step 2: 创建 App 样式（追加到 global.css）**

```css
.app-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
}
```

---

## Task 12: 主入口文件

**Files:**
- Create: `client/src/main.tsx`

- [ ] **Step 1: 创建 main.tsx**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Task 13: 后端服务

**Files:**
- Create: `server/index.js`
- Create: `server/routes/music.js`
- Create: `server/routes/chat.js`
- Create: `server/services/musicService.js`
- Create: `server/services/claudeService.js`
- Create: `server/data/playlist.json`
- Create: `server/data/preferences.json`
- Create: `config/api-keys.json.example`

- [ ] **Step 1: 创建 server/index.js**

```javascript
const express = require('express');
const cors = require('cors');
const path = require('path');
const musicRouter = require('./routes/music');
const chatRouter = require('./routes/chat');
const configRouter = require('./routes/config');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/music', musicRouter);
app.use('/api/chat', chatRouter);
app.use('/api/config', configRouter);

app.use(express.static(path.join(__dirname, '../client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Claudio 服务运行在 http://localhost:${PORT}`);
});
```

- [ ] **Step 2: 创建 server/services/musicService.js**

```javascript
const fetch = require('node-fetch');

const NETEASE_API = 'https://musicapi.railway.to';

async function fetchNetease(path, params = {}) {
  const url = new URL(`${NETEASE_API}${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API 错误: ${res.status}`);
  return res.json();
}

async function searchMusic(keyword) {
  try {
    const data = await fetchNetease('/search', { keywords: keyword, limit: 20 });
    return (data.result?.songs || []).map(song => ({
      id: String(song.id),
      name: song.name,
      artists: song.artists.map(a => a.name),
      album: song.album?.name || '未知专辑',
      duration: Math.floor((song.duration || 0) / 1000),
      coverUrl: song.album?.picUrl || '',
    }));
  } catch (error) {
    console.error('搜索失败:', error);
    return [];
  }
}

async function getTrackDetail(id) {
  try {
    const [songRes, urlRes] = await Promise.all([
      fetchNetease('/song/detail', { ids: id }),
      fetchNetease('/song/url', { id }),
    ]);

    const song = songRes.songs?.[0];
    const urlData = urlRes.data?.[0];

    if (!song) throw new Error('歌曲不存在');

    return {
      id: String(song.id),
      name: song.name,
      artists: song.arists?.map(a => a.name) || [],
      album: song.album?.name || '未知专辑',
      duration: Math.floor((song.duration || 0) / 1000),
      coverUrl: song.album?.picUrl || '',
      playUrl: urlData?.url || '',
    };
  } catch (error) {
    console.error('获取歌曲详情失败:', error);
    throw error;
  }
}

module.exports = { searchMusic, getTrackDetail };
```

- [ ] **Step 3: 创建 server/services/claudeService.js**

```javascript
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../../config/api-keys.json');

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  } catch {
    return { claude: { apiKey: '', model: 'claude-3-5-haiku-20241127' } };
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
  const { apiKey, model } = config.claude || {};

  if (!apiKey) {
    throw new Error('Claude API Key 未配置');
  }

  const history = messages.slice(-10).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.content,
  }));

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: history,
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API 错误: ${error}`);
  }

  return response.body;
}

module.exports = { chat };
```

- [ ] **Step 4: 创建 server/routes/music.js**

```javascript
const express = require('express');
const router = express.Router();
const { searchMusic, getTrackDetail } = require('../services/musicService');
const fs = require('fs');
const path = require('path');

const PLAYLIST_PATH = path.join(__dirname, '../data/playlist.json');

function loadPlaylist() {
  try {
    return JSON.parse(fs.readFileSync(PLAYLIST_PATH, 'utf-8'));
  } catch {
    return [];
  }
}

function savePlaylist(playlist) {
  fs.writeFileSync(PLAYLIST_PATH, JSON.stringify(playlist, null, 2));
}

router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: '缺少搜索关键词' });

    const results = await searchMusic(q);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: '搜索失败' });
  }
});

router.get('/track/:id', async (req, res) => {
  try {
    const track = await getTrackDetail(req.params.id);
    res.json(track);
  } catch (error) {
    res.status(500).json({ error: '获取歌曲失败' });
  }
});

router.get('/playlist', (req, res) => {
  const playlist = loadPlaylist();
  res.json(playlist);
});

router.post('/playlist/add', (req, res) => {
  const track = req.body;
  const playlist = loadPlaylist();
  playlist.push(track);
  savePlaylist(playlist);
  res.json({ success: true });
});

router.delete('/playlist/:id', (req, res) => {
  const playlist = loadPlaylist().filter(t => t.id !== req.params.id);
  savePlaylist(playlist);
  res.json({ success: true });
});

module.exports = router;
```

- [ ] **Step 5: 创建 server/routes/chat.js**

```javascript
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
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'content_block_delta' && data.delta?.text) {
              res.write(data.delta.text);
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
```

- [ ] **Step 6: 创建 server/routes/config.js**

```javascript
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../../config/api-keys.json');

router.get('/', (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    res.json({
      configured: !!(config.claude?.apiKey && config.netease?.cookie),
    });
  } catch {
    res.json({ configured: false });
  }
});

module.exports = router;
```

- [ ] **Step 7: 创建初始数据文件**

创建 `server/data/playlist.json`:
```json
[]
```

创建 `server/data/preferences.json`:
```json
{}
```

- [ ] **Step 8: 创建配置模板**

创建 `config/api-keys.json.example`:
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

## Task 14: 主 package.json 和 README

**Files:**
- Create: `package.json` (根目录)
- Create: `README.md`

- [ ] **Step 1: 创建根 package.json**

```json
{
  "name": "claudio-music",
  "version": "1.0.0",
  "description": "Claudio - AI 音乐电台",
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "client": "cd client && npm install && npm run dev",
    "server": "node server/index.js",
    "build": "cd client && npm run build",
    "install:all": "npm install && cd client && npm install"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2"
  },
  "devDependencies": {
    "concurrently": "^8.2.0"
  }
}
```

- [ ] **Step 2: 创建 README.md**

```markdown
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
```

---

## 自检清单

- [ ] 设计文档覆盖了所有需求
- [ ] 每个 Task 有具体文件路径
- [ ] 每步有完整代码
- [ ] 类型定义一致
- [ ] API 路由与方法匹配

---

**Plan 完成并保存至 `docs/superpowers/plans/2026-04-28-claudio-plan.md`**

两种执行方式：

1. **Subagent-Driven (推荐)** - 每个 Task 由新的 subagent 执行，任务间有检查点
2. **Inline Execution** - 当前 session 内批量执行，带检查点

选择哪种方式？