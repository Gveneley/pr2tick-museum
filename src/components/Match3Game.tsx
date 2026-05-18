import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

const GEM_COLORS = [
  { bg: '#ef4444', glow: '#ff6b6b', icon: '🔴' },
  { bg: '#3b82f6', glow: '#60a5fa', icon: '🔵' },
  { bg: '#22c55e', glow: '#4ade80', icon: '🟢' },
  { bg: '#f59e0b', glow: '#fbbf24', icon: '🟡' },
  { bg: '#8b5cf6', glow: '#a78bfa', icon: '🟣' },
  { bg: '#06b6d4', glow: '#22d3ee', icon: '🩵' },
];

export const Match3Game: React.FC = () => {
  const { match3Grid, match3Score, match3Moves, match3Won, closeMatch3, match3Swap, completeQuest, addCurrency, quests } = useGameStore();
  const [selected, setSelected] = useState<[number, number] | null>(null);

  const handleCellClick = (r: number, c: number) => {
    if (match3Won || match3Moves <= 0) return;
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) { setSelected(null); return; }

    // Only adjacent
    const isAdj = (Math.abs(sr - r) + Math.abs(sc - c)) === 1;
    if (isAdj) {
      match3Swap(sr, sc, r, c);
      setSelected(null);
    } else {
      setSelected([r, c]);
    }
  };

  const handleClose = () => {
    if (match3Won) {
      const q = quests.find(q => q.id === 'q5' && !q.completed);
      if (q) completeQuest('q5');
      else addCurrency(200, 2, 0);
    }
    closeMatch3();
  };

  const progressPct = Math.min(100, (match3Score / 100) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 rounded-3xl p-6 border border-purple-500/30 shadow-2xl w-full max-w-md"
        style={{ boxShadow: '0 0 60px rgba(168,85,247,0.3)' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-black text-white">💎 Match-3</h2>
            <p className="text-purple-300 text-sm">Собери 3 одинаковых кристалла!</p>
          </div>
          <button onClick={handleClose} className="text-white/40 hover:text-white text-2xl transition-colors">✕</button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
            <div className="text-xl font-black text-purple-400">{match3Score}</div>
            <div className="text-white/40 text-xs">Очки</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
            <div className={`text-xl font-black ${match3Moves <= 5 ? 'text-red-400' : 'text-green-400'}`}>{match3Moves}</div>
            <div className="text-white/40 text-xs">Ходы</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
            <div className="text-xl font-black text-amber-400">100</div>
            <div className="text-white/40 text-xs">Цель</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%`, background: 'linear-gradient(90deg, #8b5cf6, #06b6d4)' }}
            />
          </div>
          <p className="text-xs text-white/40 mt-1 text-right">{match3Score}/100</p>
        </div>

        {/* Win/Lose overlay */}
        {match3Won && (
          <div className="mb-4 bg-green-900/30 border border-green-500/40 rounded-2xl p-4 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <p className="text-green-400 font-black text-xl">Победа!</p>
            <p className="text-white/60 text-sm">+400🪙 +3💎 получено!</p>
          </div>
        )}
        {match3Moves <= 0 && !match3Won && (
          <div className="mb-4 bg-red-900/30 border border-red-500/40 rounded-2xl p-4 text-center">
            <div className="text-4xl mb-2">😔</div>
            <p className="text-red-400 font-black text-xl">Ходы закончились</p>
            <p className="text-white/60 text-sm">Попробуй ещё раз!</p>
          </div>
        )}

        {/* Grid */}
        <div className="grid gap-1 mb-4" style={{ gridTemplateColumns: `repeat(${match3Grid[0]?.length ?? 8}, 1fr)` }}>
          {match3Grid.map((row, r) =>
            row.map((cell, c) => {
              const gem = GEM_COLORS[cell.type % GEM_COLORS.length];
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`
                    aspect-square rounded-lg flex items-center justify-center text-sm
                    transition-all duration-150 cursor-pointer select-none
                    ${cell.matched ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}
                    ${isSelected ? 'scale-110 ring-2 ring-white' : 'hover:scale-105'}
                    ${cell.falling ? 'translate-y-2' : ''}
                  `}
                  style={{
                    backgroundColor: gem.bg + '40',
                    border: `1px solid ${gem.bg}60`,
                    boxShadow: isSelected ? `0 0 12px ${gem.glow}` : cell.matched ? 'none' : `0 0 6px ${gem.bg}30`,
                  }}
                >
                  <span className="text-base leading-none">{gem.icon}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {(match3Won || match3Moves <= 0) && (
            <button
              onClick={handleClose}
              className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl hover:from-purple-500 hover:to-blue-500 transition-all"
            >
              {match3Won ? '🎁 Забрать награду' : '↩️ Выйти'}
            </button>
          )}
          {!match3Won && match3Moves > 0 && (
            <button
              onClick={handleClose}
              className="flex-1 py-3 bg-white/5 border border-white/10 text-white/60 font-bold rounded-xl hover:border-white/30 hover:text-white transition-all"
            >
              Выйти из игры
            </button>
          )}
        </div>

        <p className="text-center text-white/30 text-xs mt-3">Нажми на камень, потом на соседний чтобы поменять их местами</p>
      </div>
    </div>
  );
};
