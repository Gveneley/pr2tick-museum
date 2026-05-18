import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

const CLASS_NAMES = {
  explorer: 'Исследователь',
  freeloader: 'Халявщик',
  outcast: 'Изгой',
  titan: 'Титан',
};

const CLASS_ICONS = { explorer: '🔭', freeloader: '🎲', outcast: '🗡️', titan: '🏛️' };

export const Lobby: React.FC = () => {
  const { setScreen, lobbyPlayers, lobbyCode, player, setPlayerReady, startGame } = useGameStore();
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(lobbyCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allReady = lobbyPlayers.every(p => p.isReady);
  const myPlayer = lobbyPlayers.find(lp => lp.id === player?.id);
  const isHost = myPlayer?.isHost ?? false;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <button onClick={() => setScreen('mainMenu')} className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 transition-colors">
          ← Главное меню
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-black text-white">👥 Лобби</h2>
              <p className="text-slate-400 text-sm">{lobbyPlayers.length}/4 игрока</p>
            </div>
            {/* Code */}
            <div className="text-right">
              <p className="text-slate-400 text-xs mb-1">Код комнаты</p>
              <button
                onClick={copyCode}
                className="font-mono text-2xl font-black text-blue-400 bg-blue-900/30 px-3 py-1 rounded-xl border border-blue-500/30 hover:border-blue-400 transition-all hover:bg-blue-900/50"
              >
                {lobbyCode}
              </button>
              {copied && <p className="text-green-400 text-xs mt-1">✓ Скопировано</p>}
            </div>
          </div>

          {/* Players list */}
          <div className="space-y-3 mb-6">
            {lobbyPlayers.map((lp, i) => (
              <div
                key={lp.id}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10"
                style={{ boxShadow: `0 0 20px ${lp.color}20` }}
              >
                {/* Avatar */}
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black border-2"
                  style={{ backgroundColor: lp.color + '30', borderColor: lp.color }}
                >
                  {lp.gender === 'female' ? '👩' : '👨'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold">{lp.name}</span>
                    {lp.isHost && <span className="text-yellow-400 text-xs bg-yellow-400/20 px-2 py-0.5 rounded-full">Хост</span>}
                  </div>
                  <div className="flex items-center gap-1 text-slate-400 text-xs">
                    <span>{CLASS_ICONS[lp.playerClass]}</span>
                    <span>{CLASS_NAMES[lp.playerClass]}</span>
                  </div>
                </div>
                {/* Slot indicator */}
                <div className={`w-3 h-3 rounded-full ${lp.isReady ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]' : 'bg-yellow-400 animate-pulse'}`} />
                <div className="text-xs text-slate-400">{lp.isReady ? 'Готов' : 'Ждёт'}</div>
              </div>
            ))}

            {/* Empty slots */}
            {Array.from({ length: 4 - lobbyPlayers.length }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/2 border border-white/5 border-dashed opacity-40"
              >
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-xl">
                  ➕
                </div>
                <span className="text-slate-500">Ожидание игрока...</span>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            {!myPlayer?.isReady && (
              <button
                onClick={setPlayerReady}
                className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-all hover:shadow-[0_0_20px_rgba(74,222,128,0.4)]"
              >
                ✓ Готов
              </button>
            )}
            {isHost && (
              <button
                onClick={startGame}
                disabled={!allReady && lobbyPlayers.length < 2}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-lg rounded-xl
                           disabled:opacity-50 disabled:cursor-not-allowed
                           hover:from-purple-500 hover:to-blue-500 transition-all duration-300
                           hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
              >
                🚀 Начать игру
              </button>
            )}
            {!isHost && (
              <button
                onClick={startGame}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-lg rounded-xl
                           hover:from-blue-500 hover:to-indigo-500 transition-all duration-300
                           hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
              >
                🎮 Перейти в игру
              </button>
            )}
          </div>

          {/* Tips */}
          <p className="text-center text-slate-500 text-xs mt-4">
            💡 Поделитесь кодом с друзьями чтобы они могли присоединиться
          </p>
        </div>
      </div>
    </div>
  );
};
