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

export type KeyAction = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel';

export interface KeyBindings {
  up: string[];
  down: string[];
  left: string[];
  right: string[];
  confirm: string[];
  cancel: string[];
}

export interface GameSettings {
  musicVolume: number; // 0..100
  sfxVolume: number; // 0..100
  muted: boolean;
  textSpeed: TextSpeed;
  relaxedTimer: boolean; // true = no Game Over when timer reaches 00:00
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
  portrait?: string; // portrait filename without .png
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
  x: number; // 0..15 grid coordinate
  y: number; // 0..15 grid coordinate
  sprite: string; // sprite key when factory is in burn-out
  spriteSaved?: string; // sprite key once factorySaved = true
  scale?: number;
  solid?: boolean;
  /** Returns entry node ID based on current game state */
  getDialogue: (state: GameState) => { tree: DialogueTree; startId: string };
}

export interface RoomHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  sparkle?: boolean;
  sparkleCondition?: (state: GameState) => boolean;
  onInteract: (state: GameState) => { tree: DialogueTree; startId: string };
}

export interface RoomExit {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetRoom: RoomId;
  targetX: number;
  targetY: number;
  targetDir: Direction;
  requiredFlag?: string;
  lockedMessage?: string;
  lockedPuzzle?: PuzzleType;
}

export interface RoomDef {
  id: RoomId;
  index: number; // 1..8
  name: string;
  shortName: string;
  bgAsset: string; // ./assets/rooms/roomX.png
  spawnX: number;
  spawnY: number;
  spawnDir: Direction;
  /** 16 strings of length 16: '.' walkable, '#' solid wall/furniture, 'I' sliding ice, 'R' ice rock stopper */
  grid: string[];
  npcs: RoomNpc[];
  hotspots: RoomHotspot[];
  exits: RoomExit[];
  ambientSnow?: boolean;
  epilogueTint?: string;
}

export interface GameState {
  currentRoom: RoomId;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  inventory: string[]; // item IDs
  clues: string[]; // clue IDs
  flags: Record<string, boolean>;
  visitedRooms: RoomId[];
  remainingSeconds: number; // 3600 = 60 minutes before Christmas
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
