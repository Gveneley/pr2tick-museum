import React from 'react';
import { useGameStore } from '../store/gameStore';

const menuItems = [
  { icon: '🎮', label: 'Одиночная игра', desc: 'Исследуйте сами', screen: 'characterCreate' as const, color: 'from-blue-600 to-blue-800' },
  { icon: '👥', label: 'Мультиплеер', desc: 'До 4 игроков', screen: 'lobby' as const, color: 'from-purple-600 to-purple-800' },
  { icon: '🏆', label: 'Достижения', desc: 'Ваши трофеи', screen: 'achievements' as const, color: 'from-amber-600 to-amber-800' },
  { icon: '🏅', label: 'Рейтинг', desc: 'Лидеры', screen: 'leaderboard' as const, color: 'from-emerald-600 to-emerald-800' },
  { icon: '🛍️', label: 'Магазин', desc: 'Промокоды', screen: 'shop' as const, color: 'from-rose-600 to-rose-800' },
];

export const MainMenu: React.FC = () => {
  const { setScreen, setMultiplayer } = useGameStore();

  const handleMenu = (item: typeof menuItems[0]) => {
    if (item.screen === 'lobby') setMultiplayer(true);
    else setMultiplayer(false);
    setScreen(item.screen === 'characterCreate' || item.screen === 'lobby' ? 'characterCreate' : item.screen);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex overflow-hidden">
      {/* Left panel */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 relative">
        {/* Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="text-6xl mb-3 filter drop-shadow-[0_0_20px_rgba(96,165,250,0.7)]">🏛️</div>
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              УрФУ МУЗЕЙ
            </h1>
            <p className="text-slate-400 text-sm mt-1">Интерактивный 3D-музей университета</p>
          </div>

          {/* Menu buttons */}
          <div className="space-y-3">
            {menuItems.map((item) => (
              <button
                key={item.screen}
                onClick={() => handleMenu(item)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r ${item.color}
                           border border-white/10 hover:border-white/30 transition-all duration-300
                           hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:scale-[1.02] active:scale-[0.98]
                           group text-left`}
              >
                <span className="text-3xl group-hover:scale-110 transition-transform">{item.icon}</span>
                <div>
                  <div className="text-white font-bold text-lg leading-tight">{item.label}</div>
                  <div className="text-white/60 text-xs">{item.desc}</div>
                </div>
                <div className="ml-auto text-white/40 group-hover:text-white/80 transition-colors">›</div>
              </button>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-slate-600 text-xs">Уральский федеральный университет • © 2024</p>
          </div>
        </div>
      </div>

      {/* Right panel — decorative */}
      <div className="hidden lg:flex w-1/2 flex-col items-center justify-center p-8 relative overflow-hidden">
        {/* Museum preview */}
        <div className="relative w-full max-w-lg">
          {/* Grid of museum rooms */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'Зал Основания', icon: '📜', color: 'from-blue-900/60 to-indigo-900/60', desc: '1920–1945' },
              { name: 'Зал Науки', icon: '⚛️', color: 'from-emerald-900/60 to-teal-900/60', desc: '1945–1990' },
              { name: 'Зал Современности', icon: '🌐', color: 'from-purple-900/60 to-violet-900/60', desc: '1990–2024' },
              { name: 'Тайная Комната', icon: '🔐', color: 'from-red-900/60 to-rose-900/60', desc: '???', secret: true },
            ].map((room) => (
              <div
                key={room.name}
                className={`bg-gradient-to-br ${room.color} rounded-2xl p-5 border border-white/10
                           ${room.secret ? 'opacity-60' : ''} hover:border-white/30 transition-all duration-300`}
              >
                <div className="text-4xl mb-2">{room.icon}</div>
                <div className="text-white font-bold text-sm">{room.name}</div>
                <div className="text-white/50 text-xs">{room.desc}</div>
                {room.secret && (
                  <div className="mt-2 text-xs text-red-400 font-bold">20% шанс доступа</div>
                )}
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-4 gap-3">
            {[
              { v: '10', l: 'Заданий' },
              { v: '4', l: 'Игрока' },
              { v: '9+', l: 'Экспонатов' },
              { v: '3', l: 'Класса' },
            ].map(s => (
              <div key={s.l} className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                <div className="text-2xl font-black text-blue-400">{s.v}</div>
                <div className="text-white/50 text-xs">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
