import { GameSettings, KeyAction, KeyBindings } from './types';

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  confirm: ['Enter', 'Space'],
  cancel: ['Escape', 'Backspace'],
  map: ['KeyM', 'Tab'],
};

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 55,
  sfxVolume: 75,
  muted: false,
  textSpeed: 'normal',
  relaxedTimer: false,
  keyBindings: DEFAULT_KEY_BINDINGS,
};

export function matchKeyAction(e: KeyboardEvent, bindings: KeyBindings): KeyAction | null {
  const code = e.code;
  const keyLower = e.key.toLowerCase();

  for (const action of ['up', 'down', 'left', 'right', 'confirm', 'cancel', 'map'] as KeyAction[]) {
    const list = bindings[action] ?? [];
    if (list.includes(code) || list.includes(e.key)) {
      return action;
    }
  }

  // AZERTY letter fallbacks when using default bindings
  if (bindings.up === DEFAULT_KEY_BINDINGS.up && keyLower === 'z') return 'up';
  if (bindings.left === DEFAULT_KEY_BINDINGS.left && keyLower === 'q') return 'left';
  if (bindings.map === DEFAULT_KEY_BINDINGS.map && keyLower === 'm') return 'map';

  return null;
}

export function formatKeyCode(code: string): string {
  const map: Record<string, string> = {
    KeyW: 'Z / W',
    KeyA: 'Q / A',
    KeyS: 'S',
    KeyD: 'D',
    KeyM: 'M',
    Tab: 'TAB',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Enter: 'ENTRÉE',
    Space: 'ESPACE',
    Escape: 'ÉCHAP',
    Backspace: 'RETOUR',
  };
  return map[code] || code.replace(/^Key/, '').toUpperCase();
}
