import os
from collections import deque
from PIL import Image

BRAIN = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469"
ROOT = r"c:\Users\vhoeb\Desktop\Code perso\escape game"
MOOD = os.path.join(ROOT, "docs", "moodboard")
ROOMS_OUT = os.path.join(ROOT, "public", "assets", "rooms")
SPRITES_OUT = os.path.join(ROOT, "public", "assets", "sprites")
PORTRAITS_OUT = os.path.join(ROOT, "public", "assets", "portraits")

os.makedirs(ROOMS_OUT, exist_ok=True)
os.makedirs(SPRITES_OUT, exist_ok=True)
os.makedirs(PORTRAITS_OUT, exist_ok=True)

# 1. Copy new AI master sheets into docs/moodboard/
import shutil

copies = [
    (os.path.join(BRAIN, "rooms_grid_act2_4_1796238221836.jpg"), os.path.join(MOOD, "04-salles-4-5-6-7.jpg")),
    (os.path.join(BRAIN, "empty_workshop_and_breakroom_rooms_1796238221747.jpg"), os.path.join(MOOD, "03-salles-2-3-vides.jpg")),
    (os.path.join(BRAIN, "edgar_chef_lutins_sheet_1796238235095.jpg"), os.path.join(MOOD, "07-chef-lutins-sheet.jpg")),
    (os.path.join(BRAIN, "npc_trio_gbc_sheet_1796238225257.jpg"), os.path.join(MOOD, "08-conseil-solange-sheet.jpg")),
    (os.path.join(BRAIN, "allies_randolf_timtim_rufus_sheet_1796238230028.jpg"), os.path.join(MOOD, "09-polaire-randolf-timtim-rufus-sheet.jpg")),
]
for src, dst in copies:
    shutil.copy2(src, dst)

# Remove old hand-coded PNG placeholders from moodboard
for old in ("07-chef-lutins-sheet.png", "08-autres-pnj-sheet.png"):
    p = os.path.join(MOOD, old)
    if os.path.exists(p):
        os.remove(p)


def find_dark_divider(img, axis="x", search_range=(0.45, 0.55)):
    """Find the dark black dividing line near the center of a 2x2 or 1x2 grid."""
    w, h = img.size
    px = img.load()
    if axis == "x":
        best_x, best_score = w // 2, 1e9
        for x in range(int(w * search_range[0]), int(w * search_range[1])):
            score = sum(px[x, y][0] + px[x, y][1] + px[x, y][2] for y in range(0, h, 4))
            if score < best_score:
                best_score, best_x = score, x
        return best_x
    else:
        best_y, best_score = h // 2, 1e9
        for y in range(int(h * search_range[0]), int(h * search_range[1])):
            score = sum(px[x, y][0] + px[x, y][1] + px[x, y][2] for x in range(0, w, 4))
            if score < best_score:
                best_score, best_y = score, y
        return best_y


def save_room(img_crop, name):
    # Trim any 4px dark border artifact & normalize cleanly to 512x512 crisp pixel art
    w, h = img_crop.size
    margin = 4
    cropped = img_crop.crop((margin, margin, w - margin, h - margin))
    out = cropped.resize((512, 512), Image.Resampling.LANCZOS)
    out.save(os.path.join(ROOMS_OUT, f"{name}.png"))
    print(f"Room saved: {name}.png ({cropped.size} -> 512x512)")


# 2. Slice ALL 8 high-craft room backdrops! (Use full uncropped 1024x1024 master for Rooms 1 & 8)
master_1_8 = os.path.join(BRAIN, "dystopian_christmas_factory_moodboard_1796152660037.jpg")
ref14 = Image.open(master_1_8 if os.path.exists(master_1_8) else os.path.join(MOOD, "ref-decors-salles.jpg")).convert("RGB")
mx1 = find_dark_divider(ref14, "x")
my1 = find_dark_divider(ref14, "y")
save_room(ref14.crop((0, 0, mx1 - 2, my1 - 2)), "room1")
save_room(ref14.crop((mx1 + 2, my1 + 2, ref14.width, ref14.height)), "room8")

ref23 = Image.open(os.path.join(MOOD, "03-salles-2-3-vides.jpg")).convert("RGB")
mx23 = find_dark_divider(ref23, "x")
save_room(ref23.crop((0, 0, mx23 - 2, ref23.height)), "room2")
save_room(ref23.crop((mx23 + 2, 0, ref23.width, ref23.height)), "room3")

