import React, { useEffect, useState } from 'react';
import { chiptune } from '../audio/chiptune';
import { matchKeyAction } from '../engine/input';
import { GameSettings, PuzzleType } from '../engine/types';

interface PuzzleModalProps {
  puzzle: PuzzleType;
  settings: GameSettings;
  onSolved: (puzzle: PuzzleType) => void;
  onClose: () => void;
}

const CODE_PUZZLES: Partial<
  Record<PuzzleType, { title: string; subtitle: string; expected: string }>
> = {
  room1_digicode: {
    title: "DIGICODE — PORTE DE L'ATELIER",
    subtitle: 'Population · Jours sans burn-out · Shift · Café de Rassi',
    expected: '8049',
  },
  room2_locker: {
    title: "CASIER D'EDGAR (CHEF DES LUTINS)",
    subtitle: 'Code du quota horaire avoué par Edgar',
    expected: '4000',
  },
  room4_hr_pc: {
    title: 'TERMINAL RH — SOLANGE FOLICHON',
    subtitle: 'Année de la rupture démographique (4 chiffres)',
    expected: '1996',
  },
  room5_prescription: {
    title: 'SAS HANGAR — ORDONNANCE MÉDICALE',
    subtitle: 'Œil vide · Bonnet mou · Tasse glacée · Soupir infini',
    expected: '3142',
  },
};

const TERMINAL_OPTIONS = [
  {
    label: 'Doubler les quotas à 8 000 jouets/heure',
    valid: false,
    feedback: 'ERREUR FATALE : Les lutins risquent de devenir des navets définitifs !',
  },
  {
    label: 'Remplacer Noël par une carte cadeau PDF',
    valid: false,
    feedback: 'ERREUR : Le Flocon Magique refuse catégoriquement la bureaucratie !',
  },
  {
    label: 'Abolir les Quotas 1996 : Rythme Humain, Pauses & Magie Partagée',
    valid: true,
    feedback: 'PROTOCOLE VALIDÉ ! ONDE DE RÉVEIL EN COURS…',
  },
];

