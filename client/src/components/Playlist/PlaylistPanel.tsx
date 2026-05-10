import { useState, useEffect } from 'react';
import { useApp } from '../../stores/AppContext';
import { getPlaylist, addToPlaylist, removeFromPlaylist, searchMusic, getTrack } from '../../services/api';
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
      playUrl: '',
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

  const handlePlayTrack = async (track: Track) => {
    try {
      const fullTrack = await getTrack(track.id);
      dispatch({ type: 'SET_TRACK', track: fullTrack });
    } catch {
      dispatch({ type: 'SET_TRACK', track });
    }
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
