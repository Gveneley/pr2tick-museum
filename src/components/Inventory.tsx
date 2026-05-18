import React from 'react';
import { useGameStore } from '../store/gameStore';

const RARITY_COLORS: Record<string, string> = {
  common: 'text-gray-400 border-gray-500/30 bg-gray-500/10',
  rare: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
  epic: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  legendary: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
};

const RARITY_LABELS: Record<string, string> = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export const Inventory: React.FC = () => {
  const { setScreen, player, inventory, exhibits, achievements } = useGameStore();

  if (!player) return null;

  const discoveredExhibits = exhibits.filter(e => e.discovered);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/10">
        <div className="flex items-center gap-4">
          <button onClick={() => setScreen('game')} className="text-slate-400 hover:text-white transition-colors text-xl">‹</button>
          <h1 className="text-2xl font-black text-white">🎒 Инвентарь</h1>
        </div>
        {/* Currency display */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-yellow-900/30 px-4 py-2 rounded-xl border border-yellow-500/30">
            <span className="text-xl">🥇</span>
            <span className="text-yellow-400 font-black text-lg">{player.currency.gold}</span>
            <span className="text-yellow-600 text-xs">gold</span>
          </div>
          <div className="flex items-center gap-2 bg-blue-900/30 px-4 py-2 rounded-xl border border-blue-500/30">
            <span className="text-xl">💎</span>
            <span className="text-blue-400 font-black text-lg">{player.currency.silver}</span>
            <span className="text-blue-600 text-xs">silver</span>
          </div>
          <div className="flex items-center gap-2 bg-amber-900/30 px-4 py-2 rounded-xl border border-amber-500/30">
            <span className="text-xl">🪙</span>
            <span className="text-amber-600 font-black text-lg">{player.currency.bronze}</span>
            <span className="text-amber-800 text-xs">bronze</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2">
            <h2 className="text-white font-bold mb-3 flex items-center gap-2">
              📦 Предметы <span className="text-white/40 text-sm">({inventory.filter(i => i.quantity > 0).length})</span>
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {inventory.map(item => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-4 border ${RARITY_COLORS[item.rarity]} ${item.quantity === 0 ? 'opacity-40' : ''}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-3xl">{item.icon}</span>
                    <span className={`text-xs font-bold ${RARITY_COLORS[item.rarity].split(' ')[0]}`}>
                      {RARITY_LABELS[item.rarity]}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-white">{item.name}</div>
                  <div className="text-xs text-white/50 mt-1">{item.description}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-white/30">Кол-во: {item.quantity}</span>
                    {item.quantity > 0 && (
                      <button className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded-lg transition-colors text-white/60">
                        Использовать
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Ability */}
            {player.ability && (
              <div className="mt-6">
                <h2 className="text-white font-bold mb-3">⚡ Суперспособность</h2>
                <div className={`rounded-2xl p-4 border ${player.ability.used ? 'border-white/10 bg-white/5 opacity-50' : 'border-purple-500/40 bg-purple-900/20'}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{player.ability.icon}</span>
                    <div>
                      <div className="text-white font-bold">{player.ability.name}</div>
                      <div className="text-white/50 text-sm">{player.ability.description}</div>
                      <div className="text-xs mt-1">
                        {player.ability.used
                          ? <span className="text-red-400">✗ Использована</span>
                          : <span className="text-green-400">✓ Доступна (1 раз)</span>
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            {/* Discovered exhibits */}
            <div>
              <h2 className="text-white font-bold mb-3">🔍 Открытые экспонаты ({discoveredExhibits.length}/{exhibits.length})</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {discoveredExhibits.length === 0 ? (
                  <div className="text-white/30 text-sm p-4 bg-white/5 rounded-xl text-center">
                    Исследуйте музей чтобы открыть экспонаты
                  </div>
                ) : (
                  discoveredExhibits.map(ex => (
                    <div key={ex.id} className="flex items-center gap-2 p-2 bg-white/5 rounded-xl border border-white/10">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: ex.glowColor, boxShadow: `0 0 6px ${ex.glowColor}` }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-xs font-semibold truncate">{ex.name}</div>
                        <div className="text-white/40 text-xs">{ex.year}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick achievements */}
            <div>
              <h2 className="text-white font-bold mb-3">🏆 Достижения</h2>
              <div className="space-y-2">
                {achievements.slice(0, 4).map(ach => (
                  <div key={ach.id} className={`p-3 rounded-xl border ${ach.unlocked ? 'border-yellow-500/30 bg-yellow-900/20' : 'border-white/10 bg-white/5'}`}>
                    <div className="flex items-center gap-2">
                      <span className={`text-lg ${!ach.unlocked ? 'grayscale opacity-40' : ''}`}>{ach.icon}</span>
                      <div className="flex-1">
                        <div className={`text-xs font-bold ${ach.unlocked ? 'text-yellow-400' : 'text-white/50'}`}>{ach.title}</div>
                        <div className="text-white/30 text-xs">{ach.progress}/{ach.maxProgress}</div>
                      </div>
                    </div>
                    <div className="mt-2 bg-black/30 rounded-full h-1 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(ach.progress / ach.maxProgress) * 100}%`,
                          background: ach.unlocked ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #3b82f6, #8b5cf6)'
                        }}
                      />
                    </div>
                  </div>
                ))}
                <button onClick={() => setScreen('achievements')} className="w-full text-center text-blue-400 text-xs hover:text-blue-300 transition-colors py-2">
                  Все достижения →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
