import os
from PIL import Image, ImageDraw

ROOT = r"c:\Users\vhoeb\Desktop\Code perso\escape game"
ROOMS_DIR = os.path.join(ROOT, "public", "assets", "rooms")
OUT_WORLD = os.path.join(ROOT, "public", "assets", "world_map.png")
PREVIEW = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469\scratch\world_map_preview.png"

COLS = 84
ROWS = 72
TILE = 32
W = COLS * TILE  # 2688
H = ROWS * TILE  # 2304

rooms = {i: Image.open(os.path.join(ROOMS_DIR, f"room{i}.png")).convert("RGBA") for i in range(1, 9)}
# Mirror room6 horizontally so the giant Sleigh rests majestically on the East side
# and the West entrance from the Infirmary opens directly onto clean Hangar floor!
rooms[6] = rooms[6].transpose(Image.Transpose.FLIP_LEFT_RIGHT)

world = Image.new("RGBA", (W, H), (11, 15, 25, 255))
draw = ImageDraw.Draw(world)

# Subtle dark Among-Us-style blueprint grid + twinkling arctic stars in exterior void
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


def tile_fill(target_img, patch, x0, y0, x1, y1):
    pw, ph = patch.size
    for y in range(y0, y1, ph):
        for x in range(x0, x1, pw):
            crop_w = min(pw, x1 - x)
            crop_h = min(ph, y1 - y)
            target_img.paste(patch.crop((0, 0, crop_w, crop_h)), (x, y))


def draw_hull_wall(x0, y0, x1, y1, border_col=(48, 60, 84, 255), inner_col=(24, 30, 44, 255)):
    draw.rectangle([x0 - 12, y0 - 12, x1 + 12, y1 + 12], fill=(12, 14, 22, 255))
    draw.rectangle([x0 - 8, y0 - 8, x1 + 8, y1 + 8], fill=border_col)
    draw.rectangle([x0 - 4, y0 - 4, x1 + 4, y1 + 4], fill=inner_col)


def draw_corridor(cx0, cy0, cx1, cy1, style="metal", draw_walls=True):
    x0, y0 = cx0 * TILE, cy0 * TILE
    x1, y1 = (cx1 + 1) * TILE, (cy1 + 1) * TILE

    if style == "metal":
        wall_c = (66, 78, 102, 255)
        floor_a = (138, 152, 172, 255)
        floor_b = (118, 132, 152, 255)
        trim_c = (196, 62, 66, 255)
    elif style == "ice":
        wall_c = (82, 136, 184, 255)
        floor_a = (188, 228, 250, 255)
        floor_b = (160, 210, 240, 255)
        trim_c = (236, 250, 255, 255)
    elif style == "glass":
        wall_c = (146, 184, 224, 255)
        floor_a = (170, 208, 240, 255)
        floor_b = (140, 182, 222, 255)
        trim_c = (242, 208, 92, 255)
    else:  # clinic
        wall_c = (94, 150, 136, 255)
        floor_a = (214, 242, 230, 255)
        floor_b = (192, 228, 214, 255)
        trim_c = (186, 94, 110, 255)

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


def paste_room_styled(room_img, tx0, ty0, tw, th, border_col, carve_corners=False, extra_wings=None):
    x0, y0 = tx0 * TILE, ty0 * TILE
    pw, ph = tw * TILE, th * TILE
    x1, y1 = x0 + pw, y0 + ph

    draw_hull_wall(x0, y0, x1, y1, border_col=border_col)

    if extra_wings:
        for wx0, wy0, wtw, wth, floor_sample, wall_sample in extra_wings:
            ax0, ay0 = wx0 * TILE, wy0 * TILE
            ax1, ay1 = ax0 + wtw * TILE, ay0 + wth * TILE
            draw_hull_wall(ax0, ay0, ax1, ay1, border_col=border_col)
            patch = room_img.crop(floor_sample)
            tile_fill(world, patch, ax0, ay0, ax1, ay1)
            if wall_sample:
                wpatch = room_img.crop(wall_sample)
                tile_fill(world, wpatch, ax0, ay0, ax1, ay0 + wpatch.height)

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


# 1. DRAW ALL 8 DISTINCTLY SHAPED, NON-SQUARE ARCHITECTURAL ZONES!

# ZONE 1 — Hall d'Arrivée & Portail Gelé (18x15 Octagonal Frozen Hub: cols 30..47, rows 56..70)
paste_room_styled(rooms[1], 30, 56, 18, 15, border_col=(82, 134, 182, 255), carve_corners=True)

# ZONE 2 — Chaîne de Montage / Atelier Jouets (29x15 Panoramic L-Workshop: main cols 25..44 rows 39..53 + clean East Shipping Wing cols 44..53 rows 42..53)
paste_room_styled(
    rooms[2], 25, 39, 20, 15,
    border_col=(148, 72, 74, 255),
    extra_wings=[
        # Clean plain cream-tile floor sample from Room 2's bottom-center aisle (210..274, 415..479)!
        (44, 42, 10, 12, (212, 416, 276, 480), (64, 0, 192, 64)),
    ],
)
# Add clean conveyor segment + supervisor workbench in East Wing
east_belt = rooms[2].crop((0, 72, 256, 162)).resize((9 * TILE, 3 * TILE), Image.Resampling.LANCZOS)
world.paste(east_belt, (45 * TILE, 44 * TILE))
east_bench = rooms[2].crop((26, 212, 204, 278)).resize((6 * TILE, 2 * TILE), Image.Resampling.LANCZOS)
world.paste(east_bench, (46 * TILE, 49 * TILE))

