import os
from PIL import Image, ImageDraw

ROOT = r"c:\Users\vhoeb\Desktop\Code perso\escape game"
ROOMS_DIR = os.path.join(ROOT, "public", "assets", "rooms")
OUT_WORLD = os.path.join(ROOT, "public", "assets", "world_map.png")
SCRATCH = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469\scratch"
os.makedirs(SCRATCH, exist_ok=True)

COLS = 84
ROWS = 72
TILE = 32
W = COLS * TILE  # 2688
H = ROWS * TILE  # 2304

rooms = {i: Image.open(os.path.join(ROOMS_DIR, f"room{i}.png")).convert("RGBA") for i in range(1, 9)}
rooms[6] = rooms[6].transpose(Image.Transpose.FLIP_LEFT_RIGHT)

world = Image.new("RGBA", (W, H), (11, 15, 25, 255))
draw = ImageDraw.Draw(world)

# Dark Among-Us blueprint exterior void + stars
for gx in range(0, W, 64):
    draw.line([(gx, 0), (gx, H)], fill=(17, 23, 38, 255), width=1)
for gy in range(0, H, 64):
    draw.line([(0, gy), (W, gy)], fill=(17, 23, 38, 255), width=1)
for i in range(200):
    sx = (i * 197 + 31) % W
    sy = (i * 313 + 47) % H
    c = (185, 215, 248, 255) if i % 3 == 0 else (90, 120, 165, 255)
    s = 4 if i % 5 == 0 else 2
    draw.rectangle([sx, sy, sx + s, sy + s], fill=c)


def draw_clean_tiled_floor(tx0, ty0, tw, th, base_col, grout_col, hi_col=None):
    """Draw spotless pixel-aligned 32x32 floor tiles (ZERO double grout lines!)."""
    for ty in range(ty0, ty0 + th):
        for tx in range(tx0, tx0 + tw):
            x0, y0 = tx * TILE, ty * TILE
            draw.rectangle([x0, y0, x0 + TILE - 1, y0 + TILE - 1], fill=base_col)
            if hi_col:
                draw.line([(x0 + 2, y0 + 2), (x0 + TILE - 3, y0 + 2)], fill=hi_col, width=2)
                draw.line([(x0 + 2, y0 + 2), (x0 + 2, y0 + TILE - 3)], fill=hi_col, width=2)
            draw.rectangle([x0, y0, x0 + TILE - 1, y0 + TILE - 1], outline=grout_col, width=2)


def draw_clean_back_wall(tx0, ty0, tw, wall_h_tiles, top_col, mid_col, base_col, trim_col):
    x0, y0 = tx0 * TILE, ty0 * TILE
    x1, y1 = (tx0 + tw) * TILE - 1, (ty0 + wall_h_tiles) * TILE - 1
    draw.rectangle([x0, y0, x1, y1], fill=mid_col)
    draw.rectangle([x0, y0, x1, y0 + 14], fill=top_col)
    draw.rectangle([x0, y0 + 14, x1, y0 + 20], fill=trim_col)
    draw.rectangle([x0, y1 - 12, x1, y1], fill=base_col)
    draw.line([(x0, y1 - 12), (x1, y1 - 12)], fill=(26, 18, 22, 255), width=2)
    draw.line([(x0, y1), (x1, y1)], fill=(26, 18, 22, 255), width=3)


def draw_hull_wall(x0, y0, x1, y1, border_col=(48, 60, 84, 255), inner_col=(24, 30, 44, 255)):
    draw.rectangle([x0 - 12, y0 - 12, x1 + 12, y1 + 12], fill=(12, 14, 22, 255))
    draw.rectangle([x0 - 8, y0 - 8, x1 + 8, y1 + 8], fill=border_col)
    draw.rectangle([x0 - 4, y0 - 4, x1 + 4, y1 + 4], fill=inner_col)


