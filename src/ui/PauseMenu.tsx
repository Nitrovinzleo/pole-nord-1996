import React, { useEffect, useState } from 'react';
import { getContextualHint } from '../ai/geminiHelper';
import { chiptune } from '../audio/chiptune';
import { ITEMS } from '../data/items';
import { WORLD } from '../data/worldData';
import { DEFAULT_KEY_BINDINGS, formatKeyCode, matchKeyAction } from '../engine/input';
import { GameSettings, GameState, KeyAction, TextSpeed } from '../engine/types';

interface PauseMenuProps {
  state: GameState;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onSave: () => Promise<void>;
  onOpenMap: () => void;
  onClose: () => void;
  onReturnTitle: () => void;
  onQuitApp: () => void;
}

type PauseTab = 'main' | 'sac' | 'carnet' | 'plan' | 'options' | 'remap' | 'quitter';

const MAIN_ENTRIES: Array<{ id: string; label: string }> = [
  { id: 'sac', label: 'SAC' },
  { id: 'carnet', label: 'CARNET' },
  { id: 'plan', label: 'PLAN' },
  { id: 'sauver', label: 'SAUVER' },
  { id: 'options', label: 'OPTIONS' },
  { id: 'quitter', label: 'QUITTER' },
];

const REMAP_ACTIONS: Array<{ action: KeyAction; label: string }> = [
  { action: 'up', label: 'Haut' },
  { action: 'down', label: 'Bas' },
  { action: 'left', label: 'Gauche' },
  { action: 'right', label: 'Droite' },
  { action: 'confirm', label: 'Bouton A (Interagir)' },
  { action: 'cancel', label: 'Bouton B / Pause' },
  { action: 'map', label: 'Carte Usine (Among Us)' },
];

const TEXT_SPEEDS: TextSpeed[] = ['slow', 'normal', 'fast'];
const SPEED_LABELS: Record<TextSpeed, string> = {
  slow: 'LENT',
  normal: 'NORMAL',
  fast: 'RAPIDE',
};

