import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';

export const SplashScreen: React.FC = () => {
  const setScreen = useGameStore(s => s.setScreen);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setLoaded(true);
          return 100;
        }
        return p + 2;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 overflow-hidden">
      {/* Animated particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full opacity-20 animate-pulse"
          style={{
            width: Math.random() * 6 + 2,
            height: Math.random() * 6 + 2,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            backgroundColor: ['#60a5fa', '#a78bfa', '#34d399', '#fbbf24'][i % 4],
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${Math.random() * 3 + 2}s`,
          }}
        />
      ))}

      {/* Glow rings */}
      <div className="absolute w-96 h-96 rounded-full border border-blue-500/20 animate-ping" style={{ animationDuration: '3s' }} />
      <div className="absolute w-64 h-64 rounded-full border border-purple-500/30 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />

      <div className="relative z-10 text-center px-8">
        {/* Logo */}
        <div className="mb-6 relative">
          <div className="text-8xl mb-4 filter drop-shadow-[0_0_30px_rgba(96,165,250,0.8)]">🏛️</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-28 h-28 rounded-full bg-blue-500/10 blur-2xl" />
          </div>
        </div>

        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 mb-2 tracking-tight">
          УрФУ МУЗЕЙ
        </h1>
        <p className="text-xl text-blue-300/80 font-semibold mb-1">ONLINE MUSEUM GAME</p>
        <p className="text-sm text-slate-400 mb-8">Уральский федеральный университет • 3D Экспедиция</p>

        {/* Loading bar */}
        <div className="w-80 mx-auto">
          <div className="bg-slate-800/80 rounded-full h-3 mb-3 overflow-hidden border border-slate-700/50">
            <div
              className="h-full rounded-full transition-all duration-100 relative overflow-hidden"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)',
              }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </div>
          </div>
          <p className="text-slate-400 text-sm">
            {progress < 100 ? `Загрузка музея... ${progress}%` : 'Готово!'}
          </p>
        </div>

        {loaded && (
          <button
            onClick={() => setScreen('mainMenu')}
            className="mt-8 px-12 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-2xl
                       hover:from-blue-500 hover:to-purple-500 transition-all duration-300 
                       shadow-[0_0_30px_rgba(96,165,250,0.5)] hover:shadow-[0_0_50px_rgba(96,165,250,0.8)]
                       transform hover:scale-105 active:scale-95 animate-pulse"
          >
            ▶ НАЧАТЬ ИГРУ
          </button>
        )}

        <div className="mt-8 flex gap-6 justify-center text-slate-500 text-xs">
          <span>🎮 До 4 игроков</span>
          <span>🏛️ 3D Музей</span>
          <span>🔐 Тайные комнаты</span>
          <span>💎 Награды</span>
        </div>
      </div>
    </div>
  );
};
