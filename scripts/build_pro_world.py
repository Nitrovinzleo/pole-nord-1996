import math
import os
from typing import List, Tuple, Dict, Optional
from PIL import Image, ImageDraw, ImageFilter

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

# Load all 16 cleanly cutout transparent prop models
PROPS: Dict[str, Image.Image] = {}
for fname in os.listdir(PROPS_DIR):
    if fname.endswith(".png"):
        PROPS[fname[:-4]] = Image.open(os.path.join(PROPS_DIR, fname)).convert("RGBA")

# Collision grid: '#' solid, '.' walkable, 'I' ice, 'R' rock stopper
grid: List[List[str]] = [["#" for _ in range(COLS)] for _ in range(ROWS)]

# Track room interior floor masks so we know exactly where walls & borders go
room_id_map: List[List[Optional[str]]] = [[None for _ in range(COLS)] for _ in range(ROWS)]


def set_rect_grid(x: int, y: int, w: int, h: int, ch: str):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if 0 <= xx < COLS and 0 <= yy < ROWS:
                grid[yy][xx] = ch


def mark_room_rect(rid: str, x: int, y: int, w: int, h: int):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if 0 <= xx < COLS and 0 <= yy < ROWS:
                room_id_map[yy][xx] = rid


# ============================================================
# 1. DEFINE ROOM ARCHITECTURES (Floor + 2-tile North Wall + Hull)
# ============================================================
# Theme definitions per room
THEMES = {
    "room1": {
        "floor_a": (184, 232, 250),
        "floor_b": (166, 220, 244),
        "grout": (118, 174, 206),
        "wall_top": (82, 128, 166),
        "wall_mid": (122, 170, 206),
        "wall_base": (58, 94, 130),
        "hull": (22, 34, 54),
        "hull_hi": (66, 108, 146),
        "accent": (190, 238, 255),
    },
    "room2": {
        "floor_a": (236, 226, 214),
        "floor_b": (224, 212, 198),
        "grout": (178, 162, 148),
        "wall_top": (124, 62, 66),
        "wall_mid": (166, 92, 94),
        "wall_base": (94, 48, 52),
        "hull": (36, 22, 26),
        "hull_hi": (140, 78, 82),
        "accent": (218, 146, 104),
    },
    "room3": {
        "floor_a": (208, 214, 138),
        "floor_b": (196, 204, 126),
        "grout": (152, 160, 92),
        "wall_top": (132, 142, 74),
        "wall_mid": (176, 186, 108),
        "wall_base": (98, 108, 56),
        "hull": (30, 36, 20),
        "hull_hi": (126, 138, 72),
        "accent": (232, 236, 166),
    },
    "room4": {
        "floor_a": (146, 166, 188),
        "floor_b": (134, 154, 176),
        "grout": (96, 114, 136),
        "wall_top": (84, 102, 124),
        "wall_mid": (118, 138, 160),
        "wall_base": (62, 78, 98),
        "hull": (22, 30, 42),
        "hull_hi": (98, 118, 142),
        "accent": (182, 204, 226),
    },
    "room5": {
        "floor_a": (214, 246, 236),
        "floor_b": (196, 236, 224),
        "grout": (142, 196, 180),
        "wall_top": (114, 182, 162),
        "wall_mid": (166, 218, 202),
        "wall_base": (162, 102, 116),  # soft clinical rose wainscoting!
        "hull": (22, 44, 40),
        "hull_hi": (106, 172, 152),
        "accent": (214, 124, 142),
    },
    "room6": {
        "floor_a": (52, 82, 126),
        "floor_b": (44, 72, 114),
        "grout": (30, 50, 82),
        "wall_top": (38, 60, 96),
        "wall_mid": (62, 92, 136),
        "wall_base": (176, 128, 52),  # warm industrial yellow-ochre stripe!
        "hull": (16, 24, 42),
        "hull_hi": (74, 106, 152),
        "accent": (232, 182, 66),
    },
    "room7": {
        "floor_a": (238, 248, 255),
        "floor_b": (224, 240, 252),
        "grout": (196, 224, 242),
        "wall_top": (114, 164, 206),
        "wall_mid": (164, 204, 234),
        "wall_base": (90, 138, 182),
        "hull": (20, 36, 56),
        "hull_hi": (142, 196, 232),
        "accent": (118, 210, 248),
    },
    "room8": {
        "floor_a": (128, 22, 32),
        "floor_b": (112, 18, 26),
        "grout": (78, 12, 18),
        "wall_top": (94, 44, 34),
        "wall_mid": (132, 68, 48),
        "wall_base": (184, 142, 54),  # royal gold wainscoting!
        "hull": (36, 10, 14),
        "hull_hi": (176, 130, 52),
        "accent": (244, 206, 92),
    },
}

# Room interior bounding definitions:
# Each room has:
#   rects: list of (x, y, w, h) covering North Wall (top 2 rows of upper rects) + Walkable Floor
#   walk_rects: exact walkable floor rects (excluding North wall rows)
ROOMS_SPEC = {
    "room1": {
        # Octagonal Ice Hall: chamfered outer hull visually, interior floor (31..46, 59..68)
        "rects": [(31, 57, 16, 12)],
        "walk_rects": [(31, 59, 16, 10)],
        "north_wall_y": [(31, 47, 57)],  # (x0, x1, wall_top_y) 2 tiles tall: 57..58
        "chamfer": 2,
    },
    "room2": {
        # Panoramic L-Shape: Main Workshop + East Supervisor Wing seamlessly merged!
        "rects": [(26, 40, 18, 13), (44, 42, 9, 11)],
        "walk_rects": [(26, 43, 18, 10), (44, 44, 9, 9)],
        "north_wall_y": [(26, 44, 40), (44, 53, 42)],
        "chamfer": 0,
    },
    "room3": {
        # T-Shape Dormitory: Upper Breakroom + Lower Sleeping Alcove seamlessly merged!
        "rects": [(4, 40, 15, 12), (6, 52, 11, 6)],
        "walk_rects": [(4, 42, 15, 10), (6, 52, 11, 6)],
        "north_wall_y": [(4, 19, 40)],
        "chamfer": 0,
    },
    "room4": {
        # L/U-Shape HR Archives: Main Office + West Mailbag Annex seamlessly merged!
        "rects": [(9, 19, 17, 15), (4, 21, 5, 11)],
        "walk_rects": [(9, 21, 17, 13), (4, 23, 5, 9)],
        "north_wall_y": [(9, 26, 19), (4, 9, 21)],
        "chamfer": 0,
    },
    "room5": {
        # Rounded Clinical Ward
        "rects": [(35, 23, 16, 14)],
        "walk_rects": [(35, 25, 16, 12)],
        "north_wall_y": [(35, 51, 23)],
        "chamfer": 1,
    },
    "room6": {
        # Panoramic Twin-Bay Hangar + East Stable Bay seamlessly merged!
        "rects": [(57, 26, 17, 15), (74, 28, 7, 13)],
        "walk_rects": [(57, 28, 17, 13), (74, 30, 7, 11)],
        "north_wall_y": [(57, 74, 26), (74, 81, 28)],
        "chamfer": 0,
    },
    "room7": {
        # Organic Snowy Arctic Clearing
        "rects": [(59, 3, 22, 18)],
        "walk_rects": [(59, 5, 22, 16)],
        "north_wall_y": [(59, 81, 3)],
        "chamfer": 2,
    },
    "room8": {
        # Grand Octagonal Crimson Council Chamber
        "rects": [(27, 3, 20, 16)],
        "walk_rects": [(27, 5, 20, 14)],
        "north_wall_y": [(27, 47, 3)],
        "chamfer": 2,
    },
}

