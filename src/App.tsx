import React, { useCallback, useEffect, useRef, useState } from 'react';
import { chiptune } from './audio/chiptune';
import { WORLD } from './data/worldData';
import { LoadedAssets, preloadAssets } from './engine/assets';
import { DEFAULT_SETTINGS, matchKeyAction } from './engine/input';
import {
  computeWorldIceSlidePath,
  detectZoneAt,
  dirDelta,
  findDoorAt,
  findWorldInteractableAhead,
  getZoneById,
  isDoorLocked,
  isWorldIceTile,
  isWorldTileWalkable,
} from './engine/movement';
import { renderWorldFrame, VIEWPORT_H, VIEWPORT_W } from './engine/renderer';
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
import { MapModal } from './ui/MapModal';
import { PauseMenu } from './ui/PauseMenu';
import { PuzzleModal } from './ui/PuzzleModal';
import { TitleScreen } from './ui/TitleScreen';

const INITIAL_TIME_SECONDS = 60 * 60;

export function createInitialGameState(): GameState {
  return {
    currentRoom: 'room1',
    playerX: WORLD.spawnX,
    playerY: WORLD.spawnY,
    playerDir: WORLD.spawnDir,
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
      text: "Aïe ! Le Portail m'a téléporté dans l'immense Usine du Père Noël… mais tout est gelé et silencieux !",
      nextNodeId: 'intro2',
    },
    intro2: {
      id: 'intro2',
      speaker: 'Nicolas',
      portrait: 'nicolas_shock',
      text: "Tous les lutins sont devenus des « légumes » en plein burn-out ! Je dois traverser les couloirs et les 8 zones de l'usine pour trouver la vraie solution avant la fin du chrono !",
      nextNodeId: 'intro3',
    },
    intro3: {
      id: 'intro3',
      speaker: 'Astuce Clavier & Carte',
      portrait: 'nicolas_happy',
      text: "ZQSD / Flèches pour marcher · ENTRÉE / ESPACE pour interagir · M (ou TAB) pour ouvrir la CARTE complète de l'usine avec ta position · ÉCHAP pour le Menu Pause.",
    },
  },
};