# ZONE 3 — Salle de Pause & Dortoir des Lutins (16x20 Vertical T-Wing: upper cols 3..18 rows 39..52 + clean lower Dorm Alcove cols 5..16 rows 52..58)
paste_room_styled(
    rooms[3], 3, 39, 16, 14,
    border_col=(72, 114, 78, 255),
    extra_wings=[
        # Clean plain olive tile sample from Room 3's open floor (220..284, 400..464)!
        (5, 52, 12, 7, (220, 400, 284, 464), None),
    ],
)
# Add 2 clean bunk beds flanking the lower T-wing
bunk_l = rooms[3].crop((0, 206, 94, 344)).resize((3 * TILE, 5 * TILE), Image.Resampling.LANCZOS)
bunk_r = rooms[3].crop((418, 206, 512, 344)).resize((3 * TILE, 5 * TILE), Image.Resampling.LANCZOS)
world.paste(bunk_l, (5 * TILE, 53 * TILE))
world.paste(bunk_r, (14 * TILE, 53 * TILE))

# ZONE 4 — Bureaux RH & Archives (24x17 L-Shaped Archive Wing: main cols 8..26 rows 18..34 + clean West Mail Annex cols 3..8 rows 20..32)
paste_room_styled(
    rooms[4], 8, 18, 19, 17,
    border_col=(88, 110, 138, 255),
    extra_wings=[
        # Clean plain slate tile sample from Room 4's open corridor (160..224, 384..448)!
        (3, 20, 6, 13, (160, 384, 224, 448), (192, 0, 320, 64)),
    ],
)
mail_crop = rooms[4].crop((0, 0, 176, 176)).resize((5 * TILE, 5 * TILE), Image.Resampling.LANCZOS)
world.paste(mail_crop, (3 * TILE, 21 * TILE))

# ZONE 5 — Infirmerie Corporate (18x15 Rounded Clinical Hub: cols 34..51 rows 22..36)
paste_room_styled(rooms[5], 34, 22, 18, 15, border_col=(104, 162, 146, 255), carve_corners=True)

# ZONE 6 — Hangar des Traîneaux & Écurie de Randolf (26x17 Giant Panoramic Hangar: main cols 56..74 rows 25..41 + clean East Stable Bay cols 74..81 rows 28..41)
paste_room_styled(
    rooms[6], 56, 25, 19, 17,
    border_col=(62, 84, 132, 255),
    extra_wings=[
        # Clean midnight-blue floor tile sample from Room 6 (220..284, 320..384)!
        (74, 28, 8, 14, (220, 320, 284, 384), (32, 0, 160, 64)),
    ],
)
hay_crop = rooms[6].crop((0, 310, 185, 512)).resize((6 * TILE, 6 * TILE), Image.Resampling.LANCZOS)
world.paste(hay_crop, (75 * TILE, 35 * TILE))

# ZONE 7 — Quai Polaire Extérieur (24x20 Open Snowy Arctic Clearing: cols 58..81 rows 2..21)
paste_room_styled(rooms[7], 58, 2, 24, 20, border_col=(134, 202, 240, 255), carve_corners=True)

# ZONE 8 — Conseil des Anciens & Cœur du Flocon Magique (22x18 Octagonal Reactor: cols 26..47 rows 2..19)
paste_room_styled(rooms[8], 26, 2, 22, 18, border_col=(168, 44, 52, 255), carve_corners=True)

# 2. DRAW ALL CLEAN FLUSH CORRIDORS (NEVER OVERLAPPING FURNITURE!)
corridors = [
    # 1 -> 2: Hall North door to Atelier South door
    (38, 54, 39, 55, "ice"),
    # 2 -> 3: Atelier West middle aisle to Dorm East middle aisle
    (19, 46, 24, 47, "metal"),
    # 3 -> 4: Dorm North-East open floor to RH South main door!
    (15, 35, 16, 38, "metal"),
    # 4 -> 5: RH East open aisle to Infirmary West middle aisle (between upper & lower beds!)
    (27, 29, 33, 30, "clinic"),
    # 5 -> 6: Infirmary East middle aisle to Hangar West open floor (mirrored sleigh is on East!)
    (52, 29, 55, 30, "metal"),
    # 6 -> 7: Hangar North Frosted Garage door to Polar Dock South snow entry!
    (65, 22, 67, 24, "ice"),
    # 7 -> 8: Polar Dock West open snow to Council East lower open aisle (below cabinets!)
    (48, 15, 57, 16, "glass"),
    # Express Epilogue Glass Bridge: Council South to Infirmary North-Left (left of counter!)
    (36, 20, 37, 21, "glass"),
]
for cx0, cy0, cx1, cy1, st in corridors:
    draw_corridor(cx0, cy0, cx1, cy1, style=st, draw_walls=True)

# Subtle 12px doorway threshold mats right at the wall seams (no furniture covered!)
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
print(f"Saved polished seamless mega-world: {OUT_WORLD} ({W}x{H})")

preview = world.resize((W // 3, H // 3), Image.Resampling.LANCZOS)
preview.save(PREVIEW)
print(f"Saved preview: {PREVIEW}")