# Exact Corridor definitions connecting room walkable floors through clean drawn doorframes!
# Each corridor specifies: (x, y, w, h, orient, style, label)
CORRIDORS_SPEC = [
    # 1 <-> 2: Vertical corridor from Hall (y=59) up through Hall North wall (57..58), hall gap (53..56), into Atelier (y=52)
    {"id": "c_1_2", "x": 38, "y": 53, "w": 2, "h": 6, "orient": "V", "floor": (146, 168, 192), "trim": (214, 72, 74), "door_y_north": 53, "door_y_south": 57},
    # 2 <-> 3: Horizontal corridor from Dorm East (x=19) to Atelier West (x=25)
    {"id": "c_2_3", "x": 19, "y": 46, "w": 7, "h": 2, "orient": "H", "floor": (162, 168, 142), "trim": (206, 152, 62)},
    # 3 <-> 4: Vertical corridor from Dorm NE (y=42) through Dorm North wall (40..41), corridor (34..39), into RH South (y=33)
    {"id": "c_3_4", "x": 15, "y": 34, "w": 2, "h": 8, "orient": "V", "floor": (136, 152, 174), "trim": (204, 68, 76), "door_y_north": 34, "door_y_south": 40},
    # 4 <-> 5: Horizontal corridor from RH East (x=26) to Infirmary West (x=34)
    {"id": "c_4_5", "x": 26, "y": 28, "w": 9, "h": 2, "orient": "H", "floor": (176, 218, 208), "trim": (184, 92, 114)},
    # 5 <-> 6: Horizontal corridor from Infirmary East (x=51) to Hangar West (x=56)
    {"id": "c_5_6", "x": 51, "y": 28, "w": 6, "h": 2, "orient": "H", "floor": (122, 146, 174), "trim": (214, 68, 70)},
    # 6 <-> 7: Vertical 3-tile Frosted Garage Corridor from Hangar North (y=28) through wall (26..27) to Polar South (y=20)
    {"id": "c_6_7", "x": 65, "y": 21, "w": 3, "h": 7, "orient": "V", "floor": (164, 206, 232), "trim": (236, 184, 64), "door_y_north": 21, "door_y_south": 26},
    # 7 <-> 8: Horizontal Panoramic Glass Skybridge from Council East (x=47) to Polar West (x=58)
    {"id": "c_7_8", "x": 47, "y": 15, "w": 12, "h": 2, "orient": "H", "floor": (168, 210, 238), "trim": (244, 198, 72)},
    # 8 <-> 5: Vertical Express Epilogue Bridge from Council South (y=19) through Infirmary NW North wall (23..24) to Infirmary floor (y=25)
    {"id": "c_8_5", "x": 36, "y": 19, "w": 2, "h": 6, "orient": "V", "floor": (166, 204, 234), "trim": (244, 196, 68), "door_y_north": 19, "door_y_south": 23},
]


# ============================================================
# 2. INITIALIZE CANVASES (BG + FG) & DRAW DEEP ARCTIC STARFIELD
# ============================================================
bg = Image.new("RGBA", (W, H), (11, 16, 28, 255))
fg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw_bg = ImageDraw.Draw(bg)
draw_fg = ImageDraw.Draw(fg)

# Subtle Among-Us blueprint grid & tiny twinkling arctic stars in the void outside the factory
for gx in range(0, W, TILE * 2):
    draw_bg.line([(gx, 0), (gx, H)], fill=(16, 23, 38, 255), width=1)
for gy in range(0, H, TILE * 2):
    draw_bg.line([(0, gy), (W, gy)], fill=(16, 23, 38, 255), width=1)

for i in range(180):
    sx = (i * 197 + 43) % W
    sy = (i * 313 + 71) % H
    c = (150, 190, 235, 255) if i % 4 == 0 else (72, 98, 138, 255)
    sz = 3 if i % 9 == 0 else 2
    draw_bg.rectangle([sx, sy, sx + sz, sy + sz], fill=c)


# Helper: mark room cells first
for rid, spec in ROOMS_SPEC.items():
    for x, y, w, h in spec["rects"]:
        mark_room_rect(rid, x, y, w, h)
    for x, y, w, h in spec["walk_rects"]:
        set_rect_grid(x, y, w, h, ".")


# ============================================================
# 3. DRAW FACTORY EXTERIOR HULLS & DROP SHADOWS (Unified Thick Walls)
# ============================================================
def draw_room_hull(rid: str, spec: dict):
    t = THEMES[rid]
    # Collect all tiles belonging to this room
    cells = set()
    for x, y, w, h in spec["rects"]:
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                cells.add((xx, yy))

    # Draw 1-tile outer hull ring around the room
    for tx, ty in cells:
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                nx, ny = tx + dx, ty + dy
                if (nx, ny) not in cells:
                    px, py = nx * TILE, ny * TILE
                    draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=t["hull"])
                    # Inner bevel highlight on wall edge facing room
                    if dx == 0 and dy == -1:  # Top rim
                        draw_bg.rectangle([px, py + TILE - 6, px + TILE - 1, py + TILE - 1], fill=t["hull_hi"])
                        draw_bg.rectangle([px, py + TILE - 2, px + TILE - 1, py + TILE - 1], fill=(12, 16, 24))
                    elif dx == 0 and dy == 1:  # Bottom South wall rim!
                        draw_bg.rectangle([px, py, px + TILE - 1, py + 7], fill=t["hull_hi"])
                        draw_bg.rectangle([px, py + 7, px + TILE - 1, py + 9], fill=(12, 16, 24))
                        # Also stamp South wall top 8px lip onto FG layer for true 2.5D occlusion!
                        draw_fg.rectangle([px, py, px + TILE - 1, py + 7], fill=t["hull_hi"] + (255,))
                        draw_fg.rectangle([px, py + 7, px + TILE - 1, py + 9], fill=(12, 16, 24, 255))
                    elif dy == 0 and dx == -1:  # West wall rim
                        draw_bg.rectangle([px + TILE - 6, py, px + TILE - 1, py + TILE - 1], fill=t["hull_hi"])
                    elif dy == 0 and dx == 1:  # East wall rim
                        draw_bg.rectangle([px, py, px + 5, py + TILE - 1], fill=t["hull_hi"])


for rid, spec in ROOMS_SPEC.items():
    draw_room_hull(rid, spec)


# ============================================================
# 4. DRAW UNIFIED 32x32 FLOOR TILES & 2-TILE NORTH WALLS PER ROOM
# ============================================================
def draw_floor_tile(rid: str, tx: int, ty: int):
    t = THEMES[rid]
    px, py = tx * TILE, ty * TILE
    alt = ((tx + ty) % 2 == 0)
    base = t["floor_a"] if alt else t["floor_b"]

    if rid == "room7":
        # Organic soft arctic snow (no hard grid lines!)
        draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=base)
        # Subtle snow tufts/ripples deterministically
        hsh = (tx * 73 + ty * 137) % 19
        if hsh == 0:
            draw_bg.rectangle([px + 6, py + 12, px + 18, py + 14], fill=(198, 224, 242))
            draw_bg.rectangle([px + 8, py + 10, px + 16, py + 12], fill=(250, 254, 255))
        elif hsh == 5:
            draw_bg.rectangle([px + 14, py + 22, px + 24, py + 24], fill=(204, 228, 246))
    elif rid == "room8":
        # Plush crimson carpet tiles with subtle woven texture
        draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=base)
        draw_bg.rectangle([px, py, px + TILE - 1, py], fill=t["grout"])
        draw_bg.rectangle([px, py, px, py + TILE - 1], fill=t["grout"])
        # Inner bevel highlight
        draw_bg.rectangle([px + 2, py + 2, px + TILE - 3, py + 2], fill=(148, 32, 42))
    else:
        # Crisp 16-bit / GBC beveled ceramic/steel floor tile!
        draw_bg.rectangle([px, py, px + TILE - 1, py + TILE - 1], fill=base)
        # Grout edges (right & bottom)
        draw_bg.rectangle([px, py + TILE - 2, px + TILE - 1, py + TILE - 1], fill=t["grout"])
        draw_bg.rectangle([px + TILE - 2, py, px + TILE - 1, py + TILE - 1], fill=t["grout"])
        # Top-left pixel highlight for glossy depth
        hi = tuple(min(255, c + 16) for c in base)
        draw_bg.rectangle([px + 1, py + 1, px + TILE - 3, py + 2], fill=hi)
        draw_bg.rectangle([px + 1, py + 1, px + 2, py + TILE - 3], fill=hi)
        if rid == "room6":
            # Industrial steel plate rivets
            draw_bg.rectangle([px + 4, py + 4, px + 5, py + 5], fill=(82, 114, 158))
            draw_bg.rectangle([px + TILE - 7, py + TILE - 7, px + TILE - 6, py + TILE - 6], fill=(24, 42, 72))


