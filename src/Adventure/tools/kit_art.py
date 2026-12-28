"""
Makes the kit in public/images/adventure/kit: the bronze and leather that every button, panel and medallion is built from.
All of it is taken from the friend's own badges (roll20-art.local, only on the owner's computer), so it cannot look like
another hand made it: a badge with its letters taken out, its rim unrolled into a strip that can run round any shape, its
gems, and its leather. Needs Python with Pillow, NumPy and OpenCV. Run it at the top of the repo, about a minute:

    python src/Adventure/tools/kit_art.py            all of it
    python src/Adventure/tools/kit_art.py digits     only what has that word in its name
"""

import glob
import os
import sys

import cv2
import numpy as np
from PIL import Image

FROM = 'roll20-art.local/badges'
TO = 'public/images/adventure/kit'
N = 1024                                   # A badge is worked on at this size, its rim touching the edges.
C = (N - 1) / 2
COLORS = {'red': 228, 'blue': 229, 'green': 227, 'violet': 261, 'slate': 231, 'gold': 230}
# All 36, for the board: the five of every zone, the special ones, and what else he made.
BADGES = {
    'fight': 228, 'explore': 229, 'treasure': 227, 'clear': 231, 'full': 230, 'exp': 261, 'chest': 305, 'figure': 306, 'coin': 307,
    'more_difficult': 233, 'pick_opponent': 234, 'less_difficult': 235, 'enemy_heart': 236, 'player_power': 237, 'coin_combat': 238, 'all_fight': 239, 'auto_victory': 240, 'enemy_power': 241,
    'all_explore': 242, 'riddle': 243, 'fishing': 244, 'less_power': 245, 'previous_level': 246, 'more_power': 247, 'less_hearts': 248, 'more_hearts': 249, 'luck': 250,
    'all_treasure': 251, 'sigil': 252, 'double_treasure': 253, 'lose_random': 254, 'trove': 255, 'pick_treasure': 256, 'random_zone': 258, 'lose_every': 262, 'mimic': 265,
}
BRAIDED = {'red': 239, 'blue': 242, 'green': 251}

yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
RADIUS = np.hypot(xx - C, yy - C)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def badge(number):
    """RGB and alpha as floats, cut to its circle. The alpha is drawn anew: the pictures have a torn white edge."""
    image = Image.open(glob.glob(f'{FROM}/{number}_*')[0]).convert('RGBA')
    ys, xs = np.where(np.asarray(image)[..., 3] > 128)
    image = image.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).resize((N, N), Image.LANCZOS)
    rgb = np.asarray(image)[..., :3].astype(np.float32)
    return rgb, 1 - smooth(505, 508.5, RADIUS)


def is_gem(grow=0):
    """The four diamonds and their bronze edge: curved inwards, so |x|^p + |y|^p with p under 1."""
    out = np.zeros((N, N), bool)
    for cx, cy, w, h in ((C, 98, 92, 96), (C, N - 98, 92, 96), (98, C, 74, 92), (N - 98, C, 74, 92)):
        u, v = np.abs(xx - cx) / (w + grow), np.abs(yy - cy) / (h + grow)
        out |= u ** .78 + v ** .78 < 1
    return out


