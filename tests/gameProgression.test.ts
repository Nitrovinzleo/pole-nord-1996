import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/data/items';
import { WORLD } from '../src/data/worldData';
import { computeWorldIceSlidePath, isWorldTileWalkable } from '../src/engine/movement';
import { toggleFuseAt } from '../src/ui/PuzzleModal';

describe('PÔLE NORD 1996 — Validation Méga-Carte Among Us (84x72)', () => {
  it('définit une méga-carte 84x72 cohérente avec 8 zones distinctes et spawn marchable', () => {
    expect(WORLD.grid).toHaveLength(WORLD.rows);
    for (const row of WORLD.grid) {
      expect(row).toHaveLength(WORLD.cols);
    }
    expect(WORLD.zones).toHaveLength(8);
    expect(isWorldTileWalkable(WORLD, {}, WORLD.spawnX, WORLD.spawnY)).toBe(true);
  });

  it('prouve par BFS global que TOUS les 14 PNJ, 21 hotspots et 8 zones sont atteignables une fois les portes ouvertes', () => {
    const allOpen: Record<string, boolean> = {};
    for (const d of WORLD.doors) allOpen[d.requiredFlag] = true;

    const visited = new Set<string>();
    const queue: Array<[number, number]> = [[WORLD.spawnX, WORLD.spawnY]];
    visited.add(`${WORLD.spawnX},${WORLD.spawnY}`);

    while (queue.length > 0) {
      const [x, y] = queue.shift()!;
      for (const [dx, dy] of [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        const k = `${nx},${ny}`;
        if (!visited.has(k) && isWorldTileWalkable(WORLD, allOpen, nx, ny)) {
          visited.add(k);
          queue.push([nx, ny]);
        }
      }
    }

    for (const npc of WORLD.npcs) {
      expect(
        WORLD.grid[npc.y][npc.x],
        `NPC ${npc.id} at (${npc.x},${npc.y}) is standing inside a solid wall/prop`
      ).toBe('.');
      const adj = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ].some(([dx, dy]) => visited.has(`${npc.x + dx},${npc.y + dy}`));
      expect(adj, `NPC ${npc.id} at (${npc.x},${npc.y}) unreachable`).toBe(true);
    }

    for (const hs of WORLD.hotspots) {
      const w = hs.w ?? 1;
      const h = hs.h ?? 1;
      let reachable = false;
      for (let yy = hs.y; yy < hs.y + h; yy++) {
        for (let xx = hs.x; xx < hs.x + w; xx++) {
          for (const [dx, dy] of [
            [0, 0],
            [0, -1],
            [0, 1],
            [-1, 0],
            [1, 0],
          ]) {
            if (visited.has(`${xx + dx},${yy + dy}`)) reachable = true;
          }
        }
      }
      expect(reachable, `Hotspot ${hs.id} unreachable`).toBe(true);
    }

    for (const door of WORLD.doors) {
      expect(visited.has(`${door.x},${door.y}`), `Door ${door.id} unreachable`).toBe(true);
    }
  });

  it('vérifie la solution en 4 coups du lac gelé en Zone 7 (Quai Polaire) jusquà la Clé (69,16)', () => {
    const flags = { room6_door_open: true };
    expect(isWorldTileWalkable(WORLD, flags, 66, 19)).toBe(true);

    const s1 = computeWorldIceSlidePath(WORLD, flags, 66, 19, 'up');
    expect(s1.at(-1)).toEqual({ x: 66, y: 13 });

    const s2 = computeWorldIceSlidePath(WORLD, flags, 66, 13, 'right');
    expect(s2.at(-1)).toEqual({ x: 73, y: 13 });

    const s3 = computeWorldIceSlidePath(WORLD, flags, 73, 13, 'down');
    expect(s3.at(-1)).toEqual({ x: 73, y: 16 });

    const s4 = computeWorldIceSlidePath(WORLD, flags, 73, 16, 'left');
    expect(s4.at(-1)).toEqual({ x: 69, y: 16 }); // Exact Elevator Key tile!

    const s5 = computeWorldIceSlidePath(WORLD, flags, 69, 16, 'up');
    expect(s5.at(-1)).toEqual({ x: 69, y: 10 }); // Clean exit onto north snow bank!
  });

  it('vérifie que les objets ramassés disparaissent bien des interactions actives', () => {
    const noteHs = WORLD.hotspots.find((h) => h.id === 'hs_note_rh')!;
    const emptyState = {
      currentRoom: 'room1' as const,
      playerX: 38,
      playerY: 67,
      playerDir: 'down' as const,
      inventory: [],
      clues: [],
      flags: {},
      visitedRooms: ['room1' as const],
      remainingSeconds: 3600,
      qcmCorrectCount: 0,
      qcmTotalCount: 0,
      factorySaved: false,
      gameWon: false,
      gameOver: false,
    };
    expect(noteHs.isActive?.(emptyState)).toBe(true);
    expect(noteHs.isActive?.({ ...emptyState, inventory: ['item_note_rh'] })).toBe(false);
  });

  it('vérifie que le tableau des 5 fusibles ON/OFF (Zone 6) est solvable en 3 coups', () => {
    let fuses = [false, true, false, true, false];
    fuses = toggleFuseAt(fuses, 0);
    fuses = toggleFuseAt(fuses, 2);
    fuses = toggleFuseAt(fuses, 4);
    expect(fuses).toEqual([true, true, true, true, true]);
  });

  it('vérifie que tous les 6 indices et 10 objets sont enregistrés', () => {
    expect(Object.values(ITEMS).filter((i) => i.category === 'clue')).toHaveLength(6);
    expect(Object.values(ITEMS).filter((i) => i.category === 'item')).toHaveLength(10);
  });
});
