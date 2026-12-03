import os
from collections import deque
from PIL import Image, ImageDraw

ARTIFACT_DIR = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469"
OUT_DIR = r"c:\Users\vhoeb\Desktop\Code perso\escape game\public\assets\props"
VERIFY_PATH = os.path.join(ARTIFACT_DIR, "scratch", "verify_props_ortho_cutout.png")

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(VERIFY_PATH), exist_ok=True)

# Only extract the 10 newly regenerated STRICTLY ORTHOGRAPHIC 0-degree front-facing top-down props!
# (The other 6 — portal, mailbags, healing_counter, igloo, pine_tree, snowflake_cylinder — are already
# pure front-facing top-down PNGs in public/assets/props/.)
NEW_SHEETS = [
    (
        os.path.join(ARTIFACT_DIR, "rpg_furniture_sprites_3x2_1796261584547.jpg"),
        [
            ["workbench", "bunk_bed", "coffee_counter"],
            ["filing_cabinet", "photocopier", "computer_desk"],
        ],
    ),
    (
        os.path.join(ARTIFACT_DIR, "special_props_sprite_sheet_2x2_1796261583410.jpg"),
        [
            ["clinic_bed", "sleigh"],
            ["bike_generator", "hay_pen"],
        ],
    ),
]


def is_bg_white(r: int, g: int, b: int, thresh: int = 232) -> bool:
    return r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= 24


def find_split_cuts(img: Image.Image, expected_rows: int, expected_cols: int):
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()

    row_density = []
    for y in range(h):
        cnt = 0
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if not is_bg_white(r, g, b, 232):
                cnt += 1
        row_density.append(cnt)

    best_y = h // 2
    min_d = 10**9
    for y in range(int(h * 0.35), int(h * 0.65)):
        d = sum(row_density[max(0, y - 2): min(h, y + 3)])
        if d < min_d:
            min_d = d
            best_y = y

    row_bands = [(0, best_y), (best_y, h)]
    cells_boxes = []

    for ry0, ry1 in row_bands:
        col_density = []
        for x in range(w):
            cnt = 0
            for y in range(ry0, ry1, 2):
                r, g, b = px[x, y]
                if not is_bg_white(r, g, b, 232):
                    cnt += 1
            col_density.append(cnt)

        cuts = [0]
        for k in range(1, expected_cols):
            approx = int(w * k / expected_cols)
            search_lo = max(cuts[-1] + int(w * 0.14), approx - int(w * 0.12))
            search_hi = min(w - int(w * 0.14), approx + int(w * 0.12))
            best_run_mid = approx
            best_run_len = -1
            cur_start = None
            for x in range(search_lo, search_hi):
                if col_density[x] == 0:
                    if cur_start is None:
                        cur_start = x
                else:
                    if cur_start is not None:
                        run_len = x - cur_start
                        if run_len > best_run_len:
                            best_run_len = run_len
                            best_run_mid = (cur_start + x) // 2
                        cur_start = None
            if cur_start is not None:
                run_len = search_hi - cur_start
                if run_len > best_run_len:
                    best_run_len = run_len
                    best_run_mid = (cur_start + search_hi) // 2
            if best_run_len < 0:
                best_run_mid = min(range(search_lo, search_hi), key=lambda x: col_density[x])
            cuts.append(best_run_mid)
        cuts.append(w)
        cells_boxes.append([(cuts[i], ry0, cuts[i + 1], ry1) for i in range(expected_cols)])
    return cells_boxes


def extract_cell(cell: Image.Image) -> Image.Image:
    rgba = cell.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = [[False] * w for _ in range(h)]
    q = deque()

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_white(r, g, b, 224):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_bg_white(r, g, b, 224):
                    visited[y][x] = True
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_white(r, g, b, 228):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    fringe = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            adj_t = any(
                0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
            )
            if adj_t and r >= 210 and g >= 210 and b >= 210 and (max(r, g, b) - min(r, g, b)) <= 28:
                fringe.append((x, y))
    for x, y in fringe:
        px[x, y] = (0, 0, 0, 0)
    return rgba