def draw_north_wall_strip(rid: str, x0: int, x1: int, wy: int):
    """Draw a rich 2-tile-tall (64px) North wall with crown molding, paneling, and baseboard."""
    t = THEMES[rid]
    px0, px1 = x0 * TILE, x1 * TILE - 1
    py0 = wy * TILE
    py_mid = py0 + 18
    py_base = py0 + 48
    py_bot = py0 + TILE * 2 - 1

    if rid == "room7":
        # Snowy rocky arctic ridge / cliff face along North of Polar Dock
        draw_bg.rectangle([px0, py0, px1, py_bot], fill=(176, 212, 238))
        for tx in range(x0, x1):
            txp = tx * TILE
            # White snow cap overhanging top
            draw_bg.rectangle([txp, py0, txp + TILE - 1, py0 + 22], fill=(240, 249, 255))
            draw_bg.rectangle([txp, py0 + 22, txp + TILE - 1, py0 + 28], fill=(198, 226, 246))
            # Rocky icy cliff facets
            draw_bg.rectangle([txp + 2, py0 + 28, txp + TILE - 3, py_bot - 4], fill=(120, 162, 198))
            draw_bg.rectangle([txp + 6, py0 + 32, txp + TILE - 8, py_bot - 10], fill=(146, 188, 220))
            draw_bg.rectangle([txp, py_bot - 3, txp + TILE - 1, py_bot], fill=(86, 128, 166))
        return

    # Standard architectural North wall (2 tiles tall = 64px)
    draw_bg.rectangle([px0, py0, px1, py_mid], fill=t["wall_top"])
    draw_bg.rectangle([px0, py_mid, px1, py_base], fill=t["wall_mid"])
    draw_bg.rectangle([px0, py_base, px1, py_bot], fill=t["wall_base"])

    # Horizontal molding trims
    draw_bg.rectangle([px0, py0, px1, py0 + 3], fill=(18, 22, 32))
    draw_bg.rectangle([px0, py_mid - 2, px1, py_mid + 1], fill=t["accent"])
    draw_bg.rectangle([px0, py_base - 2, px1, py_base], fill=(24, 28, 38))
    draw_bg.rectangle([px0, py_bot - 2, px1, py_bot], fill=(18, 22, 32))

    # Subtle vertical architectural wall panels every 2 tiles
    for tx in range(x0, x1, 2):
        txp = tx * TILE
        draw_bg.line([(txp, py0 + 4), (txp, py_bot - 3)], fill=(0, 0, 0, 48), width=2)
        draw_bg.line([(txp + 2, py0 + 4), (txp + 2, py_bot - 3)], fill=(255, 255, 255, 28), width=1)


for rid, spec in ROOMS_SPEC.items():
    for x, y, w, h in spec["walk_rects"]:
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                draw_floor_tile(rid, xx, yy)
    for x0, x1, wy in spec["north_wall_y"]:
        draw_north_wall_strip(rid, x0, x1, wy)


# ============================================================
# 5. DRAW ROOM-SPECIFIC ARCHITECTURAL DETAILS (Belts, Posters, Rugs, Ice Lake)
# ============================================================

# --- ZONE 1: Ice cracks, safety cones, frosted windows & Code PIN poster ---
# Frosted laboratory windows on North wall (left of doorway 38..39 and right of doorway)
for wx in (34, 42):
    px, py = wx * TILE, 57 * TILE + 8
    draw_bg.rectangle([px, py, px + 56, py + 34], fill=(198, 238, 255), outline=(28, 46, 68), width=3)
    draw_bg.line([(px + 28, py + 2), (px + 28, py + 32)], fill=(122, 174, 206), width=2)
    draw_bg.line([(px + 6, py + 10), (px + 18, py + 24)], fill=(255, 255, 255), width=2)
# Corporate Safety Notice Poster on North wall (x=36, y=57) — hotspot clue!
px, py = 36 * TILE + 4, 57 * TILE + 10
draw_bg.rectangle([px, py, px + 24, py + 32], fill=(246, 236, 198), outline=(36, 44, 58), width=2)
draw_bg.rectangle([px + 4, py + 4, px + 20, py + 10], fill=(206, 64, 68))
for ly in (14, 19, 24):
    draw_bg.line([(px + 5, py + ly), (px + 19, py + ly)], fill=(68, 76, 92), width=2)
# Frosted icicles along top rim of Zone 1
for ix in range(31 * TILE + 8, 47 * TILE - 8, 24):
    if 38 * TILE - 4 <= ix <= 40 * TILE + 4:
        continue  # keep doorway clean!
    draw_bg.polygon([(ix, 57 * TILE + 2), (ix + 10, 57 * TILE + 2), (ix + 5, 57 * TILE + 14)], fill=(212, 244, 255))
# Subtle floor ice cracks & frosty corner drifts in Zone 1 (homage to ref!)
draw_bg.line([(33 * TILE + 8, 62 * TILE + 6), (34 * TILE + 14, 63 * TILE + 2), (35 * TILE + 4, 63 * TILE + 18)], fill=(74, 134, 178), width=2)
draw_bg.line([(43 * TILE + 6, 61 * TILE + 18), (44 * TILE + 16, 62 * TILE + 12), (45 * TILE + 2, 63 * TILE + 4)], fill=(74, 134, 178), width=2)
# 4 crisp pixel-art safety cones around the frozen portal
for cx, cy in ((33, 66), (34, 67), (43, 67), (44, 66)):
    cpx, cpy = cx * TILE + 16, cy * TILE + 22
    draw_bg.ellipse([cpx - 10, cpy - 3, cpx + 10, cpy + 5], fill=(42, 68, 96), outline=(18, 26, 40), width=2)
    draw_bg.polygon([(cpx - 7, cpy + 1), (cpx + 7, cpy + 1), (cpx, cpy - 15)], fill=(238, 128, 42), outline=(18, 26, 40))
    draw_bg.line([(cpx - 4, cpy - 5), (cpx + 4, cpy - 5)], fill=(245, 248, 255), width=3)


# --- ZONE 2: Continuous Factory Conveyor Belt + Supervisor Locker + Matching Wooden Stools ---
# Main North conveyor belt along row y=42 (x=26..43) — solidly mounted right below North wall!
belt_y = 42 * TILE
draw_bg.rectangle([26 * TILE, belt_y, 44 * TILE - 1, belt_y + TILE - 1], fill=(116, 68, 66), outline=(28, 18, 20), width=2)
draw_bg.rectangle([26 * TILE + 2, belt_y + 4, 44 * TILE - 3, belt_y + 18], fill=(154, 114, 106))
for bx in range(26 * TILE + 8, 44 * TILE - 8, 16):
    draw_bg.line([(bx, belt_y + 4), (bx, belt_y + 18)], fill=(86, 52, 50), width=2)
# Support legs along bottom of conveyor belt
for bx in range(26 * TILE + 10, 44 * TILE - 10, 32):
    draw_bg.rectangle([bx, belt_y + 18, bx + 6, belt_y + TILE - 2], fill=(82, 46, 46), outline=(28, 18, 20), width=1)
