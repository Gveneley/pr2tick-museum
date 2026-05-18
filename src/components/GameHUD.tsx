import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

const CLASS_ICONS: Record<string, string> = { explorer: '🔭', freeloader: '🎲', outcast: '🗡️', titan: '🏛️' };
const ANIM_ICONS: Record<string, string> = { idle: '🧍', walk: '🚶', wave: '👋', jump: '⬆️', crouch: '🧎', hold: '📦' };

const MiniMap: React.FC = () => {
  const { currentRoomId, rooms, showSecretRoom } = useGameStore();
  const visibleRooms = rooms.filter(r => r.id !== 'secret' || showSecretRoom);
  return (
    <div className="bg-black/70 backdrop-blur-sm rounded-xl p-2 border border-white/10">
      <p className="text-white/40 text-xs mb-1 text-center">Карта</p>
      <div className="flex items-center gap-1">
        {visibleRooms.map((room, i) => (
          <React.Fragment key={room.id}>
            <div
              className={`rounded px-2 py-1 text-xs font-bold transition-all duration-300 ${
                currentRoomId === room.id
                  ? 'bg-blue-500 text-white shadow-[0_0_10px_rgba(59,130,246,0.6)]'
                  : 'bg-white/10 text-white/40'
              }`}
            >
              {i + 1}
            </div>
            {i < visibleRooms.length - 1 && (
              <div className="w-3 h-px bg-white/20" />
            )}
          </React.Fragment>
        ))}
      </div>
      <p className="text-white/60 text-xs mt-1 text-center truncate max-w-28">
        {rooms.find(r => r.id === currentRoomId)?.name}
      </p>
    </div>
  );
};

