import os
from collections import deque
from PIL import Image, ImageDraw

ARTIFACT_DIR = r"C:\Users\vhoeb\.gemini\antigravity\brain\9d4ff979-4766-4d6d-86b3-126d46254469"
OUT_DIR = r"c:\Users\vhoeb\Desktop\Code perso\escape game\public\assets\props"
SHEET_PATH = os.path.join(ARTIFACT_DIR, "north_pole_props_sprite_sheet_1796261920800.jpg")
VERIFY_PATH = os.path.join(ARTIFACT_DIR, "scratch", "verify_detail_props.png")

os.makedirs(OUT_DIR, exist_ok=True)


def is_bg_white(r: int, g: int, b: int, thresh: int = 232) -> bool:
    return r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= 24


def find_split_cuts(img: Image.Image, expected_rows: int = 2, expected_cols: int = 4):
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    row_density = [sum(1 for x in range(0, w, 2) if not is_bg_white(*px[x, y], 232)) for y in range(h)]
    best_y = min(range(int(h * 0.35), int(h * 0.65)), key=lambda y: sum(row_density[max(0, y - 2): min(h, y + 3)]))
    boxes = []
    for ry0, ry1 in ((0, best_y), (best_y, h)):
        col_d = [sum(1 for y in range(ry0, ry1, 2) if not is_bg_white(*px[x, y], 232)) for x in range(w)]
        cuts = [0]
        for k in range(1, expected_cols):
            approx = int(w * k / expected_cols)
            lo = max(cuts[-1] + int(w * 0.14), approx - int(w * 0.11))
            hi = min(w - int(w * 0.14), approx + int(w * 0.11))
            best_mid, best_len, cur = approx, -1, None
            for x in range(lo, hi):
                if col_d[x] == 0:
                    if cur is None:
                        cur = x
                else:
                    if cur is not None:
                        if x - cur > best_len:
                            best_len, best_mid = x - cur, (cur + x) // 2
                        cur = None
            if cur is not None and hi - cur > best_len:
                best_len, best_mid = hi - cur, (cur + hi) // 2
            if best_len < 0:
                best_mid = min(range(lo, hi), key=lambda x: col_d[x])
            cuts.append(best_mid)
        cuts.append(w)
        boxes.append([(cuts[i], ry0, cuts[i + 1], ry1) for i in range(expected_cols)])
    return boxes


def extract_cell(cell: Image.Image, clear_holes: bool = False) -> Image.Image:
    rgba = cell.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg_white(*px[x, y][:3], 224):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x] and is_bg_white(*px[x, y][:3], 224):
                visited[y][x] = True
                q.append((x, y))
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx] and is_bg_white(*px[nx, ny][:3], 228):
                visited[ny][nx] = True
                q.append((nx, ny))

    if clear_holes:
        seen = [[False] * w for _ in range(h)]
        for y in range(h):
            for x in range(w):
                if seen[y][x]:
                    continue
                r, g, b, a = px[x, y]
                if a > 0 and is_bg_white(r, g, b, 244):
                    comp, cq = [], deque([(x, y)])
                    seen[y][x] = True
                    while cq:
                        cx, cy = cq.popleft()
                        comp.append((cx, cy))
                        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and px[nx, ny][3] > 0 and is_bg_white(*px[nx, ny][:3], 236):
                                seen[ny][nx] = True
                                cq.append((nx, ny))
                    pure = sum(1 for cx, cy in comp if min(px[cx, cy][:3]) >= 248)
                    if len(comp) >= 6 and pure / len(comp) >= 0.45:
                        for cx, cy in comp:
                            px[cx, cy] = (0, 0, 0, 0)

    fringe = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if any(0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0 for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                if r >= 210 and g >= 210 and b >= 210 and (max(r, g, b) - min(r, g, b)) <= 28:
                    fringe.append((x, y))
    for x, y in fringe:
        px[x, y] = (0, 0, 0, 0)

    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop((max(0, bbox[0] - 2), max(0, bbox[1] - 2), min(w, bbox[2] + 2), min(h, bbox[3] + 2)))
    return rgba


def main():
    img = Image.open(SHEET_PATH)
    boxes = find_split_cuts(img, 2, 4)
    names = [
        ["mailbags", "crate_toys", "med_cabinet", "lantern_post"],
        ["stools_pair", "office_clutter", "tool_chest", "council_chair"],
    ]
    saved = []
    for r_idx, row in enumerate(names):
        for c_idx, name in enumerate(row):
            cell = img.crop(boxes[r_idx][c_idx])
            if name == "stools_pair":
                # Split into stool_brown (left half) and stool_olive (right half)
                mid = cell.width // 2
                s1 = extract_cell(cell.crop((0, 0, mid, cell.height)), clear_holes=True)
                s2 = extract_cell(cell.crop((mid, 0, cell.width, cell.height)), clear_holes=True)
                s1.save(os.path.join(OUT_DIR, "stool_brown.png"))
                s2.save(os.path.join(OUT_DIR, "stool_olive.png"))
                saved.extend([("stool_brown", s1), ("stool_olive", s2)])
                print(f"Saved stool_brown {s1.size} and stool_olive {s2.size}")
            else:
                clear_h = name in {"tool_chest", "council_chair"}
                cut = extract_cell(cell, clear_holes=clear_h)
                cut.save(os.path.join(OUT_DIR, f"{name}.png"))
                saved.append((name, cut))
                print(f"Saved {name}.png -> {cut.size}")

    # Verification strip
    tw, th = 190, 210
    out = Image.new("RGBA", (len(saved) * tw, th), (40, 44, 56, 255))
    d = ImageDraw.Draw(out)
    for y in range(0, th, 16):
        for x in range(0, len(saved) * tw, 16):
            if ((x // 16) + (y // 16)) % 2 == 0:
                d.rectangle([x, y, x + 15, y + 15], fill=(56, 62, 78, 255))
    for i, (n, spr) in enumerate(saved):
        sc = min(160 / spr.width, 160 / spr.height)
        nw, nh = max(1, int(spr.width * sc)), max(1, int(spr.height * sc))
        out.alpha_composite(spr.resize((nw, nh), Image.Resampling.NEAREST), (i * tw + (tw - nw) // 2, 30 + (170 - nh) // 2))
        d.text((i * tw + 8, 6), n, fill=(255, 235, 130, 255))
    out.save(VERIFY_PATH)
    print(f"Wrote {VERIFY_PATH}")


if __name__ == "__main__":
    main()
