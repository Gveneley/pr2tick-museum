import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import type { PlayerClass, PlayerGender } from '../types/game';

const CLASSES: { id: PlayerClass; name: string; icon: string; stat: string; desc: string; color: string }[] = [
  { id: 'explorer', name: 'Исследователь', icon: '🔭', stat: '+Харизма', desc: 'Открывает больше тайников и диалогов', color: 'from-blue-600 to-cyan-600' },
  { id: 'freeloader', name: 'Халявщик', icon: '🎲', stat: '+Ловкость', desc: 'Быстрее передвигается и уклоняется', color: 'from-green-600 to-emerald-600' },
  { id: 'outcast', name: 'Изгой', icon: '🗡️', stat: '+Выносливость', desc: 'Больше очков здоровья и стамины', color: 'from-orange-600 to-amber-600' },
  { id: 'titan', name: 'Титан', icon: '🏛️', stat: '+Философия', desc: 'Получает бонус к наградам за знания', color: 'from-purple-600 to-violet-600' },
];

export const CharacterCreate: React.FC = () => {
  const { createPlayer, setScreen, createLobby, joinLobby, multiplayer, startGame } = useGameStore();
  const [name, setName] = useState('');
  const [gender, setGender] = useState<PlayerGender>('male');
  const [selectedClass, setSelectedClass] = useState<PlayerClass>('explorer');
  const [step, setStep] = useState<'character' | 'lobby'>('character');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'create' | 'join' | null>(null);

  const handleCreate = () => {
    if (!name.trim()) return;
    createPlayer(name.trim(), gender, selectedClass);
    if (multiplayer) {
      setStep('lobby');
    } else {
      startGame();
    }
  };

  const handleLobbyAction = () => {
    if (mode === 'create') {
      createLobby();
      setScreen('lobby');
    } else if (mode === 'join' && joinCode.trim()) {
      joinLobby(joinCode.trim());
      setScreen('lobby');
    }
  };

  if (step === 'lobby' && multiplayer) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <button onClick={() => setStep('character')} className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 transition-colors">
            ← Назад
          </button>
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
            <h2 className="text-3xl font-black text-white mb-2">🎮 Лобби</h2>
            <p className="text-slate-400 mb-8">Выберите режим мультиплеера</p>
            <div className="space-y-4">
              <button
                onClick={() => setMode('create')}
                className={`w-full p-5 rounded-2xl border transition-all duration-300 text-left ${
                  mode === 'create'
                    ? 'bg-purple-600/30 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                    : 'bg-white/5 border-white/10 hover:border-white/30'
                }`}
              >
                <div className="text-2xl mb-1">🏠</div>
                <div className="text-white font-bold">Создать лобби</div>
                <div className="text-slate-400 text-sm">Создайте комнату и пригласите друзей по коду</div>
              </button>
              <button
                onClick={() => setMode('join')}
                className={`w-full p-5 rounded-2xl border transition-all duration-300 text-left ${
                  mode === 'join'
                    ? 'bg-blue-600/30 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
                    : 'bg-white/5 border-white/10 hover:border-white/30'
                }`}
              >
                <div className="text-2xl mb-1">🚪</div>
                <div className="text-white font-bold">Войти по коду</div>
                <div className="text-slate-400 text-sm">Введите код комнаты друга</div>
              </button>
              {mode === 'join' && (
                <input
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Введите код (напр. ABC123)"
                  maxLength={6}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-center text-2xl font-mono tracking-widest focus:outline-none focus:border-blue-400 transition-colors"
                />
              )}
              {mode && (
                <button
                  onClick={handleLobbyAction}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl hover:from-purple-500 hover:to-blue-500 transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]"
                >
                  {mode === 'create' ? '✨ Создать' : '🚪 Войти'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl py-8">
        <button onClick={() => setScreen('mainMenu')} className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 transition-colors">
          ← Главное меню
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
          <h2 className="text-3xl font-black text-white mb-1">👤 Создание персонажа</h2>
          <p className="text-slate-400 mb-8">Настройте своего героя-исследователя</p>

          {/* Name */}
          <div className="mb-6">
            <label className="text-white font-semibold mb-2 block text-sm">Имя персонажа</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Введите имя..."
              maxLength={20}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
            />
          </div>

          {/* Gender */}
          <div className="mb-6">
            <label className="text-white font-semibold mb-2 block text-sm">Пол</label>
            <div className="grid grid-cols-2 gap-3">
              {(['male', 'female'] as PlayerGender[]).map(g => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={`p-4 rounded-xl border transition-all duration-300 ${
                    gender === g
                      ? 'bg-blue-600/30 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.4)]'
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="text-3xl mb-1">{g === 'male' ? '👨‍🎓' : '👩‍🎓'}</div>
                  <div className="text-white font-semibold">{g === 'male' ? 'Мужской' : 'Женский'}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Class */}
          <div className="mb-8">
            <label className="text-white font-semibold mb-2 block text-sm">Класс</label>
            <div className="grid grid-cols-2 gap-3">
              {CLASSES.map(cls => (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClass(cls.id)}
                  className={`p-4 rounded-xl border transition-all duration-300 text-left ${
                    selectedClass === cls.id
                      ? `bg-gradient-to-br ${cls.color} border-white/40 shadow-[0_0_20px_rgba(99,102,241,0.4)]`
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="text-2xl mb-1">{cls.icon}</div>
                  <div className="text-white font-bold text-sm">{cls.name}</div>
                  <div className="text-green-400 text-xs font-semibold">{cls.stat}</div>
                  <div className="text-white/50 text-xs mt-1">{cls.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-xl
                       disabled:opacity-50 disabled:cursor-not-allowed
                       hover:from-blue-500 hover:to-purple-500 transition-all duration-300
                       hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {multiplayer ? '👥 Выбрать лобби' : '▶ Начать игру'}
          </button>
        </div>
      </div>
    </div>
  );
};