# === CLEAN CUTOUT PIXEL-ART FURNITURE MODELS (transparent, matching room2/3/4/6 exact palettes!) ===
def draw_workbench_model(tx, ty, tw=5):
    """Crisp pixel-art mahogany workbench matching Room 2's exact colors & 3px dark pixel outline!"""
    x0, y0 = tx * TILE + 4, ty * TILE + 8
    x1, y1 = (tx + tw) * TILE - 4, (ty + 2) * TILE - 6
    K = (34, 22, 26, 255)
    # Soft floor shadow
    draw.rectangle([x0 + 4, y1 - 2, x1 + 4, y1 + 6], fill=(182, 166, 158, 170))
    # Table legs
    draw.rectangle([x0 + 4, y1 - 14, x0 + 16, y1], fill=(104, 48, 52, 255), outline=K, width=3)
    draw.rectangle([x1 - 16, y1 - 14, x1 - 4, y1], fill=(104, 48, 52, 255), outline=K, width=3)
    # Front apron panel
    draw.rectangle([x0 + 4, y0 + 24, x1 - 4, y1 - 8], fill=(124, 58, 60, 255), outline=K, width=3)
    # Tabletop beveled
    draw.rectangle([x0, y0, x1, y0 + 26], fill=(162, 82, 80, 255), outline=K, width=3)
    draw.rectangle([x0 + 4, y0 + 4, x1 - 4, y0 + 9], fill=(192, 112, 108, 255))
    # Blueprint / quota sheet + wooden toy block on tabletop!
    px0 = (x0 + x1) // 2 - 14
    draw.rectangle([px0, y0 + 6, px0 + 28, y0 + 20], fill=(248, 244, 236, 255), outline=K, width=2)
    draw.line([(px0 + 5, y0 + 11), (px0 + 22, y0 + 11)], fill=(120, 108, 104, 255), width=2)
    draw.line([(px0 + 5, y0 + 15), (px0 + 18, y0 + 15)], fill=(190, 62, 66, 255), width=2)
    # Wooden toy cube on left
    draw.rectangle([x0 + 14, y0 + 4, x0 + 32, y0 + 20], fill=(188, 134, 96, 255), outline=K, width=2)
    draw.rectangle([x0 + 16, y0 + 6, x0 + 30, y0 + 10], fill=(214, 166, 126, 255))


def draw_stool_model(tx, ty):
    cx, cy = tx * TILE + TILE // 2, ty * TILE + TILE // 2
    K = (34, 22, 26, 255)
    draw.ellipse([cx - 12, cy - 2, cx + 12, cy + 12], fill=(176, 160, 152, 160))
    draw.rectangle([cx - 8, cy + 2, cx - 3, cy + 12], fill=(92, 46, 48, 255), outline=K, width=2)
    draw.rectangle([cx + 3, cy + 2, cx + 8, cy + 12], fill=(92, 46, 48, 255), outline=K, width=2)
    draw.ellipse([cx - 12, cy - 10, cx + 12, cy + 6], fill=(148, 76, 74, 255), outline=K, width=3)
    draw.ellipse([cx - 8, cy - 8, cx + 6, cy], fill=(184, 112, 106, 255))


def draw_locker_model(tx, ty):
    """Edgar's metallic supervisor locker with keypad in East Wing of Room 2!"""
    x0, y0 = tx * TILE + 2, ty * TILE + 2
    x1, y1 = (tx + 1) * TILE - 2, (ty + 2) * TILE - 2
    K = (26, 22, 30, 255)
    draw.rectangle([x0, y0, x1, y1], fill=(128, 118, 126, 255), outline=K, width=3)
    draw.rectangle([x0 + 4, y0 + 4, x1 - 4, y0 + 10], fill=(168, 158, 166, 255))
    # Locker vents
    for vy in (14, 19, 24):
        draw.line([(x0 + 6, y0 + vy), (x1 - 6, y0 + vy)], fill=K, width=2)
    # Red digital keypad + lock LED
    draw.rectangle([x0 + 6, y0 + 32, x1 - 6, y0 + 46], fill=(54, 46, 56, 255), outline=K, width=2)
    draw.rectangle([x0 + 9, y0 + 35, x0 + 15, y0 + 39], fill=(236, 78, 78, 255))
    draw.rectangle([x0 + 6, y0 + 50, x1 - 6, y1 - 4], fill=(154, 68, 72, 255), outline=K, width=2)


