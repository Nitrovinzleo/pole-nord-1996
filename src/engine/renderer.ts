import { LoadedAssets } from './assets';
import { findInteractableAhead, TILE_PX } from './movement';
import { Direction, GameState, RoomDef } from './types';

export interface RenderParams {
  ctx: CanvasRenderingContext2D;
  room: RoomDef;
  assets: LoadedAssets;
  state: GameState;
  renderX: number; // smoothly interpolated grid X (0..15)
  renderY: number; // smoothly interpolated grid Y (0..15)
  playerDir: Direction;
  isMoving: boolean;
  timeMs: number;
  shockwaveProgress: number; // 0 = inactive, 0..1 = expanding golden wave
}

interface Snowflake {
  x: number;
  y: number;
  speed: number;
  size: number;
  drift: number;
}

const SNOWFLAKES: Snowflake[] = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73) % 512),
  y: ((i * 137) % 512),
  speed: 0.4 + (i % 5) * 0.22,
  size: i % 3 === 0 ? 4 : 3,
  drift: ((i % 7) - 3) * 0.14,
}));

export function renderGameFrame(params: RenderParams): void {
  const {
    ctx,
    room,
    assets,
    state,
    renderX,
    renderY,
    playerDir,
    isMoving,
    timeMs,
    shockwaveProgress,
  } = params;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 512, 512);

  // 1. Draw the full high-craft illustrated pixel-art room backdrop!
  const bg = assets.rooms[room.id];
  if (bg) {
    ctx.drawImage(bg, 0, 0, 512, 512);
  } else {
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, 512, 512);
  }

  // 2. If factory is saved (epilogue), add a warm festive golden glow & sparkling lights!
  if (state.factorySaved) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.08 + 0.04 * Math.sin(timeMs / 400);
    ctx.fillStyle = `rgba(255, 224, 130, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, 0, 512, 512);
    ctx.restore();

    // Festive twinkling fairy lights along the top edge
    const lightColors = ['#ff4d5a', '#ffe066', '#66e0a3', '#66c2ff'];
    for (let i = 0; i < 16; i++) {
      const lx = i * 32 + 16;
      const ly = 10 + (i % 2) * 4;
      const on = Math.floor(timeMs / 350 + i) % 2 === 0;
      ctx.fillStyle = '#14141e';
      ctx.fillRect(lx - 4, ly - 4, 8, 8);
      ctx.fillStyle = on ? lightColors[i % 4] : '#505868';
      ctx.fillRect(lx - 2, ly - 2, 4, 4);
    }
  }

  // 3. Draw subtle animated pixel sparkles on interactive clues/objects & exits
  for (const hs of room.hotspots) {
    const show = hs.sparkle && (!hs.sparkleCondition || hs.sparkleCondition(state));
    if (show) {
      const cx = (hs.x + (hs.w ?? 1) / 2) * TILE_PX;
      const cy = (hs.y + (hs.h ?? 1) / 2) * TILE_PX;
      const phase = Math.sin(timeMs / 260 + hs.x * 1.7 + hs.y);
      if (phase > 0.1) {
        const s = phase > 0.65 ? 5 : 3;
        ctx.fillStyle = '#fff9c4';
        ctx.fillRect(Math.round(cx - s), Math.round(cy - 1), s * 2 + 1, 2);
        ctx.fillRect(Math.round(cx - 1), Math.round(cy - s), 2, s * 2 + 1);
      }
    }
  }

  // Draw glowing exit chevrons so navigation between rooms is always unmistakable
  for (const ex of room.exits) {
    const unlocked = !ex.requiredFlag || Boolean(state.flags[ex.requiredFlag]);
    const cx = (ex.x + ex.w / 2) * TILE_PX;
    const cy = (ex.y + ex.h / 2) * TILE_PX;
    const bob = Math.round(Math.sin(timeMs / 320) * 2);
    ctx.save();
    ctx.fillStyle = unlocked ? 'rgba(92, 232, 148, 0.85)' : 'rgba(232, 76, 86, 0.85)';
    ctx.strokeStyle = '#12121a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + bob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4. Y-sorted entities (NPCs + Nicolas) so depth overlap feels 100% authentic RPG!
  interface DrawableEntity {
    sortY: number;
    draw: () => void;
  }

  const entities: DrawableEntity[] = [];

  for (const npc of room.npcs) {
    const spriteKey = state.factorySaved && npc.spriteSaved ? npc.spriteSaved : npc.sprite;
    const img = assets.sprites[spriteKey];
    const scale = npc.scale ?? 0.72;

    entities.push({
      sortY: npc.y,
      draw: () => {
        const centerX = (npc.x + 0.5) * TILE_PX;
        const footY = (npc.y + 0.92) * TILE_PX;
        // Ground drop shadow
        ctx.fillStyle = 'rgba(12, 16, 26, 0.35)';
        ctx.beginPath();
        ctx.ellipse(centerX, footY, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (img) {
          const dw = Math.round(img.width * scale);
          const dh = Math.round(img.height * scale);
          // Reboosted elves bounce joyfully! Burned-out elves stay completely motionless ("légumes")
          const bounce =
            state.factorySaved && npc.spriteSaved
              ? Math.abs(Math.round(Math.sin(timeMs / 180 + npc.x * 2) * 4))
              : 0;
          ctx.drawImage(img, Math.round(centerX - dw / 2), Math.round(footY - dh - bounce), dw, dh);
        }
      },
    });
  }

  // Player (Nicolas)
  const nicolasKey = `nicolas_${playerDir}`;
  const nicolasImg = assets.sprites[nicolasKey] || assets.sprites.nicolas_down;
  entities.push({
    sortY: renderY + 0.05,
    draw: () => {
      const centerX = (renderX + 0.5) * TILE_PX;
      const footY = (renderY + 0.92) * TILE_PX;
      const walkBob = isMoving ? Math.abs(Math.round(Math.sin(timeMs / 80) * 3)) : 0;

      ctx.fillStyle = 'rgba(12, 16, 26, 0.38)';
      ctx.beginPath();
      ctx.ellipse(centerX, footY, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (nicolasImg) {
        const scale = 0.72;
        const dw = Math.round(nicolasImg.width * scale);
        const dh = Math.round(nicolasImg.height * scale);
        ctx.drawImage(
          nicolasImg,
          Math.round(centerX - dw / 2),
          Math.round(footY - dh - walkBob),
          dw,
          dh
        );
      }

      // Context bubble `[A]` above Nicolas when facing an interactable object or NPC!
      const ahead = findInteractableAhead(
        room,
        Math.round(renderX),
        Math.round(renderY),
        playerDir,
        state
      );
      if (ahead && !isMoving) {
        const bx = Math.round(centerX - 11);
        const by = Math.round(footY - 62 + Math.sin(timeMs / 220) * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, by, 22, 15);
        ctx.strokeStyle = '#12121a';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, 22, 15);
        ctx.fillStyle = '#c8242c';
        ctx.font = 'bold 10px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('!', centerX, by + 11);
      }
    },
  });

  entities.sort((a, b) => a.sortY - b.sortY);
  for (const ent of entities) {
    ent.draw();
  }

  // 5. Room 7 falling pixel snow (and festive confetti snow if factorySaved!)
  if (room.ambientSnow || state.factorySaved) {
    ctx.fillStyle = state.factorySaved ? 'rgba(255, 250, 210, 0.85)' : 'rgba(255, 255, 255, 0.85)';
    for (const f of SNOWFLAKES) {
      const sy = (f.y + (timeMs * 0.045 * f.speed)) % 512;
      const sx = (f.x + Math.sin(timeMs / 900 + f.y) * 14 + timeMs * 0.01 * f.drift + 512) % 512;
      ctx.fillRect(Math.round(sx), Math.round(sy), f.size, f.size);
    }
  }

  // 6. Expanding golden Magic Snowflake shockwave animation!
  if (shockwaveProgress > 0 && shockwaveProgress < 1) {
    ctx.save();
    const radius = shockwaveProgress * 420;
    const alpha = 1 - shockwaveProgress;
    ctx.strokeStyle = `rgba(255, 235, 130, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 14 * (1 - shockwaveProgress * 0.5);
    ctx.beginPath();
    ctx.arc(256, 290, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.65).toFixed(3)})`;
    ctx.fillRect(0, 0, 512, 512);
    ctx.restore();
  }
}