export const GameHUD: React.FC = () => {
  const {
    player, quests, setScreen, openMatch3, useAbility,
    setAnimation, addNotification, exhibits,
  } = useGameStore();

  const [showQuests, setShowQuests] = useState(true);
  const [sessionTime, setSessionTime] = useState(0);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setSessionTime(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!player) return null;

  const completedQuests = quests.filter(q => q.completed).length;
  const discoveredExhibits = exhibits.filter(e => e.discovered).length;
  const timeStr = `${Math.floor(sessionTime / 60).toString().padStart(2, '0')}:${(sessionTime % 60).toString().padStart(2, '0')}`;

  const handleAnim = (anim: 'wave' | 'jump' | 'crouch') => {
    setAnimation(anim);
    addNotification(`${ANIM_ICONS[anim]} Анимация: ${anim}`, 'info');
    setTimeout(() => setAnimation('idle'), 2000);
  };

  return (
    <>
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-30 flex items-start justify-between p-4 pointer-events-none">
        {/* Left: Player info */}
        <div className="pointer-events-auto">
          <div className="bg-black/70 backdrop-blur-sm rounded-2xl p-3 border border-white/10 flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 font-black"
              style={{ borderColor: player.color, backgroundColor: player.color + '30' }}
            >
              {player.gender === 'female' ? '👩' : '👨'}
            </div>
            <div>
              <div className="text-white font-bold text-sm leading-tight">{player.name}</div>
              <div className="text-slate-400 text-xs flex items-center gap-1">
                <span>{CLASS_ICONS[player.playerClass]}</span>
                <span className="capitalize">{player.playerClass}</span>
              </div>
            </div>
            {/* Currency */}
            <div className="ml-3 flex flex-col gap-0.5">
              <div className="flex items-center gap-1 text-xs">
                <span>🥇</span><span className="text-yellow-400 font-bold">{player.currency.gold}</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <span>💎</span><span className="text-blue-300 font-bold">{player.currency.silver}</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <span>🪙</span><span className="text-amber-600 font-bold">{player.currency.bronze}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Session info */}
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <div className="bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/10 flex items-center gap-4">
            <div className="text-white font-mono text-lg font-black">⏱ {timeStr}</div>
            <div className="w-px h-6 bg-white/20" />
            <div className="text-white text-sm">
              <span className="text-blue-400 font-bold">{completedQuests}</span>
              <span className="text-white/40">/10</span>
              <span className="text-white/60 ml-1">заданий</span>
            </div>
            <div className="w-px h-6 bg-white/20" />
            <div className="text-white text-sm">
              <span className="text-green-400 font-bold">{discoveredExhibits}</span>
              <span className="text-white/60 ml-1">экспонатов</span>
            </div>
          </div>
          <MiniMap />
        </div>

        {/* Right: Action buttons */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <button
            onClick={() => setScreen('inventory')}
            className="bg-black/70 backdrop-blur-sm border border-white/10 rounded-xl px-3 py-2 text-white text-sm hover:border-white/30 transition-all flex items-center gap-2"
          >
            🎒 Инвентарь
          </button>
          <button
            onClick={() => setShowQuests(v => !v)}
            className="bg-black/70 backdrop-blur-sm border border-white/10 rounded-xl px-3 py-2 text-white text-sm hover:border-white/30 transition-all flex items-center gap-2"
          >
            📋 {showQuests ? 'Скрыть' : 'Задания'}
          </button>
          <button
            onClick={() => setScreen('mainMenu')}
            className="bg-black/70 backdrop-blur-sm border border-red-500/30 rounded-xl px-3 py-2 text-red-400 text-sm hover:border-red-400 transition-all flex items-center gap-2"
          >
            ⬅️ Меню
          </button>
        </div>
      </div>

      {/* Quest panel */}
      {showQuests && (
        <div className="fixed top-36 right-4 z-30 w-72 pointer-events-auto">
          <div className="bg-black/80 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2">
              📋 Задания
              <span className="text-xs text-white/40 ml-auto">{completedQuests}/10</span>
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-hide">
              {quests.map(q => (
                <div
                  key={q.id}
                  className={`rounded-xl p-2 border transition-all duration-300 ${
                    q.completed
                      ? 'bg-green-900/20 border-green-500/30 opacity-60'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm">{q.completed ? '✅' : q.type === 'exploration' ? '🔍' : q.type === 'logic' ? '🧩' : q.type === 'coop' ? '🤝' : '🎮'}</span>
                    <div className="flex-1">
                      <div className="text-white text-xs font-semibold leading-tight">{q.title}</div>
                      <div className="text-white/40 text-xs">{q.description}</div>
                      {!q.completed && (
                        <div className="flex items-center gap-2 mt-1">
                          {q.type === 'minigame' && (
                            <button
                              onClick={openMatch3}
                              className="text-xs bg-purple-600/40 text-purple-300 px-2 py-0.5 rounded hover:bg-purple-600/60 transition-colors"
                            >
                              Играть
                            </button>
                          )}
                          <span className="text-xs text-amber-400">+{q.reward.silver}💎</span>
                          {q.reward.gold > 0 && <span className="text-xs text-yellow-400">+{q.reward.gold}🥇</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom bar: Actions */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
        <div className="bg-black/80 backdrop-blur-sm rounded-2xl px-6 py-3 border border-white/10 flex items-center gap-4">
          {/* Animations */}
          <div className="flex gap-2">
            {[
              { anim: 'wave' as const, icon: '👋', label: 'Привет' },
              { anim: 'jump' as const, icon: '⬆️', label: 'Прыжок' },
              { anim: 'crouch' as const, icon: '🧎', label: 'Присесть' },
            ].map(a => (
              <button
                key={a.anim}
                onClick={() => handleAnim(a.anim)}
                className="flex flex-col items-center gap-1 bg-white/5 hover:bg-white/15 border border-white/10 rounded-xl px-3 py-1.5 transition-all text-center min-w-12"
              >
                <span className="text-lg">{a.icon}</span>
                <span className="text-white/50 text-xs">{a.label}</span>
              </button>
            ))}
          </div>

          <div className="w-px h-10 bg-white/20" />

          {/* Ability */}
          <button
            onClick={useAbility}
            disabled={!player.ability || player.ability.used}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl border transition-all ${
              player.ability && !player.ability.used
                ? 'bg-purple-600/30 border-purple-400 text-purple-300 hover:bg-purple-600/50 shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            <span className="text-lg">{player.ability?.icon ?? '❓'}</span>
            <span className="text-xs">{player.ability?.used ? 'Исп.' : player.ability?.name ?? 'Нет'}</span>
          </button>

          <div className="w-px h-10 bg-white/20" />

          {/* Controls hint */}
          <button
            onClick={() => setShowControls(v => !v)}
            className="text-white/40 hover:text-white/80 transition-colors text-xs"
          >
            ⌨️ WASD+мышь<br/>E - осмотреть
          </button>
        </div>
      </div>

      {/* Controls overlay */}
      {showControls && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <div className="bg-black/90 backdrop-blur-sm rounded-2xl p-4 border border-white/10 text-white/70 text-xs grid grid-cols-2 gap-x-6 gap-y-1">
            <div><kbd className="bg-white/10 px-1 rounded">W A S D</kbd> Движение</div>
            <div><kbd className="bg-white/10 px-1 rounded">Мышь</kbd> Обзор</div>
            <div><kbd className="bg-white/10 px-1 rounded">E</kbd> Взаимодействие</div>
            <div><kbd className="bg-white/10 px-1 rounded">Клик</kbd> Захват курсора</div>
            <div><kbd className="bg-white/10 px-1 rounded">Esc</kbd> Освободить курсор</div>
            <div><kbd className="bg-white/10 px-1 rounded">Пробел</kbd> Вверх</div>
          </div>
        </div>
      )}
    </>
  );
};
