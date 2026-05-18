import React from 'react';
import { useGameStore } from '../store/gameStore';

export const Achievements: React.FC = () => {
  const { setScreen, achievements, player, exhibits, quests } = useGameStore();

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const discoveredCount = exhibits.filter(e => e.discovered).length;
  const completedQuests = quests.filter(q => q.completed).length;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-amber-950/30 to-slate-900 flex flex-col overflow-hidden">
      <div className="flex items-center gap-4 p-6 border-b border-white/10">
        <button onClick={() => setScreen('mainMenu')} className="text-slate-400 hover:text-white transition-colors text-xl">‹</button>
        <h1 className="text-2xl font-black text-white">🏆 Достижения</h1>
        <div className="ml-auto bg-amber-900/30 px-4 py-1.5 rounded-xl border border-amber-500/30">
          <span className="text-amber-400 font-bold">{unlockedCount}/{achievements.length}</span>
          <span className="text-amber-700 text-sm ml-1">открыто</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          {/* Progress overview */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
              <div className="text-3xl font-black text-blue-400">{discoveredCount}</div>
              <div className="text-white/50 text-sm">Экспонатов открыто</div>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
              <div className="text-3xl font-black text-green-400">{completedQuests}</div>
              <div className="text-white/50 text-sm">Заданий выполнено</div>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
              <div className="text-3xl font-black text-yellow-400">{player?.currency.gold ?? 0}</div>
              <div className="text-white/50 text-sm">Gold заработано</div>
            </div>
          </div>

          {/* Overall progress */}
          <div className="mb-8 bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-semibold">Общий прогресс</span>
              <span className="text-white/60 text-sm">{Math.round((unlockedCount / achievements.length) * 100)}%</span>
            </div>
            <div className="bg-black/30 rounded-full h-3 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(unlockedCount / achievements.length) * 100}%`,
                  background: 'linear-gradient(90deg, #f59e0b, #fbbf24, #f97316)',
                }}
              />
            </div>
          </div>

          {/* Achievements list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map(ach => (
              <div
                key={ach.id}
                className={`rounded-2xl p-5 border transition-all duration-300 ${
                  ach.unlocked
                    ? 'border-yellow-500/40 bg-gradient-to-br from-yellow-900/20 to-amber-900/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                    : 'border-white/10 bg-white/5 opacity-70'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`text-3xl ${!ach.unlocked ? 'grayscale opacity-40' : ''}`}>{ach.icon}</div>
                  <div className="flex-1">
                    <div className={`font-bold ${ach.unlocked ? 'text-yellow-400' : 'text-white/60'}`}>{ach.title}</div>
                    <div className="text-white/40 text-sm mt-0.5">{ach.description}</div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-white/30">{ach.progress}/{ach.maxProgress}</span>
                        {ach.unlocked && <span className="text-xs text-yellow-400 font-bold">✓ Открыто</span>}
                      </div>
                      <div className="bg-black/30 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${(ach.progress / ach.maxProgress) * 100}%`,
                            background: ach.unlocked
                              ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                              : 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
