import React from 'react';

interface HudBarProps {
  roomName: string;
  remainingSeconds: number;
  factorySaved: boolean;
  relaxedTimer: boolean;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  // Displayed as final hour before midnight on Christmas Eve (23:MM:SS remaining feel or MM:SS)
  return `NOËL -${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const HudBar: React.FC<HudBarProps> = ({
  roomName,
  remainingSeconds,
  factorySaved,
  relaxedTimer,
}) => {
  const isUrgent = !factorySaved && !relaxedTimer && remainingSeconds <= 300;
  return (
    <header className="hud-bar" role="banner">
      <div className="hud-room">{roomName}</div>
      <div
        className={`hud-timer ${factorySaved ? 'saved' : ''} ${isUrgent ? 'urgent' : ''}`}
        aria-live="polite"
      >
        {factorySaved
          ? '★ USINE REBOOSTÉE ! ★'
          : `${formatCountdown(remainingSeconds)}${relaxedTimer ? ' (DÉTENTE)' : ''}`}
      </div>
    </header>
  );
};
