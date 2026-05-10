const fetch = require('node-fetch');

const NETEASE_API = 'https://neteasecloudmusicapi.ivelly.com';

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
    const songs = data.result?.songs || [];

    if (songs.length === 0) return [];

    // Get URLs for all songs to filter out non-playable ones
    const ids = songs.map(s => s.id).join(',');
    const urlRes = await fetchNetease('/song/url', { id: ids });

    const urlMap = {};
    (urlRes.data || []).forEach(u => { urlMap[u.id] = u.url; });

    return songs
      .filter(song => urlMap[song.id])
      .map(song => ({
        id: String(song.id),
        name: song.name,
        artists: (song.ar || []).map(a => a.name),
        album: song.al?.name || '未知专辑',
        duration: Math.floor((song.dt || 0) / 1000),
        coverUrl: song.al?.picUrl || '',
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
      artists: (song.ar || []).map(a => a.name),
      album: song.al?.name || '未知专辑',
      duration: Math.floor((song.dt || 0) / 1000),
      coverUrl: song.al?.picUrl || '',
      playUrl: urlData?.url || '',
    };
  } catch (error) {
    console.error('获取歌曲详情失败:', error);
    throw error;
  }
}

module.exports = { searchMusic, getTrackDetail };