ref47 = Image.open(os.path.join(MOOD, "04-salles-4-5-6-7.jpg")).convert("RGB")
mx47 = find_dark_divider(ref47, "x")
my47 = find_dark_divider(ref47, "y")
save_room(ref47.crop((0, 0, mx47 - 2, my47 - 2)), "room4")
save_room(ref47.crop((mx47 + 2, 0, ref47.width, my47 - 2)), "room5")
save_room(ref47.crop((0, my47 + 2, mx47 - 2, ref47.height)), "room6")
save_room(ref47.crop((mx47 + 2, my47 + 2, ref47.width, ref47.height)), "room7")


# 3. Clean exterior BFS flood-fill transparency + tight auto-crop for sprites & portraits!
def is_bg_pixel(r, g, b, bg_rgb, tol=42):
    return (
        abs(r - bg_rgb[0]) <= tol
        and abs(g - bg_rgb[1]) <= tol
        and abs(b - bg_rgb[2]) <= tol
    )


def remove_exterior_bg(crop_rgb, tol=44):
    rgba = crop_rgb.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    # Estimate background color from the 4 corners
    corners = [px[0, 0][:3], px[w - 1, 0][:3], px[0, h - 1][:3], px[w - 1, h - 1][:3]]
    bg_rgb = tuple(sum(c[i] for c in corners) // 4 for i in range(3))

    visited = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg_pixel(*px[x, y][:3], bg_rgb, tol):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x] and is_bg_pixel(*px[x, y][:3], bg_rgb, tol):
                visited[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_pixel(r, g, b, bg_rgb, tol):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Clean 1px soft JPEG halo pixels adjacent to transparent background (if very pale/bright)
    halo = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r > 200 and g > 205 and b > 205:
                if any(px[nx, ny][3] == 0 for nx, ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1))):
                    halo.append((x, y))
    for x, y in halo:
        px[x, y] = (0, 0, 0, 0)

    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    return rgba


def find_components_in_band(img, y_start_frac, y_end_frac, expected_count):
    """Automatically detect horizontal bounding boxes of sprites/portraits inside a row band."""
    w, h = img.size
    y0 = int(h * y_start_frac)
    y1 = int(h * y_end_frac)
    band = img.crop((0, y0, w, y1)).convert("RGB")
    bw, bh = band.size
    px = band.load()
    bg_rgb = px[2, 2]

    # Column projection: count non-background pixels per column
    col_counts = []
    for x in range(bw):
        c = 0
        for y in range(0, bh, 2):
            if not is_bg_pixel(*px[x, y], bg_rgb, tol=38):
                c += 1
        col_counts.append(c)

    # Find contiguous non-empty horizontal spans
    spans = []
    in_span = False
    s0 = 0
    for x, cnt in enumerate(col_counts):
        if cnt >= 2 and not in_span:
            in_span = True
            s0 = x
        elif cnt < 2 and in_span:
            in_span = False
            if x - s0 >= 25:
                spans.append((s0, x))
    if in_span and bw - s0 >= 25:
        spans.append((s0, bw))

    # Merge spans that are separated by tiny gaps (<12px) until we match expected_count if over-split
    while len(spans) > expected_count:
        min_gap = 1e9
        best_i = 0
        for i in range(len(spans) - 1):
            gap = spans[i + 1][0] - spans[i][1]
            if gap < min_gap:
                min_gap = gap
                best_i = i
        spans[best_i] = (spans[best_i][0], spans[best_i + 1][1])
        spans.pop(best_i + 1)

    results = []
    for x0, x1 in spans:
        pad = 6
        cx0 = max(0, x0 - pad)
        cx1 = min(bw, x1 + pad)
        results.append(band.crop((cx0, 0, cx1, bh)))
    return results


