import { Direction, GameState, RoomDef, RoomExit, RoomHotspot, RoomNpc } from './types';

export const GRID_SIZE = 16;
export const TILE_PX = 32; // 16 * 32 = 512px room canvas

export function dirDelta(dir: Direction): { dx: number; dy: number } {
  switch (dir) {
    case 'up':
      return { dx: 0, dy: -1 };
    case 'down':
      return { dx: 0, dy: 1 };
    case 'left':
      return { dx: -1, dy: 0 };
    case 'right':
      return { dx: 1, dy: 0 };
  }
}

export function getTileChar(room: RoomDef, x: number, y: number): string {
  if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return '#';
  const row = room.grid[y];
  if (!row || x >= row.length) return '#';
  return row[x];
}

export function isTileWalkable(room: RoomDef, x: number, y: number): boolean {
  const tile = getTileChar(room, x, y);
  if (tile === '#' || tile === 'R') return false;
  for (const npc of room.npcs) {
    if (npc.solid !== false && npc.x === x && npc.y === y) {
      return false;
    }
  }
  return true;
}

export function isIceTile(room: RoomDef, x: number, y: number): boolean {
  return getTileChar(room, x, y) === 'I';
}

export function findExitAt(room: RoomDef, x: number, y: number): RoomExit | null {
  for (const ex of room.exits) {
    if (x >= ex.x && x < ex.x + ex.w && y >= ex.y && y < ex.y + ex.h) {
      return ex;
    }
  }
  return null;
}

/**
 * Compute full ice slide destination (for Room 7 polar ice pond puzzle).
 * Returns step-by-step path tiles until hitting a non-ice tile or stopping before an obstacle.
 */
export function computeIceSlidePath(
  room: RoomDef,
  startX: number,
  startY: number,
  dir: Direction
): Array<{ x: number; y: number }> {
  const { dx, dy } = dirDelta(dir);
  const path: Array<{ x: number; y: number }> = [];
  let cx = startX;
  let cy = startY;

  for (let steps = 0; steps < 16; steps++) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (!isTileWalkable(room, nx, ny)) break;
    cx = nx;
    cy = ny;
    path.push({ x: cx, y: cy });
    if (!isIceTile(room, cx, cy)) break;
  }

  return path;
}

export interface InteractionTarget {
  type: 'npc' | 'hotspot' | 'exit';
  npc?: RoomNpc;
  hotspot?: RoomHotspot;
  exit?: RoomExit;
}

/**
 * Find the NPC, hotspot, or locked exit right in front of Nicolas (or under Nicolas's feet for floor clues).
 */
export function findInteractableAhead(
  room: RoomDef,
  px: number,
  py: number,
  dir: Direction,
  _state: GameState
): InteractionTarget | null {
  const { dx, dy } = dirDelta(dir);
  const tx = px + dx;
  const ty = py + dy;

  // 1. Check NPC directly in front
  for (const npc of room.npcs) {
    if (npc.x === tx && npc.y === ty) {
      return { type: 'npc', npc };
    }
  }

  // 2. Check Hotspot directly in front (or within its bounding box)
  for (const hs of room.hotspots) {
    const w = hs.w ?? 1;
    const h = hs.h ?? 1;
    if (tx >= hs.x && tx < hs.x + w && ty >= hs.y && ty < hs.y + h) {
      return { type: 'hotspot', hotspot: hs };
    }
  }

  // 3. Check locked exit ahead
  const ex = findExitAt(room, tx, ty);
  if (ex) {
    return { type: 'exit', exit: ex };
  }

  // 4. Check hotspot right under player's feet (e.g. floor note / cracked portal)
  for (const hs of room.hotspots) {
    const w = hs.w ?? 1;
    const h = hs.h ?? 1;
    if (px >= hs.x && px < hs.x + w && py >= hs.y && py < hs.y + h) {
      return { type: 'hotspot', hotspot: hs };
    }
  }

  return null;
}