# Cute half-assembled wooden toys & boxes resting on the stalled belt!
for tx_toy, col in ((28, (206, 134, 72)), (32, (202, 74, 78)), (36, (94, 154, 108)), (40, (214, 152, 68))):
    px = tx_toy * TILE + 6
    draw_bg.rectangle([px, belt_y + 2, px + 18, belt_y + 16], fill=col, outline=(28, 18, 20), width=2)
    draw_bg.line([(px + 9, belt_y + 2), (px + 9, belt_y + 16)], fill=(246, 224, 148), width=2)
# Two dangling rubber power cables (homage to ref!)
draw_bg.line([(34 * TILE + 12, belt_y + 14), (34 * TILE + 4, belt_y + 28), (34 * TILE + 14, belt_y + 34)], fill=(178, 66, 62), width=4)
draw_bg.line([(35 * TILE + 10, belt_y + 14), (35 * TILE + 18, belt_y + 28), (35 * TILE + 8, belt_y + 34)], fill=(168, 164, 158), width=4)
set_rect_grid(26, 42, 18, 1, "#")

# East Wing Supervisor Locker on North wall (x=48..49, y=42..43) — Edgar's brass locker!
lx, ly = 48 * TILE + 4, 42 * TILE + 8
draw_bg.rectangle([lx, ly, lx + 56, ly + 52], fill=(124, 134, 148), outline=(24, 28, 36), width=3)
draw_bg.line([(lx + 28, ly + 2), (lx + 28, ly + 50)], fill=(24, 28, 36), width=2)
for ox in (lx + 6, lx + 34):
    for vy in (ly + 8, ly + 13, ly + 18):
        draw_bg.line([(ox, vy), (ox + 16, vy)], fill=(54, 62, 74), width=2)
    draw_bg.rectangle([ox + 12, ly + 28, ox + 16, ly + 36], fill=(236, 192, 68))


# --- ZONE 3: Breakroom Posters (LEFT of doorway!) + Central Dining Table with Mugs ---
# 3 vintage corporate wellness posters on North wall at x=5, x=7, x=13 (far from doorway x=15..16!)
for px_t, pcol in ((5, (146, 158, 76)), (7, (176, 128, 74)), (13, (118, 156, 114))):
    px, py = px_t * TILE + 4, 40 * TILE + 10
    draw_bg.rectangle([px, py, px + 24, py + 34], fill=(238, 240, 194), outline=(44, 52, 28), width=2)
    draw_bg.rectangle([px + 5, py + 5, px + 19, py + 17], fill=pcol)
    draw_bg.line([(px + 5, py + 23), (px + 19, py + 23)], fill=(68, 76, 44), width=2)
    draw_bg.line([(px + 5, py + 28), (px + 15, py + 28)], fill=(68, 76, 44), width=2)

# Matching Olive-Wood Breakroom Dining Table at (10..12, 46..48) + 4 mugs + 4 wooden stools!
tx0, ty0 = 10 * TILE + 4, 46 * TILE + 6
tx1, ty1 = 13 * TILE - 4, 49 * TILE - 4
# Drop shadow
draw_bg.rectangle([tx0 + 4, ty0 + 8, tx1 + 4, ty1 + 6], fill=(0, 0, 0, 60))
# Tabletop
draw_bg.rectangle([tx0, ty0, tx1, ty1 - 12], fill=(154, 162, 82), outline=(34, 40, 20), width=3)
draw_bg.rectangle([tx0 + 3, ty0 + 3, tx1 - 3, ty0 + 8], fill=(182, 190, 108))
# Table skirt & legs
draw_bg.rectangle([tx0 + 4, ty1 - 12, tx1 - 4, ty1 - 4], fill=(108, 116, 56), outline=(34, 40, 20), width=2)
draw_bg.rectangle([tx0 + 4, ty1 - 6, tx0 + 12, ty1], fill=(82, 90, 42), outline=(34, 40, 20), width=2)
draw_bg.rectangle([tx1 - 12, ty1 - 6, tx1 - 4, ty1], fill=(82, 90, 42), outline=(34, 40, 20), width=2)
# 4 coffee mugs on table
for mx, my in ((tx0 + 14, ty0 + 14), (tx1 - 24, ty0 + 14), (tx0 + 14, ty1 - 34), (tx1 - 24, ty1 - 34)):
    draw_bg.rectangle([mx, my, mx + 10, my + 12], fill=(236, 240, 212), outline=(34, 40, 20), width=2)
    draw_bg.rectangle([mx + 2, my + 2, mx + 8, my + 5], fill=(86, 52, 28))
# 4 round stools flanking table (left & right)
for sx, sy in ((9 * TILE + 12, 46 * TILE + 14), (9 * TILE + 12, 48 * TILE + 6), (13 * TILE + 6, 46 * TILE + 14), (13 * TILE + 6, 48 * TILE + 6)):
    draw_bg.ellipse([sx, sy, sx + 18, sy + 16], fill=(136, 146, 74), outline=(34, 40, 20), width=2)
    draw_bg.rectangle([sx + 5, sy + 14, sx + 13, sy + 22], fill=(92, 100, 48), outline=(34, 40, 20), width=2)
set_rect_grid(10, 46, 3, 3, "#")


# --- ZONE 4: HR Wall Charts & Frosted Archive Windows ---
for wx in (13, 19):
    px, py = wx * TILE + 4, 19 * TILE + 10
    draw_bg.rectangle([px, py, px + 56, py + 34], fill=(224, 232, 242), outline=(36, 48, 66), width=3)
    draw_bg.rectangle([px + 6, py + 6, px + 26, py + 12], fill=(186, 62, 66))
    for i, bh in enumerate((14, 18, 22, 26)):
        draw_bg.rectangle([px + 30 + i * 6, py + 30 - bh, px + 34 + i * 6, py + 30], fill=(74, 104, 146))


# --- ZONE 5: Clinical Floor Cross Emblem + Illegible Medical Prescription Board ---
# Crisp mint/rose floor cross inlay in central infirmary aisle (x=42..43, y=28..29)
cx, cy = 43 * TILE, 29 * TILE
draw_bg.rectangle([cx - 20, cy - 6, cx + 20, cy + 6], fill=(214, 134, 150))
draw_bg.rectangle([cx - 6, cy - 20, cx + 6, cy + 20], fill=(214, 134, 150))

# Framed Medical Prescription Board on NE North wall (x=46..48, y=23..24) — Zone 5 puzzle!
bx, by = 46 * TILE + 4, 23 * TILE + 10
draw_bg.rectangle([bx, by, bx + 84, by + 40], fill=(248, 246, 236), outline=(112, 82, 62), width=4)
# Green medical cross on left of board
draw_bg.rectangle([bx + 8, by + 8, bx + 32, by + 32], fill=(198, 236, 222), outline=(74, 112, 98), width=2)
draw_bg.rectangle([bx + 17, by + 12, bx + 23, by + 28], fill=(196, 76, 94))
draw_bg.rectangle([bx + 12, by + 17, bx + 28, by + 23], fill=(196, 76, 94))
# Squiggly doctor's prescription lines on right
for sy in (12, 19, 26, 32):
    draw_bg.line([(bx + 40, by + sy), (bx + 76, by + sy)], fill=(86, 96, 112), width=2)


# --- ZONE 6: 5-Fuse Wall Panel + Hazard Stripes around Sleigh Pad ---
# 5-Fuse Electrical Box on NW wall (x=58..61, y=26..27)
fx, fy = 58 * TILE + 8, 26 * TILE + 8
draw_bg.rectangle([fx, fy, fx + 104, fy + 44], fill=(144, 156, 174), outline=(24, 30, 42), width=3)
draw_bg.rectangle([fx + 4, fy + 4, fx + 100, fy + 10], fill=(232, 182, 62))
for i in range(5):
    sx = fx + 10 + i * 18
    draw_bg.rectangle([sx, fy + 14, sx + 12, fy + 38], fill=(42, 50, 64), outline=(20, 24, 34), width=2)
    led_c = (232, 82, 74) if i % 2 == 0 else (76, 224, 142)
    draw_bg.rectangle([sx + 3, fy + 18, sx + 9, fy + 26], fill=led_c)
