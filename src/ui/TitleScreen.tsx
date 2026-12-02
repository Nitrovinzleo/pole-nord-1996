import React, { useEffect, useState } from 'react';
import { chiptune } from '../audio/chiptune';
import { matchKeyAction } from '../engine/input';
import { GameSettings } from '../engine/types';

interface TitleScreenProps {
  hasSave: boolean;
  savedAt?: string;
  settings: GameSettings;
  onNewGame: () => void;
  onContinue: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  savedAt,
  settings,
  onNewGame,
  onContinue,
}) => {
  const options = hasSave ? ['CONTINUER', 'NOUVELLE PARTIE'] : ['NOUVELLE PARTIE'];
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (!action) return;
      e.preventDefault();
      if (action === 'up' || action === 'down') {
        if (options.length > 1) {
          chiptune.sfxCursor();
          setCursor((c) => (c + 1) % options.length);
        }
      } else if (action === 'confirm') {
        chiptune.sfxConfirm();
        if (hasSave && cursor === 0) onContinue();
        else onNewGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cursor, hasSave, options.length, settings.keyBindings, onContinue, onNewGame]);

  return (
    <div className="title-screen">
      <div>
        <div style={{ fontSize: 9, color: '#8ecae6', marginBottom: 10 }}>
          ÉDITION CARTOUCHE · PÔLE NORD
        </div>
        <h1 className="title-logo" style={{ margin: 0 }}>
          PÔLE NORD 1996
        </h1>
        <div className="title-sub">L&apos;Usine Éteinte</div>
      </div>

      <div style={{ display: 'flex', gap: 18, alignItems: 'center', justifyContent: 'center' }}>
        <img
          src="./assets/portraits/nicolas_happy.png"
          alt="Nicolas"
          style={{ width: 96, height: 96, imageRendering: 'pixelated' }}
        />
        <img
          src="./assets/portraits/elf_burnout.png"
          alt="Lutin en burn-out"
          style={{ width: 96, height: 96, imageRendering: 'pixelated' }}
        />
        <img
          src="./assets/portraits/edgar_stress.png"
          alt="Edgar"
          style={{ width: 96, height: 96, imageRendering: 'pixelated' }}
        />
      </div>

      <div className="gb-box" style={{ width: 290, textAlign: 'left' }}>
        {options.map((opt, idx) => (
          <div key={opt} className={`pause-item ${idx === cursor ? 'active' : ''}`}>
            <span className="qcm-cursor">{idx === cursor ? '▶' : ' '}</span>
            <span>{opt}</span>
          </div>
        ))}
        {hasSave && savedAt && (
          <div style={{ fontSize: 8, color: '#58647c', marginTop: 8, paddingLeft: 8 }}>
            Sauvegarde : {new Date(savedAt).toLocaleString('fr-FR')}
          </div>
        )}
      </div>

      <div style={{ fontSize: 9, color: '#9cb0cc', lineHeight: 1.7 }}>
        100 % CLAVIER : ZQSD / FLÈCHES · ENTRÉE / ESPACE (A) · ÉCHAP (PAUSE)
      </div>
    </div>
  );
};