def clear_trapped_pure_white(rgba: Image.Image, thresh: int = 244, min_pixels: int = 6) -> Image.Image:
    w, h = rgba.size
    px = rgba.load()
    seen = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if seen[y][x]:
                continue
            r, g, b, a = px[x, y]
            if a > 0 and is_bg_white(r, g, b, thresh):
                comp = []
                q = deque([(x, y)])
                seen[y][x] = True
                while q:
                    cx, cy = q.popleft()
                    comp.append((cx, cy))
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx]:
                            nr, ng, nb, na = px[nx, ny]
                            if na > 0 and is_bg_white(nr, ng, nb, thresh - 8):
                                seen[ny][nx] = True
                                q.append((nx, ny))
                pure_cnt = sum(1 for cx, cy in comp if min(px[cx, cy][:3]) >= 248)
                if len(comp) >= min_pixels and pure_cnt / len(comp) >= 0.45:
                    for cx, cy in comp:
                        px[cx, cy] = (0, 0, 0, 0)
    fringe = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            adj_t = any(
                0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
            )
            if adj_t and r >= 215 and g >= 215 and b >= 215 and (max(r, g, b) - min(r, g, b)) <= 24:
                fringe.append((x, y))
    for x, y in fringe:
        px[x, y] = (0, 0, 0, 0)
    return rgba


# Props with open frames/rails/loops where trapped pure-white is empty background
OPEN_FRAME_PROPS = {"bunk_bed", "sleigh", "bike_generator", "hay_pen", "computer_desk", "coffee_counter"}


def main():
    for sheet_path, grid in NEW_SHEETS:
        img = Image.open(sheet_path)
        boxes = find_split_cuts(img, len(grid), len(grid[0]))
        print(f"Sheet {os.path.basename(sheet_path)} boxes: {boxes}")
        for r_idx, row in enumerate(grid):
            for c_idx, name in enumerate(row):
                cell = img.crop(boxes[r_idx][c_idx])
                cut = extract_cell(cell)
                if name in OPEN_FRAME_PROPS:
                    cut = clear_trapped_pure_white(cut, thresh=244, min_pixels=6)
                elif name == "clinic_bed":
                    # Protect white pillow on left side (x=[0.06..0.28]*w, y=[0.30..0.72]*h), clear rails & IV holes!
                    w, h = cut.size
                    px = cut.load()
                    saved = {}
                    for py in range(int(h * 0.28), int(h * 0.74)):
                        for px_i in range(int(w * 0.06), int(w * 0.28)):
                            saved[(px_i, py)] = px[px_i, py]
                    cut = clear_trapped_pure_white(cut, thresh=244, min_pixels=6)
                    for (px_i, py), val in saved.items():
                        px[px_i, py] = val

                bbox = cut.getbbox()
                if bbox:
                    cut = cut.crop((
                        max(0, bbox[0] - 2),
                        max(0, bbox[1] - 2),
                        min(cut.width, bbox[2] + 2),
                        min(cut.height, bbox[3] + 2),
                    ))
                out_path = os.path.join(OUT_DIR, f"{name}.png")
                cut.save(out_path)
                print(f"Saved {name}.png -> {cut.size}")

    # Verify ALL 16 props together on one 4x4 checkerboard sheet!
    all_names = [
        "portal", "workbench", "bunk_bed", "coffee_counter",
        "filing_cabinet", "mailbags", "photocopier", "computer_desk",
        "healing_counter", "clinic_bed", "sleigh", "bike_generator",
        "hay_pen", "igloo", "pine_tree", "snowflake_cylinder",
    ]
    tile_w, tile_h = 220, 220
    sheet_out = Image.new("RGBA", (4 * tile_w, 4 * tile_h), (40, 44, 56, 255))
    draw = ImageDraw.Draw(sheet_out)
    for y in range(0, 4 * tile_h, 16):
        for x in range(0, 4 * tile_w, 16):
            if ((x // 16) + (y // 16)) % 2 == 0:
                draw.rectangle([x, y, x + 15, y + 15], fill=(56, 62, 78, 255))

    for idx, name in enumerate(all_names):
        spr = Image.open(os.path.join(OUT_DIR, f"{name}.png")).convert("RGBA")
        cx = (idx % 4) * tile_w
        cy = (idx // 4) * tile_h
        scale = min(180 / spr.width, 168 / spr.height)
        nw = max(1, int(spr.width * scale))
        nh = max(1, int(spr.height * scale))
        resized = spr.resize((nw, nh), Image.Resampling.NEAREST)
        sheet_out.alpha_composite(resized, (cx + (tile_w - nw) // 2, cy + 28 + (175 - nh) // 2))
        draw.rectangle([cx, cy, cx + tile_w - 1, cy + tile_h - 1], outline=(100, 115, 145, 255))
        draw.text((cx + 8, cy + 6), f"{name} ({spr.width}x{spr.height})", fill=(255, 235, 130, 255))

    sheet_out.save(VERIFY_PATH)
    print(f"Wrote verification contact sheet: {VERIFY_PATH}")


if __name__ == "__main__":
    main()
