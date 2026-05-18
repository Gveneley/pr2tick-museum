import React from 'react';
import { useGameStore } from '../store/gameStore';

const MOCK_LEADERS = [
  { rank: 1, name: 'Профессор Волков', class: 'titan', score: 8750, gold: 3, silver: 245, badge: '👑' },
  { rank: 2, name: 'Студентка Лена', class: 'explorer', score: 7320, gold: 2, silver: 189, badge: '🥈' },
  { rank: 3, name: 'Аспирант Игорь', class: 'outcast', score: 6900, gold: 2, silver: 156, badge: '🥉' },
  { rank: 4, name: 'Декан Петров', class: 'titan', score: 5400, gold: 1, silver: 120, badge: '4' },
  { rank: 5, name: 'Мария Иванова', class: 'freeloader', score: 4800, gold: 1, silver: 98, badge: '5' },
  { rank: 6, name: 'Кирилл Смирнов', class: 'explorer', score: 4200, gold: 0, silver: 87, badge: '6' },
  { rank: 7, name: 'Анна Козлова', class: 'outcast', score: 3900, gold: 0, silver: 75, badge: '7' },
  { rank: 8, name: 'Дмитрий Орлов', class: 'freeloader', score: 3400, gold: 0, silver: 62, badge: '8' },
];

const CLASS_ICONS: Record<string, string> = { titan: '🏛️', explorer: '🔭', outcast: '🗡️', freeloader: '🎲' };

export const Leaderboard: React.FC = () => {
  const { setScreen, player } = useGameStore();

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-emerald-950/20 to-slate-900 flex flex-col overflow-hidden">
      <div className="flex items-center gap-4 p-6 border-b border-white/10">
        <button onClick={() => setScreen('mainMenu')} className="text-slate-400 hover:text-white transition-colors text-xl">‹</button>
        <h1 className="text-2xl font-black text-white">🏅 Рейтинг игроков</h1>
        <div className="ml-auto text-white/30 text-sm">Сезон: Осень 2024</div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          {/* Top 3 podium */}
          <div className="flex items-end justify-center gap-4 mb-8">
            {[MOCK_LEADERS[1], MOCK_LEADERS[0], MOCK_LEADERS[2]].map((leader, i) => {
              const heights = [80, 100, 70];
              const positions = [2, 1, 3];
              return (
                <div key={leader.rank} className="flex flex-col items-center flex-1">
                  <div className="text-2xl mb-2">{leader.badge}</div>
                  <div className="text-white font-bold text-sm text-center mb-1">{leader.name}</div>
                  <div className="text-white/40 text-xs mb-2">{CLASS_ICONS[leader.class]}</div>
                  <div
                    className={`w-full rounded-t-xl flex flex-col items-center justify-end pb-3 ${
                      positions[i] === 1 ? 'bg-gradient-to-t from-yellow-900/50 to-yellow-600/20 border-t-2 border-yellow-400' :
                      positions[i] === 2 ? 'bg-gradient-to-t from-slate-700/50 to-slate-500/20 border-t-2 border-slate-400' :
                      'bg-gradient-to-t from-amber-900/50 to-amber-700/20 border-t-2 border-amber-600'
                    }`}
                    style={{ height: heights[i] }}
                  >
                    <div className="text-white font-black">{positions[i]}</div>
                    <div className={`text-xs font-bold ${positions[i] === 1 ? 'text-yellow-400' : positions[i] === 2 ? 'text-slate-400' : 'text-amber-600'}`}>
                      {leader.score}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full leaderboard */}
          <div className="space-y-2">
            {MOCK_LEADERS.map((leader) => {
              const isMe = player?.name === leader.name;
              return (
                <div
                  key={leader.rank}
                  className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                    isMe
                      ? 'bg-blue-900/30 border-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                      : leader.rank <= 3
                        ? 'bg-white/8 border-white/15'
                        : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className={`w-8 text-center font-black ${
                    leader.rank === 1 ? 'text-yellow-400 text-xl' :
                    leader.rank === 2 ? 'text-slate-400 text-lg' :
                    leader.rank === 3 ? 'text-amber-600 text-lg' :
                    'text-white/40'
                  }`}>
                    {leader.rank <= 3 ? leader.badge : leader.rank}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold">{leader.name}</span>
                      {isMe && <span className="text-blue-400 text-xs bg-blue-500/20 px-2 py-0.5 rounded-full">Вы</span>}
                    </div>
                    <div className="text-white/40 text-xs flex items-center gap-1">
                      <span>{CLASS_ICONS[leader.class]}</span>
                      <span className="capitalize">{leader.class}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">🥇</span>
                      <span className="text-yellow-400 font-bold">{leader.gold}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-blue-400">💎</span>
                      <span className="text-blue-300 font-bold">{leader.silver}</span>
                    </div>
                    <div className="text-white font-black text-lg">{leader.score}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Player position */}
          {player && (
            <div className="mt-6 p-4 bg-blue-900/20 rounded-2xl border border-blue-500/30 text-center">
              <p className="text-blue-300 text-sm">Ваша текущая позиция</p>
              <p className="text-white font-black text-2xl mt-1">#9</p>
              <p className="text-white/40 text-xs">Выполняйте задания чтобы подняться!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