def draw_conveyor_strip(tx0, ty, tw):
    """Clean horizontal steel-and-crimson conveyor strip matching Room 2's belt."""
    x0, y0 = tx0 * TILE, ty * TILE + 6
    x1, y1 = (tx0 + tw) * TILE, (ty + 2) * TILE - 4
    K = (34, 22, 26, 255)
    # Shadow underneath
    draw.rectangle([x0, y1, x1, y1 + 6], fill=(182, 166, 158, 160))
    # Crimson frame & legs
    draw.rectangle([x0, y0, x1, y1], fill=(142, 66, 68, 255), outline=K, width=3)
    draw.rectangle([x0, y0 + 6, x1, y0 + 34], fill=(176, 152, 146, 255), outline=K, width=3)
    for rx in range(x0 + 10, x1 - 4, 14):
        draw.line([(rx, y0 + 7), (rx, y0 + 33)], fill=(96, 74, 72, 255), width=2)
    for px in range(x0 + 14, x1 - 8, 28):
        draw.rectangle([px, y0 + 36, px + 8, y1 - 2], fill=(78, 36, 40, 255), outline=K, width=2)
    # Unfinished gift boxes sitting cleanly on the belt
    draw.rectangle([x0 + 36, y0 + 8, x0 + 64, y0 + 30], fill=(184, 128, 96, 255), outline=K, width=3)
    draw.rectangle([x0 + 47, y0 + 8, x0 + 53, y0 + 30], fill=(198, 52, 56, 255))
    draw.rectangle([x0 + 172, y0 + 10, x0 + 202, y0 + 30], fill=(198, 52, 56, 255), outline=K, width=3)
    draw.rectangle([x0 + 184, y0 + 10, x0 + 190, y0 + 30], fill=(244, 212, 92, 255))


def draw_olive_bunk(tx, ty):
    """Crisp Game Boy olive bunk bed model matching Room 3's exact palette."""
    x0, y0 = tx * TILE + 2, ty * TILE + 4
    x1, y1 = (tx + 3) * TILE - 2, (ty + 2) * TILE - 4
    K = (18, 34, 24, 255)
    draw.rectangle([x0, y0, x1, y1], fill=(122, 142, 74, 255), outline=K, width=3)
    draw.rectangle([x0 + 6, y0 + 6, x0 + 26, y1 - 6], fill=(220, 232, 152, 255), outline=K, width=2)  # pillow
    draw.rectangle([x0 + 28, y0 + 6, x1 - 8, y1 - 6], fill=(154, 174, 94, 255), outline=K, width=2)   # blanket
    draw.rectangle([x0, y0, x0 + 8, y1], fill=(82, 102, 52, 255), outline=K, width=2)
    draw.rectangle([x1 - 8, y0, x1, y1], fill=(82, 102, 52, 255), outline=K, width=2)


def draw_mailbag_stack(tx, ty):
    """Clean overflowing mailbags matching Room 4's palette."""
    x0, y0 = tx * TILE + 4, ty * TILE + 6
    K = (22, 28, 42, 255)
    for ox, oy in [(0, 8), (38, 0), (74, 10)]:
        draw.ellipse([x0 + ox, y0 + oy + 8, x0 + ox + 36, y0 + oy + 42], fill=(168, 148, 114, 255), outline=K, width=3)
        draw.rectangle([x0 + ox + 8, y0 + oy, x0 + ox + 28, y0 + oy + 14], fill=(240, 244, 252, 255), outline=K, width=2)
        draw.line([(x0 + ox + 6, y0 + oy + 14), (x0 + ox + 30, y0 + oy + 14)], fill=(118, 92, 62, 255), width=3)


