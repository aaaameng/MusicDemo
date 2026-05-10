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
