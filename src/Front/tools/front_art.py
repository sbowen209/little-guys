"""The pictures of the front page, out of art the game already has, in the light of the title (src/Redux/tools/title_art.py).

    python src/Front/tools/front_art.py [name ...]      all of them, or only those you name. Writes public/images/front

All four places are the friend's painted swamps in another light. The pets and the mounts stand on sand, and nobody watches: the owner wants no stands there (2 January 2027).
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'src/Redux/tools'))
import title_art as art  # noqa: E402

PUBLIC = ROOT / 'public/images'
OUT = PUBLIC / 'front'
SWAMPS = ROOT / 'roll20-art.local/backdrops'
SAND = ROOT / 'roll20-art.local/guild-hall/from-roll20/ALL-S174-Temple/pieces/032_402287302.png'
art.OUT = OUT


def sanded(a, x, y, line):
    """Sand instead of water from `line` down, and it gets smaller towards the trees."""
    sand = np.asarray(Image.open(SAND).convert('RGB'), float) / 255
    near = np.clip(y - line + 0.012, 0.012, None)
    a_sand = sand[(70 / near).astype(int) % sand.shape[0], ((x - 0.5) / near * 286 + sand.shape[1] / 2).astype(int) % sand.shape[1]]
    a_sand = np.asarray(Image.fromarray((a_sand * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.6)), float) / 255
    # Far away the grains run together.
    a_sand = art.mix(a_sand.mean(), a_sand, 0.35 + 0.65 * art.smooth(y, line, line + 0.10)[..., None])
    edge = line + 0.008 * np.sin(x * 37) + 0.006 * np.sin(x * 91 + 1)
    return art.mix(a, a_sand, art.smooth(y, edge - 0.012, edge + 0.03)[..., None])


def place(name, source, tint, grey, glow, gamma, low, sand=None):
    """A painted swamp at night: dark but for the middle, in one colour. With `sand` it is turned round as well, and dry from there down."""
    im = Image.open(SWAMPS / source).convert('RGB').resize((1672, 941), Image.LANCZOS)
    im = ImageOps.mirror(im) if sand else im
    h, w = im.height, im.width
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w]).reshape(2, 1, 1)
    a = np.asarray(im, float) / 255
    a = sanded(a, x, y, sand) if sand else a
    a = art.mix(a, (a @ [0.3, 0.55, 0.15])[..., None], grey) ** gamma * np.array(tint)
    away = np.hypot((x - 0.5) * 1.5, (y - 0.34) * 1.05)
    a = a * (low + 1.15 * np.exp(-(away / 0.42) ** 2))[..., None] + np.exp(-(away / 0.30) ** 2)[..., None] * np.array(glow)
    a += np.random.default_rng(1).normal(0, 0.006, (h, w, 1))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(OUT / f'{name}.webp', quality=70, method=6)


def turned(name, source, high, *light):
    """Somebody who looks the other way than in their picture."""
    art.figure(name, source, high, *light)
    ImageOps.mirror(Image.open(OUT / f'{name}.webp')).save(OUT / f'{name}.webp', quality=86, method=4)


def smaller(name, source, high):
    """From the title, where they are larger and lit already."""
    im = Image.open(source).convert('RGBA')
    im.resize((round(im.width * high / im.height), high), Image.LANCZOS).save(OUT / f'{name}.webp', quality=86, method=4)


PETS, MOUNTS, TITLE = PUBLIC / 'pets', PUBLIC / 'mounts', PUBLIC / 'redux/title'
PICTURES = {
    'clearing': (place, 'clearing', 'bog.png', (1.0, 0.60, 0.27), 0.80, (0.12, 0.065, 0.02), 1.35, 0.32, 0.52),
    'track': (place, 'track', 'swamp.png', (0.40, 0.58, 0.95), 0.80, (0.05, 0.075, 0.12), 1.4, 0.34, 0.50),
    'thorns': (place, 'thorns', 'woods.png', (0.86, 0.34, 0.40), 0.70, (0.12, 0.05, 0.045), 1.35, 0.36),
    'phoenix': (art.figure, 'phoenix', PETS / 'BirthdayPhoenix.webp', 460, 0.8),
    'lovey': (art.figure, 'lovey', PETS / 'Lovey.webp', 360, 0.5),
    'dovey': (art.figure, 'dovey', PETS / 'Dovey.webp', 360, 0.5),
    'peanut': (art.figure, 'peanut', PETS / 'Peanut.webp', 660),
    'honey': (art.figure, 'honey', PETS / 'HoneyBuddyBear.webp', 500, 0.7, 1, 0.26, 0.38),
    'punch': (art.figure, 'punch', PETS / 'FruitPunch.webp', 560),
    'fluffy': (art.figure, 'fluffy', PETS / 'Fluffy.webp', 520),
    'fuzzy': (turned, 'fuzzy', PETS / 'Fuzzy.webp', 520),
    'syrup': (art.figure, 'syrup', PETS / 'SwampFennec.webp', 400),
    'plum': (art.figure, 'plum', MOUNTS / 'Plum.webp', 640),
    'beefcake': (turned, 'beefcake', MOUNTS / 'BoltBison.webp', 620),
    'fudgedale': (art.figure, 'fudgedale', MOUNTS / 'Mudsdale.webp', 600),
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
