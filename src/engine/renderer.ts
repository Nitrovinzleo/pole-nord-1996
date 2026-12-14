import { LoadedAssets } from './assets';
import {
  detectZoneAt,
  findWorldInteractableAhead,
  isDoorLocked,
  TILE_PX,
} from './movement';
import { Direction, GameState, WorldDef } from './types';
import { renderWorldAmbientEffects, renderWorldForegroundAtmosphere } from './worldEffects';

export const VIEWPORT_W = 576; // 18 x 18 visible tiles around Nicolas (generous Among-Us sightline!)
export const VIEWPORT_H = 576;

export interface WorldRenderParams {
  ctx: CanvasRenderingContext2D;
  world: WorldDef;
  assets: LoadedAssets;
  state: GameState;
  renderX: number;
  renderY: number;
  playerDir: Direction;
  isMoving: boolean;
  timeMs: number;
  shockwaveProgress: number;
}

const SNOWFLAKES = Array.from({ length: 48 }, (_, i) => ({
  x: (i * 89) % VIEWPORT_W,
  y: (i * 157) % VIEWPORT_H,
  speed: 0.45 + (i % 5) * 0.2,
  size: i % 3 === 0 ? 4 : 3,
  drift: ((i % 7) - 3) * 0.14,
}));

let bannerZoneId: string | null = null;
let bannerStartMs = 0;
let bannerLabel = '';
let bannerColor = '#4a8ec2';

