import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

function getSavePath(): string {
  const dir = app.getPath('userData');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'pole-nord-1996-save.json');
}

function getSettingsPath(): string {
  const dir = app.getPath('userData');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'pole-nord-1996-settings.json');
}

export function saveGameData(payload: unknown): { ok: boolean; savedAt: string } {
  const savedAt = new Date().toISOString();
  const data = { savedAt, state: payload };
  fs.writeFileSync(getSavePath(), JSON.stringify(data, null, 2), 'utf8');
  return { ok: true, savedAt };
}

export function loadGameData(): { savedAt: string; state: unknown } | null {
  const file = getSavePath();
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

export function deleteGameData(): boolean {
  const file = getSavePath();
  if (fs.existsSync(file)) {
    fs.unlinkSync(file);
  }
  return true;
}

export function saveSettingsData(settings: unknown): boolean {
  fs.writeFileSync(getSettingsPath(), JSON.stringify(settings, null, 2), 'utf8');
  return true;
}

export function loadSettingsData(): unknown | null {
  const file = getSettingsPath();
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}
