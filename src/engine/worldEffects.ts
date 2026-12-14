import { TILE_PX } from './movement';
import { GameState } from './types';

export interface ViewportRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function isRectVisible(vp: ViewportRect, x: number, y: number, w: number, h: number, pad = 64): boolean {
  return (
    x + w >= vp.x - pad &&
    x <= vp.x + vp.w + pad &&
    y + h >= vp.y - pad &&
    y <= vp.y + vp.h + pad
  );
}

function drawGlowCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colorInner: string,
  colorOuter: string
): void {
  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  grad.addColorStop(0, colorInner);
  grad.addColorStop(1, colorOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Pass A (WORLD BACKGROUND OVERLAY — drawn AFTER world_bg.png & BEFORE Y-sorted sprites):
 * - Animated floor portals, alive conveyor belt with rolling gifts, ECG waveform, CRT scanlines,
 *   5-fuse LED states, coffee drips/steam, glowing igloo hearth, golden elevator key beacon,
 *   and Magic Snowflake energy rings.
 */
export function renderWorldAmbientEffects(
  ctx: CanvasRenderingContext2D,
  vp: ViewportRect,
  state: GameState,
  timeMs: number
): void {
  const saved = state.factorySaved;

  // === ZONE 1: Cracked Frozen Portal -> Radiant Golden Portal in Epilogue ===
  {
    const cx = 39 * TILE_PX;
    const cy = 64.4 * TILE_PX;
    if (isRectVisible(vp, cx - 96, cy - 96, 192, 192)) {
      const pulse = 0.5 + 0.5 * Math.sin(timeMs / 420);
      if (saved) {
        // Transformed swirling golden Christmas portal!
        drawGlowCircle(
          ctx,
          cx,
          cy,
          82 + pulse * 14,
          `rgba(255, 238, 128, ${(0.55 + pulse * 0.25).toFixed(2)})`,
          'rgba(255, 190, 48, 0)'
        );
        // Rotating golden pixel ring particles
        for (let i = 0; i < 12; i++) {
          const ang = (timeMs / 900) + (i * Math.PI * 2) / 12;
          const rx = cx + Math.cos(ang) * (40 + Math.sin(timeMs / 350 + i) * 5);
          const ry = cy + Math.sin(ang) * (28 + Math.cos(timeMs / 350 + i) * 4);
          ctx.fillStyle = i % 2 === 0 ? '#fffbe0' : '#ffd84d';
          ctx.fillRect(Math.round(rx - 3), Math.round(ry - 3), 6, 6);
        }
        // Rising warm sparkles
        for (let i = 0; i < 8; i++) {
          const life = ((timeMs / 1400 + i * 0.13) % 1);
          const sx = cx + Math.sin(i * 2.1 + timeMs / 500) * 46;
          const sy = cy + 12 - life * 58;
          ctx.fillStyle = `rgba(255, 248, 180, ${(1 - life).toFixed(2)})`;
          ctx.fillRect(Math.round(sx), Math.round(sy), 4, 4);
        }
      } else {
        // Cold eerie pulsing frost glow & mist motes
        drawGlowCircle(
          ctx,
          cx,
          cy,
          76 + pulse * 10,
          `rgba(116, 224, 255, ${(0.22 + pulse * 0.14).toFixed(2)})`,
          'rgba(80, 190, 255, 0)'
        );
        for (let i = 0; i < 5; i++) {
          const life = ((timeMs / 2400 + i * 0.21) % 1);
          const sx = cx - 34 + ((i * 19) % 68);
          const sy = cy + 6 - life * 34;
          ctx.fillStyle = `rgba(210, 246, 255, ${((1 - life) * 0.65).toFixed(2)})`;
          ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
        }
      }
    }
  }

  // === ZONE 2: Factory Wall Clock + Stalled Sparks -> Alive Conveyor Belt with Rolling Gifts! ===
  {
    const bx = 26 * TILE_PX;
    const by = 40 * TILE_PX;
    if (isRectVisible(vp, bx, by, 27 * TILE_PX, 6 * TILE_PX)) {
      // Live ticking red second hand on factory wall clock (center at 36*32+20, 40*32+28)
      const clockCx = 36 * TILE_PX + 20;
      const clockCy = 40 * TILE_PX + 28;
      const secAng = ((timeMs / 1000) * (Math.PI * 2)) / 60 - Math.PI / 2;
      ctx.strokeStyle = '#d9383a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(clockCx, clockCy);
      ctx.lineTo(
        Math.round(clockCx + Math.cos(secAng) * 10),
        Math.round(clockCy + Math.sin(secAng) * 10)
      );
      ctx.stroke();

      const beltY = 42 * TILE_PX;
      const beltW = 18 * TILE_PX;
      if (saved) {
        // ALIVE CONVEYOR BELT! Moving treads + colorful wrapped gifts rolling continuously!
        ctx.fillStyle = '#9a726a';
        ctx.fillRect(bx + 2, beltY + 4, beltW - 4, 14);
        const treadShift = Math.floor((timeMs / 32) % 14);
        ctx.fillStyle = '#563432';
        for (let tx = bx + 4 + treadShift; tx < bx + beltW - 4; tx += 14) {
          ctx.fillRect(tx, beltY + 4, 2, 14);
        }

        // Rolling wrapped Christmas gifts along the entire 18-tile belt!
        const giftColors = ['#d63c42', '#3ea65b', '#e6b23a', '#4888d6', '#c85094'];
        const ribbonColors = ['#fff2a6', '#ffd24c', '#d63c42', '#ffffff', '#ffe680'];
        const spacing = 74;
        const count = Math.ceil(beltW / spacing) + 1;
        const scrollPx = (timeMs * 0.048) % spacing;
        for (let i = 0; i < count; i++) {
          const gx = bx + 6 + i * spacing + scrollPx - spacing;
          if (gx < bx + 4 || gx > bx + beltW - 24) continue;
          const ci = (i + Math.floor((timeMs * 0.048) / spacing)) % giftColors.length;
          const gy = beltY + 1 + ((i % 2) * 2);
          ctx.fillStyle = '#1c1214';
          ctx.fillRect(Math.round(gx - 2), gy - 2, 22, 18);
          ctx.fillStyle = giftColors[(ci + giftColors.length) % giftColors.length];
          ctx.fillRect(Math.round(gx), gy, 18, 14);
          ctx.fillStyle = ribbonColors[(ci + ribbonColors.length) % ribbonColors.length];
          ctx.fillRect(Math.round(gx + 7), gy, 4, 14);
          ctx.fillRect(Math.round(gx), gy + 5, 18, 3);
        }
      } else {
        // Occasional short-circuit electric spark from the two dangling cables at x=34..35
        const sparkCycle = (timeMs % 2800);
        if (sparkCycle < 140 || (sparkCycle > 220 && sparkCycle < 300)) {
          const sx = 34 * TILE_PX + 20;
          const sy = beltY + 32;
          ctx.fillStyle = '#fff59d';
          ctx.fillRect(sx - 5, sy - 1, 11, 2);
          ctx.fillRect(sx - 1, sy - 5, 2, 11);
          ctx.fillStyle = '#70e1ff';
          ctx.fillRect(sx - 3, sy - 3, 6, 6);
        }
      }
    }
  }

  // === ZONE 3: Coffee Maker Drip (broken) -> Hot Rising Steam (repaired or Epilogue) ===
  {
    const cx = 10.6 * TILE_PX;
    const cy = 42.2 * TILE_PX;
    if (isRectVisible(vp, cx - 48, cy - 48, 128, 128)) {
      const repaired = Boolean(state.flags.room3_door_open) || saved;
      if (repaired) {
        // Cozy rising steam curls above coffee machine & dining table mugs!
        for (let i = 0; i < 4; i++) {
          const phase = ((timeMs / 1500 + i * 0.25) % 1);
          const sx = cx + Math.sin(phase * Math.PI * 2 + i) * 5 + (i % 2) * 14;
          const sy = cy - 12 - phase * 26;
          ctx.fillStyle = `rgba(245, 250, 232, ${((1 - phase) * 0.65).toFixed(2)})`;
          ctx.fillRect(Math.round(sx), Math.round(sy), 4, 4);
        }
      } else {
        // Slow sad coffee drip falling into the puddle
        const dropPhase = (timeMs % 1400) / 1400;
        if (dropPhase < 0.45) {
          const dy = 42 * TILE_PX + 6 + (dropPhase / 0.45) * 26;
          ctx.fillStyle = '#3b2010';
          ctx.fillRect(Math.round(10 * TILE_PX + 20), Math.round(dy), 4, 5);
        } else if (dropPhase < 0.6) {
          ctx.fillStyle = '#5c341a';
          ctx.fillRect(Math.round(10 * TILE_PX + 16), Math.round(42 * TILE_PX + 32), 12, 2);
        }
      }
    }
  }

  // === ZONE 4: Vintage CRT Monitor Flicker + Jammed Photocopier LED ===
  {
    if (isRectVisible(vp, 15 * TILE_PX, 23 * TILE_PX, 12 * TILE_PX, 11 * TILE_PX)) {
      // Photocopier status LED (blinking red jam -> steady green when saved)
      const pxLedX = 16 * TILE_PX + 46;
      const pxLedY = 24 * TILE_PX + 42;
      const jamBlink = Math.floor(timeMs / 360) % 2 === 0;
      ctx.fillStyle = saved ? '#4de896' : jamBlink ? '#ff464e' : '#781820';
      ctx.fillRect(pxLedX, pxLedY, 6, 4);

      // Solange's CRT Monitor live phosphor scanline & blinking prompt
      const crtX = 22 * TILE_PX + 34;
      const crtY = 30 * TILE_PX + 10;
      const crtUnlocked = Boolean(state.flags.room4_door_open) || saved;
      const scanY = Math.floor((timeMs / 90) % 18);
      ctx.fillStyle = crtUnlocked ? 'rgba(92, 255, 168, 0.28)' : 'rgba(116, 238, 154, 0.20)';
      ctx.fillRect(crtX, crtY + scanY, 24, 2);
      if (Math.floor(timeMs / 460) % 2 === 0) {
        ctx.fillStyle = crtUnlocked ? '#66ffaa' : '#96f2a6';
        ctx.fillRect(crtX + 4, crtY + 12, 6, 3);
      }
    }
  }

  // === ZONE 5: Live Scrolling ECG Heart-Rate Monitor + 6-Slot Healing Pods ===
  {
    if (isRectVisible(vp, 35 * TILE_PX, 22 * TILE_PX, 16 * TILE_PX, 8 * TILE_PX)) {
      // Real-time scrolling ECG waveform on wall monitor (x=38*32+6, y=23*32+12, w=44, h=30)
      const mx = 38 * TILE_PX + 10;
      const my = 23 * TILE_PX + 16;
      const mw = 36;
      ctx.fillStyle = '#14262a';
      ctx.fillRect(mx, my, mw, 22);
      const speed = saved ? 0.055 : 0.022;
      const phasePx = Math.floor(timeMs * speed) % mw;
      ctx.fillStyle = saved ? '#5effb0' : '#4ec498';
      for (let i = 0; i < mw; i += 2) {
        const rel = (i - phasePx + mw) % mw;
        let dy = 11;
        if (rel === 6) dy = 7;
        else if (rel === 8) dy = saved ? 2 : 5;
        else if (rel === 10) dy = saved ? 18 : 14;
        else if (rel === 12) dy = 10;
        ctx.fillRect(mx + i, my + dy, 2, 2);
      }
      // Bright leading ECG dot
      ctx.fillStyle = '#d8ffec';
      ctx.fillRect(mx + ((phasePx + 12) % mw), my + 10, 3, 3);

      // 6-slot healing machine chasing pod glow
      const activePod = Math.floor(timeMs / (saved ? 180 : 420)) % 6;
      const podCol = activePod % 3;
      const podRow = Math.floor(activePod / 3);
      const podX = Math.round(41.2 * TILE_PX + podCol * 22);
      const podY = Math.round(24.0 * TILE_PX + podRow * 16);
      ctx.fillStyle = saved ? 'rgba(255, 240, 128, 0.8)' : 'rgba(168, 244, 255, 0.72)';
      ctx.fillRect(podX, podY, 10, 10);
    }
  }

  // === ZONE 6: 5-Fuse Wall Panel LEDs + Bike Sparks + Sleigh Magic Dust ===
  {
    if (isRectVisible(vp, 57 * TILE_PX, 26 * TILE_PX, 24 * TILE_PX, 15 * TILE_PX)) {
      const fusesDone = Boolean(state.flags.room6_door_open) || saved;
      const fx = 58 * TILE_PX + 8;
      const fy = 26 * TILE_PX + 8;
      for (let i = 0; i < 5; i++) {
        const sx = fx + 13 + i * 18;
        const on = fusesDone || (i % 2 === 1 && Math.floor(timeMs / 650 + i) % 2 === 0);
        ctx.fillStyle = fusesDone ? '#4ef29c' : on ? '#ffb84d' : '#f04646';
        ctx.fillRect(sx, fy + 18, 6, 8);
      }

      // Energy pulse traveling down orange cable once fuses are balanced!
      if (fusesDone) {
        const pulseY = fy + 46 + ((timeMs * 0.08) % (5 * TILE_PX));
        ctx.fillStyle = '#ffe878';
        ctx.fillRect(fx + 50, Math.round(pulseY), 9, 8);
      } else if (!state.flags.randolf_freed) {
        // Electric spark near bike generator while Randolf is still pedaling!
        if ((timeMs % 2100) < 160) {
          ctx.fillStyle = '#9cf0ff';
          ctx.fillRect(Math.round(59.6 * TILE_PX), Math.round(32.8 * TILE_PX), 8, 2);
          ctx.fillRect(Math.round(59.6 * TILE_PX + 3), Math.round(32.8 * TILE_PX - 3), 2, 8);
        }
      }

      // Shimmering golden dust around Santa's Sleigh in Epilogue
      if (saved) {
        for (let i = 0; i < 8; i++) {
          const life = ((timeMs / 1700 + i * 0.14) % 1);
          const gx = 67 * TILE_PX + ((i * 29) % (5 * TILE_PX));
          const gy = 36 * TILE_PX - life * 72;
          ctx.fillStyle = `rgba(255, 238, 128, ${((1 - life) * 0.85).toFixed(2)})`;
          ctx.fillRect(Math.round(gx), Math.round(gy), 4, 4);
        }
      }
    }
  }

  // === ZONE 7: Igloo Warm Hearth + Golden Ice Key Beacon ===
  {
    if (isRectVisible(vp, 59 * TILE_PX, 4 * TILE_PX, 22 * TILE_PX, 17 * TILE_PX)) {
      // Cozy flickering orange warmth inside Tim-Tim's igloo entrance!
      const flick = 0.5 + 0.5 * Math.sin(timeMs / 190);
      drawGlowCircle(
        ctx,
        60.7 * TILE_PX,
        8.2 * TILE_PX,
        28 + flick * 6,
        `rgba(255, 192, 84, ${(0.28 + flick * 0.12).toFixed(2)})`,
        'rgba(255, 160, 48, 0)'
      );

      // Pulsing golden key star on the frozen ice lake until collected
      const hasKey = state.inventory.includes('item_elevator_key') || Boolean(state.flags.room7_door_open);
      if (!hasKey) {
        const kx = 69.5 * TILE_PX;
        const ky = 16.5 * TILE_PX;
        const p = 0.5 + 0.5 * Math.sin(timeMs / 240);
        drawGlowCircle(
          ctx,
          kx,
          ky,
          24 + p * 8,
          `rgba(255, 232, 92, ${(0.45 + p * 0.3).toFixed(2)})`,
          'rgba(255, 210, 60, 0)'
        );
        ctx.fillStyle = '#fff9c4';
        const arm = p > 0.5 ? 7 : 5;
        ctx.fillRect(Math.round(kx - arm), Math.round(ky - 1), arm * 2 + 1, 3);
        ctx.fillRect(Math.round(kx - 1), Math.round(ky - arm), 3, arm * 2 + 1);
      }
    }
  }

  // === ZONE 8: Pulsing Magic Snowflake Core & Brass Wall Sconces ===
  {
    const cx = 37 * TILE_PX;
    const cy = 12 * TILE_PX;
    if (isRectVisible(vp, 27 * TILE_PX, 3 * TILE_PX, 20 * TILE_PX, 16 * TILE_PX)) {
      const pulse = 0.5 + 0.5 * Math.sin(timeMs / 360);
      if (saved) {
        // Liberated radiant golden + diamond snowflake energy!
        drawGlowCircle(
          ctx,
          cx,
          cy,
          140 + pulse * 26,
          `rgba(255, 240, 148, ${(0.34 + pulse * 0.16).toFixed(2)})`,
          'rgba(128, 226, 255, 0)'
        );
        for (let i = 0; i < 14; i++) {
          const ang = (timeMs / 1100) + (i * Math.PI * 2) / 14;
          const r = 46 + Math.sin(timeMs / 400 + i * 1.3) * 18;
          const sx = cx + Math.cos(ang) * r;
          const sy = cy + Math.sin(ang) * r * 0.72;
          ctx.fillStyle = i % 2 === 0 ? '#fff5a6' : '#c6f4ff';
          ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 5, 5);
        }
      } else {
        // Captive icy-blue magical pulse & orbiting frost motes
        drawGlowCircle(
          ctx,
          cx,
          cy,
          110 + pulse * 18,
          `rgba(116, 224, 255, ${(0.24 + pulse * 0.14).toFixed(2)})`,
          'rgba(72, 180, 255, 0)'
        );
        for (let i = 0; i < 8; i++) {
          const ang = (timeMs / 1800) + (i * Math.PI * 2) / 8;
          const sx = cx + Math.cos(ang) * 44;
          const sy = cy + Math.sin(ang) * 30;
          ctx.fillStyle = 'rgba(218, 248, 255, 0.85)';
          ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
        }
      }
    }
  }
}

/**
 * Pass B (WORLD FOREGROUND OVERLAY — drawn AFTER sprites & world_fg.png):
 * - Flickering warm lantern light halos across Zones 1, 6, 7, 8
 * - Elf mood bubbles (sleepy '...' during burn-out vs joyful bouncing gold stars in Epilogue!)
 * - FULL ILLUMINATED CHRISTMAS FAIRY-LIGHT GARLANDS draped along the North walls of ALL 7 indoor zones!
 */
export function renderWorldForegroundAtmosphere(
  ctx: CanvasRenderingContext2D,
  vp: ViewportRect,
  state: GameState,
  npcs: Array<{ x: number; y: number; spriteSaved?: string }>,
  timeMs: number
): void {
  const saved = state.factorySaved;

  // 1. Live flickering warm lantern & sconce light halos (Zones 1, 6, 7, 8)
  const LANTERNS: Array<[number, number, number]> = [
    [32.0, 66.2, 62],  // Zone 1 SW lantern
    [46.0, 66.2, 62],  // Zone 1 SE lantern
    [77.2, 30.6, 66],  // Zone 6 Stable lantern
    [64.55, 9.0, 74],  // Zone 7 Igloo lantern
    [64.15, 18.4, 74], // Zone 7 Garage boardwalk lantern
    [60.65, 12.9, 74], // Zone 7 Skybridge lantern
    [33.5, 3.6, 56],   // Zone 8 Left sconce
    [40.5, 3.6, 56],   // Zone 8 Right sconce
  ];
  for (let i = 0; i < LANTERNS.length; i++) {
    const [tx, ty, baseR] = LANTERNS[i];
    const lx = tx * TILE_PX;
    const ly = ty * TILE_PX;
    if (!isRectVisible(vp, lx - baseR, ly - baseR, baseR * 2, baseR * 2, 16)) continue;
    const flick = 0.5 + 0.5 * Math.sin(timeMs / 240 + i * 1.9);
    const boost = saved ? 1.35 : 1.0;
    drawGlowCircle(
      ctx,
      lx,
      ly,
      (baseR + flick * 8) * boost,
      `rgba(255, 214, 108, ${((0.18 + flick * 0.08) * boost).toFixed(2)})`,
      'rgba(255, 180, 60, 0)'
    );
  }

  // 2. Subtle animated mood indicators above NPCs (burn-out fatigue dots vs Epilogue joyful stars!)
  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];
    if (!npc.spriteSaved) continue;
    const nx = (npc.x + 0.5) * TILE_PX;
    const ny = (npc.y - 0.55) * TILE_PX;
    if (!isRectVisible(vp, nx - 24, ny - 24, 48, 48, 16)) continue;

    if (saved) {
      // Joyful floating golden star / festive note!
      const bob = Math.sin(timeMs / 220 + i * 1.4) * 4;
      const sx = Math.round(nx + 10);
      const sy = Math.round(ny - 6 + bob);
      ctx.fillStyle = i % 2 === 0 ? '#ffe866' : '#ff8a98';
      ctx.fillRect(sx - 3, sy, 7, 2);
      ctx.fillRect(sx, sy - 3, 2, 7);
    } else {
      // Slow burn-out catatonic "..." floating lazily
      const phase = Math.floor((timeMs / 650 + i) % 4);
      if (phase > 0) {
        const bx = Math.round(nx + 8);
        const by = Math.round(ny - 2 - Math.sin(timeMs / 600 + i) * 2);
        ctx.fillStyle = 'rgba(200, 218, 236, 0.72)';
        for (let d = 0; d < phase; d++) {
          ctx.fillRect(bx + d * 4, by, 2, 2);
        }
      }
    }
  }

  // 3. ILLUMINATED CHRISTMAS FAIRY-LIGHT GARLANDS across ALL 7 indoor zones once saved!
  if (!saved) return;

  // [x0, x1, wallTopY] for every indoor room North wall!
  const GARLAND_SPANS: Array<[number, number, number]> = [
    [31, 47, 57], // Zone 1 Hall
    [26, 44, 40], // Zone 2 Main Workshop
    [44, 53, 42], // Zone 2 East Wing
    [4, 19, 40],  // Zone 3 Dormitory
    [9, 26, 19],  // Zone 4 RH Main
    [4, 9, 21],   // Zone 4 RH West Annex
    [35, 51, 23], // Zone 5 Infirmary
    [57, 74, 26], // Zone 6 Hangar Main
    [74, 81, 28], // Zone 6 Stable Bay
    [27, 47, 3],  // Zone 8 Council Chamber
  ];
  const BULB_COLORS = [
    { core: '#ff5258', glow: 'rgba(255, 82, 88, 0.42)' },
    { core: '#ffe45e', glow: 'rgba(255, 228, 94, 0.44)' },
    { core: '#4ef29c', glow: 'rgba(78, 242, 156, 0.42)' },
    { core: '#68d8ff', glow: 'rgba(104, 216, 255, 0.42)' },
  ];

  const waveStep = Math.floor(timeMs / 260);
  for (const [x0, x1, wy] of GARLAND_SPANS) {
    const px0 = x0 * TILE_PX + 6;
    const px1 = x1 * TILE_PX - 6;
    const py = wy * TILE_PX + 10;
    if (!isRectVisible(vp, px0, py - 16, px1 - px0, 40, 24)) continue;

    // Dark pixel garland cord draping in gentle arcs every 2 tiles
    ctx.strokeStyle = '#1b2620';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const segW = TILE_PX * 2;
    for (let sx = px0; sx < px1; sx += segW) {
      const ex = Math.min(px1, sx + segW);
      const midX = (sx + ex) / 2;
      ctx.moveTo(sx, py);
      ctx.quadraticCurveTo(midX, py + 11, ex, py);
    }
    ctx.stroke();

    // Alternating glowing fairy-light pixel bulbs along the draping wire!
    let bulbIdx = 0;
    for (let bx = px0 + 10; bx < px1 - 6; bx += 18) {
      const t = ((bx - px0) % segW) / segW;
      const sag = Math.sin(t * Math.PI) * 6;
      const by = Math.round(py + sag + 1);
      const col = BULB_COLORS[bulbIdx % BULB_COLORS.length];
      const bright = (bulbIdx + waveStep) % 2 === 0;

      if (bright) {
        drawGlowCircle(ctx, bx + 2, by + 2, 11, col.glow, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, by, 4, 4);
        ctx.fillStyle = col.core;
        ctx.fillRect(bx + 1, by + 1, 3, 3);
      } else {
        ctx.fillStyle = col.core;
        ctx.fillRect(bx, by, 4, 4);
      }
      bulbIdx++;
    }
  }
}
