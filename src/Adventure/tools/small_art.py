"""
Makes the pictures in public/images/adventure from the full-size art, which is only on the owner's computer
(roll20-art.local, not in the repo). Numbers are those of its index.csv. Empty edges are cut off.
Needs Python with Pillow, NumPy and OpenCV. Run it at the top of the repo:

    python src/Adventure/tools/small_art.py            all of them, about 20 seconds
    python src/Adventure/tools/small_art.py heart 1A   only those
"""

import csv
import os
import sys
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np
from PIL import Image, ImageDraw

FROM = 'roll20-art.local'
TO = 'public/images/adventure'

ENEMIES = {
    'bog_bug': 166, 'bramble_hound': 71, 'corpse_flower': 70, 'minor_entropy': 120, 'kalvadi_raider': 58, 'poacher': 61, 'hydra': 161,
    'mire_man': 160, 'mantis': 167, 'bramble_thrasher': 94, 'viralmander': 164, 'sars_strand': 157, 'bramble_terrorhound': 162,
    'scourge_strand': 158, 'devastation_strand': 159, 'entropy_elemental': 119, 'plaguespreader': 153, 'corpsepile_flower': 191,
    'chaos_entropy': 121, 'veggiesaur': 68, 'mimic': 264,
}
ITEMS = {
    'part_small': 223, 'part_medium': 225, 'part_large': 224, 'motes': 72, 'delc': 22, 'red_flower': 63, 'blue_flower': 64, 'green_flower': 65,
    'yellow_flower': 66, 'black_flower': 101, 'bramble_bush': 155, 'poison_sludge': 267, 'toxic_sludge': 266, 'mount_food': 269,
    'potion_rage': 285, 'potion_protection': 286, 'potion_intuition': 289, 'potion_sensing': 288, 'potion_concealment': 287, 'milk': 257,
    'pet_food': 268,
    # Every Sigil is his rune stone (the owner, 2 January 2027). Before that it was the skull in a purple orb, 317, which was a guess. Sigil Dust is made of the same stone, see dust().
    'sigil_stone': 270, 'exp': 261, 'prize': 305, 'heart': 51,
    # The flower of each kind of zone, as he has them beside his maps.
    'poison_poppy': 9, 'tox_spewer': 147, 'poison_thistlevine': 326, 'toxic_thistlevine': 325, 'pink_iris': 327, 'face_melter': 328, 'purple_death': 324,
}
# Who and what you can find.
FOLK = {
    # The trader is made by src/Redux/tools/art.py, from the owner's picture of 29 December 2026.
    'chest': 311, 'figure': 304, 'sphinx': 263,
    # The nine of the Allies tab, see data/allies.js.
    'belle': 103, 'cherry': 138, 'akiza': 168, 'averna': 93, 'castalan': 62, 'jinney': 232, 'angela': 106, 'cat_prince': 272, 'joyce': 302,
}
# The eight fish of the Swamp, his own pictures out of the Fishing tab of Little Guys 4.0. He said in his notes of 29 December 2026 that they should be used.
# The two Balloonfish and the Terror are others since the evening of that day, also his. The old ones are in fish/before.
FISH = ['goop_guppy', 'goop_grooper', 'toxic_trout', 'poison_puffer', 'bramble_balloonfish', 's_bramble_balloonfish', 'kankerous_koi', 'bramble_terror']
# He has no pictures of seeds. These are drawn: light side, dark side.
SEEDS = {
    'red_seed': ((255, 96, 66), (84, 8, 4)), 'blue_seed': ((96, 158, 255), (6, 18, 92)), 'yellow_seed': ((255, 222, 92), (112, 58, 0)),
    'mount_food_seed': ((214, 168, 98), (62, 32, 8)), 'pet_food_seed': ((240, 138, 74), (86, 26, 6)),
}
HEROES = {'gil': 'Gil', 'marinska': 'Marinska', 'tornado_werewolf': 'Tornadowerewolf', 'crocagator': 'Crocagator', 'shiva': 'shiva'}
# Shiva once she has got up again: the red one, which stands on his boards now and then.
RISEN = {'shiva_risen': 259}
ZONES = ['start', 'goal'] + [f'{level}{zone}' for level in range(1, 6) for zone in 'ABC']


def save(image, name, quality):
    path = f'{TO}/{name}.webp'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    image.save(path, quality=quality, method=6)
    return os.path.getsize(path)


