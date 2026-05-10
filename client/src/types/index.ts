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
