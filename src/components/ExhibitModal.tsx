import React from 'react';
import { useGameStore } from '../store/gameStore';

const CATEGORY_ICONS: Record<string, string> = {
  'Документы': '📜',
  'Артефакты': '🏺',
  'Книги': '📖',
  'Наука': '⚛️',
  'Техника': '💻',
  'Награды': '🏅',
  'Фото': '📷',
  'Архитектура': '🏛️',
  'Спорт': '🏆',
  'Тайны': '🔮',
};

export const ExhibitModal: React.FC = () => {
  const { showExhibit, openExhibit, completeQuest, quests, addNotification } = useGameStore();

  if (!showExhibit) return null;

  const catIcon = CATEGORY_ICONS[showExhibit.category] ?? '🔍';
  const relatedQuest = quests.find(
    q => !q.completed && (q.roomId === showExhibit.roomId || q.type === 'exploration')
  );

  const handleStudy = () => {
    if (relatedQuest) {
      completeQuest(relatedQuest.id);
    } else {
      addNotification(`📚 Изучен: "${showExhibit.name}"`, 'success');
    }
    openExhibit(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="w-full max-w-lg bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 border shadow-2xl"
        style={{ borderColor: showExhibit.glowColor + '60', boxShadow: `0 0 60px ${showExhibit.glowColor}30` }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border"
              style={{ borderColor: showExhibit.glowColor + '60', backgroundColor: showExhibit.glowColor + '20' }}
            >
              {catIcon}
            </div>
            <div>
              <span
                className="text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider"
                style={{ color: showExhibit.glowColor, backgroundColor: showExhibit.glowColor + '20' }}
              >
                {showExhibit.category}
              </span>
              <h2 className="text-white font-black text-xl mt-1 leading-tight">{showExhibit.name}</h2>
            </div>
          </div>
          <button
            onClick={() => openExhibit(null)}
            className="text-white/40 hover:text-white transition-colors text-2xl w-8 h-8 flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Year badge */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className="px-3 py-1 rounded-full text-sm font-bold"
            style={{ color: showExhibit.glowColor, border: `1px solid ${showExhibit.glowColor}40`, backgroundColor: showExhibit.glowColor + '15' }}
          >
            📅 {showExhibit.year}
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: i < 4 ? showExhibit.glowColor : showExhibit.glowColor + '30' }}
              />
            ))}
            <span className="text-xs text-white/40 ml-1">Редкость: 4/5</span>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mb-6">
          <p className="text-white/80 text-sm leading-relaxed">{showExhibit.description}</p>
        </div>

        {/* UrFU context */}
        <div className="bg-blue-900/20 rounded-2xl p-4 border border-blue-500/20 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-blue-400">🏛️</span>
            <span className="text-blue-400 font-semibold text-sm">Об Уральском федеральном университете</span>
          </div>
          <p className="text-blue-200/60 text-xs leading-relaxed">
            Уральский федеральный университет имени первого Президента России Б. Н. Ельцина — крупнейший университет
            Уральского региона с более чем 100-летней историей. Основан в 1920 году как Уральский государственный
            университет. Сегодня входит в топ-100 российских университетов.
          </p>
        </div>

        {/* Quest hint */}
        {relatedQuest && (
          <div className="bg-green-900/20 rounded-xl p-3 border border-green-500/20 mb-4">
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <span>🎯</span>
              <span>Задание: <strong>{relatedQuest.title}</strong></span>
              <span className="ml-auto text-amber-400">+{relatedQuest.reward.silver}💎</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleStudy}
            className="flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: `linear-gradient(135deg, ${showExhibit.glowColor}40, ${showExhibit.glowColor}20)`,
              border: `1px solid ${showExhibit.glowColor}60`,
              color: showExhibit.glowColor,
              boxShadow: `0 0 20px ${showExhibit.glowColor}20`,
            }}
          >
            📚 Изучить экспонат
          </button>
          <button
            onClick={() => openExhibit(null)}
            className="px-6 py-3 rounded-xl font-bold text-sm bg-white/5 border border-white/10 text-white/60 hover:border-white/30 hover:text-white transition-all"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
