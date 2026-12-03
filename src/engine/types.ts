export type Direction = 'down' | 'up' | 'left' | 'right';

export type RoomId =
  | 'room1'
  | 'room2'
  | 'room3'
  | 'room4'
  | 'room5'
  | 'room6'
  | 'room7'
  | 'room8';

export type TextSpeed = 'slow' | 'normal' | 'fast';

export type KeyAction = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel' | 'map';

export interface KeyBindings {
  up: string[];
  down: string[];
  left: string[];
  right: string[];
  confirm: string[];
  cancel: string[];
  map: string[];
}

export interface GameSettings {
  musicVolume: number; // 0..100
  sfxVolume: number; // 0..100
  muted: boolean;
  textSpeed: TextSpeed;
  relaxedTimer: boolean;
  keyBindings: KeyBindings;
}

export interface ItemDef {
  id: string;
  name: string;
  category: 'item' | 'clue';
  roomFound: string;
  description: string;
}

export interface DialogueChoice {
  label: string;
  nextNodeId?: string;
  conditionFlag?: string;
  requiresItem?: string;
  giveItem?: string;
  giveClue?: string;
  setFlag?: string;
  openPuzzle?: PuzzleType;
  triggerEnding?: boolean;
  isOptimal?: boolean;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  portrait?: string;
  text: string;
  choices?: DialogueChoice[];
  nextNodeId?: string;
  giveItem?: string;
  giveClue?: string;
  setFlag?: string;
  openPuzzle?: PuzzleType;
  triggerShockwave?: boolean;
  triggerVictory?: boolean;
}

export type DialogueTree = Record<string, DialogueNode | undefined>;

export type PuzzleType =
  | 'room1_digicode'
  | 'room2_locker'
  | 'room4_hr_pc'
  | 'room5_prescription'
  | 'room6_fuses'
  | 'room8_terminal';

export interface RoomNpc {
  id: string;
  name: string;
  zoneId: RoomId;
  x: number; // 0..83 world grid coordinate
  y: number; // 0..71 world grid coordinate
  sprite: string;
  spriteSaved?: string;
  scale?: number;
  solid?: boolean;
  getDialogue: (state: GameState) => { tree: DialogueTree; startId: string };
}

export interface RoomHotspot {
  id: string;
  zoneId: RoomId;
  label: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  sparkle?: boolean;
  sparkleCondition?: (state: GameState) => boolean;
  /** When returns false, the hotspot is completely gone (no sparkle, no !, no interaction) */
  isActive?: (state: GameState) => boolean;
  onInteract: (state: GameState) => { tree: DialogueTree; startId: string };
}

export interface WorldDoor {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'horizontal' | 'vertical';
  requiredFlag: string;
  lockedMessage: string;
  lockedPuzzle?: PuzzleType;
}

export interface ZoneRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ZoneDef {
  id: RoomId;
  index: number;
  name: string;
  shortName: string;
  color: string;
  rects: ZoneRect[];
  labelX: number;
  labelY: number;
  ambientSnow?: boolean;
}

export interface CorridorRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WorldDef {
  cols: number;
  rows: number;
  spawnX: number;
  spawnY: number;
  spawnDir: Direction;
  /** rows strings of length cols: '#' void/solid, '.' walkable, 'I' sliding ice, 'R' ice rock stopper */
  grid: string[];
  zones: ZoneDef[];
  corridors: CorridorRect[];
  doors: WorldDoor[];
  npcs: RoomNpc[];
  hotspots: RoomHotspot[];
}

export interface GameState {
  currentRoom: RoomId;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  inventory: string[];
  clues: string[];
  flags: Record<string, boolean>;
  visitedRooms: RoomId[];
  remainingSeconds: number;
  qcmCorrectCount: number;
  qcmTotalCount: number;
  factorySaved: boolean;
  gameWon: boolean;
  gameOver: boolean;
}

export interface PoleNordElectronApi {
  saveGame: (state: GameState) => Promise<{ ok: boolean; savedAt: string }>;
  loadGame: () => Promise<{ savedAt: string; state: GameState } | null>;
  deleteGame: () => Promise<boolean>;
  saveSettings: (settings: GameSettings) => Promise<boolean>;
  loadSettings: () => Promise<GameSettings | null>;
  quitApp: () => Promise<boolean>;
  getGeminiKey: () => Promise<string>;
}

declare global {
  interface Window {
    poleNordApi?: PoleNordElectronApi;
  }
}
