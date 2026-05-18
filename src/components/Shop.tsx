import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

const SHOP_ITEMS = [
  { id: 's1', name: 'Набор Исследователя', icon: '🎒', desc: 'Ускоряет открытие экспонатов на 50%', price: 5, currency: 'silver' as const, rarity: 'common' },
  { id: 's2', name: 'Карта музея', icon: '🗺️', desc: 'Показывает все тайники на карте', price: 15, currency: 'silver' as const, rarity: 'rare' },
  { id: 's3', name: 'Аура знаний', icon: '✨', desc: 'Визуальный эффект вокруг персонажа', price: 30, currency: 'silver' as const, rarity: 'epic' },
  { id: 's4', name: 'Золотой пропуск', icon: '🎫', desc: 'Мгновенный доступ в тайную комнату', price: 1, currency: 'gold' as const, rarity: 'legendary' },
  { id: 's5', name: 'Подсказка мудреца', icon: '💡', desc: 'Даёт подсказку для текущего задания', price: 2, currency: 'silver' as const, rarity: 'common' },
  { id: 's6', name: 'Удвоитель монет', icon: '💰', desc: 'x2 bronze на 30 минут', price: 8, currency: 'silver' as const, rarity: 'rare' },
];

const PROMOS = ['URFU2024', 'MUSEUM100', 'EXPLORER', 'TITAN'];

const RARITY_STYLES: Record<string, string> = {
  common: 'border-gray-500/30 bg-gray-500/5',
  rare: 'border-blue-500/40 bg-blue-500/10',
  epic: 'border-purple-500/40 bg-purple-500/10',
  legendary: 'border-yellow-500/40 bg-yellow-500/10',
};

const RARITY_LABELS: Record<string, string> = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export const Shop: React.FC = () => {
  const { setScreen, player, addCurrency, addNotification } = useGameStore();
  const [promoCode, setPromoCode] = useState('');
  const [promoUsed, setPromoUsed] = useState(false);
  const [promoMsg, setPromoMsg] = useState('');
  const [purchased, setPurchased] = useState<Set<string>>(new Set());

  const handleBuy = (item: typeof SHOP_ITEMS[0]) => {
    if (!player) return;
    const cost = item.price;
    const bal = item.currency === 'silver' ? player.currency.silver : player.currency.gold;
    if (bal < cost) {
      addNotification(`❌ Недостаточно ${item.currency === 'silver' ? 'Silver' : 'Gold'}!`, 'error');
      return;
    }
    addCurrency(0, item.currency === 'silver' ? -cost : 0, item.currency === 'gold' ? -cost : 0);
    setPurchased(prev => new Set([...prev, item.id]));
    addNotification(`✅ Куплено: ${item.name}`, 'success');
  };

  const handlePromo = () => {
    if (promoUsed) return;
    if (PROMOS.includes(promoCode.toUpperCase())) {
      addCurrency(0, 10, 0);
      setPromoMsg('✅ Промокод активирован! +10 Silver');
      setPromoUsed(true);
      addNotification('🎁 Промокод активирован! +10💎', 'success');
    } else {
      setPromoMsg('❌ Неверный промокод');
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-rose-950/20 to-slate-900 flex flex-col overflow-hidden">
      <div className="flex items-center gap-4 p-6 border-b border-white/10">
        <button onClick={() => setScreen('mainMenu')} className="text-slate-400 hover:text-white transition-colors text-xl">‹</button>
        <h1 className="text-2xl font-black text-white">🛍️ Магазин</h1>
        {player && (
          <div className="ml-auto flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-900/30 px-3 py-1.5 rounded-xl border border-yellow-500/30">
              <span>🥇</span><span className="text-yellow-400 font-bold">{player.currency.gold}</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-900/30 px-3 py-1.5 rounded-xl border border-blue-500/30">
              <span>💎</span><span className="text-blue-400 font-bold">{player.currency.silver}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          {/* Promo code */}
          <div className="mb-8 bg-white/5 rounded-2xl p-5 border border-white/10">
            <h2 className="text-white font-bold mb-3 flex items-center gap-2">
              🎟️ Промокод
            </h2>
            <div className="flex gap-3">
              <input
                value={promoCode}
                onChange={e => setPromoCode(e.target.value)}
                placeholder="Введите промокод..."
                maxLength={20}
                disabled={promoUsed}
                className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-center font-mono tracking-widest focus:outline-none focus:border-blue-400 transition-colors disabled:opacity-50"
              />
              <button
                onClick={handlePromo}
                disabled={promoUsed || !promoCode.trim()}
                className="px-6 py-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold rounded-xl disabled:opacity-50 hover:from-rose-500 hover:to-pink-500 transition-all"
              >
                Активировать
              </button>
            </div>
            {promoMsg && (
              <p className={`mt-2 text-sm font-semibold ${promoMsg.startsWith('✅') ? 'text-green-400' : 'text-red-400'}`}>
                {promoMsg}
              </p>
            )}
            <p className="text-white/30 text-xs mt-2">Подсказка: попробуйте коды URFU2024, MUSEUM100, EXPLORER, TITAN</p>
          </div>

          {/* Shop items */}
          <h2 className="text-white font-bold mb-4">🏪 Товары</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHOP_ITEMS.map(item => (
              <div
                key={item.id}
                className={`rounded-2xl p-5 border transition-all duration-300 ${RARITY_STYLES[item.rarity]} ${purchased.has(item.id) ? 'opacity-60' : ''}`}
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="text-xs font-bold text-white/40 mb-1 uppercase tracking-wider">{RARITY_LABELS[item.rarity]}</div>
                <div className="text-white font-bold mb-1">{item.name}</div>
                <div className="text-white/50 text-xs mb-4">{item.desc}</div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span>{item.currency === 'gold' ? '🥇' : '💎'}</span>
                    <span className={`font-black text-lg ${item.currency === 'gold' ? 'text-yellow-400' : 'text-blue-400'}`}>
                      {item.price}
                    </span>
                  </div>
                  <button
                    onClick={() => handleBuy(item)}
                    disabled={purchased.has(item.id)}
                    className={`px-4 py-1.5 rounded-xl text-sm font-bold transition-all ${
                      purchased.has(item.id)
                        ? 'bg-green-900/30 text-green-400 border border-green-500/30 cursor-not-allowed'
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/40'
                    }`}
                  >
                    {purchased.has(item.id) ? '✓ Куплено' : 'Купить'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Currency exchange */}
          <div className="mt-8 bg-white/5 rounded-2xl p-5 border border-white/10">
            <h2 className="text-white font-bold mb-3">💱 Обмен валюты</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-amber-900/20 rounded-xl p-4 border border-amber-500/20 text-center">
                <div className="text-amber-600 font-bold">100 🪙 Bronze</div>
                <div className="text-white/30 text-sm my-2">⬇️</div>
                <div className="text-blue-400 font-bold">1 💎 Silver</div>
                <button className="mt-3 text-xs bg-amber-600/20 hover:bg-amber-600/40 text-amber-400 px-3 py-1 rounded-lg transition-colors border border-amber-500/30">
                  Обменять
                </button>
              </div>
              <div className="bg-blue-900/20 rounded-xl p-4 border border-blue-500/20 text-center">
                <div className="text-blue-400 font-bold">1000 💎 Silver</div>
                <div className="text-white/30 text-sm my-2">⬇️</div>
                <div className="text-yellow-400 font-bold">1 🥇 Gold</div>
                <button className="mt-3 text-xs bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-1 rounded-lg transition-colors border border-blue-500/30">
                  Обменять
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