def solid(image):
    """Edges in the colour of what is inside them: many of the pictures were cut from white, and keep a pale line in the dark."""
    a = np.asarray(image).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3:] / 255
    reach = max(1, round(min(image.size) / 420))
    core = cv2.erode((alpha[..., 0] > .97).astype(np.float32), np.ones((2 * reach + 1,) * 2))[..., None]
    near = lambda r: (cv2.GaussianBlur(rgb * core, (0, 0), r), cv2.GaussianBlur(core, (0, 0), r)[..., None])
    (c1, w1), (c2, w2) = near(1.6 * reach), near(8 * reach)
    around = np.where(w1 > .02, c1 / np.maximum(w1, 1e-4), np.where(w2 > 1e-3, c2 / np.maximum(w2, 1e-4), rgb))
    return Image.fromarray(np.clip(np.dstack([rgb * core + around * (1 - core), a[..., 3]]), 0, 255).astype(np.uint8), 'RGBA')


def cut(file, size, name, quality=84):
    image = Image.open(file).convert('RGBA')
    if not name.startswith('items'):
        image = solid(image)
    image = image.crop(image.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
    image.thumbnail(size, Image.LANCZOS)
    return save(image, name, quality)


def seed(name, light, dark, n=208):
    """A seed with a ridge, lit from the upper left like everything else."""
    y, x = np.mgrid[0:n * 2, 0:n * 2].astype(np.float32) / (n * 2)
    turn = .5
    u, v = (x - .5) * np.cos(turn) + (y - .5) * np.sin(turn), -(x - .5) * np.sin(turn) + (y - .5) * np.cos(turn)
    half = .265 * np.clip(1 - ((v + .06) / .46) ** 2, 0, 1) ** .62 * (1 + .38 * np.clip(v, -.5, .5) * 2)
    inside = np.clip((half - np.abs(u)) / .012, 0, 1) * (np.abs(v + .06) < .455)
    across = np.clip(u / np.maximum(half, 1e-3), -1, 1)
    round_ = np.sqrt(np.clip(1 - across ** 2 * .96 - (v / .5) ** 2 * .35, 0, 1))
    ridge = np.exp(-((across - .10) / .07) ** 2) - np.exp(-((across - .22) / .07) ** 2)
    rng = np.random.default_rng(len(name))
    grain = cv2.resize(rng.random((26, 9)).astype(np.float32), (n * 2, n * 2), interpolation=cv2.INTER_CUBIC) - .5
    lit = np.clip(.18 + .75 * round_ * (.72 - .55 * across - .30 * v) + ridge * .13 + grain * .16, 0, 1)[..., None]
    shine = np.exp(-(((across + .42) / .16) ** 2 + ((v + .17) / .13) ** 2))[..., None]
    rgb = np.array(dark, np.float32) * (1 - lit) + np.array(light, np.float32) * lit + 235 * .62 * shine
    edge = np.clip((half - np.abs(u)) / .035, 0, 1)[..., None]
    out = Image.fromarray(np.clip(np.dstack([rgb * (.25 + .75 * edge), inside * 255]), 0, 255).astype(np.uint8), 'RGBA')
    return save(out.resize((n, n), Image.LANCZOS), f'items/{name}', 84)


def fish(name):
    """As large as he has it. Its edge gets the colour of what is inside, and is soft: in the sheet it was cut with scissors."""
    image = solid(Image.open(f'{FROM}/fish/{name}.png').convert('RGBA'))
    image = image.crop(image.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
    big = image.resize((image.width * 2, image.height * 2), Image.LANCZOS)
    alpha = cv2.GaussianBlur(np.asarray(big.getchannel('A')).astype(np.float32), (0, 0), 1.5)
    big.putalpha(Image.fromarray(np.clip((alpha - 70) * 1.55, 0, 255).astype(np.uint8)))
    big.thumbnail((400, 400), Image.LANCZOS)
    return save(big, f'items/{name}', 84)


def dust(stone, n=208):
    """Sigil Dust: his rune stone in pieces, as a small heap. He has no picture of it."""
    image = Image.open(stone).convert('RGBA')
    image = image.crop(image.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
    image.thumbnail((n * 2, n * 2), Image.LANCZOS)
    a = np.asarray(image).astype(np.float32)
    high, wide = a.shape[:2]
    rng = np.random.default_rng(11)
    spots = np.column_stack([rng.uniform(.1, .9, 26) * wide, rng.uniform(.06, .94, 26) * high])
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    far = np.stack([np.hypot(x - sx, y - sy) for sx, sy in spots])
    near = np.sort(far, axis=0)
    whose, rim = far.argmin(0), np.clip((near[1] - near[0]) / 9, 0, 1)
    big = Image.new('RGBA', (n * 4, n * 4), (0, 0, 0, 0))
    # The pieces with the most light in them lie on top.
    glow = [float((a[..., 2] - a[..., 0])[whose == i].clip(0).mean()) for i in range(len(spots))]
    # From the back to the front: across the heap, up from the ground, how large.
    places = [(.5, .44, .8), (.36, .52, .8), (.64, .52, .8), (.22, .64, .75), (.79, .64, .75), (.5, .58, .9), (.1, .75, .6), (.91, .75, .6), (.34, .7, .9), (.66, .7, .9), (.5, .76, 1), (.2, .8, .7), (.8, .8, .7), (.36, .84, .7), (.64, .85, .7)]
    for (across, down, size), i in zip(places, np.argsort(glow)[-len(places):]):
        mask = (whose == i) & (a[..., 3] > 200)
        if not mask.any():
            continue
        ys, xs = np.nonzero(mask)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        lit = .45 + .75 * rim[..., None]
        piece = Image.fromarray(np.clip(np.dstack([a[..., :3] * lit, mask * 255.]), 0, 255).astype(np.uint8), 'RGBA').crop(box)
        scale = 2.7 * size
        piece = piece.resize((max(1, int(piece.width * scale)), max(1, int(piece.height * scale))), Image.LANCZOS).rotate(float(rng.uniform(-50, 50)), Image.BICUBIC, expand=True)
        at = (int((.5 + (across - .5) * .72) * n * 4 - piece.width / 2), int(down * n * 4 - piece.height / 2))
        shade = Image.new('RGBA', piece.size, (6, 9, 14, 0))
        shade.putalpha(piece.getchannel('A').point(lambda v: int(v * .7)))
        big.alpha_composite(shade, (max(0, at[0] + 5), max(0, at[1] + 9)))
        big.alpha_composite(piece, (max(0, at[0]), max(0, at[1])))
    big = big.crop(big.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    big.thumbnail((n, n), Image.LANCZOS)
    return save(big, 'items/sigil_pieces', 86)


def sapphire(n=208):
    """The Seres Sapphire: a cut blue stone in a silver setting, with a hook under it. The sheet has its name, and no picture."""
    big = Image.new('RGBA', (n * 4, n * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    s = n * 4 / 100
    at = lambda *p: [(x * s, y * s) for x, y in p]
    for wide, color in ((4.6, (44, 48, 58)), (2.0, (214, 220, 230))):
        d.line(at((50, 58), (50, 72)), fill=(*color, 255), width=int(wide * s))
        d.arc([26 * s, 58 * s, 52 * s, 90 * s], 0, 190, fill=(*color, 255), width=int(wide * s))
    d.polygon(at((22, 77), (29, 63), (33, 78)), fill=(206, 212, 222, 255), outline=(44, 48, 58, 255))
    d.ellipse([45 * s, 3 * s, 55 * s, 13 * s], outline=(44, 48, 58, 255), width=int(3.4 * s))
    d.ellipse([46 * s, 4 * s, 54 * s, 12 * s], outline=(214, 220, 230, 255), width=int(1.6 * s))
    d.polygon(at((50, 9), (76, 25), (76, 45), (50, 64), (24, 45), (24, 25)), fill=(44, 48, 58, 255))
    d.polygon(at((50, 11), (74, 26), (74, 44), (50, 62), (26, 44), (26, 26)), fill=(196, 204, 218, 255))
    outer = [(50, 15), (71, 28), (71, 43), (50, 58), (29, 43), (29, 28)]
    inner = [(50, 24), (62, 31), (62, 40), (50, 48), (38, 40), (38, 31)]
    for i, color in enumerate([(66, 132, 255), (20, 62, 196), (10, 30, 128), (14, 42, 156), (44, 104, 240), (150, 206, 255)]):
        j = (i + 1) % 6
        d.polygon(at(outer[i], outer[j], inner[j], inner[i]), fill=(*color, 255))
    d.polygon(at(*inner), fill=(38, 92, 232, 255))
    d.polygon(at(inner[5], inner[0], (50, 36)), fill=(176, 222, 255, 255))
    d.polygon(at(inner[0], inner[1], (50, 36)), fill=(98, 160, 255, 255))
    d.polygon(at(inner[2], inner[3], (50, 36)), fill=(18, 48, 170, 255))
    d.ellipse([39 * s, 27 * s, 43 * s, 31 * s], fill=(255, 255, 255, 235))
    return save(big.resize((n, n), Image.LANCZOS), 'items/seres_sapphire', 86)


def lure(n=208):
    """An old fishing lure: a painted fish of brass with a feather, and a hook."""
    big = Image.new('RGBA', (n * 4, n * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    s = n * 4 / 100
    at = lambda *p: [(x * s, y * s) for x, y in p]
    for i, c in enumerate([(150, 18, 12), (206, 52, 26), (240, 142, 40), (250, 206, 96)]):
        d.polygon(at((60, 38), (90 - i * 4, 34 + i * 4), (97 - i * 6, 58 - i), (78, 56 - i * 3)), fill=(*c, 255), outline=(40, 8, 4, 255))
    d.line(at((56, 48), (56, 70)), fill=(60, 60, 68, 255), width=int(4.4 * s))
    d.line(at((56, 48), (56, 70)), fill=(206, 210, 218, 255), width=int(1.8 * s))
    d.arc([32 * s, 56 * s, 58 * s, 86 * s], 0, 185, fill=(60, 60, 68, 255), width=int(4.4 * s))
    d.arc([33.300 * s, 57 * s, 56.700 * s, 84.700 * s], 0, 185, fill=(206, 210, 218, 255), width=int(1.8 * s))
    d.polygon(at((28, 74), (35, 62), (38, 75)), fill=(190, 194, 204, 255), outline=(40, 40, 46, 255))
    for i in range(24):
        t = i / 24
        c = tuple(int(a + (b - a) * t) for a, b in zip((86, 44, 10), (255, 226, 140)))
        r = 1 - t * .82
        d.ellipse([(40 - 27 * r - t * 5) * s, (38 - 15 * r - t * 4) * s, (40 + 27 * r - t * 5) * s, (38 + 15 * r - t * 4) * s], fill=(*c, 255))
    for i in range(6):
        d.arc([(30 + i * 5) * s, 28 * s, (42 + i * 5) * s, 48 * s], 280, 80, fill=(112, 58, 14, 200), width=int(1.1 * s))
    d.ellipse([17 * s, 31 * s, 25 * s, 39 * s], fill=(250, 244, 226, 255), outline=(40, 18, 4, 255), width=int(.9 * s))
    d.ellipse([19.500 * s, 33.500 * s, 23 * s, 37 * s], fill=(12, 8, 6, 255))
    d.ellipse([8 * s, 33 * s, 15 * s, 40 * s], outline=(190, 194, 204, 255), width=int(1.5 * s))
    return save(big.resize((n, n), Image.LANCZOS), 'items/fishing_lure', 86)


def zone(name):
    image = Image.open(f'{FROM}/_zones/{name}.webp').convert('RGB')
    return save(image.resize((400, 280), Image.LANCZOS), f'zones/small/{name}', 76)


def main():
    if not os.path.exists(f'{FROM}/index.csv'):
        sys.exit(f'{FROM} is not on this computer. The pictures in {TO} are made already.')
    with open(f'{FROM}/index.csv', encoding='utf-8') as sheet:
        files = {int(row['number']): f"{FROM}/{row['file']}" for row in csv.DictReader(sheet)}
    jobs = [(cut, files[n], (720, 640), f'enemies/{i}') for i, n in ENEMIES.items()]
    jobs += [(cut, f'public/images/characters/{n}.webp', (760, 680), f'heroes/{i}') for i, n in HEROES.items()]
    jobs += [(cut, files[n], (760, 680), f'heroes/{i}') for i, n in RISEN.items()]
    jobs += [(cut, files[n], (208, 208), f'items/{i}', 84) for i, n in ITEMS.items()]
    # A trader stands there as large as the screen allows.
    jobs += [(cut, files[n], (900, 900) if i.startswith('trader') else (560, 560), f'folk/{i}') for i, n in FOLK.items()]
    jobs += [(fish, i) for i in FISH]
    jobs += [(seed, i, *colors) for i, colors in SEEDS.items()] + [(lure, 208), (sapphire, 208), (dust, files[270])]
    jobs += [(zone, name) for name in ZONES]
    only = sys.argv[1:]
    if only:
        jobs = [job for job in jobs if job[0].__name__ in only or any(str(part).split('/')[-1] in only for part in job[1:])]
    with ThreadPoolExecutor(6) as pool:
        total = sum(pool.map(lambda job: job[0](*job[1:]), jobs))
    print(f'{len(jobs)} made, {total / 1e6:.2f} MB, in {TO}')


main()