export const PauseMenu: React.FC<PauseMenuProps> = ({
  state,
  settings,
  onUpdateSettings,
  onSave,
  onOpenMap,
  onClose,
  onReturnTitle,
  onQuitApp,
}) => {
  const [tab, setTab] = useState<PauseTab>('main');
  const [mainIdx, setMainIdx] = useState(0);
  const [listIdx, setListIdx] = useState(0);
  const [optIdx, setOptIdx] = useState(0);
  const [remapIdx, setRemapIdx] = useState(0);
  const [waitingKey, setWaitingKey] = useState<KeyAction | null>(null);
  const [quitIdx, setQuitIdx] = useState(0);
  const [hintText, setHintText] = useState<string>('');
  const [loadingHint, setLoadingHint] = useState(false);

  const bagItems = state.inventory.map((id) => ITEMS[id]).filter(Boolean);
  const clueItems = state.clues.map((id) => ITEMS[id]).filter(Boolean);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Capturing a brand new custom key binding!
      if (waitingKey) {
        e.preventDefault();
        e.stopPropagation();
        if (e.code !== 'Escape') {
          chiptune.sfxConfirm();
          onUpdateSettings({
            ...settings,
            keyBindings: {
              ...settings.keyBindings,
              [waitingKey]: [e.code],
            },
          });
        } else {
          chiptune.sfxCancel();
        }
        setWaitingKey(null);
        return;
      }

      const action = matchKeyAction(e, settings.keyBindings);
      if (!action) return;
      e.preventDefault();
      e.stopPropagation();

      if (tab === 'main') {
        if (action === 'cancel') {
          chiptune.sfxCancel();
          onClose();
        } else if (action === 'up') {
          chiptune.sfxCursor();
          setMainIdx((i) => (i - 1 + MAIN_ENTRIES.length) % MAIN_ENTRIES.length);
        } else if (action === 'down') {
          chiptune.sfxCursor();
          setMainIdx((i) => (i + 1) % MAIN_ENTRIES.length);
        } else if (action === 'confirm') {
          chiptune.sfxConfirm();
          const chosen = MAIN_ENTRIES[mainIdx].id;
          if (chosen === 'sauver') {
            onSave();
          } else if (chosen === 'plan') {
            onOpenMap();
          } else {
            setListIdx(0);
            setOptIdx(0);
            setQuitIdx(0);
            setHintText('');
            setTab(chosen as PauseTab);
          }
        }
        return;
      }

      if (tab === 'sac') {
        if (action === 'cancel') {
          chiptune.sfxCancel();
          setTab('main');
        } else if (bagItems.length > 0 && action === 'up') {
          chiptune.sfxCursor();
          setListIdx((i) => (i - 1 + bagItems.length) % bagItems.length);
        } else if (bagItems.length > 0 && action === 'down') {
          chiptune.sfxCursor();
          setListIdx((i) => (i + 1) % bagItems.length);
        }
        return;
      }

      if (tab === 'carnet') {
        if (action === 'cancel') {
          chiptune.sfxCancel();
          setTab('main');
        } else if (clueItems.length > 0 && action === 'up') {
          chiptune.sfxCursor();
          setListIdx((i) => (i - 1 + clueItems.length) % clueItems.length);
        } else if (clueItems.length > 0 && action === 'down') {
          chiptune.sfxCursor();
          setListIdx((i) => (i + 1) % clueItems.length);
        } else if (action === 'confirm' && !loadingHint) {
          chiptune.sfxConfirm();
          setLoadingHint(true);
          getContextualHint(state).then((h) => {
            setHintText(h);
            setLoadingHint(false);
          });
        }
        return;
      }

      if (tab === 'plan') {
        if (action === 'cancel' || action === 'confirm') {
          chiptune.sfxCancel();
          setTab('main');
        }
        return;
      }

      if (tab === 'options') {
        const totalOpts = 6;
        if (action === 'cancel') {
          chiptune.sfxCancel();
          setTab('main');
        } else if (action === 'up') {
          chiptune.sfxCursor();
          setOptIdx((i) => (i - 1 + totalOpts) % totalOpts);
        } else if (action === 'down') {
          chiptune.sfxCursor();
          setOptIdx((i) => (i + 1) % totalOpts);
        } else if (action === 'left' || action === 'right' || action === 'confirm') {
          const delta = action === 'left' ? -10 : 10;
          if (optIdx === 0 && (action === 'left' || action === 'right')) {
            chiptune.sfxCursor();
            onUpdateSettings({
              ...settings,
              musicVolume: Math.max(0, Math.min(100, settings.musicVolume + delta)),
            });
          } else if (optIdx === 1 && (action === 'left' || action === 'right')) {
            chiptune.sfxCursor();
            onUpdateSettings({
              ...settings,
              sfxVolume: Math.max(0, Math.min(100, settings.sfxVolume + delta)),
            });
          } else if (optIdx === 2) {
            chiptune.sfxConfirm();
            onUpdateSettings({ ...settings, muted: !settings.muted });
          } else if (optIdx === 3) {
            chiptune.sfxCursor();
            const cur = TEXT_SPEEDS.indexOf(settings.textSpeed);
            const next =
              TEXT_SPEEDS[(cur + (action === 'left' ? 2 : 1)) % TEXT_SPEEDS.length];
            onUpdateSettings({ ...settings, textSpeed: next });
          } else if (optIdx === 4) {
            chiptune.sfxConfirm();
            onUpdateSettings({ ...settings, relaxedTimer: !settings.relaxedTimer });
          } else if (optIdx === 5 && action === 'confirm') {
            chiptune.sfxConfirm();
            setRemapIdx(0);
            setTab('remap');
          }
        }
        return;
      }

      if (tab === 'remap') {
        const total = REMAP_ACTIONS.length + 1; // +1 for Reset defaults
        if (action === 'cancel') {
          chiptune.sfxCancel();
          setTab('options');
        } else if (action === 'up') {
          chiptune.sfxCursor();
          setRemapIdx((i) => (i - 1 + total) % total);
        } else if (action === 'down') {
          chiptune.sfxCursor();
          setRemapIdx((i) => (i + 1) % total);
        } else if (action === 'confirm') {
          if (remapIdx === REMAP_ACTIONS.length) {
            chiptune.sfxUnlock();
            onUpdateSettings({ ...settings, keyBindings: DEFAULT_KEY_BINDINGS });
          } else {
            chiptune.sfxConfirm();
            setWaitingKey(REMAP_ACTIONS[remapIdx].action);
          }
        }
        return;
      }

      if (tab === 'quitter') {
        if (action === 'cancel') {
          chiptune.sfxCancel();
          setTab('main');
        } else if (action === 'up' || action === 'down') {
          chiptune.sfxCursor();
          setQuitIdx((i) => (i + 1) % 3);
        } else if (action === 'confirm') {
          chiptune.sfxConfirm();
          if (quitIdx === 0) setTab('main');
          else if (quitIdx === 1) onReturnTitle();
          else onQuitApp();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    tab,
    mainIdx,
    listIdx,
    optIdx,
    remapIdx,
    waitingKey,
    quitIdx,
    bagItems.length,
    clueItems.length,
    loadingHint,
    settings,
    state,
    onUpdateSettings,
    onSave,
    onClose,
    onReturnTitle,
    onQuitApp,
  ]);

  if (tab === 'main') {
    return (
      <div className="overlay-backdrop" role="dialog" aria-label="Menu Pause">
        <div className="gb-box pause-list" role="menu">
          {MAIN_ENTRIES.map((entry, idx) => (
            <div
              key={entry.id}
              className={`pause-item ${idx === mainIdx ? 'active' : ''}`}
              role="menuitem"
            >
              <span className="qcm-cursor">{idx === mainIdx ? '▶' : ' '}</span>
              <span>{entry.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-center" role="dialog" aria-label={tab}>
      <div className="gb-box subpanel-box">
        {tab === 'sac' && (
          <>
            <div className="subpanel-title">
              <span>SAC DE NICOLAS ({bagItems.length})</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              {bagItems.length === 0 ? (
                <div>Ton sac est vide. Fouille les décors qui brillent !</div>
              ) : (
                <>
                  {bagItems.map((it, i) => (
                    <div key={it.id} className={`qcm-option ${i === listIdx ? 'active' : ''}`}>
                      <span className="qcm-cursor">{i === listIdx ? '▶' : ' '}</span>
                      <span>{it.name}</span>
                    </div>
                  ))}
                  {bagItems[listIdx] && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: 10,
                        background: '#eef4fa',
                        border: '2px solid #12141e',
                      }}
                    >
                      <div style={{ fontSize: 16, color: '#465066' }}>
                        Trouvé : {bagItems[listIdx].roomFound}
                      </div>
                      <div>{bagItems[listIdx].description}</div>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="subpanel-footer">↑/↓ Parcourir · ÉCHAP Retour au menu</div>
          </>
        )}

        {tab === 'carnet' && (
          <>
            <div className="subpanel-title">
              <span>CARNET D&apos;ENQUÊTE ({clueItems.length}/6 PREUVES)</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              {clueItems.length === 0 ? (
                <div>Aucune preuve récoltée pour l&apos;instant. Enquête dans l&apos;usine !</div>
              ) : (
                <>
                  {clueItems.map((cl, i) => (
                    <div key={cl.id} className={`qcm-option ${i === listIdx ? 'active' : ''}`}>
                      <span className="qcm-cursor">{i === listIdx ? '▶' : ' '}</span>
                      <span>{cl.name}</span>
                    </div>
                  ))}
                  {clueItems[listIdx] && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: 10,
                        background: '#eef4fa',
                        border: '2px solid #12141e',
                      }}
                    >
                      {clueItems[listIdx].description}
                    </div>
                  )}
                </>
              )}
              {hintText && (
                <div
                  style={{
                    marginTop: 10,
                    padding: 10,
                    background: '#fff8d6',
                    border: '2px solid #c6282e',
                  }}
                >
                  <strong>Indice de l&apos;Esprit de Noël :</strong> {hintText}
                </div>
              )}
            </div>
            <div className="subpanel-footer">
              ↑/↓ Lire · ENTRÉE {loadingHint ? 'Consultation...' : 'Demander un indice'} · ÉCHAP
              Retour
            </div>
          </>
        )}

        {tab === 'plan' && (
          <>
            <div className="subpanel-title">
              <span>PLAN DE L&apos;USINE (8 ZONES)</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              {WORLD.zones.map((rm) => {
                const isHere = state.currentRoom === rm.id;
                const visited = state.visitedRooms.includes(rm.id);
                return (
                  <div
                    key={rm.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '4px 8px',
                      background: isHere ? '#fff3c4' : 'transparent',
                      color: visited ? '#12141e' : '#8d99ae',
                    }}
                  >
                    <span>
                      {isHere ? '▶ ' : '  '}
                      {rm.index}. {visited ? rm.shortName : '??? (Verrouillée)'}
                    </span>
                    <span>
                      {state.factorySaved
                        ? '★ REBOOSTÉE'
                        : isHere
                        ? '[ICI]'
                        : visited
                        ? 'VISITÉE'
                        : '🔒'}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="subpanel-footer">ENTRÉE / ÉCHAP Retour au menu</div>
          </>
        )}

        {tab === 'options' && (
          <>
            <div className="subpanel-title">
              <span>OPTIONS & PARAMÈTRES</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              {[
                `Volume Musique 8-bit : ${settings.musicVolume}%`,
                `Volume Bruitages SFX : ${settings.sfxVolume}%`,
                `Mode Muet : ${settings.muted ? 'OUI' : 'NON'}`,
                `Vitesse du texte : ${SPEED_LABELS[settings.textSpeed]}`,
                `Chrono Mode Détente (sans Game Over) : ${settings.relaxedTimer ? 'ACTIF' : 'DÉSACTIVÉ'}`,
                'Remapper les touches clavier →',
              ].map((line, i) => (
                <div key={i} className={`qcm-option ${i === optIdx ? 'active' : ''}`}>
                  <span className="qcm-cursor">{i === optIdx ? '▶' : ' '}</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
            <div className="subpanel-footer">
              ↑/↓ Choisir · ←/→ Régler · ENTRÉE Basculer / Ouvrir · ÉCHAP Retour
            </div>
          </>
        )}

        {tab === 'remap' && (
          <>
            <div className="subpanel-title">
              <span>REMAPPING DES TOUCHES CLAVIER</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              {REMAP_ACTIONS.map((row, i) => (
                <div
                  key={row.action}
                  className={`qcm-option ${i === remapIdx ? 'active' : ''}`}
                  style={{ justifyContent: 'space-between' }}
                >
                  <span>
                    <span className="qcm-cursor">{i === remapIdx ? '▶' : ' '}</span>
                    {row.label}
                  </span>
                  <strong>
                    {waitingKey === row.action
                      ? '[APPUIE SUR UNE TOUCHE…]'
                      : settings.keyBindings[row.action].map(formatKeyCode).join(' / ')}
                  </strong>
                </div>
              ))}
              <div
                className={`qcm-option ${remapIdx === REMAP_ACTIONS.length ? 'active' : ''}`}
                style={{ marginTop: 8, color: '#c6282e' }}
              >
                <span className="qcm-cursor">
                  {remapIdx === REMAP_ACTIONS.length ? '▶' : ' '}
                </span>
                <span>Réinitialiser les touches par défaut</span>
              </div>
            </div>
            <div className="subpanel-footer">
              ↑/↓ Choisir · ENTRÉE Modifier · ÉCHAP Retour aux Options
            </div>
          </>
        )}

        {tab === 'quitter' && (
          <>
            <div className="subpanel-title">
              <span>QUITTER LA PARTIE ?</span>
              <span>[ÉCHAP]</span>
            </div>
            <div className="subpanel-body">
              <div style={{ marginBottom: 8 }}>Pense à SAUVER ta progression avant de partir !</div>
              {[
                'Continuer à jouer',
                "Retourner à l'écran titre",
                "Fermer l'application",
              ].map((lbl, i) => (
                <div key={i} className={`qcm-option ${i === quitIdx ? 'active' : ''}`}>
                  <span className="qcm-cursor">{i === quitIdx ? '▶' : ' '}</span>
                  <span>{lbl}</span>
                </div>
              ))}
            </div>
            <div className="subpanel-footer">↑/↓ Choisir · ENTRÉE Confirmer</div>
          </>
        )}
      </div>
    </div>
  );
};
