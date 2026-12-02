import { GameSettings, KeyAction, KeyBindings } from './types';

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  up: ['KeyW', 'ArrowUp'], // KeyW = 'Z' on AZERTY physical layout, plus ArrowUp
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'], // KeyA = 'Q' on AZERTY physical layout, plus ArrowLeft
  right: ['KeyD', 'ArrowRight'],
  confirm: ['Enter', 'Space'],
  cancel: ['Escape', 'Backspace'],
};

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 55,
  sfxVolume: 75,
  muted: false,
  textSpeed: 'normal',
  relaxedTimer: false,
  keyBindings: DEFAULT_KEY_BINDINGS,
};

/**
 * Matches a KeyboardEvent against customizable key bindings.
 * Supports both AZERTY (Z/Q/S/D) and QWERTY via event.code and event.key!
 */
export function matchKeyAction(e: KeyboardEvent, bindings: KeyBindings): KeyAction | null {
  const code = e.code;
  const keyLower = e.key.toLowerCase();

  // Check explicit bindings first (supports remapping)
  for (const action of ['up', 'down', 'left', 'right', 'confirm', 'cancel'] as KeyAction[]) {
    if (bindings[action].includes(code) || bindings[action].includes(e.key)) {
      return action;
    }
  }

  // Fallback AZERTY letter match if default bindings are active
  if (bindings.up === DEFAULT_KEY_BINDINGS.up && keyLower === 'z') return 'up';
  if (bindings.left === DEFAULT_KEY_BINDINGS.left && keyLower === 'q') return 'left';

  return null;
}

export function formatKeyCode(code: string): string {
  const map: Record<string, string> = {
    KeyW: 'Z / W',
    KeyA: 'Q / A',
    KeyS: 'S',
    KeyD: 'D',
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