def draw_hay_pen(tx, ty):
    """Clean wooden stable pen + golden hay matching Room 6's palette."""
    x0, y0 = tx * TILE + 4, ty * TILE + 4
    x1, y1 = (tx + 5) * TILE - 4, (ty + 4) * TILE - 4
    K = (20, 24, 38, 255)
    # Hay mound
    draw.ellipse([x0 + 10, y0 + 10, x1 - 10, y1 - 16], fill=(214, 178, 72, 255), outline=K, width=3)
    draw.ellipse([x0 + 26, y0 + 16, x1 - 24, y1 - 28], fill=(242, 212, 104, 255))
    # Wooden stable fence across front & sides
    draw.rectangle([x0, y1 - 26, x1, y1 - 16], fill=(138, 92, 54, 255), outline=K, width=3)
    draw.rectangle([x0, y1 - 12, x1, y1 - 2], fill=(118, 76, 44, 255), outline=K, width=3)
    for fx in range(x0, x1 - 6, 26):
        draw.rectangle([fx, y1 - 32, fx + 10, y1], fill=(154, 104, 60, 255), outline=K, width=2)


def draw_corridor(cx0, cy0, cx1, cy1, style="metal", draw_walls=True):
    x0, y0 = cx0 * TILE, cy0 * TILE
    x1, y1 = (cx1 + 1) * TILE, (cy1 + 1) * TILE

    if style == "metal":
        wall_c, floor_a, floor_b, trim_c = (66, 78, 102, 255), (138, 152, 172, 255), (118, 132, 152, 255), (196, 62, 66, 255)
    elif style == "ice":
        wall_c, floor_a, floor_b, trim_c = (82, 136, 184, 255), (188, 228, 250, 255), (160, 210, 240, 255), (236, 250, 255, 255)
    elif style == "glass":
        wall_c, floor_a, floor_b, trim_c = (146, 184, 224, 255), (170, 208, 240, 255), (140, 182, 222, 255), (242, 208, 92, 255)
    else:
        wall_c, floor_a, floor_b, trim_c = (94, 150, 136, 255), (214, 242, 230, 255), (192, 228, 214, 255), (186, 94, 110, 255)

    horizontal = (cx1 - cx0) > (cy1 - cy0)
    if draw_walls:
        if horizontal:
            draw.rectangle([x0, y0 - 10, x1, y1 + 10], fill=(12, 14, 22, 255))
            draw.rectangle([x0, y0 - 6, x1, y1 + 6], fill=wall_c)
        else:
            draw.rectangle([x0 - 10, y0, x1 + 10, y1], fill=(12, 14, 22, 255))
            draw.rectangle([x0 - 6, y0, x1 + 6, y1], fill=wall_c)

    for ty in range(cy0, cy1 + 1):
        for tx in range(cx0, cx1 + 1):
            px0, py0 = tx * TILE, ty * TILE
            col = floor_a if (tx + ty) % 2 == 0 else floor_b
            draw.rectangle([px0, py0, px0 + TILE - 1, py0 + TILE - 1], fill=col)
            draw.line([(px0, py0), (px0 + TILE - 1, py0)], fill=(255, 255, 255, 95), width=2)
            draw.line([(px0, py0), (px0, py0 + TILE - 1)], fill=(255, 255, 255, 65), width=2)
            draw.rectangle([px0, py0, px0 + TILE - 1, py0 + TILE - 1], outline=(34, 42, 58, 120), width=1)
            draw.rectangle([px0 + 4, py0 + 4, px0 + 6, py0 + 6], fill=(40, 48, 66, 130))
            draw.rectangle([px0 + TILE - 7, py0 + TILE - 7, px0 + TILE - 5, py0 + TILE - 5], fill=(40, 48, 66, 130))

    if horizontal:
        draw.rectangle([x0, y0 + 2, x1, y0 + 5], fill=trim_c)
        draw.rectangle([x0, y1 - 5, x1, y1 - 2], fill=trim_c)
    else:
        draw.rectangle([x0 + 2, y0, x0 + 5, y1], fill=trim_c)
        draw.rectangle([x1 - 5, y0, x1 - 2, y1], fill=trim_c)