const STORAGE_SAVE_KEY = 'pole-nord-1996-world-save';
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
  const [mapOpen, setMapOpen] = useState(false);
  const [toast, setToast] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heldDirsRef = useRef<Direction[]>([]);
  const blockedDoorCooldownRef = useRef<number>(0);
  const uiBlockedRef = useRef<boolean>(false);
  uiBlockedRef.current = Boolean(activeDialogue || activePuzzle || pauseOpen || mapOpen);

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
    fromX: WORLD.spawnX,
    fromY: WORLD.spawnY,
    toX: WORLD.spawnX,
    toY: WORLD.spawnY,
    progress: 0,
    stepMs: 120,
    renderX: WORLD.spawnX,
    renderY: WORLD.spawnY,
    shockwaveStart: 0,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? '' : cur));
    }, 2600);
  }, []);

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
        const merged: GameSettings = {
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
      // Only load save if its coordinates belong to the 84x72 mega-world
      if (loadedSave?.state && loadedSave.state.playerY >= 20) {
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
    setMapOpen(false);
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
    setMapOpen(false);
    setActivePuzzle(null);
    setActiveDialogue(null);
    setScreen('playing');
    chiptune.startMusic(loaded.factorySaved ? 'joyful' : 'burnout');
    showToast('Partie chargée !');
  }, [savedSlot, showToast]);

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

  const handlePuzzleSolved = useCallback(
    (puzzle: PuzzleType) => {
      setActivePuzzle(null);
      if (puzzle === 'room1_digicode') {
        setGameState((prev) => ({
          ...prev,
          flags: { ...prev.flags, room1_door_open: true },
        }));
        showToast("Porte Nord vers l'Atelier Jouets ouverte !");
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
              text: "CLIC ! Tu récupères la CLÉ DU DORTOIR ! La porte blindée du couloir Ouest vers la Salle de Pause & Dortoir vient de s'ouvrir !",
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
              text: "RÉVÉLATION : Les lutins n'ont aucune maladie physique — leur magie s'est vidée parce qu'ils ne voient jamais la joie des enfants ! (Preuve #3 ajoutée & couloir Est vers l'Infirmerie ouvert !)",
            },
          },
        });
      } else if (puzzle === 'room5_prescription') {
        setGameState((prev) => ({
          ...prev,
          flags: { ...prev.flags, room5_door_open: true },
        }));
        showToast('Couloir Est vers le Hangar de Randolf ouvert !');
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
              text: 'Les 5 fusibles sont au VERT ! La grande porte de garage Nord vers le Quai Polaire Extérieur vient de se dégeler !',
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
              text: "BOOOOM-TING !! Une vague dorée traverse toute la méga-usine ! Les Quotas 1996 sont abolis et TOUS les lutins sont reboostés d'un coup en énergie pour Noël !",
              nextNodeId: 'wave2',
            },
            wave2: {
              id: 'wave2',
              speaker: 'Monsieur Noël',
              portrait: 'monsieur_noel',
              text: "La passerelle Express Sud vient de s'ouvrir ! Balade-toi librement dans toute l'usine illuminée (touche M pour la carte) jusqu'au Portail doré en Zone 1 !",
            },
          },
        });
      }
    },
    [showToast]
  );

  // Countdown timer
  useEffect(() => {
    if (screen !== 'playing' || pauseOpen || mapOpen || activePuzzle || gameState.factorySaved) {
      return;
    }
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
  }, [screen, pauseOpen, mapOpen, activePuzzle, gameState.factorySaved, settings.relaxedTimer]);

  // Clear held direction keys whenever a modal/dialogue/pause/map opens so Nicolas stops cleanly
  useEffect(() => {
    if (activeDialogue || activePuzzle || pauseOpen || mapOpen || screen !== 'playing') {
      heldDirsRef.current = [];
    }
  }, [activeDialogue, activePuzzle, pauseOpen, mapOpen, screen]);

  const openLockedDoorPrompt = useCallback((door: NonNullable<ReturnType<typeof findDoorAt>>) => {
    heldDirsRef.current = [];
    chiptune.sfxError();
    setActiveDialogue({
      nodeId: 'locked',
      tree: {
        locked: {
          id: 'locked',
          speaker: door.label,
          text: door.lockedMessage,
          choices: door.lockedPuzzle
            ? [
                { label: 'Ouvrir le panneau de déverrouillage', openPuzzle: door.lockedPuzzle },
                { label: 'Reculer' },
              ]
            : undefined,
        },
      },
    });
  }, []);

  // Overworld keyboard tracker: silky-smooth continuous held-key walking (zero OS repeat stutter!)
  useEffect(() => {
    if (screen !== 'playing' || activeDialogue || activePuzzle || pauseOpen || mapOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (!action) return;
      e.preventDefault();

      if (action === 'map') {
        if (!e.repeat) {
          heldDirsRef.current = [];
          chiptune.sfxConfirm();
          setMapOpen(true);
        }
        return;
      }

      if (action === 'cancel') {
        if (!e.repeat) {
          heldDirsRef.current = [];
          chiptune.sfxConfirm();
          setPauseOpen(true);
        }
        return;
      }

      if (action === 'confirm') {
        if (e.repeat || animRef.current.moving) return;
        const cur = stateRef.current;
        const target = findWorldInteractableAhead(
          WORLD,
          cur,
          cur.playerX,
          cur.playerY,
          cur.playerDir
        );
        if (!target) return;
        heldDirsRef.current = [];
        chiptune.sfxConfirm();
        if (target.type === 'npc' && target.npc) {
          const d = target.npc.getDialogue(cur);
          setActiveDialogue({ tree: d.tree, nodeId: d.startId });
        } else if (target.type === 'hotspot' && target.hotspot) {
          const d = target.hotspot.onInteract(cur);
          setActiveDialogue({ tree: d.tree, nodeId: d.startId });
        } else if (target.type === 'door' && target.door) {
          openLockedDoorPrompt(target.door);
        }
        return;
      }

      // Direction key held: track in live stack (most recently pressed wins, zero OS repeat jitter!)
      const dir = action as Direction;
      if (!heldDirsRef.current.includes(dir)) {
        heldDirsRef.current = [...heldDirsRef.current, dir];
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const action = matchKeyAction(e, settings.keyBindings);
      if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
        heldDirsRef.current = heldDirsRef.current.filter((d) => d !== action);
      }
    };

    const onBlur = () => {
      heldDirsRef.current = [];
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [screen, activeDialogue, activePuzzle, pauseOpen, mapOpen, settings.keyBindings, openLockedDoorPrompt]);

  // Smooth scrolling Canvas 2D Loop + Continuous Seamless Tile-Chaining Movement!
  useEffect(() => {
    if (screen !== 'playing' || !assets) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tryStartStep = (
      fromX: number,
      fromY: number,
      dir: Direction,
      now: number,
      carryProgress = 0
    ): boolean => {
      const cur = stateRef.current;
      const { dx, dy } = dirDelta(dir);
      const nx = fromX + dx;
      const ny = fromY + dy;

      if (cur.playerDir !== dir) {
        stateRef.current = { ...cur, playerDir: dir };
        setGameState((prev) => (prev.playerDir === dir ? prev : { ...prev, playerDir: dir }));
      }

      const doorAhead = findDoorAt(WORLD, nx, ny);
      if (doorAhead && isDoorLocked(doorAhead, cur.flags)) {
        if (now - blockedDoorCooldownRef.current > 350) {
          blockedDoorCooldownRef.current = now;
          openLockedDoorPrompt(doorAhead);
        }
        return false;
      }

      if (!isWorldTileWalkable(WORLD, cur.flags, nx, ny)) {
        return false;
      }

      const anim = animRef.current;
      if (isWorldIceTile(WORLD, nx, ny)) {
        const slidePath = computeWorldIceSlidePath(WORLD, cur.flags, fromX, fromY, dir);
        if (slidePath.length > 0) {
          chiptune.sfxIceSlide();
          anim.moving = true;
          anim.path = slidePath;
          anim.fromX = fromX;
          anim.fromY = fromY;
          anim.toX = slidePath[0].x;
          anim.toY = slidePath[0].y;
          anim.progress = Math.min(0.45, carryProgress);
          anim.stepMs = 68;
          return true;
        }
        return false;
      }

      chiptune.sfxStep();
      anim.moving = true;
      anim.path = [{ x: nx, y: ny }];
      anim.fromX = fromX;
      anim.fromY = fromY;
      anim.toX = nx;
      anim.toY = ny;
      anim.progress = Math.min(0.45, carryProgress);
      anim.stepMs = 115;
      return true;
    };

    const loop = (now: number) => {
      const dt = Math.min(50, now - lastTs);
      lastTs = now;

      const anim = animRef.current;
      const cur = stateRef.current;

      // Start stepping immediately when a direction key is held down!
      if (!anim.moving && !uiBlockedRef.current && heldDirsRef.current.length > 0) {
        const nextDir = heldDirsRef.current[heldDirsRef.current.length - 1];
        tryStartStep(cur.playerX, cur.playerY, nextDir, now, 0);
      }

      if (anim.moving && anim.path.length > 0) {
        anim.progress += dt / anim.stepMs;
        if (anim.progress >= 1) {
          const remainder = anim.progress - 1;
          const arrived = anim.path.shift()!;
          anim.fromX = arrived.x;
          anim.fromY = arrived.y;
          anim.renderX = arrived.x;
          anim.renderY = arrived.y;
          anim.progress = 0;

          if (anim.path.length > 0) {
            anim.toX = anim.path[0].x;
            anim.toY = anim.path[0].y;
            anim.progress = Math.min(0.45, remainder);
          } else {
            anim.moving = false;
            const zone = detectZoneAt(WORLD, arrived.x, arrived.y);
            const updatedState: GameState = {
              ...cur,
              playerX: arrived.x,
              playerY: arrived.y,
              currentRoom: zone ? zone.id : cur.currentRoom,
              visitedRooms:
                zone && !cur.visitedRooms.includes(zone.id)
                  ? [...cur.visitedRooms, zone.id]
                  : cur.visitedRooms,
            };
            stateRef.current = updatedState;
            setGameState(updatedState);

            // Auto-pickup Clé du Monte-Charge when sliding onto (69, 16) on Zone 7's ice lake!
            if (
              arrived.x === 69 &&
              arrived.y === 16 &&
              !updatedState.inventory.includes('item_elevator_key')
            ) {
              heldDirsRef.current = [];
              const hs = WORLD.hotspots.find((h) => h.id === 'hs_ice_key');
              if (hs) {
                const d = hs.onInteract(updatedState);
                setActiveDialogue({ tree: d.tree, nodeId: d.startId });
              }
            } else if (!uiBlockedRef.current && heldDirsRef.current.length > 0) {
              // Seamlessly chain straight into the next tile with zero stutter!
              const nextDir = heldDirsRef.current[heldDirsRef.current.length - 1];
              tryStartStep(arrived.x, arrived.y, nextDir, now, remainder);
            }
          }
        }
        if (anim.moving) {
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
        renderWorldFrame({
          ctx,
          world: WORLD,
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
  }, [screen, assets, openLockedDoorPrompt]);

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

  const liveZone =
    detectZoneAt(WORLD, gameState.playerX, gameState.playerY) ??
    getZoneById(WORLD, gameState.currentRoom);
  const hudLocationLabel = detectZoneAt(WORLD, gameState.playerX, gameState.playerY)
    ? liveZone.name
    : `Couloir · près de ${liveZone.shortName}`;

  return (
    <main className="app-frame">
      <section className="console-viewport" aria-label="Écran de jeu Pôle Nord 1996">
        {screen === 'playing' && (
          <HudBar
            roomName={hudLocationLabel}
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
              <canvas
                ref={canvasRef}
                width={VIEWPORT_W}
                height={VIEWPORT_H}
                className="game-canvas"
              />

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

              {mapOpen && (
                <MapModal
                  world={WORLD}
                  state={gameState}
                  settings={settings}
                  onClose={() => setMapOpen(false)}
                />
              )}

              {pauseOpen && (
                <PauseMenu
                  state={gameState}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onSave={handleSave}
                  onOpenMap={() => {
                    setPauseOpen(false);
                    setMapOpen(true);
                  }}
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
          <span>ZQSD/↑↓←→ : BOUGER</span>
          <span>ENTRÉE/ESPACE : A</span>
          <span>M : CARTE USINE</span>
          <span>ÉCHAP : PAUSE</span>
        </footer>
      </section>
    </main>
  );
};
