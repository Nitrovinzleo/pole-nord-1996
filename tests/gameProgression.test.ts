import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/data/items';
import { ROOM_ORDER, ROOMS } from '../src/data/rooms';
import { computeIceSlidePath, GRID_SIZE, isTileWalkable } from '../src/engine/movement';
import { toggleFuseAt } from '../src/ui/PuzzleModal';

describe('PÔLE NORD 1996 — Validation complète des 8 salles et énigmes', () => {
  it('définit exactement 8 salles valides en grille 16x16 avec spawns marchables', () => {
    expect(ROOM_ORDER).toHaveLength(8);
    for (const id of ROOM_ORDER) {
      const room = ROOMS[id];
      expect(room.grid).toHaveLength(GRID_SIZE);
      for (const row of room.grid) {
        expect(row).toHaveLength(GRID_SIZE);
      }
      expect(isTileWalkable(room, room.spawnX, room.spawnY)).toBe(true);
    }
  });

  it('vérifie que chaque porte de sortie pointe vers une case marchable de la salle cible et que chaque sortie/PNJ est atteignable depuis le spawn', () => {
    for (const id of ROOM_ORDER) {
      const room = ROOMS[id];
      // BFS reachability from spawn (including ice tiles)
      const visited = new Set<string>();
      const queue: Array<[number, number]> = [[room.spawnX, room.spawnY]];
      visited.add(`${room.spawnX},${room.spawnY}`);
      while (queue.length > 0) {
        const [x, y] = queue.shift()!;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
          const nx = x + dx;
          const ny = y + dy;
          const k = `${nx},${ny}`;
          if (!visited.has(k) && isTileWalkable(room, nx, ny)) {
            visited.add(k);
            queue.push([nx, ny]);
          }
        }
      }

      for (const ex of room.exits) {
        const targetRoom = ROOMS[ex.targetRoom];
        expect(targetRoom).toBeDefined();
        expect(
          isTileWalkable(targetRoom, ex.targetX, ex.targetY),
          `${id} -> ${ex.targetRoom} (${ex.targetX},${ex.targetY})`
        ).toBe(true);
        // Check at least one tile of exit or adjacent tile is reachable
        let exitReachable = false;
        for (let ey = ex.y; ey < ex.y + ex.h; ey++) {
          for (let exx = ex.x; exx < ex.x + ex.w; exx++) {
            for (const [dx, dy] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
              if (visited.has(`${exx + dx},${ey + dy}`)) exitReachable = true;
            }
          }
        }
        expect(exitReachable, `Exit ${ex.id} unreachable in ${id}`).toBe(true);
      }

      for (const npc of room.npcs) {
        const adjReachable = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) =>
          visited.has(`${npc.x + dx},${npc.y + dy}`)
        );
        expect(adjReachable, `NPC ${npc.id} unreachable in ${id}`).toBe(true);
      }
    }
  });

  it('vérifie que le puzzle de glissade sur glace (Salle 7) atteint exactement la Clé du Monte-Charge en 4 coups puis sort vers le Nord', () => {
    const room7 = ROOMS.room7;
    // Start at (6, 14) on south snow bank
    expect(isTileWalkable(room7, 6, 14)).toBe(true);

    const s1 = computeIceSlidePath(room7, 6, 14, 'up');
    expect(s1.at(-1)).toEqual({ x: 6, y: 8 });

    const s2 = computeIceSlidePath(room7, 6, 8, 'right');
    expect(s2.at(-1)).toEqual({ x: 10, y: 8 });

    const s3 = computeIceSlidePath(room7, 10, 8, 'down');
    expect(s3.at(-1)).toEqual({ x: 10, y: 11 });

    const s4 = computeIceSlidePath(room7, 10, 11, 'left');
    expect(s4.at(-1)).toEqual({ x: 8, y: 11 }); // Exact key position!

    const s5 = computeIceSlidePath(room7, 8, 11, 'up');
    expect(s5.at(-1)).toEqual({ x: 8, y: 5 }); // Clean exit to north bank below elevator!
  });

  it('vérifie que le tableau des 5 fusibles ON/OFF (Salle 6) est solvable en 3 mouvements', () => {
    let fuses = [false, true, false, true, false];
    fuses = toggleFuseAt(fuses, 0);
    fuses = toggleFuseAt(fuses, 2);
    fuses = toggleFuseAt(fuses, 4);
    expect(fuses).toEqual([true, true, true, true, true]);
  });

  it('vérifie que tous les 6 indices du Carnet et les 10 objets du Sac sont bien enregistrés', () => {
    const clues = Object.values(ITEMS).filter((i) => i.category === 'clue');
    const items = Object.values(ITEMS).filter((i) => i.category === 'item');
    expect(clues).toHaveLength(6);
    expect(items).toHaveLength(10);
  });
});
