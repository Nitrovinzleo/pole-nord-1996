import React, { useCallback, useEffect, useRef, useState } from 'react';
import { chiptune } from './audio/chiptune';
import { ROOMS } from './data/rooms';
import { LoadedAssets, preloadAssets } from './engine/assets';
import { DEFAULT_SETTINGS, matchKeyAction } from './engine/input';
import {
  computeIceSlidePath,
  dirDelta,
  findExitAt,
  findInteractableAhead,
  isIceTile,
  isTileWalkable,
} from './engine/movement';
import { renderGameFrame } from './engine/renderer';
import {
  DialogueChoice,
  DialogueTree,
  Direction,
  GameSettings,
  GameState,
  PuzzleType,
} from './engine/types';
import { DialogueBox } from './ui/DialogueBox';
import { EndingScreen } from './ui/EndingScreen';
import { HudBar } from './ui/HudBar';
import { PauseMenu } from './ui/PauseMenu';
import { PuzzleModal } from './ui/PuzzleModal';
import { TitleScreen } from './ui/TitleScreen';

const INITIAL_TIME_SECONDS = 60 * 60; // 60 minutes before Christmas

export function createInitialGameState(): GameState {
  return {
    currentRoom: 'room1',
    playerX: ROOMS.room1.spawnX,
    playerY: ROOMS.room1.spawnY,
    playerDir: ROOMS.room1.spawnDir,
    inventory: [],
    clues: [],
    flags: {},
    visitedRooms: ['room1'],
    remainingSeconds: INITIAL_TIME_SECONDS,
    qcmCorrectCount: 0,
    qcmTotalCount: 0,
    factorySaved: false,
    gameWon: false,
    gameOver: false,
  };
}

const INTRO_DIALOGUE: { tree: DialogueTree; startId: string } = {
  startId: 'intro1',
  tree: {
    intro1: {
      id: 'intro1',
      speaker: 'Nicolas',
      portrait: 'nicolas_shock',
      text: "Aïe ! Le Portail m'a téléporté dans l'Usine du Père Noël… mais tout est gelé et silencieux !",
      nextNodeId: 'intro2',
    },
    intro2: {
      id: 'intro2',
      speaker: 'Nicolas',
      portrait: 'nicolas_shock',
      text: "Regarde le chronomètre avant Noël ! Tous les lutins sont épuisés et devenus des « légumes »… Je dois trouver la vraie solution tout seul pour tous les rebooster !",
      nextNodeId: 'intro3',
    },
    intro3: {
      id: 'intro3',
      speaker: 'Astuce Clavier',
      portrait: 'nicolas_happy',
      text: "Déplace-toi avec ZQSD ou les Flèches, appuie sur ENTRÉE / ESPACE devant ce qui brille ou devant un personnage, et sur ÉCHAP pour le Menu Pause (SAC, CARNET, PLAN, SAUVER, OPTIONS).",
    },
  },
};

