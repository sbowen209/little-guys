"""The pictures of the front page, out of art the game already has, in the light of the title (src/Redux/tools/title_art.py).

    python src/Front/tools/front_art.py [name ...]      all of them, or only those you name. Writes public/images/front

The arena and the racecourse are the games' own, drawn alone and large by roll20-art.local/_mockups/front/plates.html, and kept next to it in shots/.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'src/Redux/tools'))
import title_art as art  # noqa: E402

PUBLIC = ROOT / 'public/images'
OUT = PUBLIC / 'front'
SHOTS = ROOT / 'roll20-art.local/_mockups/front/shots'
art.OUT = OUT


def place(name, source, tint, grey, glow, gamma, low, torches=(), stars=0):
    """A place at night: dark but for the middle, in one colour, with torches or stars."""
    im = Image.open(source).convert('RGB').resize((1672, 941), Image.LANCZOS)
    h, w = im.height, im.width
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w]).reshape(2, 1, 1)
    a = np.asarray(im, float) / 255
    a = art.mix(a, (a @ [0.3, 0.55, 0.15])[..., None], grey) ** gamma * np.array(tint)
    away = np.hypot((x - 0.5) * 1.5, (y - 0.34) * 1.05)
    a = a * (low + 1.15 * np.exp(-(away / 0.42) ** 2))[..., None] + np.exp(-(away / 0.30) ** 2)[..., None] * np.array(glow)
    for tx, ty in torches:
        d = np.hypot((x - tx) * w / h, y - ty)
        a = a * (1 + 0.8 * np.exp(-(d / 0.10) ** 2))[..., None]
        a += (0.55 * np.exp(-(d / 0.014) ** 2) + 0.10 * np.exp(-(d / 0.06) ** 2))[..., None] * np.array([1.0, 0.62, 0.22])
    rng = np.random.default_rng(4)
    for _ in range(stars):
        sx, sy, size = rng.random(), rng.random() ** 1.3 * 0.25, 0.5 + rng.random() ** 3 * 1.3
        px, py = int(sx * w), int(sy * h)
        box = (slice(max(0, py - 5), py + 6), slice(max(0, px - 5), px + 6))
        d = np.hypot((x[box] - sx) * w, (y[box] - sy) * h)
        a[box] += (np.exp(-(d / size) ** 2) * (0.35 + 0.5 * rng.random()))[..., None] * np.array([0.9, 0.95, 1.0])
    a += np.random.default_rng(1).normal(0, 0.006, (h, w, 1))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(OUT / f'{name}.webp', quality=82, method=4)


def turned(name, source, high, *light):
    """Somebody who looks the other way than in their picture."""
    art.figure(name, source, high, *light)
    ImageOps.mirror(Image.open(OUT / f'{name}.webp')).save(OUT / f'{name}.webp', quality=86, method=4)


def smaller(name, source, high):
    """From the title, where they are larger and lit already."""
    im = Image.open(source).convert('RGBA')
    im.resize((round(im.width * high / im.height), high), Image.LANCZOS).save(OUT / f'{name}.webp', quality=86, method=4)


PETS, TITLE = PUBLIC / 'pets', PUBLIC / 'redux/title'
TORCHES = [(x, 0.30) for x in (0.204, 0.400, 0.596, 0.793)]
PICTURES = {
    'arena': (place, 'arena', SHOTS / 'arena.png', (0.74, 0.52, 0.34), 0.35, (0.10, 0.07, 0.035), 1.5, 0.30, TORCHES),
    'course': (place, 'course', SHOTS / 'course.png', (0.34, 0.47, 0.68), 0.50, (0.06, 0.075, 0.085), 1.6, 0.34, (), 90),
    'thorns': (place, 'thorns', ROOT / 'roll20-art.local/backdrops/woods.png', (0.86, 0.34, 0.40), 0.70, (0.12, 0.05, 0.045), 1.35, 0.36),
    'phoenix': (art.figure, 'phoenix', PETS / 'BirthdayPhoenix.webp', 560, 0.8),
    'punch': (art.figure, 'punch', PETS / 'FruitPunch.webp', 560),
    'fluffy': (art.figure, 'fluffy', PETS / 'Fluffy.webp', 520),
    'fuzzy': (turned, 'fuzzy', PETS / 'Fuzzy.webp', 520),
    'peanut': (art.figure, 'peanut', PETS / 'Peanut.webp', 500),
    'plum': (art.figure, 'plum', PUBLIC / 'mounts/Buoffolaunt_Gil.webp', 640),
    'gil': (art.figure, 'gil', PUBLIC / 'characters/Gil.webp', 800, 0.9),
    'crest': (smaller, 'crest', TITLE / 'tree.webp', 240),
    **{name: (smaller, name, TITLE / f'{name}.webp', high) for name, high in {'marinska': 600, 'renekton': 520, 'garou': 520, 'remielle': 460, 'shiva': 460}.items()},
}


def make(name):
    how, *rest = PICTURES[name]
    how(*rest)
    return f'{name} {(OUT / f"{name}.webp").stat().st_size // 1024} KB'


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with Pool(3) as pool:
        print(', '.join(pool.imap(make, sys.argv[1:] or list(PICTURES))))
