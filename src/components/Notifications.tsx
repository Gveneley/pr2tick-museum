import React from 'react';
import { useGameStore } from '../store/gameStore';

const TYPE_STYLES: Record<string, string> = {
  info: 'border-blue-500/40 bg-blue-900/40 text-blue-200',
  success: 'border-green-500/40 bg-green-900/40 text-green-200',
  warning: 'border-yellow-500/40 bg-yellow-900/40 text-yellow-200',
  error: 'border-red-500/40 bg-red-900/40 text-red-200',
};

const TYPE_ICONS: Record<string, string> = {
  info: 'ℹ️',
  success: '✅',
  warning: '⚠️',
  error: '❌',
};

export const Notifications: React.FC = () => {
  const { notifications, removeNotification } = useGameStore();

  return (
    <div className="fixed bottom-24 left-4 z-50 flex flex-col gap-2 max-w-xs pointer-events-none">
      {notifications.map(n => (
        <div
          key={n.id}
          className={`flex items-start gap-2 px-4 py-3 rounded-xl border backdrop-blur-sm shadow-lg
                      animate-slide-in text-sm pointer-events-auto ${TYPE_STYLES[n.type]}`}
          onClick={() => removeNotification(n.id)}
        >
          <span className="text-base flex-shrink-0">{TYPE_ICONS[n.type]}</span>
          <span className="leading-snug">{n.message}</span>
        </div>
      ))}
    </div>
  );
};
