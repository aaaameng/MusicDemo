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