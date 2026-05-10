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