// Initial fuse state: [false, true, false, true, false]
// Verified 3-move solution: toggle #1 (idx 0), toggle #3 (idx 2), toggle #5 (idx 4) -> all TRUE!
export function toggleFuseAt(fuses: boolean[], idx: number): boolean[] {
  const next = [...fuses];
  for (const j of [idx - 1, idx, idx + 1]) {
    if (j >= 0 && j < next.length) {
      next[j] = !next[j];
    }
  }
  return next;
}

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  puzzle,
  settings,
  onSolved,
  onClose,
}) => {
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [slot, setSlot] = useState(0);
  const [fuses, setFuses] = useState<boolean[]>([false, true, false, true, false]);
  const [fuseCursor, setFuseCursor] = useState(0);
  const [termCursor, setTermCursor] = useState(0);
  const [feedback, setFeedback] = useState<string>('');

  const codeCfg = CODE_PUZZLES[puzzle];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);

      // Direct number entry support for 4-digit code puzzles!
      if (codeCfg && e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        e.stopPropagation();
        chiptune.sfxCursor();
        const num = Number(e.key);
        setDigits((prev) => {
          const copy = [...prev];
          copy[slot] = num;
          return copy;
        });
        setSlot((s) => Math.min(3, s + 1));
        setFeedback('');
        return;
      }

      if (!action) return;
      e.preventDefault();
      e.stopPropagation();

      if (action === 'cancel') {
        chiptune.sfxCancel();
        onClose();
        return;
      }

      if (codeCfg) {
        if (action === 'left') {
          chiptune.sfxCursor();
          setSlot((s) => (s + 3) % 4);
        } else if (action === 'right') {
          chiptune.sfxCursor();
          setSlot((s) => (s + 1) % 4);
        } else if (action === 'up') {
          chiptune.sfxCursor();
          setDigits((prev) => {
            const copy = [...prev];
            copy[slot] = (copy[slot] + 1) % 10;
            return copy;
          });
          setFeedback('');
        } else if (action === 'down') {
          chiptune.sfxCursor();
          setDigits((prev) => {
            const copy = [...prev];
            copy[slot] = (copy[slot] + 9) % 10;
            return copy;
          });
          setFeedback('');
        } else if (action === 'confirm') {
          const entered = digits.join('');
          if (entered === codeCfg.expected) {
            chiptune.sfxUnlock();
            onSolved(puzzle);
          } else {
            chiptune.sfxError();
            setFeedback(`CODE INCORRECT (${entered}) — Essaie encore !`);
          }
        }
        return;
      }

      if (puzzle === 'room6_fuses') {
        if (action === 'left') {
          chiptune.sfxCursor();
          setFuseCursor((c) => (c + 4) % 5);
        } else if (action === 'right') {
          chiptune.sfxCursor();
          setFuseCursor((c) => (c + 1) % 5);
        } else if (action === 'confirm') {
          chiptune.sfxConfirm();
          const next = toggleFuseAt(fuses, fuseCursor);
          setFuses(next);
          if (next.every(Boolean)) {
            chiptune.sfxUnlock();
            onSolved('room6_fuses');
          }
        }
        return;
      }

      if (puzzle === 'room8_terminal') {
        if (action === 'up') {
          chiptune.sfxCursor();
          setTermCursor((c) => (c + TERMINAL_OPTIONS.length - 1) % TERMINAL_OPTIONS.length);
          setFeedback('');
        } else if (action === 'down') {
          chiptune.sfxCursor();
          setTermCursor((c) => (c + 1) % TERMINAL_OPTIONS.length);
          setFeedback('');
        } else if (action === 'confirm') {
          const opt = TERMINAL_OPTIONS[termCursor];
          if (opt.valid) {
            chiptune.sfxShockwave();
            onSolved('room8_terminal');
          } else {
            chiptune.sfxError();
            setFeedback(opt.feedback);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [codeCfg, digits, slot, fuses, fuseCursor, termCursor, puzzle, settings.keyBindings, onSolved, onClose]);

  return (
    <div className="overlay-center" role="dialog" aria-label="Énigme">
      <div className="gb-box subpanel-box">
        {codeCfg && (
          <>
            <div className="subpanel-title">
              <span>{codeCfg.title}</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body" style={{ textAlign: 'center' }}>
              <div>{codeCfg.subtitle}</div>
              <div className="digit-row">
                {digits.map((d, i) => (
                  <div key={i} className={`digit-slot ${i === slot ? 'active' : ''}`}>
                    <span style={{ fontSize: 10 }}>▲</span>
                    <span>{d}</span>
                    <span style={{ fontSize: 10 }}>▼</span>
                  </div>
                ))}
              </div>
              {feedback && (
                <div style={{ color: '#c6282e', fontWeight: 'bold', marginTop: 6 }}>{feedback}</div>
              )}
            </div>
            <div className="subpanel-footer">
              ←/→ Case · ↑/↓ Chiffre (ou 0-9) · ENTRÉE Valider · ÉCHAP Retour
            </div>
          </>
        )}

        {puzzle === 'room6_fuses' && (
          <>
            <div className="subpanel-title">
              <span>TABLEAU DES 5 FUSIBLES ON/OFF</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body" style={{ textAlign: 'center' }}>
              <div>
                Passe les 5 fusibles au <strong>VERT (ON)</strong> pour dégeler la porte de garage.
                Chaque levier inverse aussi ses voisins immédiats !
              </div>
              <div className="fuse-row">
                {fuses.map((on, i) => (
                  <div
                    key={i}
                    className={`fuse-switch ${on ? 'on' : ''} ${i === fuseCursor ? 'active' : ''}`}
                  >
                    <div>F{i + 1}</div>
                    <div style={{ marginTop: 8 }}>{on ? 'ON' : 'OFF'}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="subpanel-footer">
              ←/→ Choisir fusible · ENTRÉE Basculer · ÉCHAP Retour
            </div>
          </>
        )}

        {puzzle === 'room8_terminal' && (
          <>
            <div className="subpanel-title">
              <span>TERMINAL DE DIRECTION — NOUVELLE RÈGLE</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              <div style={{ marginBottom: 10 }}>
                Sélectionne le nouveau protocole à diffuser dans toute l&apos;Usine du Pôle Nord :
              </div>
              {TERMINAL_OPTIONS.map((opt, idx) => (
                <div
                  key={idx}
                  className={`qcm-option ${idx === termCursor ? 'active' : ''}`}
                  style={{ marginBottom: 6 }}
                >
                  <span className="qcm-cursor">{idx === termCursor ? '▶' : ' '}</span>
                  <span>{opt.label}</span>
                </div>
              ))}
              {feedback && (
                <div style={{ color: '#c6282e', fontWeight: 'bold', marginTop: 10 }}>{feedback}</div>
              )}
            </div>
            <div className="subpanel-footer">↑/↓ Choisir · ENTRÉE Valider · ÉCHAP Annuler</div>
          </>
        )}
      </div>
    </div>
  );
};