# Thick orange/copper power cable running from Fuse Panel down along floor to Bike Generator!
draw_bg.line([(fx + 52, fy + 44), (fx + 52, 32 * TILE + 8)], fill=(214, 114, 52), width=5)
draw_bg.line([(fx + 62, fy + 44), (fx + 62, 32 * TILE + 8)], fill=(96, 108, 128), width=4)

# Yellow/black hazard bay outline painted on floor around Santa's Sleigh (x=66..72, y=31..38)
sx0, sy0 = 66 * TILE, 31 * TILE
sx1, sy1 = 73 * TILE - 1, 39 * TILE - 1
draw_bg.rectangle([sx0, sy0, sx1, sy1], outline=(232, 182, 62), width=4)


# --- ZONE 7: Gleaming Frozen Ice-Skating Lake + 4 Verified Puzzle Rocks + Cute Snowman ---
# Verified 4-move puzzle:
# Start (66,19) -> UP (66,13) -> RIGHT (73,13) -> DOWN (73,16) -> LEFT (69,16 KEY!) -> UP (69,10)
lake_x0, lake_y0, lake_w, lake_h = 65, 11, 11, 8  # x=65..75, y=11..18
set_rect_grid(lake_x0, lake_y0, lake_w, lake_h, "I")
lx0, ly0 = lake_x0 * TILE, lake_y0 * TILE
lx1, ly1 = (lake_x0 + lake_w) * TILE - 1, (lake_y0 + lake_h) * TILE - 1
# Soft snow rim around lake
draw_bg.rounded_rectangle([lx0 - 6, ly0 - 6, lx1 + 6, ly1 + 6], radius=18, fill=(176, 218, 242), outline=(92, 146, 186), width=3)
draw_bg.rounded_rectangle([lx0, ly0, lx1, ly1], radius=14, fill=(138, 218, 250), outline=(72, 152, 202), width=3)
# Glossy ice tile reflections & diagonal sheen bands
for ty in range(lake_y0, lake_y0 + lake_h):
    for tx in range(lake_x0, lake_x0 + lake_w):
        px, py = tx * TILE, ty * TILE
        if (tx + ty) % 3 == 0:
            draw_bg.line([(px + 6, py + 24), (px + 24, py + 6)], fill=(196, 242, 255), width=3)
        elif (tx + ty) % 3 == 1:
            draw_bg.line([(px + 10, py + 20), (px + 20, py + 10)], fill=(176, 234, 255), width=2)
# Golden Elevator Key glint marker painted gently on ice tile (69, 16)
kx, ky = 69 * TILE + 16, 16 * TILE + 16
draw_bg.ellipse([kx - 9, ky - 9, kx + 9, ky + 9], fill=(255, 236, 138, 120), outline=(232, 184, 52), width=2)

# 4 crisp snow-capped icy boulder stoppers ('R') at exact puzzle coordinates!
ROCKS = [(66, 12), (74, 13), (73, 17), (68, 16)]
for rx, ry in ROCKS:
    grid[ry][rx] = "R"
    px, py = rx * TILE, ry * TILE
    # Ice shadow
    draw_bg.ellipse([px + 3, py + 18, px + 29, py + 30], fill=(78, 146, 188))
    # Rock body
    draw_bg.polygon([(px + 4, py + 24), (px + 8, py + 8), (px + 22, py + 6), (px + 28, py + 22), (px + 22, py + 28), (px + 10, py + 28)], fill=(104, 132, 158), outline=(28, 42, 58))
    # White snow cap on top of boulder
    draw_bg.polygon([(px + 7, py + 12), (px + 11, py + 5), (px + 22, py + 5), (px + 26, py + 13), (px + 18, py + 15), (px + 12, py + 14)], fill=(242, 250, 255), outline=(44, 68, 92))

# Cute pixel-art snowman in SW clearing (x=62, y=18) — cleanly separated from pine tree & West doorway!
smx, smy = 62 * TILE + 16, 18 * TILE + 16
draw_bg.ellipse([smx - 14, smy - 2, smx + 14, smy + 16], fill=(244, 250, 255), outline=(42, 62, 86), width=2)
draw_bg.ellipse([smx - 10, smy - 18, smx + 10, smy], fill=(248, 252, 255), outline=(42, 62, 86), width=2)
draw_bg.rectangle([smx - 5, smy - 12, smx - 3, smy - 10], fill=(24, 30, 42))
draw_bg.rectangle([smx + 3, smy - 12, smx + 5, smy - 10], fill=(24, 30, 42))
draw_bg.polygon([(smx, smy - 8), (smx + 10, smy - 6), (smx, smy - 4)], fill=(238, 128, 38))
draw_bg.rectangle([smx - 10, smy - 2, smx + 10, smy + 2], fill=(208, 56, 62))
grid[18][62] = "#"


# --- ZONE 8: KPI Bar Chart Board + Gold Carpet Border + Executive Council Desk ---
# Gold rug border frame inside Zone 8 crimson floor
draw_bg.rectangle([28 * TILE + 4, 6 * TILE + 4, 46 * TILE - 4, 18 * TILE - 4], outline=(204, 158, 62), width=3)

# Corporate KPI Chart framed on North Wall (x=34..39, y=3..4)
kx0, ky0 = 34 * TILE + 6, 3 * TILE + 8
draw_bg.rectangle([kx0, ky0, kx0 + 180, ky0 + 44], fill=(250, 244, 224), outline=(146, 98, 48), width=4)
bars = [12, 22, 16, 28, 34, 18, 26, 36]
for i, bh in enumerate(bars):
    bx_bar = kx0 + 16 + i * 19
    bcol = (196, 54, 56) if i >= 4 else (216, 152, 58)
    draw_bg.rectangle([bx_bar, ky0 + 38 - bh, bx_bar + 12, ky0 + 38], fill=bcol, outline=(46, 26, 22), width=1)

# Executive Mahogany Council Desk at (35..38, 6)
dx0, dy0 = 35 * TILE + 2, 6 * TILE + 2
dx1, dy1 = 39 * TILE - 2, 7 * TILE + 6
draw_bg.rectangle([dx0 + 3, dy0 + 6, dx1 + 3, dy1 + 4], fill=(0, 0, 0, 75))
draw_bg.rectangle([dx0, dy0, dx1, dy0 + 20], fill=(176, 124, 68), outline=(38, 20, 14), width=3)
draw_bg.rectangle([dx0 + 4, dy0 + 20, dx1 - 4, dy1], fill=(118, 44, 38), outline=(38, 20, 14), width=2)
# Official paper memo on desk
draw_bg.rectangle([dx1 - 24, dy0 + 5, dx1 - 8, dy0 + 16], fill=(248, 246, 232), outline=(56, 48, 42), width=1)
set_rect_grid(35, 6, 4, 1, "#")

# Soft magical icy-blue aura on the crimson carpet beneath the Magic Snowflake cylinder!
aura_cx, aura_cy = 37 * TILE, 12 * TILE + 16
for r_a, alpha in ((66, 28), (50, 42), (36, 60)):
    aura = Image.new("RGBA", (r_a * 2, r_a * 2), (0, 0, 0, 0))
    ad = ImageDraw.Draw(aura)
    ad.ellipse([0, 0, r_a * 2 - 1, r_a * 2 - 1], fill=(132, 224, 255, alpha))
    bg.alpha_composite(aura, (aura_cx - r_a, aura_cy - r_a))


