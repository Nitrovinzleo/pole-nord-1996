import os
from collections import deque
from PIL import Image, ImageDraw

ARTIFACT_DIR = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469"
OUT_DIR = r"c:\Users\vhoeb\Desktop\Code perso\escape game\public\assets\props"
VERIFY_PATH = os.path.join(ARTIFACT_DIR, "scratch", "verify_props_cutout.png")

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(os.path.dirname(VERIFY_PATH), exist_ok=True)

SHEETS = [
    (
        os.path.join(ARTIFACT_DIR, "furniture_props_sprite_sheet_1796260711730.jpg"),
        [
            ["portal", "workbench", "bunk_bed", "coffee_counter"],
            ["filing_cabinet", "mailbags", "photocopier", "computer_desk"],
        ],
    ),
    (
        os.path.join(ARTIFACT_DIR, "special_props_landmarks_sheet_1796260712213.jpg"),
        [
            ["healing_counter", "clinic_bed", "sleigh", "bike_generator"],
            ["hay_pen", "igloo", "pine_tree", "snowflake_cylinder"],
        ],
    ),
]


def is_bg_white(r: int, g: int, b: int, thresh: int = 232) -> bool:
    return r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= 24


def find_split_cuts(img: Image.Image, expected_rows: int = 2, expected_cols: int = 4):
    """Find true white-gap horizontal & vertical split coordinates by scanning non-white pixel density."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()

    # Horizontal density per y
    row_density = []
    for y in range(h):
        cnt = 0
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if not is_bg_white(r, g, b, 232):
                cnt += 1
        row_density.append(cnt)

    # Find best row split near middle (35%..65% of h)
    best_y = h // 2
    min_d = 10**9
    for y in range(int(h * 0.35), int(h * 0.65)):
        # Use 5-row window to pick center of white valley
        d = sum(row_density[max(0, y - 2): min(h, y + 3)])
        if d < min_d:
            min_d = d
            best_y = y

    row_bands = [(0, best_y), (best_y, h)]
    cells_boxes = []

    for ry0, ry1 in row_bands:
        # Column density inside this row band
        col_density = []
        for x in range(w):
            cnt = 0
            for y in range(ry0, ry1, 2):
                r, g, b = px[x, y]
                if not is_bg_white(r, g, b, 232):
                    cnt += 1
            col_density.append(cnt)

        # Find contiguous non-empty horizontal segments (dilate small gaps <= 18px so IV stand stays with bed!)
        # Wait: let's check distance between IV stand and clinic bed vs gap between adjacent objects!
        # Better: find the 3 deepest zero-density valleys around 1/4, 2/4, 3/4 (within +-12% of width)
        cuts = [0]
        for k in range(1, expected_cols):
            approx = int(w * k / expected_cols)
            search_lo = max(cuts[-1] + int(w * 0.14), approx - int(w * 0.11))
            search_hi = min(w - int(w * 0.14), approx + int(w * 0.11))
            # Find widest run of zero-density columns in [search_lo, search_hi]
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
                # Fallback to min-density column
                best_run_mid = min(range(search_lo, search_hi), key=lambda x: col_density[x])
            cuts.append(best_run_mid)
        cuts.append(w)
        row_boxes = [(cuts[i], ry0, cuts[i + 1], ry1) for i in range(expected_cols)]
        cells_boxes.append(row_boxes)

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

    # Anti-halo 1px fringe cleanup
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


OPEN_FRAME_PROPS = {"bunk_bed", "sleigh", "bike_generator", "hay_pen", "computer_desk"}


def main():
    extracted = []
    for sheet_path, grid in SHEETS:
        img = Image.open(sheet_path)
        boxes = find_split_cuts(img, 2, 4)
        print(f"Sheet {os.path.basename(sheet_path)} boxes: {boxes}")
        for r_idx, row in enumerate(grid):
            for c_idx, name in enumerate(row):
                box = boxes[r_idx][c_idx]
                cell = img.crop(box)
                cut = extract_cell(cell)
                if name in OPEN_FRAME_PROPS:
                    cut = clear_trapped_pure_white(cut, thresh=245, min_pixels=6)
                elif name == "clinic_bed":
                    w, h = cut.size
                    px = cut.load()
                    # Protect pillow area around upper-center-right of bed (before IV stand)
                    saved = {}
                    for py in range(int(h * 0.14), int(h * 0.46)):
                        for px_i in range(int(w * 0.38), int(w * 0.70)):
                            saved[(px_i, py)] = px[px_i, py]
                    cut = clear_trapped_pure_white(cut, thresh=245, min_pixels=6)
                    for (px_i, py), val in saved.items():
                        px[px_i, py] = val

                bbox = cut.getbbox()
                if bbox:
                    bx0 = max(0, bbox[0] - 2)
                    by0 = max(0, bbox[1] - 2)
                    bx1 = min(cut.width, bbox[2] + 2)
                    by1 = min(cut.height, bbox[3] + 2)
                    cut = cut.crop((bx0, by0, bx1, by1))

                out_path = os.path.join(OUT_DIR, f"{name}.png")
                cut.save(out_path)
                extracted.append((name, cut))
                print(f"Saved {name}.png -> {cut.size}")

    tile_w, tile_h = 220, 220
    cols, rows = 4, 4
    sheet_out = Image.new("RGBA", (cols * tile_w, rows * tile_h), (40, 44, 56, 255))
    draw = ImageDraw.Draw(sheet_out)
    for y in range(0, rows * tile_h, 16):
        for x in range(0, cols * tile_w, 16):
            if ((x // 16) + (y // 16)) % 2 == 0:
                draw.rectangle([x, y, x + 15, y + 15], fill=(56, 62, 78, 255))

    for idx, (name, spr) in enumerate(extracted):
        c = idx % cols
        r = idx // cols
        cx = c * tile_w
        cy = r * tile_h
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