def paste_room_main(room_img, tx0, ty0, tw, th, border_col, carve_corners=False):
    x0, y0 = tx0 * TILE, ty0 * TILE
    pw, ph = tw * TILE, th * TILE
    x1, y1 = x0 + pw, y0 + ph
    draw_hull_wall(x0, y0, x1, y1, border_col=border_col)
    scaled = room_img.resize((pw, ph), Image.Resampling.LANCZOS)
    world.paste(scaled, (x0, y0))
    if carve_corners:
        c = TILE * 2
        for poly in [
            [(x0 - 14, y0 - 14), (x0 + c, y0 - 14), (x0 - 14, y0 + c)],
            [(x1 + 14, y0 - 14), (x1 - c, y0 - 14), (x1 + 14, y0 + c)],
            [(x0 - 14, y1 + 14), (x0 + c, y1 + 14), (x0 - 14, y1 - c)],
            [(x1 + 14, y1 + 14), (x1 - c, y1 + 14), (x1 + 14, y1 - c)],
        ]:
            draw.polygon(poly, fill=(11, 15, 25, 255))
            draw.line([poly[1], poly[2]], fill=border_col, width=8)


# ============================================================
# 1. PLACE ALL 8 DISTINCTLY SHAPED ZONES + SPOTLESS CUTOUT WINGS!
# ============================================================

# ZONE 1 — Hall & Portail Gelé (Octagon)
paste_room_main(rooms[1], 30, 56, 18, 15, border_col=(82, 134, 182, 255), carve_corners=True)

# ZONE 2 — Atelier Jouets (Main 20x15 + Clean East Supervisor Wing 10x12!)
draw_hull_wall(44 * TILE, 42 * TILE, 54 * TILE, 54 * TILE, border_col=(148, 72, 74, 255))
draw_clean_tiled_floor(44, 44, 10, 10, (242, 236, 228, 255), (192, 178, 170, 255), (250, 246, 240, 255))
draw_clean_back_wall(44, 42, 10, 2, (112, 48, 52, 255), (176, 128, 126, 255), (126, 62, 64, 255), (186, 86, 86, 255))
paste_room_main(rooms[2], 25, 39, 20, 15, border_col=(148, 72, 74, 255))
# Seamlessly open the wall between main Zone 2 and East Wing (cols 44..45, rows 45..52)
draw_clean_tiled_floor(44, 45, 2, 8, (242, 236, 228, 255), (192, 178, 170, 255), (250, 246, 240, 255))
# Place spotless cutout models inside East Wing!
draw_conveyor_strip(45, 43, 8)
draw_workbench_model(46, 49, tw=5)
draw_stool_model(48, 51)
draw_locker_model(52, 43)

# ZONE 3 — Pause & Dortoir (Upper 16x14 + Clean Lower T-Alcove 12x7!)
draw_hull_wall(5 * TILE, 52 * TILE, 17 * TILE, 59 * TILE, border_col=(72, 114, 78, 255))
draw_clean_tiled_floor(5, 52, 12, 7, (206, 218, 134, 255), (154, 168, 92, 255), (222, 234, 152, 255))
paste_room_main(rooms[3], 3, 39, 16, 14, border_col=(72, 114, 78, 255))
draw_clean_tiled_floor(8, 52, 6, 1, (206, 218, 134, 255), (154, 168, 92, 255), (222, 234, 152, 255))
# Clean olive bunk bed models flanking lower T-wing!
draw_olive_bunk(5, 53)
draw_olive_bunk(5, 56)
draw_olive_bunk(14, 53)
draw_olive_bunk(14, 56)