# ============================================================
# 6. DRAW ARCHITECTURAL CORRIDORS & PIXEL-ALIGNED DOORFRAMES!
# ============================================================
for cor in CORRIDORS_SPEC:
    cx, cy, cw, ch = cor["x"], cor["y"], cor["w"], cor["h"]
    fcol = cor["floor"]
    tcol = cor["trim"]
    dark = (20, 26, 38)
    hull_col = (44, 58, 80)

    # Mark corridor tiles walkable!
    set_rect_grid(cx, cy, cw, ch, ".")

    px0, py0 = cx * TILE, cy * TILE
    px1, py1 = (cx + cw) * TILE - 1, (cy + ch) * TILE - 1

    if cor["orient"] == "V":
        # Thick vertical side hulls flanking corridor
        draw_bg.rectangle([px0 - 12, py0, px0 - 1, py1], fill=hull_col, outline=dark, width=2)
        draw_bg.rectangle([px1 + 1, py0, px1 + 12, py1], fill=hull_col, outline=dark, width=2)
        # Clear any FG South-wall rim pixels directly inside the corridor opening!
        draw_fg.rectangle([px0, py0 - 8, px1, py1 + 8], fill=(0, 0, 0, 0))

        # Crisp corridor floor tiles
        for ty in range(cy, cy + ch):
            for tx in range(cx, cx + cw):
                txp, typ = tx * TILE, ty * TILE
                alt = tuple(max(0, c - 10) for c in fcol) if (tx + ty) % 2 else fcol
                draw_bg.rectangle([txp, typ, txp + TILE - 1, typ + TILE - 1], fill=alt)
                draw_bg.rectangle([txp, typ + TILE - 2, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol))
                draw_bg.rectangle([txp + TILE - 2, typ, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol))
                # Corner bolts
                draw_bg.rectangle([txp + 3, typ + 3, txp + 5, typ + 5], fill=tuple(max(0, c - 50) for c in fcol))

        # Colored safety runner trim lines along left & right inner edges
        draw_bg.rectangle([px0, py0, px0 + 4, py1], fill=tcol)
        draw_bg.rectangle([px1 - 4, py0, px1, py1], fill=tcol)

        # Architectural Doorway Arch Frames at North exit & South entrance!
        # Top arch lintel (stamped on FG so Nicolas walks UNDER the archway top!)
        draw_fg.rectangle([px0 - 8, py0 - 4, px1 + 8, py0 + 8], fill=(74, 92, 118, 255), outline=(18, 24, 34, 255), width=2)
        draw_fg.rectangle([px0 - 4, py0, px1 + 4, py0 + 4], fill=tcol + (255,))
        # Bottom doorway jamb pillars & threshold plate
        draw_bg.rectangle([px0 - 10, py1 - 12, px0 + 2, py1 + 2], fill=(82, 102, 128), outline=dark, width=2)
        draw_bg.rectangle([px1 - 2, py1 - 12, px1 + 10, py1 + 2], fill=(82, 102, 128), outline=dark, width=2)
        draw_bg.rectangle([px0 + 2, py1 - 4, px1 - 2, py1 + 1], fill=(54, 68, 92))
    else:
        # Horizontal corridor: thick North & South corridor walls!
        draw_bg.rectangle([px0, py0 - 14, px1, py0 - 1], fill=hull_col, outline=dark, width=2)
        draw_bg.rectangle([px0, py1 + 1, px1, py1 + 12], fill=hull_col, outline=dark, width=2)
        # Stamp South corridor rim onto FG for crisp 2.5D depth
        draw_fg.rectangle([px0, py1 + 1, px1, py1 + 9], fill=(84, 104, 134, 255))
        draw_fg.rectangle([px0, py1 + 8, px1, py1 + 10], fill=(18, 24, 34, 255))
        # Clear any stray FG pixels inside the walkable passage itself
        draw_fg.rectangle([px0 - 6, py0, px1 + 6, py1], fill=(0, 0, 0, 0))

        # Crisp corridor floor tiles
        for ty in range(cy, cy + ch):
            for tx in range(cx, cx + cw):
                txp, typ = tx * TILE, ty * TILE
                alt = tuple(max(0, c - 10) for c in fcol) if (tx + ty) % 2 else fcol
                draw_bg.rectangle([txp, typ, txp + TILE - 1, typ + TILE - 1], fill=alt)
                draw_bg.rectangle([txp, typ + TILE - 2, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol))
                draw_bg.rectangle([txp + TILE - 2, typ, txp + TILE - 1, typ + TILE - 1], fill=tuple(max(0, c - 36) for c in fcol))
                draw_bg.rectangle([txp + 3, typ + 3, txp + 5, typ + 5], fill=tuple(max(0, c - 50) for c in fcol))

        # Colored safety runner trims along top & bottom of corridor floor
        draw_bg.rectangle([px0, py0, px1, py0 + 4], fill=tcol)
        draw_bg.rectangle([px0, py1 - 4, px1, py1], fill=tcol)

        # Clean metallic threshold jambs on West & East room transitions
        for jx in (px0, px1 - 6):
            draw_bg.rectangle([jx, py0 - 12, jx + 6, py0 + 2], fill=(82, 102, 128), outline=dark, width=2)
            draw_bg.rectangle([jx, py1 - 2, jx + 6, py1 + 10], fill=(82, 102, 128), outline=dark, width=2)


# ============================================================
# 7. STAMP ALL 16 UNIFIED CUTOUT AI PROP MODELS (WITH TRUE 2.5D FG OVERHANG!)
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
):
    """
    Stamp a transparent cutout AI prop model cleanly onto world_bg.png!
    - (tile_x, tile_y): top-left anchor in tile coordinates (or bottom-aligned via exact sizing)
    - target_w_tiles: target width in tiles (aspect ratio preserved!)
    - solid_rect: (sx, sy, sw, sh) exact tiles marked '#' in collision grid
    - fg_top_frac: fraction of top height (0.0..0.45) ALSO stamped onto world_fg.png
                   so Nicolas's head naturally walks BEHIND tall roofs/cylinders/trees!
    """
    spr = PROPS[name]
    if flip_x:
        spr = spr.transpose(Image.Transpose.FLIP_LEFT_RIGHT)

    nw = max(16, int(round(target_w_tiles * TILE)))
    nh = max(16, int(round(spr.height * (nw / spr.width))))
    # Smooth high-quality downscale preserving crisp pixel-art edges
    resized = spr.resize((nw, nh), Image.Resampling.LANCZOS)

    px = int(round(tile_x * TILE))
    py = int(round(tile_y * TILE))

    # Subtle grounded contact shadow ellipse underneath prop
    if shadow:
        sh_img = Image.new("RGBA", (nw + 12, 24), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh_img)
        sd.ellipse([6, 4, nw + 6, 20], fill=(10, 14, 24, 68))
        bg.alpha_composite(sh_img, (px - 6, py + nh - 16))

    bg.alpha_composite(resized, (px, py))

    # Stamp upper 2.5D overhang onto foreground layer!
    if fg_top_frac > 0.0:
        fg_h = max(4, int(round(nh * fg_top_frac)))
        top_slice = resized.crop((0, 0, nw, fg_h))
        fg.alpha_composite(top_slice, (px, py))

    if solid_rect is not None:
        sx, sy, sw, sh = solid_rect
        set_rect_grid(sx, sy, sw, sh, "#")


# --- ZONE 1: Hall & Portail Gelé ---
# Giant cracked frozen teleporter pad in exact center (x=36..41, y=62..66)
stamp_prop("portal", 36.2, 61.8, 5.6, solid_rect=(37, 63, 4, 3), fg_top_frac=0.0, shadow=False)
# Symmetrical filing cabinets tucked cleanly in NW & NE corners (clear of doorway x=38..39!)
stamp_prop("filing_cabinet", 31.2, 57.1, 1.35, solid_rect=(31, 59, 2, 1), fg_top_frac=0.22)
stamp_prop("filing_cabinet", 45.4, 57.1, 1.35, solid_rect=(45, 59, 2, 1), fg_top_frac=0.22)


