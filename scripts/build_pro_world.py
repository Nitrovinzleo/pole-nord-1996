import math
import os
from typing import List, Tuple, Dict, Optional
from PIL import Image, ImageDraw

ROOT = r"c:\Users\vhoeb\Desktop\Code perso\escape game"
PROPS_DIR = os.path.join(ROOT, "public", "assets", "props")
OUT_BG = os.path.join(ROOT, "public", "assets", "world_bg.png")
OUT_FG = os.path.join(ROOT, "public", "assets", "world_fg.png")
OUT_GRID_TS = os.path.join(ROOT, "src", "data", "generatedGrid.ts")
SCRATCH = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469\scratch"
os.makedirs(SCRATCH, exist_ok=True)

TILE = 32
COLS = 84
ROWS = 72
W = COLS * TILE  # 2688
H = ROWS * TILE  # 2304

# Load ALL 24 cleanly cutout transparent front-facing 1996 pixel-art prop models
PROPS: Dict[str, Image.Image] = {}
for fname in os.listdir(PROPS_DIR):
    if fname.endswith(".png"):
        PROPS[fname[:-4]] = Image.open(os.path.join(PROPS_DIR, fname)).convert("RGBA")

# Collision grid: '#' solid, '.' walkable, 'I' ice, 'R' rock stopper
grid: List[List[str]] = [["#" for _ in range(COLS)] for _ in range(ROWS)]


def set_rect_grid(x: int, y: int, w: int, h: int, ch: str):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if 0 <= xx < COLS and 0 <= yy < ROWS:
                grid[yy][xx] = ch


# ============================================================
# 1. ROOM THEMES & ARCHITECTURAL SILHOUETTES
# ============================================================
THEMES = {
    "room1": {
        "floor_a": (176, 228, 248),
        "floor_b": (158, 214, 240),
        "grout": (106, 164, 198),
        "wall_top": (74, 120, 158),
        "wall_mid": (114, 164, 202),
        "wall_base": (52, 86, 122),
        "hull": (18, 28, 48),
        "hull_hi": (64, 108, 148),
        "accent": (194, 242, 255),
    },
    "room2": {
        "floor_a": (236, 224, 208),
        "floor_b": (224, 210, 192),
        "grout": (174, 156, 138),
        "wall_top": (122, 58, 62),
        "wall_mid": (164, 88, 90),
        "wall_base": (90, 44, 48),
        "hull": (34, 20, 24),
        "hull_hi": (140, 78, 82),
        "accent": (222, 150, 104),
    },
    "room3": {
        "floor_a": (204, 212, 132),
        "floor_b": (192, 200, 120),
        "grout": (146, 154, 86),
        "wall_top": (126, 136, 68),
        "wall_mid": (172, 182, 102),
        "wall_base": (92, 102, 50),
        "hull": (26, 32, 18),
        "hull_hi": (122, 134, 68),
        "accent": (232, 238, 166),
    },
    "room4": {
        "floor_a": (142, 162, 186),
        "floor_b": (130, 150, 174),
        "grout": (92, 110, 132),
        "wall_top": (78, 96, 118),
        "wall_mid": (114, 134, 156),
        "wall_base": (58, 74, 94),
        "hull": (20, 28, 40),
        "hull_hi": (96, 116, 140),
        "accent": (184, 206, 228),
    },
    "room5": {
        "floor_a": (214, 246, 236),
        "floor_b": (198, 236, 224),
        "grout": (142, 196, 180),
        "wall_top": (108, 178, 158),
        "wall_mid": (162, 216, 200),
        "wall_base": (164, 100, 116),
        "hull": (20, 40, 36),
        "hull_hi": (104, 170, 150),
        "accent": (218, 124, 144),
    },
    "room6": {
        "floor_a": (50, 78, 122),
        "floor_b": (42, 68, 110),
        "grout": (26, 46, 78),
        "wall_top": (34, 56, 92),
        "wall_mid": (58, 88, 132),
        "wall_base": (176, 128, 52),
        "hull": (14, 22, 38),
        "hull_hi": (74, 106, 152),
        "accent": (236, 186, 66),
    },
    "room7": {
        "floor_a": (238, 248, 255),
        "floor_b": (228, 243, 254),
        "grout": (210, 232, 248),
        "wall_top": (110, 160, 204),
        "wall_mid": (160, 202, 234),
        "wall_base": (86, 134, 180),
        "hull": (18, 32, 52),
        "hull_hi": (142, 196, 234),
        "accent": (118, 210, 248),
    },
    "room8": {
        "floor_a": (124, 20, 30),
        "floor_b": (106, 16, 24),
        "grout": (72, 10, 16),
        "wall_top": (92, 42, 32),
        "wall_mid": (132, 66, 46),
        "wall_base": (188, 146, 54),
        "hull": (32, 8, 12),
        "hull_hi": (178, 134, 54),
        "accent": (246, 208, 92),
    },
}

ROOMS_SPEC = {
    "room1": {
        "rects": [(31, 57, 16, 12)],
        "walk_rects": [(31, 59, 16, 10)],
        "north_wall_y": [(31, 47, 57)],
    },
    "room2": {
        "rects": [(26, 40, 18, 13), (44, 42, 9, 11)],
        "walk_rects": [(26, 43, 18, 10), (44, 44, 9, 9)],
        "north_wall_y": [(26, 44, 40), (44, 53, 42)],
    },
    "room3": {
        "rects": [(4, 40, 15, 12), (6, 52, 11, 6)],
        "walk_rects": [(4, 42, 15, 10), (6, 52, 11, 6)],
        "north_wall_y": [(4, 19, 40)],
    },
    "room4": {
        "rects": [(9, 19, 17, 15), (4, 21, 5, 11)],
        "walk_rects": [(9, 21, 17, 13), (4, 23, 5, 9)],
        "north_wall_y": [(9, 26, 19), (4, 9, 21)],
    },
    "room5": {
        "rects": [(35, 23, 16, 14)],
        "walk_rects": [(35, 25, 16, 12)],
        "north_wall_y": [(35, 51, 23)],
    },
    "room6": {
        "rects": [(57, 26, 17, 15), (74, 28, 7, 13)],
        "walk_rects": [(57, 28, 17, 13), (74, 30, 7, 11)],
        "north_wall_y": [(57, 74, 26), (74, 81, 28)],
    },
    "room7": {
        "rects": [(59, 3, 22, 18)],
        "walk_rects": [(59, 5, 22, 16)],
        "north_wall_y": [(59, 81, 3)],
    },
    "room8": {
        "rects": [(27, 3, 20, 16)],
        "walk_rects": [(27, 5, 20, 14)],
        "north_wall_y": [(27, 47, 3)],
    },
}

CORRIDORS_SPEC = [
    {"id": "c_1_2", "x": 38, "y": 53, "w": 2, "h": 6, "orient": "V", "floor": (146, 168, 192), "trim": (214, 72, 74)},
    {"id": "c_2_3", "x": 19, "y": 46, "w": 7, "h": 2, "orient": "H", "floor": (162, 168, 142), "trim": (206, 152, 62)},
    {"id": "c_3_4", "x": 15, "y": 34, "w": 2, "h": 8, "orient": "V", "floor": (136, 152, 174), "trim": (204, 68, 76)},
    {"id": "c_4_5", "x": 26, "y": 28, "w": 9, "h": 2, "orient": "H", "floor": (176, 218, 208), "trim": (184, 92, 114)},
    {"id": "c_5_6", "x": 51, "y": 28, "w": 6, "h": 2, "orient": "H", "floor": (122, 146, 174), "trim": (214, 68, 70)},
    {"id": "c_6_7", "x": 65, "y": 21, "w": 3, "h": 7, "orient": "V", "floor": (164, 206, 232), "trim": (236, 184, 64)},
    {"id": "c_7_8", "x": 47, "y": 15, "w": 12, "h": 2, "orient": "H", "floor": (168, 210, 238), "trim": (244, 198, 72)},
    {"id": "c_8_5", "x": 36, "y": 19, "w": 2, "h": 6, "orient": "V", "floor": (166, 204, 234), "trim": (244, 196, 68)},
]


# ============================================================
# 2. INITIALIZE CANVASES & DEEP ARCTIC STARFIELD VOID
# ============================================================
bg = Image.new("RGBA", (W, H), (10, 14, 26, 255))
fg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw_bg = ImageDraw.Draw(bg, "RGBA")
draw_fg = ImageDraw.Draw(fg, "RGBA")

for gx in range(0, W, TILE * 2):
    draw_bg.line([(gx, 0), (gx, H)], fill=(15, 22, 36, 255), width=1)
for gy in range(0, H, TILE * 2):
    draw_bg.line([(0, gy), (W, gy)], fill=(15, 22, 36, 255), width=1)
for i in range(220):
    sx = (i * 197 + 43) % W
    sy = (i * 313 + 71) % H
    c = (170, 210, 250, 255) if i % 4 == 0 else (76, 102, 142, 255)
    sz = 3 if i % 9 == 0 else 2
    draw_bg.rectangle([sx, sy, sx + sz, sy + sz], fill=c)

for rid, spec in ROOMS_SPEC.items():
    for x, y, w, h in spec["walk_rects"]:
        set_rect_grid(x, y, w, h, ".")


# ============================================================
# 3. DRAW EXTERIOR HULLS, FLOORS, & 2-TILE NORTH WALLS
# ============================================================
def draw_room_hull(rid: str, spec: dict):
    t = THEMES[rid]
    cells = set()
    for x, y, w, h in spec["rects"]:
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                cells.add((xx, yy))
    for tx, ty in cells:
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                nx, ny = tx + dx, ty + dy
                if (nx, ny) not in cells:
                    px, py = nx * TILE, ny * TILE
                    draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=t["hull"] + (255,))
                    if dx == 0 and dy == -1:
                        draw_bg.rectangle([px, py + TILE - 6, px + TILE - 1, py + TILE - 1], fill=t["hull_hi"] + (255,))
                        draw_bg.rectangle([px, py + TILE - 2, px + TILE - 1, py + TILE - 1], fill=(12, 16, 24, 255))
                    elif dx == 0 and dy == 1:
                        draw_bg.rectangle([px, py, px + TILE - 1, py + 7], fill=t["hull_hi"] + (255,))
                        draw_bg.rectangle([px, py + 7, px + TILE - 1, py + 9], fill=(12, 16, 24, 255))
                        draw_fg.rectangle([px, py, px + TILE - 1, py + 7], fill=t["hull_hi"] + (255,))
                        draw_fg.rectangle([px, py + 7, px + TILE - 1, py + 9], fill=(12, 16, 24, 255))
                    elif dy == 0 and dx == -1:
                        draw_bg.rectangle([px + TILE - 6, py, px + TILE - 1, py + TILE - 1], fill=t["hull_hi"] + (255,))
                    elif dy == 0 and dx == 1:
                        draw_bg.rectangle([px, py, px + 5, py + TILE - 1], fill=t["hull_hi"] + (255,))