def save_portrait(crop, name):
    rgba = remove_exterior_bg(crop, tol=40)
    # Fit inside 128x128 cleanly
    rgba.thumbnail((128, 128), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    canvas.paste(rgba, ((128 - rgba.width) // 2, (128 - rgba.height) // 2), rgba)
    canvas.save(os.path.join(PORTRAITS_OUT, f"{name}.png"))
    print(f"Portrait saved: {name}.png")


def save_sprite(crop, name, target_h=64):
    rgba = remove_exterior_bg(crop, tol=42)
    scale = target_h / max(1, rgba.height)
    nw = max(1, int(round(rgba.width * scale)))
    resized = rgba.resize((nw, target_h), Image.Resampling.LANCZOS)
    resized.save(os.path.join(SPRITES_OUT, f"{name}.png"))
    print(f"Sprite saved: {name}.png ({nw}x{target_h})")


# Sheet 1: Nicolas (note: bottom row is Down, Up, Right, Left!)
nic = Image.open(os.path.join(MOOD, "05-heros-nicolas-sheet.jpg")).convert("RGB")
for crop, name in zip(find_components_in_band(nic, 0.0, 0.61, 2), ["nicolas_happy", "nicolas_shock"]):
    save_portrait(crop, name)
for crop, name in zip(find_components_in_band(nic, 0.60, 1.0, 4), ["nicolas_down", "nicolas_up", "nicolas_right", "nicolas_left"]):
    save_sprite(crop, name, 64)

# Sheet 2: Elves (Lutins)
elf = Image.open(os.path.join(MOOD, "06-lutins-sheet.jpg")).convert("RGB")
for crop, name in zip(find_components_in_band(elf, 0.0, 0.61, 2), ["elf_burnout", "elf_happy"]):
    save_portrait(crop, name)
for crop, name in zip(find_components_in_band(elf, 0.60, 1.0, 4), ["elf_burnout", "elf_burnout_sit", "elf_happy", "elf_back"]):
    save_sprite(crop, name, 62)

# Sheet 3: Edgar (Chef des Lutins)
edg = Image.open(os.path.join(MOOD, "07-chef-lutins-sheet.jpg")).convert("RGB")
for crop, name in zip(find_components_in_band(edg, 0.0, 0.61, 2), ["edgar_stress", "edgar_happy"]):
    save_portrait(crop, name)
for crop, name in zip(find_components_in_band(edg, 0.60, 1.0, 4), ["edgar_down", "edgar_up", "edgar_left", "edgar_right"]):
    save_sprite(crop, name, 64)

# Sheet 4: Monsieur Noel, Solange Folichon, Pere Noel Victorien
tri1 = Image.open(os.path.join(MOOD, "08-conseil-solange-sheet.jpg")).convert("RGB")
for crop, name in zip(find_components_in_band(tri1, 0.0, 0.59, 3), ["monsieur_noel", "solange", "victorien"]):
    save_portrait(crop, name)
for crop, name in zip(find_components_in_band(tri1, 0.61, 1.0, 3), ["monsieur_noel", "solange", "victorien"]):
    save_sprite(crop, name, 68)

# Sheet 5: Randolf, Tim-Tim, Rufus
tri2 = Image.open(os.path.join(MOOD, "09-polaire-randolf-timtim-rufus-sheet.jpg")).convert("RGB")
for crop, name in zip(find_components_in_band(tri2, 0.0, 0.52, 3), ["randolf", "timtim", "rufus"]):
    save_portrait(crop, name)
for crop, name in zip(find_components_in_band(tri2, 0.52, 1.0, 3), ["randolf", "timtim", "rufus"]):
    save_sprite(crop, name, 74 if name == "randolf" else 60)

# 4. Generate a quick verification contact sheet of all extracted transparent sprites on a checkered background!
chk = Image.new("RGBA", (960, 260), (40, 48, 64, 255))
cpx = chk.load()
for y in range(260):
    for x in range(960):
        if ((x // 12) + (y // 12)) % 2 == 0:
            cpx[x, y] = (54, 64, 84, 255)

files = sorted(os.listdir(SPRITES_OUT))
x_cur, y_cur = 12, 16
for f in files:
    sp = Image.open(os.path.join(SPRITES_OUT, f)).convert("RGBA")
    if x_cur + sp.width + 12 > 960:
        x_cur = 12
        y_cur += 90
    chk.paste(sp, (x_cur, y_cur), sp)
    x_cur += sp.width + 14

chk.save(os.path.join(BRAIN, "scratch", "verify_sprites_cutout.png"))
print("ALL ASSETS EXTRACTED! Verification sheet saved.")
