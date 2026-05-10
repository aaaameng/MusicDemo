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