# --- ZONE 2: Atelier Jouets (5 IDENTICAL Straight Front-Facing Mahogany Workbenches!) ---
# 2x2 grid in Main Workshop leaving wide horizontal corridor aisle at y=46..47 & vertical aisle at x=33..38!
stamp_prop("workbench", 27.0, 43.6, 4.0, solid_rect=(27, 44, 4, 2), fg_top_frac=0.24)
stamp_prop("workbench", 39.2, 43.6, 4.0, solid_rect=(39, 44, 4, 2), fg_top_frac=0.24)
stamp_prop("workbench", 27.0, 48.5, 4.0, solid_rect=(27, 49, 4, 2), fg_top_frac=0.24)
stamp_prop("workbench", 39.2, 48.5, 4.0, solid_rect=(39, 49, 4, 2), fg_top_frac=0.24)
# 5th IDENTICAL workbench in East Supervisor Wing!
stamp_prop("workbench", 46.8, 47.9, 4.0, solid_rect=(47, 48, 4, 2), fg_top_frac=0.24)
# Filing cabinet in NE corner of East Wing
stamp_prop("filing_cabinet", 51.3, 42.6, 1.35, solid_rect=(51, 44, 2, 2), fg_top_frac=0.22)


# --- ZONE 3: Salle de Pause & Dortoir (5 IDENTICAL Front-Facing Bunk Beds + Leaking Coffee Counter!) ---
# Leaking coffee machine cabinet centered against North wall (clear of NE doorway x=15..16!)
stamp_prop("coffee_counter", 9.95, 40.9, 2.1, solid_rect=(10, 42, 2, 2), fg_top_frac=0.20, shadow=False)
# 5 IDENTICAL front-facing olive-green bunk beds cleanly placed along West & East walls — ZERO blocking doorways!
stamp_prop("bunk_bed", 4.1, 42.1, 2.8, solid_rect=(4, 43, 3, 2), fg_top_frac=0.32)
stamp_prop("bunk_bed", 4.1, 47.1, 2.8, solid_rect=(4, 48, 3, 2), fg_top_frac=0.32)
# Upper East wall (1 bunk BELOW East doorway y=46..47! Keeps y=43..47 completely open!)
stamp_prop("bunk_bed", 16.0, 48.1, 2.8, solid_rect=(16, 49, 3, 2), fg_top_frac=0.32, flip_x=True)
# Lower T-Alcove (2 bunks: SW & SE!)
stamp_prop("bunk_bed", 6.1, 53.6, 2.8, solid_rect=(6, 54, 3, 3), fg_top_frac=0.32)
stamp_prop("bunk_bed", 14.1, 53.6, 2.8, solid_rect=(14, 54, 3, 3), fg_top_frac=0.32, flip_x=True)


# --- ZONE 4: Bureaux RH & 8 Milliards de Lettres (Front-Facing Cabinets, Mailbags, Photocopier, CRT Desk) ---
# Symmetrical metallic filing cabinets along North wall (never sliced!)
for fx_c in (9.2, 10.7, 15.8, 22.0, 23.6):
    stamp_prop("filing_cabinet", fx_c, 19.6, 1.35, solid_rect=(int(fx_c), 21, 2, 2), fg_top_frac=0.22)
# Overflowing Santa mailbags — IDENTICAL model in BOTH West Mailbag Annex and main office!
stamp_prop("mailbags", 4.4, 22.2, 3.2, solid_rect=(4, 23, 3, 2), fg_top_frac=0.22)
stamp_prop("mailbags", 4.4, 28.6, 3.2, solid_rect=(4, 29, 3, 2), fg_top_frac=0.22)
stamp_prop("mailbags", 10.2, 23.8, 3.0, solid_rect=(10, 24, 3, 2), fg_top_frac=0.22)
# Jammed 1996 beige photocopier island in central hall (wide walking aisles all around!)
stamp_prop("photocopier", 16.2, 24.1, 2.5, solid_rect=(16, 25, 3, 2), fg_top_frac=0.24)
# Solange Folichon's Vintage 1996 CRT Computer Desk — tucked cleanly in SE corner (y=30..33),
# COMPLETELY BELOW East doorway y=28..29!
stamp_prop("computer_desk", 22.0, 29.9, 3.0, solid_rect=(22, 31, 3, 2), fg_top_frac=0.24)
# Extra filing cabinet on lower-left wall
stamp_prop("filing_cabinet", 9.3, 29.9, 1.35, solid_rect=(9, 31, 2, 2), fg_top_frac=0.22)


# --- ZONE 5: Infirmerie Corporate (Healing Machine Counter + 2 Symmetrical Front-Facing Clinic Beds) ---
# Curved 6-slot snowflake healing machine counter against North wall (right of Express Door x=36..37!)
stamp_prop("healing_counter", 40.4, 23.4, 4.2, solid_rect=(40, 25, 5, 2), fg_top_frac=0.26)
# 2 IDENTICAL spacious horizontal Clinical Beds with IV stands cleanly placed in the South Ward (y=31..35)
# — keeping the ENTIRE horizontal cross-corridor y=28..30 100% OPEN from West door to East door!
stamp_prop("clinic_bed", 35.8, 31.4, 3.9, solid_rect=(36, 32, 4, 3), fg_top_frac=0.26)
stamp_prop("clinic_bed", 46.2, 31.4, 3.9, solid_rect=(46, 32, 4, 3), fg_top_frac=0.26, flip_x=True)
# Clinical filing cabinet on South center wall
stamp_prop("filing_cabinet", 42.3, 33.0, 1.35, solid_rect=(42, 34, 2, 2), fg_top_frac=0.22)


# --- ZONE 6: Hangar des Traîneaux & Écurie de Randolf (Straight Front-Top Sleigh + Bike + 2 Hay Pens) ---
# Exercise-bike generator directly below the 5-fuse cables (x=58..60, y=31..34) — COMPLETELY BELOW West door y=28..29!
stamp_prop("bike_generator", 58.1, 30.8, 2.7, solid_rect=(58, 32, 3, 2), fg_top_frac=0.24)
# Giant ornate Red & Gold Sleigh — 100% UNCLIPPED, strictly horizontal front-top-down inside launch bay!
stamp_prop("sleigh", 66.3, 32.5, 6.4, solid_rect=(67, 33, 5, 4), fg_top_frac=0.26)
# 2 IDENTICAL Rectangular Wooden Hay Bale Pens: one in SW bay, one in East Stable Bay!
stamp_prop("hay_pen", 57.8, 36.5, 3.4, solid_rect=(58, 37, 3, 3), fg_top_frac=0.22)
stamp_prop("hay_pen", 76.3, 35.8, 3.4, solid_rect=(76, 36, 4, 3), fg_top_frac=0.22)


# --- ZONE 7: Quai Polaire Extérieur (Cozy Igloo + Ring of IDENTICAL Snow-Covered Pine Trees!) ---
# Cozy Snow Igloo in NW clearing (Tim-Tim's shelter!)
stamp_prop("igloo", 59.8, 5.2, 4.4, solid_rect=(60, 6, 4, 3), fg_top_frac=0.34)
# IDENTICAL Snow-Covered Pine Trees framing the snowy edges — ZERO pines blocking West door (y=15..16) or South door (x=65..67)!
PINE_SPOTS = [
    (59.2, 10.6, (59, 12, 2, 2)),  # West edge ABOVE skybridge (y=15..16 clear!)
    (59.2, 17.6, (59, 19, 2, 2)),  # West edge BELOW skybridge!
    (77.4, 4.8, (78, 6, 2, 2)),    # NE forest edge
    (77.6, 9.4, (78, 11, 2, 2)),   # East forest edge
    (77.6, 14.0, (78, 15, 2, 2)),  # SE forest edge
    (76.8, 17.4, (77, 19, 3, 2)),  # South-East forest edge
    (72.6, 17.8, (73, 19, 2, 2)),  # South clearing edge (right of South door x=65..67!)
]
for px_p, py_p, srect in PINE_SPOTS:
    stamp_prop("pine_tree", px_p, py_p, 2.8, solid_rect=srect, fg_top_frac=0.42)