def leather_detail(size):
    """A field of his leather without its colour: light and dark of real patches, sewn along the lines where they differ least."""
    rng = np.random.default_rng(4)
    pieces = []
    for number in (261, 231, 229, 228, 227):
        light = cv2.cvtColor(badge(number)[0].astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
        for x0, y0, x1, y1 in ((250, 208, 775, 308),) + (((250, 720, 420, 850), (604, 720, 775, 850)) if number == 261 else ()):
            piece = light[y0:y1, x0:x1]
            # Every row and column to the same mean, so no edge of a patch is darker than the other.
            for _ in range(3):
                piece = piece / cv2.GaussianBlur(piece, (0, 0), 22, borderType=cv2.BORDER_REFLECT)
                piece = piece / cv2.blur(piece.mean(1, keepdims=True), (1, 31), borderType=cv2.BORDER_REFLECT)
            pieces += [np.clip(piece, .4, 1.6), np.clip(piece.T, .4, 1.6)]
    patch, lap = 92, 28
    step = patch - lap
    count = int(np.ceil((size - lap) / step))
    out = np.zeros((count * step + lap,) * 2, np.float32)
    for j in range(count):
        for i in range(count):
            y, x = j * step, i * step
            there = out[y:y + patch, x:x + patch].copy()
            best, cost = None, 1e18
            for _ in range(160):
                p = pieces[rng.integers(len(pieces))]
                a, b = rng.integers(p.shape[0] - patch), rng.integers(p.shape[1] - patch)
                q = p[a:a + patch, b:b + patch]
                q = q[:, ::-1] if rng.random() < .5 else q
                miss = (((q - there)[:, :lap] ** 2).sum() if i else 0) + (((q - there)[:lap] ** 2).sum() if j else 0)
                if miss < cost:
                    best, cost = q, miss
            keep = np.ones((patch, patch), np.float32)
            for along in ([0] if i else []) + ([1] if j else []):
                gap = (best - there) ** 2
                gap = gap[:, :lap] if along == 0 else gap[:lap].T
                way = gap.copy()
                for k in range(1, patch):
                    left = np.r_[1e9, way[k - 1, :-1]]
                    right = np.r_[way[k - 1, 1:], 1e9]
                    way[k] += np.minimum(np.minimum(left, way[k - 1]), right)
                at = int(way[-1].argmin())
                line = np.ones((patch, lap), np.float32)
                for k in range(patch - 1, -1, -1):
                    line[k] = smooth(at - 2, at + 2, np.arange(lap))
                    if k:
                        lo = max(0, at - 1)
                        at = lo + int(way[k - 1, lo:at + 2].argmin())
                if along == 0:
                    keep[:, :lap] *= line
                else:
                    keep[:lap] *= line.T
            out[y:y + patch, x:x + patch] = there * (1 - keep) + best * keep
    return out[:size, :size]


def empty(number, detail, braided=False):
    """His badge with nothing on it. Letters touch the gems at the sides, so all four gems are the one at the top."""
    rgb, alpha = badge(number)
    angle = np.degrees(np.arctan2(xx - C, C - yy))
    # How his leather darkens to the edge, measured where nothing lies on it: above the letters, beside the gem.
    near, far = (352, 388) if braided else (262, 405)
    beside = (np.abs(angle) > 14) & (np.abs(angle) < 34) & ~is_gem(24)
    steps = np.arange(near, far, 6)
    tone = np.array([np.median(rgb[beside & (np.abs(RADIUS - r) < 7)], 0) for r in steps])
    field = np.dstack([np.interp(RADIUS, steps, cv2.GaussianBlur(tone[:, i:i + 1], (1, 5), 0).ravel()) for i in range(3)])
    if braided:
        field *= (1.3 - .3 * smooth(0, near, RADIUS))[..., None]
    field *= detail[..., None]
    top = np.abs(np.arctan2(xx - C, C - yy)) < np.pi / 4
    turned = np.zeros_like(rgb)
    turned_top = [rgb, np.rot90(rgb, 1), rgb[::-1], np.rot90(rgb, 1)[:, ::-1]]
    for picture, where in zip(turned_top, (top, np.rot90(top, 1), top[::-1], np.rot90(top, 1)[:, ::-1])):
        turned[where] = picture[where]
    edge = 418 if braided else 430
    ring = smooth(edge - 14, edge + 14, RADIUS)[..., None]
    out = turned * (1 - ring) + rgb * ring
    inner = 350 if braided else 372
    fill = (RADIUS < inner) & ~is_gem(16)
    soft = cv2.GaussianBlur(fill.astype(np.float32), (0, 0), 6)[..., None]
    return out * (1 - soft) + field * soft, alpha


def save(rgb, alpha, name, size=None, quality=86):
    image = np.clip(np.dstack([rgb, alpha * 255]), 0, 255).astype(np.uint8)
    image = Image.fromarray(image, 'RGBA')
    if size:
        image = image.resize(size if isinstance(size, tuple) else (size, size), Image.LANCZOS)
    path = f'{TO}/{name}.webp'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    image.save(path, quality=quality, method=6)
    print(f'{name:22} {image.size[0]:4} x {image.size[1]:4} {os.path.getsize(path) // 1024:4} KB')


def rim_strip():
    """
    His rim rolled out, without seams: 0 is the outside. Grain and wear are the real metal. The groove and the thin gold line
    inside it are drawn to the same measure, because on his badges that line does not run at one distance.
    """
    pieces = []
    for number in (228, 261):
        rgb, _ = badge(number)
        for start in (14, 180 - 34, 180 + 14, 360 - 34):
            angles = np.radians(np.linspace(start, start + 20, 176, endpoint=False))
            r = np.arange(507, 471, -1, np.float32)[:, None]
            piece = cv2.remap(rgb, (C + r * np.sin(angles)).astype(np.float32), (C - r * np.cos(angles)).astype(np.float32), cv2.INTER_CUBIC)
            light = piece.mean(-1)
            pieces.append(np.clip(light / np.median(light, 1, keepdims=True), .45, 1.6))
    row = [q for piece in pieces for q in (piece, piece[:, ::-1])]
    lap, fade = 40, smooth(0, 39, np.arange(40))[None]
    grain = row[0]
    for q in row[1:] + [row[0]]:
        grain = np.concatenate([grain[:, :-lap], grain[:, -lap:] * (1 - fade) + q[:, :lap] * fade, q[:, lap:]], 1)
    grain = grain[:, row[0].shape[1] - lap:-lap]
    grain = cv2.resize(grain, (grain.shape[1], 100), interpolation=cv2.INTER_CUBIC)
    #          outside          lit edge         face             face             inner edge     groove       line lit         line dark       shadow, to nothing
    at = [0, 3, 8, 14, 32, 40, 44, 62, 65, 69, 74, 78, 100]
    tone = [(70, 42, 18), (196, 148, 84), (226, 184, 116), (166, 118, 62), (136, 92, 46), (84, 52, 22), (18, 9, 4), (14, 7, 3), (150, 104, 48), (222, 178, 104), (120, 78, 34), (12, 6, 3), (10, 5, 3)]
    line = np.array([[np.interp(i, at, [t[k] for t in tone]) for k in range(3)] for i in range(100)])
    return (line[:, None] * (1 + (grain[..., None] - 1) * 1.15)).astype(np.float32)


def frame(strip, w, h, corner, thick, name, bright=1.0):
    """A bar or a panel with his rim run round it. The middle is empty: leather lies under it. For border-image."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32) + .5
    u, v = np.abs(x - w / 2) - (w / 2 - corner), np.abs(y - h / 2) - (h / 2 - corner)
    inside = -(np.minimum(np.maximum(u, v), 0) + np.hypot(np.maximum(u, 0), np.maximum(v, 0)) - corner)
    turn = np.arctan2(y - h / 2, x - w / 2)
    along = np.where(u > v, y + (x > w / 2) * 700, x + (y > h / 2) * 1300) + (np.minimum(u, v) > 0) * turn * corner
    scale = strip.shape[0] / thick
    rgb = cv2.remap(np.concatenate([strip] * 2, 1), (along * scale % strip.shape[1]).astype(np.float32), np.clip(inside * scale, 0, strip.shape[0] - 1).astype(np.float32), cv2.INTER_AREA)
    # Light from above and a little from the left, as on his badges.
    gx, gy = cv2.Sobel(inside, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(inside, cv2.CV_32F, 0, 1, ksize=3) / 8
    light = 1 + .26 * gy + .1 * gx
    rgb = rgb * light[..., None] * bright
    alpha = smooth(-.2, 1.2, inside) * (1 - smooth(thick * .76, thick, inside))
    save(rgb, alpha, name, quality=90)


def gem(color, number):
    rgb, _ = badge(number)
    mask = cv2.GaussianBlur(is_gem(-7).astype(np.float32), (0, 0), 1.2)
    save(rgb[0:204, 410:614], mask[0:204, 410:614], f'gem-{color}', 132, 88)


def leather(detail):
    """Leather without a colour, to lie under every panel: the styles dye it with hard-light. It repeats without a seam."""
    n, lap = 640, 96
    big = leather_detail(n + lap)
    fade = smooth(0, 1, np.linspace(0, 1, lap)).astype(np.float32)
    big[:, :lap] = big[:, :lap] * fade + big[:, n:n + lap] * (1 - fade)
    big[:lap] = big[:lap] * fade[:, None] + big[n:n + lap] * (1 - fade[:, None])
    # Cracks and folds, without the grain: under small letters that would only be noise.
    tile = cv2.bilateralFilter(big[:n, :n], 7, .16, 2.2) ** 1.1
    save(tile[..., None] * np.array([122, 122, 122], np.float32), np.ones((n, n), np.float32), 'leather', 480, 70)


def stroke(seed, w=900, h=150):
    """One rough stroke of a dry brush, from left to right."""
    rng = np.random.default_rng(seed)
    line = lambda size: cv2.resize(rng.random((1, size)).astype(np.float32), (w, 1), interpolation=cv2.INTER_CUBIC)[0]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    middle = h / 2 + (line(5) - .5) * 14
    half = 44 + (line(9) - .5) * 14
    half *= smooth(0, 60, x[0]) * .5 + .5
    away = np.abs(y - middle) / half
    hair = cv2.resize(rng.random((h // 2, 7)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    grain = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 1.1)
    grain = (grain - grain.mean()) / grain.std() * .09
    dry = smooth(.5, 1.05, x / w) * .55 + .12
    body = 1 - smooth(.8, 1.04, away + (hair - .5) * .5)
    alpha = body * (1 - smooth(.35, .75, (hair * dry * 1.5 + grain + away * .16)))
    alpha *= smooth(0, 16, x) * (1 - smooth(w - 90, w - 34, x + (hair - .5) * 90))
    tone = (.78 + .34 * hair + grain)[..., None] * np.array([186, 16, 12], np.float32)
    save(tone, np.clip(alpha, 0, 1) * .94, f'stroke-{seed}', quality=80)


def crack(n=768):
    """What the badge does to the ground when it lands on Fight."""
    rng = np.random.default_rng(11)
    out = np.zeros((n, n), np.float32)

    def walk(x, y, angle, width, length):
        for _ in range(int(length / 7)):
            nx, ny = x + np.cos(angle) * 7, y + np.sin(angle) * 7
            cv2.line(out, (int(x * 8), int(y * 8)), (int(nx * 8), int(ny * 8)), 1, max(1, int(width)), cv2.LINE_AA, 3)
            x, y, width = nx, ny, width * .955
            angle += rng.normal(0, .26)
            if width > 2.4 and rng.random() < .11:
                walk(x, y, angle + rng.choice([-1, 1]) * rng.uniform(.5, 1.1), width * .6, length * .45)
    for i in range(11):
        angle = i / 11 * 2 * np.pi + rng.normal(0, .14)
        walk(n / 2 + np.cos(angle) * 60, n / 2 + np.sin(angle) * 60, angle, rng.uniform(11, 19), rng.uniform(200, 330))
    save(np.zeros((n, n, 3), np.float32), np.clip(out, 0, 1), 'crack', quality=70)


def main():
    only = sys.argv[1:]
    wants = lambda *names: not only or any(word in name for word in only for name in names)
    detail = leather_detail(N) if wants('medal', 'braided') else None
    for color, number in COLORS.items():
        if wants('medal'):
            save(*empty(number, detail), f'medal-{color}', 512)
        if wants('gem') and color != 'gold':
            gem(color, number)
    for color, number in BRAIDED.items():
        if wants('braided'):
            save(*empty(number, detail, True), f'braided-{color}', 512)
    if wants('frame', 'plaque', 'rim'):
        strip = rim_strip()
        save(strip[:44], np.ones(strip[:44].shape[:2], np.float32), 'rim', (1024, 32))
        frame(strip, 480, 200, 26, 34, 'plaque')
        frame(strip, 480, 200, 16, 19, 'frame', .86)
    for name, number in BADGES.items():
        if wants(f'badge-{name}'):
            save(*badge(number), f'../badges/{name}', 512, 84)
    if wants('leather'):
        leather(detail)
    if wants('stroke'):
        stroke(1)
        stroke(2)
    if wants('crack'):
        crack()


if __name__ == '__main__':
    main()
