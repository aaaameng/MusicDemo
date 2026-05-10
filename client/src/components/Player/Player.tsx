import React, { useEffect } from 'react';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useApp } from '../../stores/AppContext';
import './Player.css';

export function Player() {
  const { audioRef, isPlaying, currentTrack, progress, volume, togglePlay, seek, loadTrack } = useAudioPlayer();
  const { dispatch } = useApp();

  useEffect(() => {
    if (currentTrack?.playUrl) {
      loadTrack(currentTrack.playUrl);
    }
  }, [currentTrack, loadTrack]);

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