# --- ZONE 8: Conseil des Anciens & Cœur du Flocon Magique ---
# Symmetrical metallic archive cabinets flanking North wall (leaving Executive Desk & KPI chart prominent!)
for fx_c in (28.0, 29.6, 31.2, 42.0, 43.6, 45.2):
    stamp_prop("filing_cabinet", fx_c, 3.6, 1.35, solid_rect=(int(fx_c), 5, 2, 2), fg_top_frac=0.22)
# Symmetrical mid-chamber archive rows (keeping East doorway y=15..16 and South Express door x=36..37 100% OPEN!)
for fx_c in (28.0, 29.6):
    stamp_prop("filing_cabinet", fx_c, 10.0, 1.35, solid_rect=(int(fx_c), 11, 2, 2), fg_top_frac=0.22)
for fx_c in (43.6, 45.2):
    stamp_prop("filing_cabinet", fx_c, 9.6, 1.35, solid_rect=(int(fx_c), 11, 2, 2), fg_top_frac=0.22)
# THE GRAND CENTERPIECE: Giant Glowing Magic Snowflake inside Glass Cylinder!
stamp_prop("snowflake_cylinder", 35.4, 8.8, 3.2, solid_rect=(36, 11, 2, 3), fg_top_frac=0.38)


# ============================================================
# 8. GUARANTEE EVERY CORRIDOR & DOOR APPROACH TILE IS WALKABLE '.'
# ============================================================
# Safety check: verify no prop solid_rect accidentally covered a corridor entrance!
for cor in CORRIDORS_SPEC:
    set_rect_grid(cor["x"], cor["y"], cor["w"], cor["h"], ".")


# ============================================================
# 9. SAVE SYNCHRONIZED OUTPUTS (world_bg.png, world_fg.png, generatedGrid.ts)
# ============================================================
bg.save(OUT_BG)
fg.save(OUT_FG)

grid_rows_str = ",\n".join(f"  '{''.join(row)}'" for row in grid)
ts_content = f"""// AUTO-GENERATED BY scripts/build_pro_world.py — DO NOT EDIT MANUALLY.
// Single-Source-of-Truth collision grid synchronized pixel-for-pixel with world_bg.png & world_fg.png.
export const GENERATED_COLS = {COLS};
export const GENERATED_ROWS = {ROWS};

export const GENERATED_GRID: string[] = [
{grid_rows_str}
];
"""
with open(OUT_GRID_TS, "w", encoding="utf-8") as f:
    f.write(ts_content)

print(f"Wrote {OUT_BG} ({bg.size})")
print(f"Wrote {OUT_FG} ({fg.size})")
print(f"Wrote {OUT_GRID_TS} ({COLS}x{ROWS})")


# ============================================================
# 10. GENERATE MANDATORY VISUAL QA ARTIFACTS (Overview + 8 Doorway Zooms + 4 Room Zooms)
# ============================================================
# Composite preview showing BG + FG together + subtle collision overlay option
comp = bg.copy()
comp.alpha_composite(fg)

# 10a. Full overview with subtle room labels
ov = comp.resize((W // 2, H // 2), Image.Resampling.NEAREST)
ov.save(os.path.join(SCRATCH, "pro_world_overview.png"))

# 10b. 8 zoomed 1.5x crops centered on EVERY SINGLE doorway junction (with faint walkability overlay!)
door_views = [
    ("1<->2 Hall/Atelier", 34, 50, 10, 12),
    ("2<->3 Atelier/Dorm", 17, 43, 12, 8),
    ("3<->4 Dorm/RH", 11, 31, 10, 13),
    ("4<->5 RH/Infirmary", 22, 25, 16, 8),
    ("5<->6 Infirmary/Hangar", 48, 25, 13, 8),
    ("6<->7 Hangar/Polar", 62, 18, 10, 12),
    ("7<->8 Polar/Council", 44, 12, 18, 8),
    ("8<->5 Express Bridge", 33, 16, 10, 12),
]

qa_doors = Image.new("RGBA", (4 * 460, 2 * 380), (14, 18, 28, 255))
qd = ImageDraw.Draw(qa_doors)
for idx, (title, tx, ty, tw, th) in enumerate(door_views):
    crop = comp.crop((tx * TILE, ty * TILE, (tx + tw) * TILE, (ty + th) * TILE)).copy()
    cd = ImageDraw.Draw(crop, "RGBA")
    # Faint cyan dots on walkable tiles so we see 1:1 visual-collision alignment!
    for yy in range(th):
        for xx in range(tw):
            ch = grid[ty + yy][tx + xx]
            if ch == ".":
                cd.rectangle([xx * TILE + 12, yy * TILE + 12, xx * TILE + 20, yy * TILE + 20], fill=(80, 255, 160, 110))
            elif ch == "I":
                cd.rectangle([xx * TILE + 12, yy * TILE + 12, xx * TILE + 20, yy * TILE + 20], fill=(80, 200, 255, 130))
            elif ch == "R":
                cd.rectangle([xx * TILE + 8, yy * TILE + 8, xx * TILE + 24, yy * TILE + 24], fill=(255, 120, 80, 150))
    scale = min(440 / crop.width, 330 / crop.height)
    rw, rh = int(crop.width * scale), int(crop.height * scale)
    rcrop = crop.resize((rw, rh), Image.Resampling.NEAREST)
    col, row = idx % 4, idx // 4
    ox, oy = col * 460, row * 380
    qa_doors.alpha_composite(rcrop, (ox + (460 - rw) // 2, oy + 34 + (336 - rh) // 2))
    qd.rectangle([ox, oy, ox + 459, oy + 379], outline=(80, 104, 140, 255))
    qd.text((ox + 10, oy + 10), title, fill=(255, 232, 128, 255))

qa_doors.save(os.path.join(SCRATCH, "qa_doorways_grid.png"))

# 10c. 4 high-res detail crops of the rooms that had defects before (Zone 2, Zone 3, Zone 4, Zone 6)
room_views = [
    ("Zone 2 — Atelier L-Shape", 25, 39, 29, 15),
    ("Zone 3 — Dorm T-Shape", 3, 39, 17, 20),
    ("Zone 4 — RH & West Annex", 3, 18, 24, 17),
    ("Zone 6 — Hangar & Stable", 56, 25, 26, 17),
]
qa_rooms = Image.new("RGBA", (2 * 820, 2 * 560), (14, 18, 28, 255))
qr = ImageDraw.Draw(qa_rooms)
for idx, (title, tx, ty, tw, th) in enumerate(room_views):
    crop = comp.crop((tx * TILE, ty * TILE, (tx + tw) * TILE, (ty + th) * TILE))
    scale = min(790 / crop.width, 500 / crop.height)
    rw, rh = int(crop.width * scale), int(crop.height * scale)
    rcrop = crop.resize((rw, rh), Image.Resampling.NEAREST)
    col, row = idx % 2, idx // 2
    ox, oy = col * 820, row * 560
    qa_rooms.alpha_composite(rcrop, (ox + (820 - rw) // 2, oy + 36 + (510 - rh) // 2))
    qr.rectangle([ox, oy, ox + 819, oy + 559], outline=(80, 104, 140, 255))
    qr.text((ox + 14, oy + 10), title, fill=(255, 232, 128, 255))

qa_rooms.save(os.path.join(SCRATCH, "qa_rooms_detail.png"))
print("Wrote visual QA images in scratch/.")
