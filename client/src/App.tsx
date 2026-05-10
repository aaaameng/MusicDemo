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
