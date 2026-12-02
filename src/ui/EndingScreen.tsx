import React, { useEffect } from 'react';
import { chiptune } from '../audio/chiptune';
import { matchKeyAction } from '../engine/input';
import { GameSettings, GameState } from '../engine/types';
import { formatCountdown } from './HudBar';

interface EndingScreenProps {
  state: GameState;
  settings: GameSettings;
  onRestart: () => void;
}

export const EndingScreen: React.FC<EndingScreenProps> = ({ state, settings, onRestart }) => {
  const won = state.gameWon;
  const qcmRate =
    state.qcmTotalCount > 0 ? Math.round((state.qcmCorrectCount / state.qcmTotalCount) * 100) : 100;

  let rank = 'APPRENTI SYNDICALISTE';
  if (won && qcmRate >= 85 && state.clues.length >= 5) {
    rank = 'GRAND PÈRE NOËL D\'OR 1996 ★';
  } else if (won) {
    rank = 'SAUVEUR DES LUTINS';
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (action === 'confirm' || action === 'cancel') {
        e.preventDefault();
        chiptune.sfxConfirm();
        onRestart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settings.keyBindings, onRestart]);

  return (
    <div className="ending-screen">
      <div>
        <div style={{ fontSize: 10, color: won ? '#5ee89b' : '#ff6b6b', marginBottom: 8 }}>
          {won ? '★ MISSION ACCOMPLIE ★' : '⏱ MINUIT A SONNÉ…'}
        </div>
        <h1 className="title-logo" style={{ margin: 0 }}>
          {won ? 'NOËL EST SAUVÉ !' : 'TEMPS ÉCOULÉ'}
        </h1>
      </div>

      <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
        <img
          src={won ? './assets/portraits/nicolas_happy.png' : './assets/portraits/nicolas_shock.png'}
          alt="Nicolas"
          style={{ width: 92, height: 92, imageRendering: 'pixelated' }}
        />
        <img
          src={won ? './assets/portraits/elf_happy.png' : './assets/portraits/elf_burnout.png'}
          alt="Lutin"
          style={{ width: 92, height: 92, imageRendering: 'pixelated' }}
        />
        <img
          src={won ? './assets/portraits/rufus.png' : './assets/portraits/edgar_stress.png'}
          alt="Allié"
          style={{ width: 92, height: 92, imageRendering: 'pixelated' }}
        />
      </div>

      <div className="gb-box subpanel-box" style={{ textAlign: 'left' }}>
        <div className="subpanel-title">
          <span>BILAN DE L&apos;ENQUÊTE</span>
          <span>1996</span>
        </div>
        <div className="subpanel-body">
          <div>
            <strong>Temps restant :</strong> {formatCountdown(state.remainingSeconds)}
          </div>
          <div>
            <strong>Preuves récoltées :</strong> {state.clues.length} / 6
          </div>
          <div>
            <strong>Salles explorées :</strong> {state.visitedRooms.length} / 8
          </div>
          <div>
            <strong>Précision QCM :</strong> {qcmRate}% ({state.qcmCorrectCount}/
            {Math.max(1, state.qcmTotalCount)})
          </div>
          <div style={{ marginTop: 10, color: '#c6282e' }}>
            <strong>RANG FINAL : {rank}</strong>
          </div>
        </div>
      </div>

      <div style={{ fontSize: 10, color: '#f5c84c' }}>
        APPUYER SUR [ENTRÉE] POUR REVENIR À L&apos;ÉCRAN TITRE
      </div>
    </div>
  );
};