def draw_floor_tile(rid: str, tx: int, ty: int):
    t = THEMES[rid]
    px, py = tx * TILE, ty * TILE
    if rid == "room7":
        # ZERO GRID LINES! Organic layered arctic snowfield!
        draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=(236, 247, 255, 255))
        return
    alt = ((tx + ty) % 2 == 0)
    base = t["floor_a"] if alt else t["floor_b"]
    if rid == "room8":
        draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=base + (255,))
        draw_bg.rectangle([px, py, px + TILE - 1, py], fill=t["grout"] + (255,))
        draw_bg.rectangle([px, py, px, py + TILE - 1], fill=t["grout"] + (255,))
        draw_bg.rectangle([px + 2, py + 2, px + TILE - 3, py + 2], fill=(146, 30, 40, 255))
    else:
        draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=base + (255,))
        draw_bg.rectangle([px, py + TILE - 2, px + TILE - 1, py + TILE - 1], fill=t["grout"] + (255,))
        draw_bg.rectangle([px + TILE - 2, py, px + TILE - 1, py + TILE - 1], fill=t["grout"] + (255,))
        hi = tuple(min(255, c + 14) for c in base) + (255,)
        draw_bg.rectangle([px + 1, py + 1, px + TILE - 3, py + 2], fill=hi)
        draw_bg.rectangle([px + 1, py + 1, px + 2, py + TILE - 3], fill=hi)
        if rid == "room6":
            draw_bg.rectangle([px + 4, py + 4, px + 5, py + 5], fill=(80, 112, 156, 255))
            draw_bg.rectangle([px + TILE - 7, py + TILE - 7, px + TILE - 6, py + TILE - 6], fill=(22, 38, 68, 255))


def draw_north_wall_strip(rid: str, x0: int, x1: int, wy: int):
    t = THEMES[rid]
    px0, px1 = x0 * TILE, x1 * TILE - 1
    py0 = wy * TILE
    py_mid = py0 + 18
    py_base = py0 + 48
    py_bot = py0 + TILE * 2 - 1

    if rid == "room7":
        # Rich icy mountain ridge & snow overhangs along North edge of Polar Clearing
        draw_bg.rectangle([px0, py0, px1, py_bot], fill=(166, 206, 236, 255))
        for tx in range(x0, x1):
            txp = tx * TILE
            draw_bg.rectangle([txp, py0, txp + TILE - 1, py0 + 20], fill=(242, 250, 255, 255))
            # Scalloped overhanging snow lip
            draw_bg.rectangle([txp + 4, py0 + 20, txp + 18, py0 + 26], fill=(242, 250, 255, 255))
            draw_bg.rectangle([txp + 20, py0 + 20, txp + 30, py0 + 24], fill=(214, 236, 252, 255))
            draw_bg.rectangle([txp + 2, py0 + 26, txp + TILE - 3, py_bot - 4], fill=(116, 158, 196, 255))
            draw_bg.rectangle([txp + 6, py0 + 30, txp + TILE - 8, py_bot - 10], fill=(144, 186, 220, 255))
            draw_bg.rectangle([txp, py_bot - 3, txp + TILE - 1, py_bot], fill=(82, 124, 164, 255))
        return

    draw_bg.rectangle([px0, py0, px1, py_mid], fill=t["wall_top"] + (255,))
    draw_bg.rectangle([px0, py_mid, px1, py_base], fill=t["wall_mid"] + (255,))
    draw_bg.rectangle([px0, py_base, px1, py_bot], fill=t["wall_base"] + (255,))
    draw_bg.rectangle([px0, py0, px1, py0 + 3], fill=(18, 22, 32, 255))
    draw_bg.rectangle([px0, py_mid - 2, px1, py_mid + 1], fill=t["accent"] + (255,))
    draw_bg.rectangle([px0, py_base - 2, px1, py_base], fill=(24, 28, 38, 255))
    draw_bg.rectangle([px0, py_bot - 2, px1, py_bot], fill=(18, 22, 32, 255))
    for tx in range(x0, x1, 2):
        txp = tx * TILE
        dark_seam = tuple(max(0, c - 26) for c in t["wall_mid"]) + (255,)
        hi_seam = tuple(min(255, c + 18) for c in t["wall_mid"]) + (255,)
        draw_bg.line([(txp, py0 + 4), (txp, py_bot - 3)], fill=dark_seam, width=2)
        draw_bg.line([(txp + 2, py0 + 4), (txp + 2, py_bot - 3)], fill=hi_seam, width=1)


for rid, spec in ROOMS_SPEC.items():
    draw_room_hull(rid, spec)
    for x, y, w, h in spec["walk_rects"]:
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                draw_floor_tile(rid, xx, yy)
    for x0, x1, wy in spec["north_wall_y"]:
        draw_north_wall_strip(rid, x0, x1, wy)


# ============================================================
# 4. WALL AMBIENT OCCLUSION SHADOWS (Proper alpha_composite — NEVER overwrites BG alpha!)
# ============================================================
ao_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw_ao = ImageDraw.Draw(ao_layer)
for rid, spec in ROOMS_SPEC.items():
    # Soft dark shadow band right under every North wall
    for x0, x1, wy in spec["north_wall_y"]:
        fy = (wy + 2) * TILE
        for i, alpha in enumerate((68, 48, 30, 18, 8)):
            draw_ao.rectangle([x0 * TILE, fy + i * 3, x1 * TILE - 1, fy + i * 3 + 2], fill=(8, 12, 22, alpha))
    # Outer room perimeter AO only (compute union of walk cells so joined wings have ZERO internal seam!)
    walk_cells = set()
    for x, y, w, h in spec["walk_rects"]:
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                walk_cells.add((xx, yy))
    for tx, ty in walk_cells:
        px, py = tx * TILE, ty * TILE
        if (tx - 1, ty) not in walk_cells:
            draw_ao.rectangle([px, py, px + 6, py + TILE - 1], fill=(8, 12, 22, 36))
        if (tx + 1, ty) not in walk_cells:
            draw_ao.rectangle([px + TILE - 7, py, px + TILE - 1, py + TILE - 1], fill=(8, 12, 22, 36))
        if (tx, ty + 1) not in walk_cells:
            draw_ao.rectangle([px, py + TILE - 7, px + TILE - 1, py + TILE - 1], fill=(8, 12, 22, 34))
bg.alpha_composite(ao_layer)


# Switch main draw_bg back to opaque RGB-safe mode (alpha_composite used for all translucency!)
draw_bg = ImageDraw.Draw(bg)


