import React from 'react';
import { useGameStore } from './store/gameStore';
import { SplashScreen } from './components/SplashScreen';
import { MainMenu } from './components/MainMenu';
import { CharacterCreate } from './components/CharacterCreate';
import { Lobby } from './components/Lobby';
import { Game3D } from './components/Game3D';
import { GameHUD } from './components/GameHUD';
import { ExhibitModal } from './components/ExhibitModal';
import { Match3Game } from './components/Match3Game';
import { Inventory } from './components/Inventory';
import { Shop } from './components/Shop';
import { Achievements } from './components/Achievements';
import { Leaderboard } from './components/Leaderboard';
import { SessionEnd } from './components/SessionEnd';
import { Notifications } from './components/Notifications';
import { MobileControls } from './components/MobileControls';

const App: React.FC = () => {
  const { screen, showExhibit, showMatch3 } = useGameStore();

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950 text-white select-none">
      {/* Screens */}
      {screen === 'splash' && <SplashScreen />}
      {screen === 'mainMenu' && <MainMenu />}
      {screen === 'characterCreate' && <CharacterCreate />}
      {screen === 'lobby' && <Lobby />}
      {screen === 'inventory' && <Inventory />}
      {screen === 'shop' && <Shop />}
      {screen === 'achievements' && <Achievements />}
      {screen === 'leaderboard' && <Leaderboard />}
      {screen === 'sessionEnd' && <SessionEnd />}

      {/* Game screen - 3D + HUD overlays */}
      {screen === 'game' && (
        <>
          <Game3D />
          <GameHUD />
          <MobileControls />
        </>
      )}

      {/* Global overlays (rendered on top of game or inventory) */}
      {showExhibit && <ExhibitModal />}
      {showMatch3 && <Match3Game />}

      {/* Notifications always visible */}
      <Notifications />
    </div>
  );
};

export default App;
