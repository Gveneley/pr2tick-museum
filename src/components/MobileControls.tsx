import React, { useRef, useCallback } from 'react';

interface JoystickProps {
  onMove: (dx: number, dy: number) => void;
  onEnd: () => void;
}

const Joystick: React.FC<JoystickProps> = ({ onMove, onEnd }) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const touching = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });

  const handleStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touching.current = true;
    startPos.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleMove = useCallback((e: React.TouchEvent) => {
    if (!touching.current || !stickRef.current) return;
    e.preventDefault();
    const touch = e.touches[0];
    const dx = touch.clientX - startPos.current.x;
    const dy = touch.clientY - startPos.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxR = 32;
    const clampedX = dist > maxR ? (dx / dist) * maxR : dx;
    const clampedY = dist > maxR ? (dy / dist) * maxR : dy;
    stickRef.current.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
    onMove(clampedX / maxR, clampedY / maxR);
  }, [onMove]);

  const handleEnd = useCallback(() => {
    touching.current = false;
    if (stickRef.current) stickRef.current.style.transform = 'translate(0, 0)';
    onEnd();
  }, [onEnd]);

  return (
    <div
      ref={baseRef}
      className="relative w-20 h-20 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center touch-none"
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
    >
      <div
        ref={stickRef}
        className="w-8 h-8 rounded-full bg-white/40 border border-white/60 transition-none"
        style={{ transition: 'none' }}
      />
    </div>
  );
};

export const MobileControls: React.FC = () => {
  const isMobile = /Android|iPhone|iPad|iPod|Touch/i.test(navigator.userAgent);
  if (!isMobile) return null;

  const handleMove = (dx: number, dy: number) => {
    // Dispatch synthetic key events for movement
    const keys: Record<string, boolean> = {};
    if (dy < -0.3) keys['w'] = true;
    if (dy > 0.3) keys['s'] = true;
    if (dx < -0.3) keys['a'] = true;
    if (dx > 0.3) keys['d'] = true;
    Object.entries(keys).forEach(([k, v]) => {
      if (v) window.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
    });
  };

  const handleEnd = () => {
    ['w', 's', 'a', 'd'].forEach(k => {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: k }));
    });
  };

  return (
    <div className="fixed bottom-28 left-4 z-40 flex items-end gap-4">
      <Joystick onMove={handleMove} onEnd={handleEnd} />
      <div className="flex flex-col gap-2">
        <button
          className="w-12 h-12 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center text-lg active:bg-white/30"
          onTouchStart={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' }))}
          onTouchEnd={() => window.dispatchEvent(new KeyboardEvent('keyup', { key: 'e' }))}
        >
          E
        </button>
        <button
          className="w-12 h-12 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center text-lg active:bg-white/30"
          onTouchStart={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))}
          onTouchEnd={() => window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }))}
        >
          ↑
        </button>
      </div>
    </div>
  );
};
