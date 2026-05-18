import React from 'react';
import { useGameStore } from '../store/gameStore';

export const SessionEnd: React.FC = () => {
  const { setScreen, player, quests, exhibits, sessionStats, totalEarned } = useGameStore();

  if (!player) return null;

  const completedQuests = quests.filter(q => q.completed).length;
  const discoveredExhibits = exhibits.filter(e => e.discovered).length;
  const score = completedQuests * 100 + discoveredExhibits * 50 + totalEarned.silver * 10;

  const getRank = () => {
    if (score >= 1500) return { label: 'Легенда УрФУ', icon: '👑', color: 'text-yellow-400' };
    if (score >= 1000) return { label: 'Профессор', icon: '🎓', color: 'text-purple-400' };
    if (score >= 600) return { label: 'Исследователь', icon: '🔭', color: 'text-blue-400' };
    return { label: 'Студент', icon: '📚', color: 'text-green-400' };
  };

  const rank = getRank();
  const timeStr = `${Math.floor(sessionStats.timeSeconds / 60)}м ${sessionStats.timeSeconds % 60}с`;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 flex items-center justify-center p-4 overflow-y-auto">
      {/* Floating particles */}
      {Array.from({ length: 15 }).map((_, i) => (
        <div
          key={i}
          className="absolute text-2xl pointer-events-none animate-bounce"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${Math.random() * 2 + 1}s`,
            opacity: 0.4,
          }}
        >
          {['⭐', '💎', '🏆', '🎉', '✨'][i % 5]}
        </div>
      ))}

      <div className="w-full max-w-lg relative z-10">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
          {/* Trophy */}
          <div className="text-center mb-8">
            <div className="text-7xl mb-3 filter drop-shadow-[0_0_30px_rgba(251,191,36,0.8)]">🏆</div>
            <h1 className="text-4xl font-black text-white mb-2">Сессия завершена!</h1>
            <div className={`text-2xl font-bold ${rank.color} flex items-center justify-center gap-2`}>
              <span>{rank.icon}</span>
              <span>{rank.label}</span>
            </div>
            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 mt-3">
              {score}
            </div>
            <p className="text-white/40 text-sm">очков</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
              <div className="text-3xl font-black text-green-400">{completedQuests}</div>
              <div className="text-white/50 text-sm">Заданий выполнено</div>
              <div className="text-white/30 text-xs">из 10</div>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
              <div className="text-3xl font-black text-blue-400">{discoveredExhibits}</div>
              <div className="text-white/50 text-sm">Экспонатов открыто</div>
              <div className="text-white/30 text-xs">из {exhibits.length}</div>
            </div>
          </div>

          {/* Rewards earned */}
          <div className="bg-gradient-to-br from-yellow-900/20 to-amber-900/20 rounded-2xl p-5 border border-yellow-500/20 mb-6">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2">
              🎁 Заработано за сессию
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <div className="text-2xl mb-1">🥇</div>
                <div className="text-yellow-400 font-black text-xl">{totalEarned.gold}</div>
                <div className="text-yellow-700 text-xs">Gold</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">💎</div>
                <div className="text-blue-400 font-black text-xl">{totalEarned.silver}</div>
                <div className="text-blue-700 text-xs">Silver</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🪙</div>
                <div className="text-amber-600 font-black text-xl">{totalEarned.bronze}</div>
                <div className="text-amber-800 text-xs">Bronze</div>
              </div>
            </div>
          </div>

          {/* Balance */}
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mb-6">
            <h3 className="text-white/60 text-sm mb-2">Итоговый баланс</h3>
            <div className="flex items-center justify-around">
              <span className="text-white font-bold">🥇 {player.currency.gold}</span>
              <span className="text-white font-bold">💎 {player.currency.silver}</span>
              <span className="text-white font-bold">🪙 {player.currency.bronze}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                // Reset and start new game
                setScreen('characterCreate');
              }}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-xl
                         hover:from-blue-500 hover:to-purple-500 transition-all duration-300
                         hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transform hover:scale-[1.02]"
            >
              🔄 Играть снова
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setScreen('achievements')}
                className="py-3 bg-amber-900/30 border border-amber-500/30 text-amber-400 font-bold rounded-xl hover:bg-amber-900/50 transition-all"
              >
                🏆 Достижения
              </button>
              <button
                onClick={() => setScreen('mainMenu')}
                className="py-3 bg-white/5 border border-white/10 text-white/60 font-bold rounded-xl hover:border-white/30 hover:text-white transition-all"
              >
                🏠 Меню
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