const STORAGE_SAVE_KEY = 'pole-nord-1996-save';
const STORAGE_SETTINGS_KEY = 'pole-nord-1996-settings';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<'loading' | 'title' | 'playing' | 'ending'>('loading');
  const [assets, setAssets] = useState<LoadedAssets | null>(null);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [savedSlot, setSavedSlot] = useState<{ savedAt: string; state: GameState } | null>(null);

  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;

  const [activeDialogue, setActiveDialogue] = useState<{
    tree: DialogueTree;
    nodeId: string;
  } | null>(null);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleType | null>(null);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [toast, setToast] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<{
    moving: boolean;
    path: Array<{ x: number; y: number }>;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    progress: number;
    stepMs: number;
    renderX: number;
    renderY: number;
    shockwaveStart: number;
  }>({
    moving: false,
    path: [],
    fromX: ROOMS.room1.spawnX,
    fromY: ROOMS.room1.spawnY,
    toX: ROOMS.room1.spawnX,
    toY: ROOMS.room1.spawnY,
    progress: 0,
    stepMs: 145,
    renderX: ROOMS.room1.spawnX,
    renderY: ROOMS.room1.spawnY,
    shockwaveStart: 0,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? '' : cur));
    }, 2400);
  }, []);

  // Load assets, settings & save on boot
  useEffect(() => {
    let mounted = true;
    async function init() {
      const [loadedAssets, loadedSettings, loadedSave] = await Promise.all([
        preloadAssets(),
        window.poleNordApi
          ? window.poleNordApi.loadSettings()
          : Promise.resolve(
              (() => {
                try {
                  const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
                  return raw ? (JSON.parse(raw) as GameSettings) : null;
                } catch {
                  return null;
                }
              })()
            ),
        window.poleNordApi
          ? window.poleNordApi.loadGame()
          : Promise.resolve(
              (() => {
                try {
                  const raw = localStorage.getItem(STORAGE_SAVE_KEY);
                  return raw ? (JSON.parse(raw) as { savedAt: string; state: GameState }) : null;
                } catch {
                  return null;
                }
              })()
            ),
      ]);

      if (!mounted) return;
      setAssets(loadedAssets);
      if (loadedSettings) {
        const merged = {
          ...DEFAULT_SETTINGS,
          ...loadedSettings,
          keyBindings: {
            ...DEFAULT_SETTINGS.keyBindings,
            ...(loadedSettings.keyBindings || {}),
          },
        };
        setSettings(merged);
        chiptune.updateSettings(merged);
      }
      if (loadedSave && loadedSave.state) {
        setSavedSlot(loadedSave);
      }
      setScreen('title');
    }
    init();
    return () => {
      mounted = false;
      chiptune.stopMusic();
    };
  }, []);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    chiptune.updateSettings(next);
    if (window.poleNordApi) {
      window.poleNordApi.saveSettings(next).catch(() => {});
    } else {
      try {
        localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(next));
      } catch {}
    }
  }, []);

  const handleSave = useCallback(async () => {
    const cur = stateRef.current;
    if (window.poleNordApi) {
      const res = await window.poleNordApi.saveGame(cur);
      setSavedSlot({ savedAt: res.savedAt, state: cur });
    } else {
      const savedAt = new Date().toISOString();
      const payload = { savedAt, state: cur };
      localStorage.setItem(STORAGE_SAVE_KEY, JSON.stringify(payload));
      setSavedSlot(payload);
    }
    chiptune.sfxUnlock();
    setPauseOpen(false);
    showToast('★ NICOLAS a sauvegardé sa partie !');
  }, [showToast]);

  const startNewGame = useCallback(() => {
    const fresh = createInitialGameState();
    setGameState(fresh);
    animRef.current.renderX = fresh.playerX;
    animRef.current.renderY = fresh.playerY;
    animRef.current.moving = false;
    animRef.current.path = [];
    setPauseOpen(false);
    setActivePuzzle(null);
    setScreen('playing');
    chiptune.startMusic('burnout');
    setActiveDialogue({ tree: INTRO_DIALOGUE.tree, nodeId: INTRO_DIALOGUE.startId });
  }, []);

  const continueSavedGame = useCallback(() => {
    if (!savedSlot) return;
    const loaded = savedSlot.state;
    setGameState(loaded);
    animRef.current.renderX = loaded.playerX;
    animRef.current.renderY = loaded.playerY;
    animRef.current.moving = false;
    animRef.current.path = [];
    setPauseOpen(false);
    setActivePuzzle(null);
    setActiveDialogue(null);
    setScreen('playing');
    chiptune.startMusic(loaded.factorySaved ? 'joyful' : 'burnout');
    showToast('Partie chargée !');
  }, [savedSlot, showToast]);

  // Apply side-effects of dialogue nodes & choices
  const applyEffects = useCallback(
    (effects: {
      giveItem?: string;
      giveClue?: string;
      setFlag?: string;
      openPuzzle?: PuzzleType;
      triggerShockwave?: boolean;
      triggerVictory?: boolean;
    }) => {
      if (effects.giveItem || effects.giveClue || effects.setFlag || effects.triggerVictory) {
        setGameState((prev) => {
          const nextInv =
            effects.giveItem && !prev.inventory.includes(effects.giveItem)
              ? [...prev.inventory, effects.giveItem]
              : prev.inventory;
          const nextClues =
            effects.giveClue && !prev.clues.includes(effects.giveClue)
              ? [...prev.clues, effects.giveClue]
              : prev.clues;
          const nextFlags = effects.setFlag
            ? { ...prev.flags, [effects.setFlag]: true }
            : prev.flags;

          return {
            ...prev,
            inventory: nextInv,
            clues: nextClues,
            flags: nextFlags,
            gameWon: effects.triggerVictory ? true : prev.gameWon,
          };
        });
        if (effects.giveItem || effects.giveClue) {
          chiptune.sfxUnlock();
        }
      }
      if (effects.triggerShockwave) {
        animRef.current.shockwaveStart = performance.now();
        chiptune.sfxShockwave();
      }
      if (effects.openPuzzle) {
        setActiveDialogue(null);
        setActivePuzzle(effects.openPuzzle);
      }
      if (effects.triggerVictory) {
        setActiveDialogue(null);
        setScreen('ending');
      }
    },
    []
  );

  // Puzzle resolution handler
  const handlePuzzleSolved = useCallback(
    (puzzle: PuzzleType) => {
      setActivePuzzle(null);
      if (puzzle === 'room1_digicode') {
        setGameState((prev) => ({
          ...prev,
          flags: { ...prev.flags, room1_door_open: true },
        }));
        showToast('Porte vers la Salle 2 déverrouillée !');
      } else if (puzzle === 'room2_locker') {
        setGameState((prev) => ({
          ...prev,
          inventory: prev.inventory.includes('item_dorm_key')
            ? prev.inventory
            : [...prev.inventory, 'item_dorm_key'],
          flags: { ...prev.flags, room2_door_open: true },
        }));
        setActiveDialogue({
          nodeId: 'ok',
          tree: {
            ok: {
              id: 'ok',
              speaker: "Casier d'Edgar",
              portrait: 'nicolas_happy',
              text: "CLIC ! Le casier s'ouvre ! Tu récupères la CLÉ DU DORTOIR — la porte tout en haut vers la Salle 3 est déverrouillée !",
            },
          },
        });
      } else if (puzzle === 'room4_hr_pc') {
        setGameState((prev) => ({
          ...prev,
          clues: prev.clues.includes('clue_medical_file')
            ? prev.clues
            : [...prev.clues, 'clue_medical_file'],
          flags: { ...prev.flags, room4_door_open: true },
        }));
        setActiveDialogue({
          nodeId: 'ok',
          tree: {
            ok: {
              id: 'ok',
              speaker: 'Dossier Médical Secret (Débloqué !)',
              portrait: 'nicolas_shock',
              text: "RÉVÉLATION : Les lutins n'ont aucune maladie physique — leur batterie de magie s'est vidée parce qu'ils ne voient jamais la joie des enfants ! (Preuve #3 ajoutée & Sas Nord vers l'Infirmerie ouvert !)",
            },
          },
        });
      } else if (puzzle === 'room5_prescription') {
        setGameState((prev) => ({
          ...prev,
          flags: { ...prev.flags, room5_door_open: true },
        }));
        showToast('Sas vers le Hangar de Randolf (Salle 6) ouvert !');
      } else if (puzzle === 'room6_fuses') {
        setGameState((prev) => ({
          ...prev,
          flags: { ...prev.flags, room6_door_open: true },
        }));
        setActiveDialogue({
          nodeId: 'ok',
          tree: {
            ok: {
              id: 'ok',
              speaker: 'Dégivrage Activé !',
              portrait: 'nicolas_happy',
              text: "Les 5 fusibles sont au VERT ! La glace fond sur la grande porte de garage vers le Quai Polaire Extérieur (Salle 7) !",
            },
          },
        });
      } else if (puzzle === 'room8_terminal') {
        animRef.current.shockwaveStart = performance.now();
        chiptune.startMusic('joyful');
        setGameState((prev) => ({
          ...prev,
          factorySaved: true,
          flags: { ...prev.flags, factory_reboosted: true },
        }));
        setActiveDialogue({
          nodeId: 'wave1',
          tree: {
            wave1: {
              id: 'wave1',
              speaker: 'ONDE DU FLOCON MAGIQUE !!',
              portrait: 'nicolas_happy',
              text: "BOOOOM-TING !! Une vague dorée traverse les 8 salles ! Les Quotas 1996 sont abolis et TOUS les lutins de l'usine sont reboostés d'un coup en énergie pour Noël !",
              nextNodeId: 'wave2',
            },
            wave2: {
              id: 'wave2',
              speaker: 'Monsieur Noël',
              portrait: 'monsieur_noel',
              text: "Écoute la musique qui reprend ! Tu peux maintenant retraverser librement toute l'usine pour admirer les lutins souriants et franchir le Portail doré en Salle 1 !",
            },
          },
        });
      }
    },
    [showToast]
  );

  // Countdown timer before Christmas
  useEffect(() => {
    if (screen !== 'playing' || pauseOpen || activePuzzle || gameState.factorySaved) return;
    const id = window.setInterval(() => {
      setGameState((prev) => {
        if (prev.factorySaved || prev.gameWon || prev.gameOver) return prev;
        const nextSec = Math.max(0, prev.remainingSeconds - 1);
        if (nextSec === 0 && !settings.relaxedTimer) {
          setScreen('ending');
          return { ...prev, remainingSeconds: 0, gameOver: true };
        }
        return { ...prev, remainingSeconds: nextSec };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, pauseOpen, activePuzzle, gameState.factorySaved, settings.relaxedTimer]);

  // Overworld keyboard navigation & interaction (100% keyboard-only!)
  useEffect(() => {
    if (screen !== 'playing' || activeDialogue || activePuzzle || pauseOpen) return;

    const triggerTileTransition = (nx: number, ny: number) => {
      const cur = stateRef.current;
      const room = ROOMS[cur.currentRoom];
      const exit = findExitAt(room, nx, ny);
      if (!exit) return;

      if (exit.requiredFlag && !cur.flags[exit.requiredFlag]) {
        chiptune.sfxError();
        setActiveDialogue({
          nodeId: 'locked',
          tree: {
            locked: {
              id: 'locked',
              speaker: 'Porte Verrouillée',
              text: exit.lockedMessage || 'Cette porte est verrouillée.',
              choices: exit.lockedPuzzle
                ? [
                    { label: 'Ouvrir le panneau de déverrouillage', openPuzzle: exit.lockedPuzzle },
                    { label: 'Reculer' },
                  ]
                : undefined,
            },
          },
        });
        return;
      }

      chiptune.sfxStep();
      const target = ROOMS[exit.targetRoom];
      animRef.current.moving = false;
      animRef.current.path = [];
      animRef.current.renderX = exit.targetX;
      animRef.current.renderY = exit.targetY;
      setGameState((prev) => ({
        ...prev,
        currentRoom: target.id,
        playerX: exit.targetX,
        playerY: exit.targetY,
        playerDir: exit.targetDir,
        visitedRooms: prev.visitedRooms.includes(target.id)
          ? prev.visitedRooms
          : [...prev.visitedRooms, target.id],
      }));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (!action) return;
      e.preventDefault();

      if (action === 'cancel') {
        chiptune.sfxConfirm();
        setPauseOpen(true);
        return;
      }

      if (animRef.current.moving) return;

      const cur = stateRef.current;
      const room = ROOMS[cur.currentRoom];

      if (action === 'confirm') {
        const target = findInteractableAhead(room, cur.playerX, cur.playerY, cur.playerDir, cur);
        if (!target) return;
        chiptune.sfxConfirm();
        if (target.type === 'npc' && target.npc) {
          const d = target.npc.getDialogue(cur);
          setActiveDialogue({ tree: d.tree, nodeId: d.startId });
        } else if (target.type === 'hotspot' && target.hotspot) {
          const d = target.hotspot.onInteract(cur);
          setActiveDialogue({ tree: d.tree, nodeId: d.startId });
        } else if (target.type === 'exit' && target.exit) {
          triggerTileTransition(target.exit.x, target.exit.y);
        }
        return;
      }

      const dir = action as Direction;
      const { dx, dy } = dirDelta(dir);
      const nx = cur.playerX + dx;
      const ny = cur.playerY + dy;

      // Always turn Nicolas to face pressed direction
      setGameState((prev) => (prev.playerDir === dir ? prev : { ...prev, playerDir: dir }));

      // Check exit even if exit is on border wall
      const exitAhead = findExitAt(room, nx, ny);
      if (exitAhead && exitAhead.requiredFlag && !cur.flags[exitAhead.requiredFlag]) {
        triggerTileTransition(nx, ny);
        return;
      }

      if (!isTileWalkable(room, nx, ny)) {
        return;
      }

      // Ice-sliding physics in Room 7!
      if (isIceTile(room, nx, ny)) {
        const slidePath = computeIceSlidePath(room, cur.playerX, cur.playerY, dir);
        if (slidePath.length > 0) {
          chiptune.sfxIceSlide();
          animRef.current.moving = true;
          animRef.current.path = slidePath;
          animRef.current.fromX = cur.playerX;
          animRef.current.fromY = cur.playerY;
          animRef.current.toX = slidePath[0].x;
          animRef.current.toY = slidePath[0].y;
          animRef.current.progress = 0;
          animRef.current.stepMs = 75; // slick brisk ice slide!
        }
        return;
      }

      // Normal 1-tile step
      chiptune.sfxStep();
      animRef.current.moving = true;
      animRef.current.path = [{ x: nx, y: ny }];
      animRef.current.fromX = cur.playerX;
      animRef.current.fromY = cur.playerY;
      animRef.current.toX = nx;
      animRef.current.toY = ny;
      animRef.current.progress = 0;
      animRef.current.stepMs = 135;
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, activeDialogue, activePuzzle, pauseOpen, settings.keyBindings]);

  // Main Canvas 2D Render & Movement Interpolation Loop
  useEffect(() => {
    if (screen !== 'playing' || !assets) return;
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(50, now - lastTs);
      lastTs = now;

      const anim = animRef.current;
      const cur = stateRef.current;
      const room = ROOMS[cur.currentRoom];

      if (anim.moving && anim.path.length > 0) {
        anim.progress += dt / anim.stepMs;
        if (anim.progress >= 1) {
          const arrived = anim.path.shift()!;
          anim.fromX = arrived.x;
          anim.fromY = arrived.y;
          anim.renderX = arrived.x;
          anim.renderY = arrived.y;
          anim.progress = 0;

          if (anim.path.length > 0) {
            anim.toX = anim.path[0].x;
            anim.toY = anim.path[0].y;
          } else {
            anim.moving = false;
            // Commit final player position & check room exits / Room 7 ice key auto-pickup!
            const exit = findExitAt(room, arrived.x, arrived.y);
            if (exit && (!exit.requiredFlag || cur.flags[exit.requiredFlag])) {
              const target = ROOMS[exit.targetRoom];
              anim.renderX = exit.targetX;
              anim.renderY = exit.targetY;
              setGameState((prev) => ({
                ...prev,
                currentRoom: target.id,
                playerX: exit.targetX,
                playerY: exit.targetY,
                playerDir: exit.targetDir,
                visitedRooms: prev.visitedRooms.includes(target.id)
                  ? prev.visitedRooms
                  : [...prev.visitedRooms, target.id],
              }));
            } else {
              setGameState((prev) => ({
                ...prev,
                playerX: arrived.x,
                playerY: arrived.y,
              }));
              // Auto-trigger ice key pickup when sliding onto (8, 11) in Room 7!
              if (
                cur.currentRoom === 'room7' &&
                arrived.x === 8 &&
                arrived.y === 11 &&
                !cur.inventory.includes('item_elevator_key')
              ) {
                const hs = room.hotspots.find((h) => h.id === 'hs_ice_key');
                if (hs) {
                  const d = hs.onInteract(cur);
                  setActiveDialogue({ tree: d.tree, nodeId: d.startId });
                }
              }
            }
          }
        } else {
          anim.renderX = anim.fromX + (anim.toX - anim.fromX) * anim.progress;
          anim.renderY = anim.fromY + (anim.toY - anim.fromY) * anim.progress;
        }
      } else {
        anim.renderX = cur.playerX;
        anim.renderY = cur.playerY;
      }

      const shockwaveProgress =
        anim.shockwaveStart > 0 ? Math.min(1, (now - anim.shockwaveStart) / 1400) : 0;
      if (shockwaveProgress >= 1) anim.shockwaveStart = 0;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        renderGameFrame({
          ctx,
          room: ROOMS[stateRef.current.currentRoom],
          assets,
          state: stateRef.current,
          renderX: anim.renderX,
          renderY: anim.renderY,
          playerDir: stateRef.current.playerDir,
          isMoving: anim.moving,
          timeMs: now,
          shockwaveProgress,
        });
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [screen, assets]);

  const currentNode = activeDialogue ? activeDialogue.tree[activeDialogue.nodeId] : null;

  const handleDialogueAdvance = useCallback(() => {
    if (!activeDialogue || !currentNode) return;
    applyEffects({
      giveItem: currentNode.giveItem,
      giveClue: currentNode.giveClue,
      setFlag: currentNode.setFlag,
      openPuzzle: currentNode.openPuzzle,
      triggerShockwave: currentNode.triggerShockwave,
      triggerVictory: currentNode.triggerVictory,
    });
    if (currentNode.openPuzzle || currentNode.triggerVictory) return;
    if (currentNode.nextNodeId && activeDialogue.tree[currentNode.nextNodeId]) {
      setActiveDialogue({ ...activeDialogue, nodeId: currentNode.nextNodeId });
    } else {
      setActiveDialogue(null);
    }
  }, [activeDialogue, currentNode, applyEffects]);

  const handleSelectChoice = useCallback(
    (choice: DialogueChoice) => {
      if (!activeDialogue) return;
      if (choice.isOptimal !== undefined) {
        setGameState((prev) => ({
          ...prev,
          qcmTotalCount: prev.qcmTotalCount + 1,
          qcmCorrectCount: prev.qcmCorrectCount + (choice.isOptimal ? 1 : 0),
        }));
      }
      applyEffects({
        giveItem: choice.giveItem,
        giveClue: choice.giveClue,
        setFlag: choice.setFlag,
        openPuzzle: choice.openPuzzle,
        triggerVictory: choice.triggerEnding,
      });
      if (choice.openPuzzle || choice.triggerEnding) return;
      if (choice.nextNodeId && activeDialogue.tree[choice.nextNodeId]) {
        setActiveDialogue({ ...activeDialogue, nodeId: choice.nextNodeId });
      } else {
        setActiveDialogue(null);
      }
    },
    [activeDialogue, applyEffects]
  );

  const currentRoomDef = ROOMS[gameState.currentRoom];

  return (
    <main className="app-frame">
      <section className="console-viewport" aria-label="Écran de jeu Pôle Nord 1996">
        {screen === 'playing' && (
          <HudBar
            roomName={currentRoomDef.name}
            remainingSeconds={gameState.remainingSeconds}
            factorySaved={gameState.factorySaved}
            relaxedTimer={settings.relaxedTimer}
          />
        )}

        <div className="canvas-stage">
          {screen === 'loading' && (
            <div className="title-screen" style={{ justifyContent: 'center' }}>
              <div className="title-logo">CHARGEMENT 1996…</div>
            </div>
          )}

          {screen === 'title' && (
            <TitleScreen
              hasSave={Boolean(savedSlot)}
              savedAt={savedSlot?.savedAt}
              settings={settings}
              onNewGame={startNewGame}
              onContinue={continueSavedGame}
            />
          )}

          {screen === 'playing' && (
            <>
              <canvas ref={canvasRef} width={512} height={512} className="game-canvas" />

              {toast && <div className="gb-box toast-banner">{toast}</div>}

              {currentNode && assets && (
                <DialogueBox
                  node={currentNode}
                  portraits={assets.portraits}
                  settings={settings}
                  onAdvance={handleDialogueAdvance}
                  onSelectChoice={handleSelectChoice}
                />
              )}

              {activePuzzle && (
                <PuzzleModal
                  puzzle={activePuzzle}
                  settings={settings}
                  onSolved={handlePuzzleSolved}
                  onClose={() => setActivePuzzle(null)}
                />
              )}

              {pauseOpen && (
                <PauseMenu
                  state={gameState}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onSave={handleSave}
                  onClose={() => setPauseOpen(false)}
                  onReturnTitle={() => {
                    chiptune.stopMusic();
                    setPauseOpen(false);
                    setScreen('title');
                  }}
                  onQuitApp={() => {
                    if (window.poleNordApi) window.poleNordApi.quitApp();
                    else {
                      chiptune.stopMusic();
                      setPauseOpen(false);
                      setScreen('title');
                    }
                  }}
                />
              )}
            </>
          )}

          {screen === 'ending' && (
            <EndingScreen
              state={gameState}
              settings={settings}
              onRestart={() => {
                chiptune.stopMusic();
                setScreen('title');
              }}
            />
          )}
        </div>

        <footer className="footer-controls">
          <span>ZQSD / ↑↓←→ : BOUGER</span>
          <span>ENTRÉE / ESPACE : INTERAGIR (A)</span>
          <span>ÉCHAP : PAUSE / RETOUR (B)</span>
        </footer>
      </section>
    </main>
  );
};
