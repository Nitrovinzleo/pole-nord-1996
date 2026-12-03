import {
  Direction,
  GameState,
  RoomHotspot,
  RoomId,
  RoomNpc,
  WorldDef,
  WorldDoor,
  ZoneDef,
} from './types';

export const TILE_PX = 32;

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

export function getWorldTileChar(world: WorldDef, x: number, y: number): string {
  if (x < 0 || y < 0 || x >= world.cols || y >= world.rows) return '#';
  const row = world.grid[y];
  if (!row || x >= row.length) return '#';
  return row[x];
}

export function findDoorAt(world: WorldDef, x: number, y: number): WorldDoor | null {
  for (const door of world.doors) {
    if (x >= door.x && x < door.x + door.w && y >= door.y && y < door.y + door.h) {
      return door;
    }
  }
  return null;
}

export function isDoorLocked(door: WorldDoor, flags: Record<string, boolean>): boolean {
  return !flags[door.requiredFlag];
}

export function isWorldTileWalkable(
  world: WorldDef,
  flags: Record<string, boolean>,
  x: number,
  y: number,
  ignoreDoors = false
): boolean {
  const tile = getWorldTileChar(world, x, y);
  if (tile === '#' || tile === 'R') return false;

  if (!ignoreDoors) {
    const door = findDoorAt(world, x, y);
    if (door && isDoorLocked(door, flags)) return false;
  }

  for (const npc of world.npcs) {
    if (npc.solid !== false && npc.x === x && npc.y === y) {
      return false;
    }
  }
  return true;
}

export function isWorldIceTile(world: WorldDef, x: number, y: number): boolean {
  return getWorldTileChar(world, x, y) === 'I';
}

export function computeWorldIceSlidePath(
  world: WorldDef,
  flags: Record<string, boolean>,
  startX: number,
  startY: number,
  dir: Direction
): Array<{ x: number; y: number }> {
  const { dx, dy } = dirDelta(dir);
  const path: Array<{ x: number; y: number }> = [];
  let cx = startX;
  let cy = startY;

  for (let steps = 0; steps < 24; steps++) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (!isWorldTileWalkable(world, flags, nx, ny)) break;
    cx = nx;
    cy = ny;
    path.push({ x: cx, y: cy });
    if (!isWorldIceTile(world, cx, cy)) break;
  }
  return path;
}

export function detectZoneAt(world: WorldDef, x: number, y: number): ZoneDef | null {
  for (const z of world.zones) {
    for (const r of z.rects) {
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return z;
      }
    }
  }
  return null;
}

export function getZoneById(world: WorldDef, id: RoomId): ZoneDef {
  return world.zones.find((z) => z.id === id) || world.zones[0];
}

export interface WorldInteractionTarget {
  type: 'npc' | 'hotspot' | 'door';
  npc?: RoomNpc;
  hotspot?: RoomHotspot;
  door?: WorldDoor;
}

export function findWorldInteractableAhead(
  world: WorldDef,
  state: GameState,
  px: number,
  py: number,
  dir: Direction
): WorldInteractionTarget | null {
  const { dx, dy } = dirDelta(dir);
  const tx = px + dx;
  const ty = py + dy;

  for (const npc of world.npcs) {
    if (npc.x === tx && npc.y === ty) {
      return { type: 'npc', npc };
    }
  }

  for (const hs of world.hotspots) {
    if (hs.isActive && !hs.isActive(state)) continue;
    const w = hs.w ?? 1;
    const h = hs.h ?? 1;
    if (tx >= hs.x && tx < hs.x + w && ty >= hs.y && ty < hs.y + h) {
      return { type: 'hotspot', hotspot: hs };
    }
  }

  const door = findDoorAt(world, tx, ty);
  if (door && isDoorLocked(door, state.flags)) {
    return { type: 'door', door };
  }

  // Also check floor hotspot right under player's feet
  for (const hs of world.hotspots) {
    if (hs.isActive && !hs.isActive(state)) continue;
    const w = hs.w ?? 1;
    const h = hs.h ?? 1;
    if (px >= hs.x && px < hs.x + w && py >= hs.y && py < hs.y + h) {
      return { type: 'hotspot', hotspot: hs };
    }
  }

  return null;
}