# ZONE 4 — Bureaux RH & Archives (Main 19x17 + Clean West Archive Annex 6x13!)
draw_hull_wall(3 * TILE, 20 * TILE, 9 * TILE, 33 * TILE, border_col=(88, 110, 138, 255))
draw_clean_tiled_floor(3, 22, 6, 11, (148, 168, 188, 255), (104, 124, 148, 255), (168, 188, 206, 255))
draw_clean_back_wall(3, 20, 6, 2, (74, 92, 116, 255), (124, 144, 168, 255), (84, 102, 128, 255), (106, 126, 152, 255))
paste_room_main(rooms[4], 8, 18, 19, 17, border_col=(88, 110, 138, 255))
draw_clean_tiled_floor(8, 26, 3, 5, (148, 168, 188, 255), (104, 124, 148, 255), (168, 188, 206, 255))
draw_mailbag_stack(4, 22)

# ZONE 5 — Infirmerie Corporate (Rounded Clinic)
paste_room_main(rooms[5], 34, 22, 18, 15, border_col=(104, 162, 146, 255), carve_corners=True)

# ZONE 6 — Hangar des Traîneaux & Randolf (Main 19x17 + Clean East Stable Bay 8x14!)
draw_hull_wall(74 * TILE, 28 * TILE, 82 * TILE, 42 * TILE, border_col=(62, 84, 132, 255))
draw_clean_tiled_floor(74, 30, 8, 12, (58, 84, 126, 255), (36, 56, 92, 255), (72, 100, 146, 255))
draw_clean_back_wall(74, 28, 8, 2, (34, 50, 82, 255), (62, 84, 122, 255), (156, 126, 62, 255), (84, 108, 148, 255))
paste_room_main(rooms[6], 56, 25, 19, 17, border_col=(62, 84, 132, 255))
draw_clean_tiled_floor(74, 30, 2, 10, (58, 84, 126, 255), (36, 56, 92, 255), (72, 100, 146, 255))
draw_hay_pen(76, 36)

# ZONE 7 — Quai Polaire Extérieur (Open Arctic Clearing)
paste_room_main(rooms[7], 58, 2, 24, 20, border_col=(134, 202, 240, 255), carve_corners=True)

# ZONE 8 — Conseil des Anciens & Cœur du Flocon (Octagonal Reactor)
paste_room_main(rooms[8], 26, 2, 22, 18, border_col=(168, 44, 52, 255), carve_corners=True)

# ============================================================
# 2. CONNECTING CORRIDORS
# ============================================================
corridors = [
    (38, 54, 39, 55, "ice"),
    (19, 46, 24, 47, "metal"),
    (15, 35, 16, 38, "metal"),
    (27, 29, 33, 30, "clinic"),
    (52, 29, 55, 30, "metal"),
    (65, 22, 67, 24, "ice"),
    (48, 15, 57, 16, "glass"),
    (36, 20, 37, 21, "glass"),
]
for cx0, cy0, cx1, cy1, st in corridors:
    draw_corridor(cx0, cy0, cx1, cy1, style=st, draw_walls=True)

thresholds = [
    (38, 53, 39, 56, "ice"),
    (18, 46, 25, 47, "metal"),
    (15, 34, 16, 39, "metal"),
    (26, 29, 34, 30, "clinic"),
    (51, 29, 56, 30, "metal"),
    (65, 21, 67, 25, "ice"),
    (47, 15, 58, 16, "glass"),
    (36, 19, 37, 22, "glass"),
]
for cx0, cy0, cx1, cy1, st in thresholds:
    draw_corridor(cx0, cy0, cx1, cy1, style=st, draw_walls=False)

world.save(OUT_WORLD)
print(f"Saved spotless mega-world: {OUT_WORLD}")

# Save zoomed Zone 2 QA image!
world.crop((24 * TILE, 38 * TILE, 55 * TILE, 55 * TILE)).save(os.path.join(SCRATCH, "qa_zone2_clean.png"))
print("Saved QA Zone 2!")