# ============================================================
# 5. HELPER FOR CRISP PIXEL-ART LIGHTING & GROUND DETAILS
# ============================================================
def add_light_pool(cx_px: int, cy_px: int, radius: int, rgb: Tuple[int, int, int], max_alpha: int = 52):
    """Add layered retro pixel-stepped glow rings for warm/magical room atmosphere."""
    steps = 5
    for s in range(steps, 0, -1):
        r = int(radius * (s / steps))
        a = int(max_alpha * (1.0 - (s - 1) / steps) * 0.6)
        overlay = Image.new("RGBA", (r * 2, r * 2), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        od.ellipse([0, 0, r * 2 - 1, r * 2 - 1], fill=rgb + (a,))
        bg.alpha_composite(overlay, (cx_px - r, cy_px - r))


def draw_pixel_envelope(px: int, py: int, tilt: int = 0):
    """Crisp 1996 white wax-sealed Santa envelope fallen on the floor."""
    w, h = 14, 10
    draw_bg.rectangle([px + 2, py + 2, px + w + 2, py + h + 2], fill=(78, 96, 118, 255))
    draw_bg.rectangle([px, py, px + w, py + h], fill=(244, 248, 252, 255), outline=(28, 36, 48, 255), width=2)
    draw_bg.line([(px + 2, py + 2), (px + w // 2, py + 6), (px + w - 2, py + 2)], fill=(142, 158, 178, 255), width=1)
    # Tiny crimson wax seal dot!
    draw_bg.rectangle([px + w // 2 - 1, py + 4, px + w // 2 + 1, py + 6], fill=(206, 46, 54, 255))


def draw_rug(tx0: int, ty0: int, tw: int, th: int, body: Tuple[int, int, int], border: Tuple[int, int, int], fringe: bool = False):
    px0, py0 = tx0 * TILE + 4, ty0 * TILE + 4
    px1, py1 = (tx0 + tw) * TILE - 4, (ty0 + th) * TILE - 4
    draw_bg.rectangle([px0, py0, px1, py1], fill=body + (255,), outline=(28, 24, 26, 255), width=2)
    draw_bg.rectangle([px0 + 4, py0 + 4, px1 - 4, py1 - 4], outline=border + (255,), width=2)
    if fringe:
        for fy in range(py0 + 4, py1 - 4, 6):
            draw_bg.line([(px0 - 4, fy), (px0, fy)], fill=border + (255,), width=2)
            draw_bg.line([(px1, fy), (px1 + 4, fy)], fill=border + (255,), width=2)


# ============================================================
# 6. RICH ENVIRONMENTAL STORYTELLING & DETAILS FOR ALL 8 ZONES!
# ============================================================

# ---------------- ZONE 1: HALL D'ARRIVÉE & PORTAIL GELÉ ----------------
# Frosted laboratory windows & thick hanging icicles across North wall
for wx in (33, 42):
    px, py = wx * TILE + 4, 57 * TILE + 8
    draw_bg.rectangle([px, py, px + 60, py + 36], fill=(204, 242, 255, 255), outline=(24, 42, 66, 255), width=3)
    draw_bg.line([(px + 30, py + 2), (px + 30, py + 34)], fill=(116, 170, 206, 255), width=2)
    draw_bg.line([(px + 8, py + 10), (px + 22, py + 26)], fill=(255, 255, 255, 255), width=2)
    draw_bg.line([(px + 38, py + 12), (px + 50, py + 24)], fill=(255, 255, 255, 255), width=2)
# Safety Notice Poster (Code PIN clue) at x=36, y=57
px, py = 36 * TILE + 4, 57 * TILE + 10
draw_bg.rectangle([px, py, px + 24, py + 34], fill=(248, 238, 200, 255), outline=(30, 38, 54, 255), width=2)
draw_bg.rectangle([px + 4, py + 4, px + 20, py + 10], fill=(206, 58, 64, 255))
for ly in (14, 19, 24, 29):
    draw_bg.line([(px + 5, py + ly), (px + 19, py + ly)], fill=(64, 72, 88, 255), width=2)
# Thick pixel icicles along entire North rim (except doorway 38..39)
for ix in range(31 * TILE + 6, 47 * TILE - 6, 18):
    if 38 * TILE - 6 <= ix <= 40 * TILE + 6:
        continue
    ih = 10 + (ix % 12)
    draw_bg.polygon([(ix, 57 * TILE + 2), (ix + 10, 57 * TILE + 2), (ix + 5, 57 * TILE + 2 + ih)], fill=(216, 246, 255, 255), outline=(92, 152, 196, 255))
# Crisp pixel-art corner snowdrifts strictly INSIDE Zone 1 floor (never spilling outside walls!)
def draw_corner_snowdrift(base_x: int, base_y: int, flip_x: bool = False, flip_y: bool = False):
    steps = [(56, 10), (44, 18), (30, 26), (18, 34)]
    for sw, sh in steps:
        x0 = base_x - sw if flip_x else base_x
        x1 = base_x if flip_x else base_x + sw
        y0 = base_y - sh if flip_y else base_y
        y1 = base_y if flip_y else base_y + sh
        draw_bg.rectangle([x0, y0, x1, y1], fill=(236, 250, 255, 255))
        # Crisp pixel frost edge
        edge_y = y0 if flip_y else y1
        edge_x = x0 if flip_x else x1
        draw_bg.line([(x0, edge_y), (x1, edge_y)], fill=(142, 198, 232, 255), width=2)
        draw_bg.line([(edge_x, y0), (edge_x, y1)], fill=(142, 198, 232, 255), width=2)

draw_corner_snowdrift(31 * TILE + 2, 59 * TILE + 2, False, False)
draw_corner_snowdrift(47 * TILE - 2, 59 * TILE + 2, True, False)
draw_corner_snowdrift(31 * TILE + 2, 69 * TILE - 2, False, True)
draw_corner_snowdrift(47 * TILE - 2, 69 * TILE - 2, True, True)
# Frozen dark-blue cracks & crisp frozen puddle radiating from the Portal
for pts in (
    [(34 * TILE + 4, 62 * TILE + 8), (35 * TILE + 12, 63 * TILE + 4), (36 * TILE + 20, 63 * TILE + 18)],
    [(42 * TILE + 4, 62 * TILE + 24), (44 * TILE + 6, 61 * TILE + 14), (45 * TILE + 16, 62 * TILE + 6)],
    [(35 * TILE + 8, 66 * TILE + 10), (36 * TILE + 14, 67 * TILE + 6)],
):
    draw_bg.line(pts, fill=(64, 122, 168, 255), width=3)
# Glossy dark frozen puddle on East floor
draw_bg.ellipse([43 * TILE + 4, 62 * TILE + 12, 45 * TILE + 20, 64 * TILE + 4], fill=(116, 178, 218, 255), outline=(58, 114, 158, 255), width=2)
# Scattered sparkling blue ice shards on floor
for icx, icy in ((35, 61), (42, 61), (34, 65), (43, 65)):
    ixp, iyp = icx * TILE + 14, icy * TILE + 14
    draw_bg.polygon([(ixp, iyp - 10), (ixp + 7, iyp + 4), (ixp - 7, iyp + 4)], fill=(196, 244, 255, 255), outline=(44, 98, 146, 255))
# 4 crisp orange safety cones around portal
for cx, cy in ((33, 66), (34, 67), (43, 67), (44, 66)):
    cpx, cpy = cx * TILE + 16, cy * TILE + 22
    draw_bg.ellipse([cpx - 10, cpy - 3, cpx + 10, cpy + 5], fill=(42, 68, 96, 255), outline=(18, 26, 40, 255), width=2)
    draw_bg.polygon([(cpx - 7, cpy + 1), (cpx + 7, cpy + 1), (cpx, cpy - 15)], fill=(238, 128, 42, 255), outline=(18, 26, 40, 255))
    draw_bg.line([(cpx - 4, cpy - 5), (cpx + 4, cpy - 5)], fill=(245, 248, 255, 255), width=3)
# Eerie magical cyan portal glow + warm lantern entrance contrast!
add_light_pool(39 * TILE, 64 * TILE + 16, 130, (92, 214, 255), 55)


# ---------------- ZONE 2: CHAÎNE DE MONTAGE / ATELIER JOUETS ----------------
# Warm runner rug down main workshop central aisle (x=34..37, y=44..52)
draw_rug(34, 44, 4, 8, (158, 76, 72), (218, 174, 108), fringe=False)
# Factory wall posters, pegboard tools & clock on North wall (y=40..41)
for px_t in (28, 32, 39):
    px, py = px_t * TILE + 4, 40 * TILE + 10
    draw_bg.rectangle([px, py, px + 44, py + 34], fill=(116, 86, 74, 255), outline=(36, 22, 20, 255), width=2)
    # Tiny pixel tools hanging on pegboard!
    draw_bg.line([(px + 8, py + 8), (px + 8, py + 26)], fill=(196, 204, 214, 255), width=3)
    draw_bg.line([(px + 20, py + 10), (px + 20, py + 24)], fill=(214, 152, 74, 255), width=3)
    draw_bg.rectangle([px + 30, py + 10, px + 38, py + 22], fill=(208, 74, 72, 255))
# Factory round clock on North wall at x=36, y=40
draw_bg.ellipse([36 * TILE + 4, 40 * TILE + 12, 37 * TILE + 4, 41 * TILE + 12], fill=(246, 240, 222, 255), outline=(42, 26, 24, 255), width=3)
draw_bg.line([(36 * TILE + 20, 40 * TILE + 28), (36 * TILE + 20, 40 * TILE + 18)], fill=(34, 22, 22, 255), width=2)
draw_bg.line([(36 * TILE + 20, 40 * TILE + 28), (36 * TILE + 28, 40 * TILE + 28)], fill=(204, 52, 54, 255), width=2)

# Continuous Conveyor Belt along y=42 (x=26..43) — loaded with stalled toys & cables!
belt_y = 42 * TILE
draw_bg.rectangle([26 * TILE, belt_y, 44 * TILE - 1, belt_y + TILE - 1], fill=(116, 68, 66, 255), outline=(28, 18, 20, 255), width=2)
draw_bg.rectangle([26 * TILE + 2, belt_y + 4, 44 * TILE - 3, belt_y + 18], fill=(154, 114, 106, 255))
for bx in range(26 * TILE + 8, 44 * TILE - 8, 14):
    draw_bg.line([(bx, belt_y + 4), (bx, belt_y + 18)], fill=(86, 52, 50, 255), width=2)
for bx in range(26 * TILE + 10, 44 * TILE - 10, 32):
    draw_bg.rectangle([bx, belt_y + 18, bx + 6, belt_y + TILE - 2], fill=(82, 46, 46, 255), outline=(28, 18, 20, 255), width=1)
for tx_toy, col in ((27, (206, 134, 72)), (30, (94, 154, 108)), (32, (202, 74, 78)), (36, (94, 154, 108)), (39, (214, 152, 68)), (42, (202, 74, 78))):
    px = tx_toy * TILE + 6
    draw_bg.rectangle([px, belt_y + 2, px + 18, belt_y + 16], fill=col + (255,), outline=(28, 18, 20, 255), width=2)
    draw_bg.line([(px + 9, belt_y + 2), (px + 9, belt_y + 16)], fill=(246, 224, 148, 255), width=2)
# Dangling rubber cables from broken belt (homage to ref!)
draw_bg.line([(34 * TILE + 12, belt_y + 14), (34 * TILE + 4, belt_y + 28), (34 * TILE + 14, belt_y + 34)], fill=(178, 66, 62, 255), width=4)
draw_bg.line([(35 * TILE + 10, belt_y + 14), (35 * TILE + 18, belt_y + 28), (35 * TILE + 8, belt_y + 34)], fill=(168, 164, 158, 255), width=4)
set_rect_grid(26, 42, 18, 1, "#")

# East Wing Supervisor Locker on North wall (x=48..49, y=42..43) + bulletin board
lx, ly = 48 * TILE + 4, 42 * TILE + 8
draw_bg.rectangle([lx, ly, lx + 56, ly + 52], fill=(124, 134, 148, 255), outline=(24, 28, 36, 255), width=3)
draw_bg.line([(lx + 28, ly + 2), (lx + 28, ly + 50)], fill=(24, 28, 36, 255), width=2)
for ox in (lx + 6, lx + 34):
    for vy in (ly + 8, ly + 13, ly + 18):
        draw_bg.line([(ox, vy), (ox + 16, vy)], fill=(54, 62, 74, 255), width=2)
    draw_bg.rectangle([ox + 12, ly + 28, ox + 16, ly + 36], fill=(236, 192, 68, 255))
# Scattered stray wooden blocks & ribbon scraps on workshop floor
for bx_s, by_s, bcol in (
    (32 * TILE + 10, 47 * TILE + 12, (206, 76, 74)),
    (33 * TILE + 6, 48 * TILE + 6, (216, 168, 72)),
    (44 * TILE + 12, 50 * TILE + 14, (86, 156, 102)),
    (45 * TILE + 18, 45 * TILE + 18, (206, 76, 74)),
):
    draw_bg.rectangle([bx_s, by_s, bx_s + 10, by_s + 10], fill=bcol + (255,), outline=(32, 20, 20, 255), width=2)


# ---------------- ZONE 3: SALLE DE PAUSE & DORTOIR ----------------
# Cozy bedside rugs beside bunks & runner rug under dining table!
draw_rug(9, 45, 5, 5, (148, 156, 86), (104, 112, 54), fringe=False)
for rx_b, ry_b in ((7, 43), (7, 48), (15, 49), (9, 55), (13, 55)):
    draw_bg.rectangle([rx_b * TILE + 4, ry_b * TILE + 6, rx_b * TILE + 28, ry_b * TILE + 26], fill=(162, 170, 96, 255), outline=(92, 100, 48, 255), width=2)
# 4 vintage corporate burn-out wellness posters on North wall (far left of NE doorway x=15..16!)
for px_t, pcol in ((4, (146, 158, 76)), (6, (176, 128, 74)), (8, (118, 156, 114)), (13, (166, 116, 86))):
    px, py = px_t * TILE + 4, 40 * TILE + 10
    draw_bg.rectangle([px, py, px + 24, py + 34], fill=(238, 240, 194, 255), outline=(44, 52, 28, 255), width=2)
    draw_bg.rectangle([px + 5, py + 5, px + 19, py + 17], fill=pcol + (255,))
    draw_bg.line([(px + 5, py + 23), (px + 19, py + 23)], fill=(68, 76, 44, 255), width=2)
    draw_bg.line([(px + 5, py + 28), (px + 15, py + 28)], fill=(68, 76, 44, 255), width=2)
# Matching Olive-Wood Breakroom Dining Table at (10..12, 46..48) + 4 mugs!
tx0, ty0 = 10 * TILE + 4, 46 * TILE + 6
tx1, ty1 = 13 * TILE - 4, 49 * TILE - 4
draw_bg.rectangle([tx0 + 4, ty0 + 8, tx1 + 4, ty1 + 6], fill=(118, 126, 68, 255))
draw_bg.rectangle([tx0, ty0, tx1, ty1 - 12], fill=(154, 162, 82, 255), outline=(34, 40, 20, 255), width=3)
draw_bg.rectangle([tx0 + 3, ty0 + 3, tx1 - 3, ty0 + 8], fill=(182, 190, 108, 255))
draw_bg.rectangle([tx0 + 4, ty1 - 12, tx1 - 4, ty1 - 4], fill=(108, 116, 56, 255), outline=(34, 40, 20, 255), width=2)
draw_bg.rectangle([tx0 + 4, ty1 - 6, tx0 + 12, ty1], fill=(82, 90, 42, 255), outline=(34, 40, 20, 255), width=2)
draw_bg.rectangle([tx1 - 12, ty1 - 6, tx1 - 4, ty1], fill=(82, 90, 42, 255), outline=(34, 40, 20, 255), width=2)
for mx, my in ((tx0 + 14, ty0 + 14), (tx1 - 24, ty0 + 14), (tx0 + 14, ty1 - 34), (tx1 - 24, ty1 - 34)):
    draw_bg.rectangle([mx, my, mx + 10, my + 12], fill=(236, 240, 212, 255), outline=(34, 40, 20, 255), width=2)
    draw_bg.rectangle([mx + 2, my + 2, mx + 8, my + 5], fill=(86, 52, 28, 255))
set_rect_grid(10, 46, 3, 3, "#")
# Sickly dim olive fluorescent room aura!
add_light_pool(11 * TILE + 16, 47 * TILE + 16, 170, (226, 236, 134), 34)


# ---------------- ZONE 4: BUREAUX RH & 8 MILLIARDS DE LETTRES ----------------
# Office carpet under Solange's executive desk area (x=20..25, y=30..33)
draw_rug(20, 30, 6, 4, (108, 128, 152), (168, 188, 212), fringe=False)
# HR Wall KPI Charts & Corkboard with red strings
for wx in (13, 19):
    px, py = wx * TILE + 4, 19 * TILE + 10
    draw_bg.rectangle([px, py, px + 56, py + 34], fill=(224, 232, 242, 255), outline=(36, 48, 66, 255), width=3)
    draw_bg.rectangle([px + 6, py + 6, px + 26, py + 12], fill=(186, 62, 66, 255))
    for i, bh in enumerate((14, 18, 22, 26)):
        draw_bg.rectangle([px + 30 + i * 6, py + 30 - bh, px + 34 + i * 6, py + 30], fill=(74, 104, 146, 255))
# Corkboard in West Annex North wall (x=5..7, y=21)
px, py = 5 * TILE + 6, 21 * TILE + 10
draw_bg.rectangle([px, py, px + 74, py + 34], fill=(196, 152, 106, 255), outline=(72, 46, 28, 255), width=3)
draw_bg.rectangle([px + 8, py + 6, px + 24, py + 20], fill=(246, 242, 224, 255))
draw_bg.rectangle([px + 34, py + 10, px + 52, py + 26], fill=(246, 242, 224, 255))
draw_bg.line([(px + 16, py + 12), (px + 42, py + 18)], fill=(208, 54, 58, 255), width=2)
# DOZENS OF SCATTERED WHITE WAX-SEALED ENVELOPES littering the HR floor (8 BILLION LETTERS!)
ENVELOPE_SPOTS = [
    (5 * TILE + 6, 26 * TILE + 4), (6 * TILE + 14, 26 * TILE + 16), (7 * TILE + 8, 27 * TILE + 6),
    (8 * TILE + 12, 25 * TILE + 14), (7 * TILE + 4, 29 * TILE + 10), (8 * TILE + 6, 30 * TILE + 4),
    (12 * TILE + 10, 26 * TILE + 12), (13 * TILE + 18, 25 * TILE + 6), (14 * TILE + 8, 24 * TILE + 16),
    (15 * TILE + 12, 28 * TILE + 10), (19 * TILE + 8, 26 * TILE + 14), (19 * TILE + 18, 27 * TILE + 4),
    (17 * TILE + 10, 29 * TILE + 14), (13 * TILE + 8, 32 * TILE + 12), (18 * TILE + 14, 31 * TILE + 8),
    (20 * TILE + 6, 24 * TILE + 14), (11 * TILE + 16, 22 * TILE + 20), (14 * TILE + 16, 33 * TILE + 4),
]
for ex, ey in ENVELOPE_SPOTS:
    draw_pixel_envelope(ex, ey)
# Warm desk lamp glow at Solange's computer desk!
add_light_pool(23 * TILE + 16, 31 * TILE + 8, 95, (255, 226, 148), 44)


# ---------------- ZONE 5: INFIRMERIE CORPORATE ----------------
# Crisp central hospital cross floor inlay & clinical runner mat!
draw_rug(41, 27, 4, 4, (194, 236, 224), (116, 182, 162), fringe=False)
cx, cy = 43 * TILE, 29 * TILE
draw_bg.rectangle([cx - 22, cy - 7, cx + 22, cy + 7], fill=(214, 114, 134, 255))
draw_bg.rectangle([cx - 7, cy - 22, cx + 7, cy + 22], fill=(214, 114, 134, 255))
# Framed Medical Prescription Board on NE North wall (x=46..48, y=23..24)
bx, by = 46 * TILE + 4, 23 * TILE + 10
draw_bg.rectangle([bx, by, bx + 84, by + 40], fill=(248, 246, 236, 255), outline=(112, 82, 62, 255), width=4)
draw_bg.rectangle([bx + 8, by + 8, bx + 32, by + 32], fill=(198, 236, 222, 255), outline=(74, 112, 98, 255), width=2)
draw_bg.rectangle([bx + 17, by + 12, bx + 23, by + 28], fill=(196, 76, 94, 255))
draw_bg.rectangle([bx + 12, by + 17, bx + 28, by + 23], fill=(196, 76, 94, 255))
for sy in (12, 19, 26, 32):
    draw_bg.line([(bx + 40, by + sy), (bx + 76, by + sy)], fill=(86, 96, 112, 255), width=2)
# Heart-rate ECG wall monitor on NW wall (x=38, y=23 — right of Express door 36..37!)
mx, my = 38 * TILE + 6, 23 * TILE + 12
draw_bg.rectangle([mx, my, mx + 44, my + 30], fill=(24, 42, 46, 255), outline=(116, 146, 142, 255), width=3)
draw_bg.line([(mx + 4, my + 16), (mx + 14, my + 16), (mx + 18, my + 8), (mx + 22, my + 24), (mx + 26, my + 16), (mx + 40, my + 16)], fill=(78, 242, 174, 255), width=2)
# Sterile cool fluorescent glow over healing counter!
add_light_pool(42 * TILE + 16, 25 * TILE + 16, 120, (148, 248, 236), 44)


# ---------------- ZONE 6: HANGAR DES TRAÎNEAUX & ÉCURIE DE RANDOLF ----------------
# 5-Fuse Wall Panel on NW wall (x=58..61, y=26..27)
fx, fy = 58 * TILE + 8, 26 * TILE + 8
draw_bg.rectangle([fx, fy, fx + 104, fy + 44], fill=(144, 156, 174, 255), outline=(24, 30, 42, 255), width=3)
draw_bg.rectangle([fx + 4, fy + 4, fx + 100, fy + 10], fill=(232, 182, 62, 255))
for i in range(5):
    sx = fx + 10 + i * 18
    draw_bg.rectangle([sx, fy + 14, sx + 12, fy + 38], fill=(42, 50, 64, 255), outline=(20, 24, 34, 255), width=2)
    led_c = (232, 82, 74, 255) if i % 2 == 0 else (76, 224, 142, 255)
    draw_bg.rectangle([sx + 3, fy + 18, sx + 9, fy + 26], fill=led_c)
# Twin power cables from Fuse Panel down to Bike Generator
draw_bg.line([(fx + 52, fy + 44), (fx + 52, 32 * TILE + 8)], fill=(214, 114, 52, 255), width=5)
draw_bg.line([(fx + 62, fy + 44), (fx + 62, 32 * TILE + 8)], fill=(96, 108, 128, 255), width=4)
# Detailed yellow/black chevron Sleigh Launch Pad (x=66..72, y=31..38)
sx0, sy0, sx1, sy1 = 66 * TILE, 31 * TILE, 73 * TILE - 1, 39 * TILE - 1
draw_bg.rectangle([sx0, sy0, sx1, sy1], fill=(38, 60, 96, 255), outline=(232, 182, 62, 255), width=4)
# Corner hazard chevrons
for cx_h, cy_h in ((sx0 + 6, sy0 + 6), (sx1 - 24, sy0 + 6), (sx0 + 6, sy1 - 14), (sx1 - 24, sy1 - 14)):
    draw_bg.rectangle([cx_h, cy_h, cx_h + 18, cy_h + 8], fill=(232, 182, 62, 255))
    draw_bg.rectangle([cx_h + 6, cy_h, cx_h + 12, cy_h + 8], fill=(24, 30, 42, 255))
# Frosty arctic snow wisps & oil puddle via clean alpha_composite!
hangar_fx = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dhfx = ImageDraw.Draw(hangar_fx)
dhfx.ellipse([65 * TILE - 6, 28 * TILE - 4, 68 * TILE + 6, 29 * TILE + 4], fill=(214, 240, 255, 110))
dhfx.ellipse([63 * TILE + 6, 36 * TILE + 12, 65 * TILE + 4, 37 * TILE + 10], fill=(16, 24, 38, 150))
bg.alpha_composite(hangar_fx)
# Scattered golden straw wisps in Randolf's East Stable Bay!
for stx, sty in ((75 * TILE + 8, 34 * TILE + 10), (76 * TILE + 18, 33 * TILE + 16), (78 * TILE + 4, 34 * TILE + 22), (75 * TILE + 16, 39 * TILE + 8), (61 * TILE + 12, 38 * TILE + 16)):
    draw_bg.line([(stx, sty), (stx + 12, sty + 4)], fill=(234, 194, 76, 255), width=2)
    draw_bg.line([(stx + 4, sty + 6), (stx + 16, sty + 2)], fill=(206, 162, 54, 255), width=2)
# Warm overhead hangar spotlight over Santa's Sleigh!
add_light_pool(69 * TILE + 16, 35 * TILE, 145, (255, 218, 124), 48)


# ---------------- ZONE 7: QUAI POLAIRE EXTÉRIEUR (ORGANIC SNOW + BOARDWALKS + LANTERNS!) ----------------
# Organic layered snowdrifts across the clearing (ZERO bathroom tile lines!)
for sx, sy, rx, ry, col in (
    (64 * TILE, 7 * TILE, 120, 45, (224, 240, 252)),
    (73 * TILE, 8 * TILE, 140, 50, (226, 242, 254)),
    (62 * TILE, 14 * TILE, 90, 55, (222, 238, 252)),
    (76 * TILE, 16 * TILE, 100, 65, (224, 240, 252)),
    (69 * TILE, 19 * TILE + 16, 150, 34, (220, 238, 252)),
    (66 * TILE, 9 * TILE + 16, 85, 28, (244, 251, 255)),
    (74 * TILE, 9 * TILE + 20, 90, 26, (244, 251, 255)),
):
    draw_bg.ellipse([sx - rx, sy - ry, sx + rx, sy + ry], fill=col + (255,))
# Subtle snowy ripples & sparkling frost dots across clearing
for i in range(65):
    rx = 59 * TILE + 16 + (i * 113) % (21 * TILE)
    ry = 5 * TILE + 16 + (i * 89) % (15 * TILE)
    if 65 * TILE <= rx <= 76 * TILE and 11 * TILE <= ry <= 19 * TILE:
        continue
    draw_bg.rectangle([rx, ry, rx + 8, ry + 2], fill=(196, 224, 244, 255))
    draw_bg.rectangle([rx + 2, ry - 2, rx + 6, ry], fill=(252, 254, 255, 255))

# Cozy Wooden Boardwalk Planks leading from Hangar Garage (65..67, y=20) & West Skybridge (59..60, y=15..16)!
for py_b in range(19 * TILE + 12, 21 * TILE, 10):
    draw_bg.rectangle([65 * TILE + 4, py_b, 68 * TILE - 4, py_b + 7], fill=(138, 94, 62, 255), outline=(58, 38, 26, 255), width=1)
for px_b in range(59 * TILE, 61 * TILE + 8, 10):
    draw_bg.rectangle([px_b, 15 * TILE + 4, px_b + 7, 17 * TILE - 4], fill=(138, 94, 62, 255), outline=(58, 38, 26, 255), width=1)
# Cute snowy footprints leading from Hangar boardwalk toward Tim-Tim's Igloo!
for fx_p, fy_p in ((64 * TILE + 12, 18 * TILE + 12), (63 * TILE + 22, 17 * TILE + 16), (63 * TILE + 10, 16 * TILE + 18), (62 * TILE + 20, 14 * TILE + 20), (62 * TILE + 12, 12 * TILE + 16), (62 * TILE + 14, 11 * TILE + 8)):
    draw_bg.ellipse([fx_p, fy_p, fx_p + 6, fy_p + 4], fill=(172, 206, 232, 255))
    draw_bg.ellipse([fx_p + 8, fy_p - 4, fx_p + 14, fy_p], fill=(172, 206, 232, 255))

# Gleaming Frozen Ice-Skating Lake (exact verified 4-move puzzle!)
lake_x0, lake_y0, lake_w, lake_h = 65, 11, 11, 8
set_rect_grid(lake_x0, lake_y0, lake_w, lake_h, "I")
lx0, ly0 = lake_x0 * TILE, lake_y0 * TILE
lx1, ly1 = (lake_x0 + lake_w) * TILE - 1, (lake_y0 + lake_h) * TILE - 1
draw_bg.rounded_rectangle([lx0 - 8, ly0 - 8, lx1 + 8, ly1 + 8], radius=22, fill=(178, 220, 244, 255), outline=(88, 144, 186, 255), width=3)
draw_bg.rounded_rectangle([lx0, ly0, lx1, ly1], radius=16, fill=(132, 214, 248, 255), outline=(64, 146, 198, 255), width=3)
for ty in range(lake_y0, lake_y0 + lake_h):
    for tx in range(lake_x0, lake_x0 + lake_w):
        px, py = tx * TILE, ty * TILE
        if (tx + ty) % 3 == 0:
            draw_bg.line([(px + 5, py + 25), (px + 25, py + 5)], fill=(198, 244, 255, 255), width=3)
        elif (tx + ty) % 3 == 1:
            draw_bg.line([(px + 10, py + 20), (px + 20, py + 10)], fill=(172, 234, 255, 255), width=2)
# Golden Elevator Key sparkle at (69, 16)
kx, ky = 69 * TILE + 16, 16 * TILE + 16
add_light_pool(kx, ky, 34, (255, 230, 110), 75)
draw_bg.ellipse([kx - 9, ky - 9, kx + 9, ky + 9], fill=(255, 238, 138, 200), outline=(218, 164, 38, 255), width=2)
# 4 snow-capped icy boulders ('R')
for rx, ry in ((66, 12), (74, 13), (73, 17), (68, 16)):
    grid[ry][rx] = "R"
    px, py = rx * TILE, ry * TILE
    draw_bg.ellipse([px + 3, py + 18, px + 29, py + 30], fill=(74, 142, 186, 255))
    draw_bg.polygon([(px + 4, py + 24), (px + 8, py + 8), (px + 22, py + 6), (px + 28, py + 22), (px + 22, py + 28), (px + 10, py + 28)], fill=(104, 132, 158, 255), outline=(28, 42, 58, 255))
    draw_bg.polygon([(px + 7, py + 12), (px + 11, py + 5), (px + 22, py + 5), (px + 26, py + 13), (px + 18, py + 15), (px + 12, py + 14)], fill=(242, 250, 255, 255), outline=(44, 68, 92, 255))
# Cute pixel snowman at (62, 18)
smx, smy = 62 * TILE + 16, 18 * TILE + 16
draw_bg.ellipse([smx - 14, smy - 2, smx + 14, smy + 16], fill=(244, 250, 255, 255), outline=(42, 62, 86, 255), width=2)
draw_bg.ellipse([smx - 10, smy - 18, smx + 10, smy], fill=(248, 252, 255, 255), outline=(42, 62, 86, 255), width=2)
draw_bg.rectangle([smx - 5, smy - 12, smx - 3, smy - 10], fill=(24, 30, 42, 255))
draw_bg.rectangle([smx + 3, smy - 12, smx + 5, smy - 10], fill=(24, 30, 42, 255))
draw_bg.polygon([(smx, smy - 8), (smx + 10, smy - 6), (smx, smy - 4)], fill=(238, 128, 38, 255))
draw_bg.rectangle([smx - 10, smy - 2, smx + 10, smy + 2], fill=(208, 56, 62, 255))
grid[18][62] = "#"


# ---------------- ZONE 8: CONSEIL DES ANCIENS & CŒUR DU FLOCON MAGIQUE ----------------
# Grand crimson cathedral carpet frame + plush gold-trimmed royal runner cross!
draw_bg.rectangle([28 * TILE + 2, 6 * TILE + 2, 46 * TILE - 2, 18 * TILE - 2], outline=(204, 158, 62, 255), width=3)
# Vertical royal runner from South Express Door (36..37) through Snowflake up to Executive Desk!
draw_bg.rectangle([35 * TILE + 8, 7 * TILE, 39 * TILE - 8, 19 * TILE - 1], fill=(146, 24, 36, 255))
draw_bg.line([(35 * TILE + 12, 7 * TILE), (35 * TILE + 12, 19 * TILE - 1)], fill=(224, 178, 72, 255), width=3)
draw_bg.line([(39 * TILE - 12, 7 * TILE), (39 * TILE - 12, 19 * TILE - 1)], fill=(224, 178, 72, 255), width=3)
# Horizontal royal runner from East Skybridge (y=15..16) to center!
draw_bg.rectangle([36 * TILE, 15 * TILE + 2, 47 * TILE - 1, 17 * TILE - 2], fill=(146, 24, 36, 255))
draw_bg.line([(36 * TILE, 15 * TILE + 6), (47 * TILE - 1, 15 * TILE + 6)], fill=(224, 178, 72, 255), width=3)
draw_bg.line([(36 * TILE, 17 * TILE - 6), (47 * TILE - 1, 17 * TILE - 6)], fill=(224, 178, 72, 255), width=3)
# Dramatic dark vignette framing the crimson chamber corners (proper alpha_composite!)
vig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dv = ImageDraw.Draw(vig)
for d_step, alpha in ((18, 52), (36, 34), (56, 18)):
    dv.rectangle([27 * TILE, 5 * TILE, 27 * TILE + d_step, 19 * TILE - 1], fill=(12, 2, 6, alpha))
    dv.rectangle([47 * TILE - d_step, 5 * TILE, 47 * TILE - 1, 19 * TILE - 1], fill=(12, 2, 6, alpha))
    dv.rectangle([27 * TILE, 19 * TILE - d_step, 47 * TILE - 1, 19 * TILE - 1], fill=(12, 2, 6, alpha))
bg.alpha_composite(vig)
# Corporate KPI Bar Chart framed on North Wall (x=34..39, y=3..4) + 2 golden wall sconces!
kx0, ky0 = 34 * TILE + 6, 3 * TILE + 8
draw_bg.rectangle([kx0, ky0, kx0 + 180, ky0 + 44], fill=(250, 244, 224, 255), outline=(176, 126, 52, 255), width=4)
for i, bh in enumerate((12, 22, 16, 28, 34, 18, 26, 36)):
    bx_bar = kx0 + 16 + i * 19
    bcol = (196, 54, 56, 255) if i >= 4 else (216, 152, 58, 255)
    draw_bg.rectangle([bx_bar, ky0 + 38 - bh, bx_bar + 12, ky0 + 38], fill=bcol, outline=(46, 26, 22, 255), width=1)
# Golden wall sconces flanking KPI board!
for scx in (33 * TILE + 12, 40 * TILE + 12):
    draw_bg.rectangle([scx, 3 * TILE + 22, scx + 8, 3 * TILE + 38], fill=(214, 168, 56, 255), outline=(42, 24, 16, 255), width=2)
    draw_bg.ellipse([scx - 2, 3 * TILE + 12, scx + 10, 3 * TILE + 24], fill=(255, 234, 132, 255))
    add_light_pool(scx + 4, 3 * TILE + 22, 72, (255, 206, 102), 54)
# Executive Mahogany Council Desk at (35..38, 6)
dx0, dy0, dx1, dy1 = 35 * TILE + 2, 6 * TILE + 2, 39 * TILE - 2, 7 * TILE + 6
draw_bg.rectangle([dx0 + 3, dy0 + 6, dx1 + 3, dy1 + 4], fill=(64, 10, 14, 255))
draw_bg.rectangle([dx0, dy0, dx1, dy0 + 20], fill=(176, 124, 68, 255), outline=(38, 20, 14, 255), width=3)
draw_bg.rectangle([dx0 + 4, dy0 + 20, dx1 - 4, dy1], fill=(118, 44, 38, 255), outline=(38, 20, 14, 255), width=2)
draw_bg.rectangle([dx1 - 24, dy0 + 5, dx1 - 8, dy0 + 16], fill=(248, 246, 232, 255), outline=(56, 48, 42, 255), width=1)
set_rect_grid(35, 6, 4, 1, "#")
# INTENSE RADIANT MAGICAL HALO + FLOATING CRYSTAL SPARKLES around the Magic Snowflake Cylinder!!
aura_cx, aura_cy = 37 * TILE, 12 * TILE + 12
add_light_pool(aura_cx, aura_cy, 155, (116, 224, 255), 88)
add_light_pool(aura_cx, aura_cy, 85, (214, 248, 255), 95)
for ang_i in range(12):
    ang = ang_i * (math.pi * 2 / 12)
    rad = 68 + (ang_i % 3) * 18
    mx = int(aura_cx + math.cos(ang) * rad)
    my = int(aura_cy + math.sin(ang) * rad * 0.75)
    draw_bg.rectangle([mx - 2, my - 2, mx + 2, my + 2], fill=(224, 250, 255, 220))


# ============================================================
# 7. DRAW ARCHITECTURAL CORRIDORS & PIXEL-ALIGNED DOORFRAMES
# ============================================================
for cor in CORRIDORS_SPEC:
    cx, cy, cw, ch = cor["x"], cor["y"], cor["w"], cor["h"]
    fcol, tcol = cor["floor"], cor["trim"]
    dark, hull_col = (20, 26, 38, 255), (44, 58, 80, 255)
    set_rect_grid(cx, cy, cw, ch, ".")
    px0, py0 = cx * TILE, cy * TILE
    px1, py1 = (cx + cw) * TILE - 1, (cy + ch) * TILE - 1

    if cor["orient"] == "V":
        draw_bg.rectangle([px0 - 12, py0, px0 - 1, py1], fill=hull_col, outline=dark, width=2)
        draw_bg.rectangle([px1 + 1, py0, px1 + 12, py1], fill=hull_col, outline=dark, width=2)
        draw_fg.rectangle([px0, py0 - 8, px1, py1 + 8], fill=(0, 0, 0, 0))
        for ty in range(cy, cy + ch):
            for tx in range(cx, cx + cw):
                txp, typ = tx * TILE, ty * TILE
                alt = tuple(max(0, c - 10) for c in fcol) + (255,) if (tx + ty) % 2 else fcol + (255,)
                draw_bg.rectangle([txp, typ, txp + TILE - 1, typ + TILE - 1], fill=alt)
                draw_bg.rectangle([txp, typ + TILE - 2, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol) + (255,))
                draw_bg.rectangle([txp + TILE - 2, typ, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol) + (255,))
                draw_bg.rectangle([txp + 3, typ + 3, txp + 5, typ + 5], fill=tuple(max(0, c - 50) for c in fcol) + (255,))
        draw_bg.rectangle([px0, py0, px0 + 4, py1], fill=tcol + (255,))
        draw_bg.rectangle([px1 - 4, py0, px1, py1], fill=tcol + (255,))
        draw_fg.rectangle([px0 - 8, py0 - 4, px1 + 8, py0 + 8], fill=(74, 92, 118, 255), outline=(18, 24, 34, 255), width=2)
        draw_fg.rectangle([px0 - 4, py0, px1 + 4, py0 + 4], fill=tcol + (255,))
        draw_bg.rectangle([px0 - 10, py1 - 12, px0 + 2, py1 + 2], fill=(82, 102, 128, 255), outline=dark, width=2)
        draw_bg.rectangle([px1 - 2, py1 - 12, px1 + 10, py1 + 2], fill=(82, 102, 128, 255), outline=dark, width=2)
        draw_bg.rectangle([px0 + 2, py1 - 4, px1 - 2, py1 + 1], fill=(54, 68, 92, 255))
    else:
        draw_bg.rectangle([px0, py0 - 14, px1, py0 - 1], fill=hull_col, outline=dark, width=2)
        draw_bg.rectangle([px0, py1 + 1, px1, py1 + 12], fill=hull_col, outline=dark, width=2)
        draw_fg.rectangle([px0, py1 + 1, px1, py1 + 9], fill=(84, 104, 134, 255))
        draw_fg.rectangle([px0, py1 + 8, px1, py1 + 10], fill=(18, 24, 34, 255))
        draw_fg.rectangle([px0 - 6, py0, px1 + 6, py1], fill=(0, 0, 0, 0))
        for ty in range(cy, cy + ch):
            for tx in range(cx, cx + cw):
                txp, typ = tx * TILE, ty * TILE
                alt = tuple(max(0, c - 10) for c in fcol) + (255,) if (tx + ty) % 2 else fcol + (255,)
                draw_bg.rectangle([txp, typ, txp + TILE - 1, typ + TILE - 1], fill=alt)
                draw_bg.rectangle([txp, typ + TILE - 2, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol) + (255,))
                draw_bg.rectangle([txp + TILE - 2, typ, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol) + (255,))
                draw_bg.rectangle([txp + 3, typ + 3, txp + 5, typ + 5], fill=tuple(max(0, c - 50) for c in fcol) + (255,))
        draw_bg.rectangle([px0, py0, px1, py0 + 4], fill=tcol + (255,))
        draw_bg.rectangle([px0, py1 - 4, px1, py1], fill=tcol + (255,))
        for jx in (px0, px1 - 6):
            draw_bg.rectangle([jx, py0 - 12, jx + 6, py0 + 2], fill=(82, 102, 128, 255), outline=dark, width=2)
            draw_bg.rectangle([jx, py1 - 2, jx + 6, py1 + 10], fill=(82, 102, 128, 255), outline=dark, width=2)


# ============================================================
# 8. CRISP PIXEL-ART PROP STAMPER (ZERO LANCZOS BLUR — TRUE 2x PIXEL GRID!)
# ============================================================
def stamp_prop(
    name: str,
    tile_x: float,
    tile_y: float,
    target_w_tiles: float,
    solid_rect: Optional[Tuple[int, int, int, int]] = None,
    fg_top_frac: float = 0.0,
    flip_x: bool = False,
    shadow: bool = True,
    warm_glow: bool = False,
):
    """
    Stamp a crisp 1996 pixel-art cutout model using NEAREST pixel-grid quantization (ZERO blur!).
    """
    spr = PROPS[name]
    if flip_x:
        spr = spr.transpose(Image.Transpose.FLIP_LEFT_RIGHT)

    nw = max(16, int(round(target_w_tiles * TILE)))
    nh = max(16, int(round(spr.height * (nw / spr.width))))
    # Snap onto an authentic 2x retro pixel grid using NEAREST so outlines stay 100% RAZOR-SHARP!
    art_w = max(8, nw // 2)
    art_h = max(8, nh // 2)
    resized = spr.resize((art_w, art_h), Image.Resampling.NEAREST).resize((art_w * 2, art_h * 2), Image.Resampling.NEAREST)
    nw, nh = resized.size

    px = int(round(tile_x * TILE))
    py = int(round(tile_y * TILE))

    if warm_glow:
        add_light_pool(px + nw // 2, py + int(nh * 0.35), 92, (255, 206, 92), 68)

    if shadow:
        sh_img = Image.new("RGBA", (nw + 10, 20), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh_img)
        sd.ellipse([4, 3, nw + 6, 17], fill=(10, 14, 24, 72))
        bg.alpha_composite(sh_img, (px - 5, py + nh - 14))

    bg.alpha_composite(resized, (px, py))

    if fg_top_frac > 0.0:
        fg_h = max(4, int(round(nh * fg_top_frac)))
        fg.alpha_composite(resized.crop((0, 0, nw, fg_h)), (px, py))

    if solid_rect is not None:
        set_rect_grid(*solid_rect, "#")


# ---------------- STAMP ALL DENSE, ATMOSPHERIC 1996 PROPS ----------------

# === ZONE 1: Hall & Portail Gelé ===
stamp_prop("portal", 36.2, 61.8, 5.6, solid_rect=(37, 63, 4, 3), fg_top_frac=0.0, shadow=False)
stamp_prop("filing_cabinet", 31.2, 57.1, 1.35, solid_rect=(31, 59, 2, 1), fg_top_frac=0.22)
stamp_prop("filing_cabinet", 45.4, 57.1, 1.35, solid_rect=(45, 59, 2, 1), fg_top_frac=0.22)
# Warm snow-capped entrance lanterns framing the frozen Hall (gorgeous warm/cold contrast!)
stamp_prop("lantern_post", 31.4, 65.4, 1.15, solid_rect=(31, 67, 1, 2), fg_top_frac=0.45, warm_glow=True)
stamp_prop("lantern_post", 45.4, 65.4, 1.15, solid_rect=(45, 67, 2, 2), fg_top_frac=0.45, warm_glow=True)
# Frozen forgotten crate & office clutter in corners
stamp_prop("crate_toys", 44.8, 60.8, 1.7, solid_rect=(45, 61, 2, 2), fg_top_frac=0.22)
stamp_prop("office_clutter", 31.3, 63.4, 1.6, solid_rect=(31, 64, 2, 1), fg_top_frac=0.15)


# === ZONE 2: Atelier Jouets (5 Workbenches + Matching Stools + Toy Crates + Tool Chests!) ===
# 2x2 Main Workshop benches + tucked mahogany stools in front/behind!
for bx_w, by_w, srect in (
    (27.0, 43.6, (27, 44, 4, 2)),
    (39.2, 43.6, (39, 44, 4, 2)),
    (27.0, 48.5, (27, 49, 4, 2)),
    (39.2, 48.5, (39, 49, 4, 2)),
    (46.8, 47.9, (47, 48, 4, 2)),
):
    stamp_prop("workbench", bx_w, by_w, 4.0, solid_rect=srect, fg_top_frac=0.24)
    # Matching chunky wooden workshop stool tucked right in front of each workbench!
    stamp_prop("stool_brown", bx_w + 1.5, by_w + 2.0, 0.95, solid_rect=None, fg_top_frac=0.0, shadow=False)
# Overflowing wooden toy crates & red industrial tool chests framing the workshop!
stamp_prop("crate_toys", 26.2, 50.8, 1.7, solid_rect=(26, 51, 2, 2), fg_top_frac=0.22)
stamp_prop("crate_toys", 44.3, 50.8, 1.7, solid_rect=(44, 51, 2, 2), fg_top_frac=0.22)
stamp_prop("tool_chest", 31.3, 50.6, 2.0, solid_rect=(31, 51, 2, 2), fg_top_frac=0.24)
stamp_prop("tool_chest", 50.8, 50.5, 2.0, solid_rect=(51, 51, 2, 2), fg_top_frac=0.24)
stamp_prop("filing_cabinet", 51.3, 42.6, 1.35, solid_rect=(51, 44, 2, 2), fg_top_frac=0.22)
stamp_prop("office_clutter", 45.2, 44.0, 1.55, solid_rect=(45, 44, 2, 1), fg_top_frac=0.15)


# === ZONE 3: Salle de Pause & Dortoir (6 Bunk Beds + Olive Stools + Coffee Counter + Trash!) ===
stamp_prop("coffee_counter", 9.95, 40.9, 2.1, solid_rect=(10, 42, 2, 2), fg_top_frac=0.20, shadow=False)
# 4 crisp cutout olive stools flanking the central breakroom mug table!
for stx, sty in ((9.1, 46.2), (9.1, 47.6), (13.0, 46.2), (13.0, 47.6)):
    stamp_prop("stool_olive", stx, sty, 0.92, solid_rect=None, fg_top_frac=0.0, shadow=False)
# Overflowing breakroom trash bin & folders next to coffee counter
stamp_prop("office_clutter", 12.4, 42.6, 1.55, solid_rect=(12, 43, 2, 1), fg_top_frac=0.15)
# 6 FULL IDENTICAL front-facing olive bunk beds!
stamp_prop("bunk_bed", 4.1, 42.1, 2.8, solid_rect=(4, 43, 3, 2), fg_top_frac=0.32)
stamp_prop("bunk_bed", 4.1, 47.1, 2.8, solid_rect=(4, 48, 3, 2), fg_top_frac=0.32)
stamp_prop("bunk_bed", 16.0, 48.1, 2.8, solid_rect=(16, 49, 3, 2), fg_top_frac=0.32, flip_x=True)
stamp_prop("bunk_bed", 6.1, 53.6, 2.8, solid_rect=(6, 54, 3, 3), fg_top_frac=0.32)
stamp_prop("bunk_bed", 14.1, 53.6, 2.8, solid_rect=(14, 54, 3, 3), fg_top_frac=0.32, flip_x=True)
# Extra bedside locker in SW dorm nook
stamp_prop("filing_cabinet", 10.6, 54.4, 1.35, solid_rect=(11, 56, 1, 2), fg_top_frac=0.22)


# === ZONE 4: Bureaux RH & 8 MILLIARDS DE LETTRES (Dense Archives + Mountains of Crisp Mailbags!) ===
# Dense rows of metallic filing cabinets along North wall (zero gaps!)
for fx_c in (9.1, 10.5, 11.9, 15.6, 17.0, 21.6, 23.0, 24.4):
    stamp_prop("filing_cabinet", fx_c, 19.6, 1.35, solid_rect=(int(fx_c), 21, 2, 2), fg_top_frac=0.22)
# Mid-west archive cabinet bank forming a real bureaucratic aisle!
for fx_c in (9.2, 10.6):
    stamp_prop("filing_cabinet", fx_c, 29.8, 1.35, solid_rect=(int(fx_c), 31, 2, 2), fg_top_frac=0.22)
# MOUNTAINS OF NEW CRISP 1996 WAX-SEALED SANTA MAILBAGS (7 sacks!)
for mx_b, my_b, srect in (
    (4.1, 22.0, (4, 23, 2, 2)),
    (6.2, 22.4, (6, 23, 2, 2)),
    (4.1, 28.4, (4, 29, 2, 2)),
    (6.2, 29.0, (6, 30, 2, 2)),
    (9.4, 23.8, (9, 24, 2, 2)),
    (11.6, 24.0, (12, 24, 2, 2)),
    (23.2, 24.2, (23, 25, 2, 2)),
):
    stamp_prop("mailbags", mx_b, my_b, 2.15, solid_rect=srect, fg_top_frac=0.20)
# Jammed 1996 photocopier + overflowing paper trash bins & folder stacks!
stamp_prop("photocopier", 16.2, 24.1, 2.5, solid_rect=(16, 25, 3, 2), fg_top_frac=0.24)
stamp_prop("office_clutter", 19.0, 25.0, 1.65, solid_rect=(19, 25, 2, 1), fg_top_frac=0.15)
stamp_prop("office_clutter", 13.4, 31.6, 1.65, solid_rect=(13, 32, 2, 1), fg_top_frac=0.15)
# Solange Folichon's CRT Computer Desk + stacked folders beside it (below East door y=28..29!)
stamp_prop("computer_desk", 22.0, 29.9, 3.0, solid_rect=(22, 31, 3, 2), fg_top_frac=0.24)
stamp_prop("office_clutter", 20.1, 30.1, 1.55, solid_rect=(20, 30, 1, 1), fg_top_frac=0.15)


# === ZONE 5: Infirmerie Corporate (4 FULL Clinical Beds + 2 Medicine Cabinets + Healing Counter!) ===
stamp_prop("healing_counter", 40.4, 23.4, 4.2, solid_rect=(40, 25, 5, 2), fg_top_frac=0.26)
# 2 crisp mint clinical Medicine Cabinets (NW corner & South center wall!)
stamp_prop("med_cabinet", 35.1, 24.0, 1.8, solid_rect=(35, 25, 1, 2), fg_top_frac=0.24)
stamp_prop("med_cabinet", 42.1, 33.4, 1.9, solid_rect=(42, 34, 2, 2), fg_top_frac=0.24)
# 4 FULL IDENTICAL horizontal Clinical Beds with IV drip stands (keeping cross-aisle y=28..29 100% OPEN!)
# Upper row (y=25..27 — neatly tucked NE above East doorway!)
stamp_prop("clinic_bed", 46.5, 24.9, 3.6, solid_rect=(47, 25, 4, 2), fg_top_frac=0.22, flip_x=True)
# Lower row: 2 spacious West beds & 2 East beds? Let's place SW (35.8, 31.0), Mid-SW, SE (46.2, 31.0), plus 4th bed at (35.8, 33.8) / (46.2, 33.8)!
# Wait: Zone 5 floor ends at y=36 (height 12: y=25..36). Let's place 4 clean symmetrical beds:
# NW-low (35.6, 30.2, h=3.2 -> y=30..33), SW (35.6, 33.4 -> y=33..36), NE-low (46.6, 30.2), SE (46.6, 33.4)!
# Let's check: y=28..29 is 100% OPEN cross-aisle! And NPCs pat_1..4 stand cleanly at x=40 & x=45 right beside all 4 beds!!
stamp_prop("clinic_bed", 35.6, 30.1, 3.6, solid_rect=(36, 31, 4, 2), fg_top_frac=0.24)
stamp_prop("clinic_bed", 35.6, 33.4, 3.6, solid_rect=(36, 34, 4, 2), fg_top_frac=0.24)
stamp_prop("clinic_bed", 46.6, 30.1, 3.6, solid_rect=(47, 31, 4, 2), fg_top_frac=0.24, flip_x=True)
stamp_prop("clinic_bed", 46.6, 33.4, 3.6, solid_rect=(47, 34, 4, 2), fg_top_frac=0.24, flip_x=True)


# === ZONE 6: Hangar des Traîneaux & Écurie de Randolf (Sleigh + Bike + 2 Hay Pens + Crates + Tool Chest + Lantern!) ===
stamp_prop("bike_generator", 58.1, 30.8, 2.7, solid_rect=(58, 32, 3, 2), fg_top_frac=0.24)
stamp_prop("sleigh", 66.3, 32.5, 6.4, solid_rect=(67, 33, 5, 4), fg_top_frac=0.26)
# 2 Rectangular Hay Bale Pens (West & East Stable Bay)
stamp_prop("hay_pen", 57.6, 36.6, 3.4, solid_rect=(58, 37, 3, 3), fg_top_frac=0.22)
stamp_prop("hay_pen", 76.4, 36.0, 3.4, solid_rect=(76, 37, 4, 3), fg_top_frac=0.22)
# Cargo Gift Crates, Red Steel Tool Chests & Warm Stable Lantern!
stamp_prop("tool_chest", 62.6, 37.6, 2.1, solid_rect=(63, 38, 2, 2), fg_top_frac=0.22)
stamp_prop("crate_toys", 73.8, 30.8, 1.75, solid_rect=(74, 31, 2, 2), fg_top_frac=0.22)
stamp_prop("crate_toys", 78.7, 30.8, 1.75, solid_rect=(79, 31, 2, 2), fg_top_frac=0.22)
stamp_prop("tool_chest", 70.6, 27.6, 2.0, solid_rect=(71, 28, 2, 2), fg_top_frac=0.22)
stamp_prop("lantern_post", 76.6, 29.8, 1.15, solid_rect=(77, 32, 1, 1), fg_top_frac=0.45, warm_glow=True)


# === ZONE 7: Quai Polaire Extérieur (Igloo + Dense Evergreen Forest + 3 Warm Lantern Posts + Cargo Crate!) ===
stamp_prop("igloo", 59.8, 5.2, 4.4, solid_rect=(60, 6, 4, 3), fg_top_frac=0.34)
stamp_prop("crate_toys", 64.5, 6.2, 1.65, solid_rect=(65, 7, 1, 1), fg_top_frac=0.20)
# 3 COZY GLOWING NORTH POLE LANTERN POSTS casting golden light onto the snow!
stamp_prop("lantern_post", 64.0, 8.2, 1.1, solid_rect=(64, 10, 1, 1), fg_top_frac=0.48, warm_glow=True)
stamp_prop("lantern_post", 63.6, 17.6, 1.1, solid_rect=(64, 19, 1, 1), fg_top_frac=0.48, warm_glow=True)
stamp_prop("lantern_post", 60.1, 12.1, 1.1, solid_rect=(60, 14, 1, 1), fg_top_frac=0.48, warm_glow=True)
# Dense lush perimeter of 10 snow-covered pine trees (West Skybridge y=15..16 & South Garage x=65..67 100% OPEN!)
PINE_SPOTS = [
    (59.0, 9.8, (59, 11, 2, 2)),
    (59.0, 17.6, (59, 19, 2, 2)),
    (77.4, 4.4, (78, 6, 2, 2)),
    (74.8, 4.6, (75, 6, 2, 2)),
    (77.8, 8.4, (78, 10, 2, 2)),
    (77.6, 12.4, (78, 14, 2, 2)),
    (77.8, 16.0, (78, 18, 2, 2)),
    (75.6, 17.6, (76, 19, 3, 2)),
    (72.4, 17.8, (73, 19, 2, 2)),
    (69.4, 18.0, (70, 19, 2, 2)),
]
for px_p, py_p, srect in PINE_SPOTS:
    stamp_prop("pine_tree", px_p, py_p, 2.8, solid_rect=srect, fg_top_frac=0.42)


# === ZONE 8: Conseil des Anciens & Cœur du Flocon Magique (Cathedral Archives + Royal Chairs + Glowing Snowflake!) ===
# Dense towering rows of filing cabinets along NW, NE, West & East walls!
for fx_c in (27.6, 29.1, 30.6, 32.1, 41.4, 42.9, 44.4, 45.6):
    stamp_prop("filing_cabinet", fx_c, 3.6, 1.35, solid_rect=(int(fx_c), 5, 2, 2), fg_top_frac=0.22)
for fx_c in (27.6, 29.1, 30.6):
    stamp_prop("filing_cabinet", fx_c, 10.0, 1.35, solid_rect=(int(fx_c), 11, 2, 2), fg_top_frac=0.22)
    stamp_prop("filing_cabinet", fx_c, 14.4, 1.35, solid_rect=(int(fx_c), 15, 2, 2), fg_top_frac=0.22)
for fx_c in (43.0, 44.5, 45.6):
    stamp_prop("filing_cabinet", fx_c, 9.6, 1.35, solid_rect=(int(fx_c), 11, 2, 2), fg_top_frac=0.22)
# 2 Ornate Crimson & Gold Santa Council Armchairs presiding behind/flanking the desk!
stamp_prop("council_chair", 35.1, 4.4, 1.45, solid_rect=None, fg_top_frac=0.20, shadow=False)
stamp_prop("council_chair", 37.5, 4.4, 1.45, solid_rect=None, fg_top_frac=0.20, shadow=False)
# Bureaucratic folder stacks & mailbags of complaints near archives
stamp_prop("office_clutter", 31.8, 12.0, 1.6, solid_rect=(32, 12, 1, 1), fg_top_frac=0.15)
stamp_prop("mailbags", 41.2, 11.4, 1.9, solid_rect=(41, 12, 2, 1), fg_top_frac=0.20)
# THE GRAND CENTERPIECE: Glowing Magic Snowflake Cylinder!
stamp_prop("snowflake_cylinder", 35.4, 8.8, 3.2, solid_rect=(36, 11, 2, 3), fg_top_frac=0.38)


# ============================================================
# 9. GUARANTEE EVERY CORRIDOR & DOOR APPROACH TILE IS WALKABLE '.'
# ============================================================
for cor in CORRIDORS_SPEC:
    set_rect_grid(cor["x"], cor["y"], cor["w"], cor["h"], ".")


# ============================================================
# 10. SAVE SYNCHRONIZED OUTPUTS (world_bg.png, world_fg.png, generatedGrid.ts)
# ============================================================
bg.save(OUT_BG)
fg.save(OUT_FG)

grid_rows_str = ",\n".join(f"  '{''.join(row)}'" for row in grid)
with open(OUT_GRID_TS, "w", encoding="utf-8") as f:
    f.write(
        f"// AUTO-GENERATED BY scripts/build_pro_world.py — DO NOT EDIT MANUALLY.\n"
        f"export const GENERATED_COLS = {COLS};\n"
        f"export const GENERATED_ROWS = {ROWS};\n\n"
        f"export const GENERATED_GRID: string[] = [\n"
        f"{grid_rows_str}\n"
        f"];\n"
    )
print(f"Wrote {OUT_BG}, {OUT_FG}, and {OUT_GRID_TS} ({COLS}x{ROWS}).")


# ============================================================
# 11. GENERATE COMPLETE VISUAL QA SHEETS (Overview + ALL 8 ROOMS CLOSE-UP + 8 Doorways!)
# ============================================================
comp = bg.copy()
comp.alpha_composite(fg)
comp.resize((W // 2, H // 2), Image.Resampling.NEAREST).save(os.path.join(SCRATCH, "pro_world_overview.png"))


def save_room_quad(views, out_name):
    sheet = Image.new("RGBA", (2 * 820, 2 * 560), (12, 16, 26, 255))
    dr = ImageDraw.Draw(sheet)
    for idx, (title, tx, ty, tw, th) in enumerate(views):
        crop = comp.crop((tx * TILE, ty * TILE, (tx + tw) * TILE, (ty + th) * TILE))
        sc = min(790 / crop.width, 500 / crop.height)
        rw, rh = int(crop.width * sc), int(crop.height * sc)
        rc = crop.resize((rw, rh), Image.Resampling.NEAREST)
        ox, oy = (idx % 2) * 820, (idx // 2) * 560
        sheet.alpha_composite(rc, (ox + (820 - rw) // 2, oy + 36 + (510 - rh) // 2))
        dr.rectangle([ox, oy, ox + 819, oy + 559], outline=(80, 104, 140, 255))
        dr.text((ox + 14, oy + 10), title, fill=(255, 232, 128, 255))
    sheet.save(os.path.join(SCRATCH, out_name))


save_room_quad([
    ("Zone 1 — Hall & Portail Gele", 30, 56, 18, 14),
    ("Zone 2 — Atelier Jouets (L-Shape)", 25, 39, 29, 15),
    ("Zone 3 — Pause & Dortoir (T-Shape)", 3, 39, 17, 20),
    ("Zone 4 — Bureaux RH & 8 Milliards de Lettres", 3, 18, 24, 17),
], "qa_rooms_1_4.png")

save_room_quad([
    ("Zone 5 — Infirmerie Corporate", 34, 22, 18, 16),
    ("Zone 6 — Hangar & Ecurie de Randolf", 56, 25, 26, 17),
    ("Zone 7 — Quai Polaire Exterieur", 58, 2, 24, 20),
    ("Zone 8 — Conseil & Flocon Magique", 26, 2, 22, 18),
], "qa_rooms_5_8.png")
print("Wrote ALL 8 close-up room QA sheets in scratch/.")