export function renderWorldFrame(params: WorldRenderParams): void {
  const {
    ctx,
    world,
    assets,
    state,
    renderX,
    renderY,
    playerDir,
    isMoving,
    timeMs,
    shockwaveProgress,
  } = params;

  const worldPxW = world.cols * TILE_PX;
  const worldPxH = world.rows * TILE_PX;

  // Smooth scrolling camera centered directly on Nicolas!
  const targetCamX = (renderX + 0.5) * TILE_PX - VIEWPORT_W / 2;
  const targetCamY = (renderY + 0.5) * TILE_PX - VIEWPORT_H / 2;
  const camX = Math.round(Math.max(0, Math.min(worldPxW - VIEWPORT_W, targetCamX)));
  const camY = Math.round(Math.max(0, Math.min(worldPxH - VIEWPORT_H, targetCamY)));

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0b0f19';
  ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

  ctx.save();
  ctx.translate(-camX, -camY);

  // 1. Draw the visible slice of the giant 2688x2304 unified 2.5D factory mega-map!
  ctx.drawImage(
    assets.worldBg,
    camX,
    camY,
    VIEWPORT_W,
    VIEWPORT_H,
    camX,
    camY,
    VIEWPORT_W,
    VIEWPORT_H
  );

  const viewport = { x: camX, y: camY, w: VIEWPORT_W, h: VIEWPORT_H };

  // 1b. Live room-space animations (portal, alive conveyor belt, ECG, CRT, fuses, steam, Snowflake!)
  renderWorldAmbientEffects(ctx, viewport, state, timeMs);

  // 2. Physical Blast Doors inside corridors (closed crimson/steel shutter vs open green frame!)
  for (const door of world.doors) {
    const dx = door.x * TILE_PX;
    const dy = door.y * TILE_PX;
    const dw = door.w * TILE_PX;
    const dh = door.h * TILE_PX;
    const locked = isDoorLocked(door, state.flags);

    if (locked) {
      // Heavy industrial blast door shutter blocking the corridor
      ctx.fillStyle = '#2d374b';
      ctx.fillRect(dx, dy, dw, dh);
      ctx.strokeStyle = '#111520';
      ctx.lineWidth = 3;
      ctx.strokeRect(dx + 1, dy + 1, dw - 2, dh - 2);

      // Diagonal hazard stripes
      ctx.fillStyle = '#c83238';
      if (door.orientation === 'horizontal') {
        ctx.fillRect(dx + 4, dy + dh / 2 - 4, dw - 8, 8);
      } else {
        ctx.fillRect(dx + dw / 2 - 4, dy + 4, 8, dh - 8);
      }

      // Blinking red lock indicator LED
      const blink = Math.floor(timeMs / 400) % 2 === 0;
      ctx.fillStyle = blink ? '#ff4d5a' : '#8a1c24';
      ctx.fillRect(Math.round(dx + dw / 2 - 4), Math.round(dy + dh / 2 - 4), 8, 8);
    } else {
      // Open doorway threshold markers with green LEDs on sides
      ctx.fillStyle = '#4de896';
      ctx.fillRect(dx + 2, dy + 2, 6, 6);
      ctx.fillRect(dx + dw - 8, dy + dh - 8, 6, 6);
    }
  }

  // 3. Subtle pixel sparkles on interactive clues/objects in viewport
  for (const hs of world.hotspots) {
    if (hs.isActive && !hs.isActive(state)) continue;
    const show = hs.sparkle && (!hs.sparkleCondition || hs.sparkleCondition(state));
    if (!show) continue;
    const cx = (hs.x + (hs.w ?? 1) / 2) * TILE_PX;
    const cy = (hs.y + (hs.h ?? 1) / 2) * TILE_PX;
    if (cx < camX - 32 || cx > camX + VIEWPORT_W + 32 || cy < camY - 32 || cy > camY + VIEWPORT_H + 32) {
      continue;
    }
    const phase = Math.sin(timeMs / 260 + hs.x * 1.5 + hs.y);
    if (phase > 0.1) {
      const s = phase > 0.65 ? 5 : 3;
      ctx.fillStyle = '#fff9c4';
      ctx.fillRect(Math.round(cx - s), Math.round(cy - 1), s * 2 + 1, 2);
      ctx.fillRect(Math.round(cx - 1), Math.round(cy - s), 2, s * 2 + 1);
    }
  }

  // 4. Y-sorted entities (only visible NPCs + Nicolas!)
  interface DrawableEntity {
    sortY: number;
    draw: () => void;
  }
  const entities: DrawableEntity[] = [];

  for (const npc of world.npcs) {
    const centerX = (npc.x + 0.5) * TILE_PX;
    const footY = (npc.y + 0.92) * TILE_PX;
    if (
      centerX < camX - 64 ||
      centerX > camX + VIEWPORT_W + 64 ||
      footY < camY - 64 ||
      footY > camY + VIEWPORT_H + 96
    ) {
      continue;
    }

    const spriteKey = state.factorySaved && npc.spriteSaved ? npc.spriteSaved : npc.sprite;
    const img = assets.sprites[spriteKey];
    const scale = (npc.scale ?? 0.74) * 0.78;

    entities.push({
      sortY: npc.y,
      draw: () => {
        const npcFootY = (npc.y + 0.88) * TILE_PX;
        ctx.fillStyle = 'rgba(12, 16, 26, 0.36)';
        ctx.beginPath();
        ctx.ellipse(centerX, npcFootY, 11, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        if (img) {
          const dw = Math.round(img.width * scale);
          const dh = Math.round(img.height * scale);
          const bounce =
            state.factorySaved && npc.spriteSaved
              ? Math.abs(Math.round(Math.sin(timeMs / 180 + npc.x * 2) * 4))
              : 0;
          ctx.drawImage(
            img,
            Math.round(centerX - dw / 2),
            Math.round(npcFootY - dh - bounce),
            dw,
            dh
          );
        }
      },
    });
  }

  // Player (Nicolas — proportional 2.5D scale fitting cleanly inside 32x32 floor tiles!)
  const nicolasImg = assets.sprites[`nicolas_${playerDir}`] || assets.sprites.nicolas_down;
  const playerCenterX = (renderX + 0.5) * TILE_PX;
  const playerFootY = (renderY + 0.88) * TILE_PX;
  entities.push({
    sortY: renderY + 0.05,
    draw: () => {
      const walkBob = isMoving ? Math.abs(Math.round(Math.sin(timeMs / 75) * 2.5)) : 0;

      ctx.fillStyle = 'rgba(12, 16, 26, 0.4)';
      ctx.beginPath();
      ctx.ellipse(playerCenterX, playerFootY, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (nicolasImg) {
        const scale = 0.58;
        const dw = Math.round(nicolasImg.width * scale);
        const dh = Math.round(nicolasImg.height * scale);
        ctx.drawImage(
          nicolasImg,
          Math.round(playerCenterX - dw / 2),
          Math.round(playerFootY - dh - walkBob),
          dw,
          dh
        );
      }
    },
  });

  entities.sort((a, b) => a.sortY - b.sortY);
  for (const ent of entities) ent.draw();

  // 4b. True 2.5D Perspective Foreground Layer (world_fg.png):
  // Draws South wall coping lips, doorway arch lintels, and upper overhangs of tall props
  // (Snowflake cylinder, Igloo roof, Pine tops, Bunk tops, Sleigh) IN FRONT of sprites!
  ctx.drawImage(
    assets.worldFg,
    camX,
    camY,
    VIEWPORT_W,
    VIEWPORT_H,
    camX,
    camY,
    VIEWPORT_W,
    VIEWPORT_H
  );

  // 4b-bis. Live foreground atmosphere: flickering lanterns, elf mood bubbles & Christmas fairy garlands!
  renderWorldForegroundAtmosphere(ctx, viewport, state, world.npcs, timeMs);

  // 4c. Context bubble `!` drawn ON TOP of foreground occlusion so it is always crisp & readable
  const ahead = findWorldInteractableAhead(
    world,
    state,
    Math.round(renderX),
    Math.round(renderY),
    playerDir
  );
  if (ahead && !isMoving) {
    const bx = Math.round(playerCenterX - 10);
    const by = Math.round(playerFootY - 50 + Math.sin(timeMs / 220) * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx, by, 20, 14);
    ctx.strokeStyle = '#12121a';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, 20, 14);
    ctx.fillStyle = '#c8242c';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', playerCenterX, by + 10);
  }

  ctx.restore();

  // 5. Epilogue festive golden glow (subtle warm screen-space aura)
  if (state.factorySaved) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.055 + 0.03 * Math.sin(timeMs / 440);
    ctx.fillStyle = `rgba(255, 220, 120, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
    ctx.restore();
  }

  // 6. Ambient falling pixel snow (in Polar Dock Zone 7 OR golden festive snow everywhere once saved!)
  const curZone = detectZoneAt(world, Math.round(renderX), Math.round(renderY));
  if (curZone && curZone.id !== bannerZoneId) {
    bannerZoneId = curZone.id;
    bannerStartMs = timeMs;
    bannerLabel = `ZONE ${curZone.index} · ${curZone.shortName.toUpperCase()}`;
    bannerColor = curZone.color;
  }

  if (curZone?.ambientSnow || state.factorySaved) {
    ctx.fillStyle = state.factorySaved ? 'rgba(255, 248, 196, 0.85)' : 'rgba(255, 255, 255, 0.85)';
    for (const f of SNOWFLAKES) {
      const sy = (f.y + timeMs * 0.045 * f.speed) % VIEWPORT_H;
      const sx =
        (f.x + Math.sin(timeMs / 900 + f.y) * 14 + timeMs * 0.01 * f.drift + VIEWPORT_W) %
        VIEWPORT_W;
      ctx.fillRect(Math.round(sx), Math.round(sy), f.size, f.size);
    }
  }

  // 6b. Retro Cinematic Zone Entry Ribbon (slides in cleanly at top-left for 2.4s on zone change!)
  const bannerElapsed = timeMs - bannerStartMs;
  if (bannerLabel && bannerElapsed >= 0 && bannerElapsed < 2400) {
    const alpha =
      bannerElapsed < 250
        ? bannerElapsed / 250
        : bannerElapsed > 1950
        ? (2400 - bannerElapsed) / 450
        : 1;
    const slideX = Math.round((1 - Math.min(1, bannerElapsed / 220)) * -40);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const bx = 12 + slideX;
    const by = 12;
    const bw = 276;
    const bh = 28;
    ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = state.factorySaved ? '#ffd84d' : bannerColor;
    ctx.fillRect(bx, by, 6, bh);
    ctx.strokeStyle = state.factorySaved ? '#ffd84d' : '#7b96c4';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#f8f8f8';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(bannerLabel, bx + 14, by + 18);
    ctx.restore();
  } else if (state.factorySaved) {
    // Celebratory Epilogue objective badge in top-left once factory is reboosted!
    ctx.save();
    const glow = Math.floor(timeMs / 450) % 2 === 0;
    ctx.fillStyle = 'rgba(22, 16, 8, 0.86)';
    ctx.fillRect(12, 12, 290, 24);
    ctx.strokeStyle = glow ? '#ffe66d' : '#d6a438';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 290, 24);
    ctx.fillStyle = '#fff5b8';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('★ USINE ILLUMINÉE · PORTAIL ZONE 1', 20, 27);
    ctx.restore();
  }

  // 7. Golden shockwave expansion on Magic Snowflake release
  if (shockwaveProgress > 0 && shockwaveProgress < 1) {
    ctx.save();
    const radius = shockwaveProgress * 460;
    const alpha = 1 - shockwaveProgress;
    ctx.strokeStyle = `rgba(255, 235, 130, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 14 * (1 - shockwaveProgress * 0.5);
    ctx.beginPath();
    ctx.arc(VIEWPORT_W / 2, VIEWPORT_H / 2, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.6).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
    ctx.restore();
  }

  // 8. LIVE AMONG-US-STYLE CORNER MINI-MAP RADAR (top-right!)
  drawCornerMinimap(ctx, world, state, renderX, renderY, timeMs);
}

function drawCornerMinimap(
  ctx: CanvasRenderingContext2D,
  world: WorldDef,
  state: GameState,
  px: number,
  py: number,
  timeMs: number
): void {
  const mw = 136;
  const mh = 118;
  const ox = VIEWPORT_W - mw - 10;
  const oy = 10;
  const sx = (mw - 12) / world.cols;
  const sy = (mh - 24) / world.rows;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.82)';
  ctx.fillRect(ox, oy, mw, mh);
  ctx.strokeStyle = '#6e88b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(ox, oy, mw, mh);

  // Draw corridors
  ctx.fillStyle = '#4b5a78';
  for (const c of world.corridors) {
    ctx.fillRect(
      ox + 6 + c.x * sx,
      oy + 6 + c.y * sy,
      Math.max(2, c.w * sx),
      Math.max(2, c.h * sy)
    );
  }

  // Draw all 8 irregular zones (visited = bright zone color, unvisited = dim blueprint silhouette)
  for (const z of world.zones) {
    const visited = state.visitedRooms.includes(z.id);
    ctx.fillStyle = visited ? z.color : 'rgba(62, 76, 102, 0.55)';
    for (const r of z.rects) {
      ctx.fillRect(ox + 6 + r.x * sx, oy + 6 + r.y * sy, r.w * sx, r.h * sy);
    }
  }

  // Draw blast doors (red = locked, green = open)
  for (const d of world.doors) {
    ctx.fillStyle = isDoorLocked(d, state.flags) ? '#ff4d5a' : '#4de896';
    ctx.fillRect(ox + 6 + d.x * sx, oy + 6 + d.y * sy, Math.max(3, d.w * sx), Math.max(3, d.h * sy));
  }

  // Live pulsing player marker (Nicolas!)
  const pulse = Math.floor(timeMs / 320) % 2 === 0;
  ctx.fillStyle = pulse ? '#ffffff' : '#ffe066';
  ctx.fillRect(Math.round(ox + 6 + px * sx - 2), Math.round(oy + 6 + py * sy - 2), 5, 5);

  // Tiny legend `[M] CARTE`
  ctx.fillStyle = '#d6e6ff';
  ctx.font = '7px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('[M] CARTE', ox + mw / 2, oy + mh - 5);
  ctx.restore();
}
