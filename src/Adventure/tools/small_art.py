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
    'pet_food': 268, 'sigil_dust': 270, 'sigil': 317, 'exp': 261, 'prize': 305, 'heart': 51,
    # The flower of each kind of zone, as he has them beside his maps.
    'poison_poppy': 9, 'tox_spewer': 147, 'poison_thistlevine': 326, 'toxic_thistlevine': 325, 'pink_iris': 327, 'face_melter': 328, 'purple_death': 324,
}
# Who and what you can find.
FOLK = {
    'trader': 78, 'chest': 311, 'figure': 304, 'sphinx': 263,
    # The ten of the Allies tab, see data/allies.js.
    'belle': 103, 'cherry': 138, 'akiza': 168, 'averna': 93, 'castalan': 62, 'jinney': 232, 'angela': 106, 'cat_prince': 272, 'explorer': 290, 'joyce': 302,
}
# Eight fish lie on his table (picture 13): left, top, right, bottom. The eight of the Fishing tab have pictures only inside the spreadsheet, which is not
# ours to take from. So these stand in for them, in their colours: dark, middle, light, and whether what is brown is table.
TABLE = 13
FISH = {
    'goop_guppy': ((425, 211, 499, 257), ((8, 22, 12), (86, 124, 62), (206, 255, 92)), True), 'goop_grooper': ((159, 218, 254, 258), ((20, 22, 6), (104, 104, 34), (222, 230, 112)), True),
    'toxic_trout': ((405, 97, 499, 129), ((14, 6, 22), (72, 110, 58), (176, 255, 84)), False), 'poison_puffer': ((285, 152, 384, 185), ((44, 8, 58), (148, 154, 52), (232, 255, 120)), False),
    'bramble_balloonfish': ((296, 197, 377, 227), ((4, 28, 30), (54, 128, 126), (232, 244, 178)), False), 's_bramble_balloonfish': ((301, 93, 390, 119), ((14, 10, 36), (70, 66, 128), (238, 226, 206)), True),
    'kankerous_koi': ((38, 211, 147, 247), ((60, 22, 92), (176, 170, 190), (240, 255, 226)), True), 'bramble_terror': ((143, 187, 264, 227), ((6, 4, 16), (74, 36, 96), (228, 150, 240)), True),
}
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


def fish(table, name, box, tones, is_grey):
    """One fish off the wooden table, in the colours of the Swamp."""
    whole = Image.open(table).convert('RGB')
    room = 5
    left, top, right, bottom = box
    piece = np.asarray(whole.crop((left - room, top - room, right + room, bottom + room)))
    big = cv2.resize(piece, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    h, w = big.shape[:2]
    # What is surely fish: a long core. What may be: a fish's outline round it, with a tail at the right end.
    mask = np.full((h, w), cv2.GC_BGD, np.uint8)
    edge = room * 3 - 3
    mask[edge:h - edge, edge:w - edge] = cv2.GC_PR_BGD
    middle = (int(w * .46), h // 2)
    cv2.ellipse(mask, middle, (int(w * .42), int(h * .37)), 0, 0, 360, cv2.GC_PR_FGD, -1)
    cv2.rectangle(mask, (int(w * .82), int(h * .22)), (w - edge, int(h * .78)), cv2.GC_PR_FGD, -1)
    cv2.ellipse(mask, middle, (int(w * .37), int(h * .20)), 0, 0, 360, cv2.GC_FGD, -1)
    cv2.grabCut(cv2.cvtColor(big, cv2.COLOR_RGB2BGR), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    alpha = ((mask == 1) | (mask == 3)).astype(np.uint8)
    if is_grey:       # Nothing about these is brown, so what is brown is table.
        r, g, b = (big[..., i].astype(np.int32) for i in range(3))
        alpha[(r - b > 38) & (r > g + 12)] = 0
        alpha = cv2.morphologyEx(alpha, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    # The largest piece is the fish. What else is left is wood.
    count, labels, stats, _ = cv2.connectedComponentsWithStats(alpha)
    alpha = (labels == 1 + stats[1:, cv2.CC_STAT_AREA].argmax()).astype(np.float32) if count > 1 else alpha.astype(np.float32)
    alpha = cv2.GaussianBlur(cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1.3)
    light = cv2.GaussianBlur(cv2.cvtColor(big, cv2.COLOR_RGB2GRAY), (0, 0), .8).astype(np.float32)
    low, high = np.percentile(light[alpha > .5], (3, 97))
    light = np.clip((light - low) / (high - low), 0, 1)
    inked = np.dstack([np.interp(light, (0, .5, 1), [tone[i] for tone in tones]) for i in range(3)])
    big = np.clip(inked * .8 + big * .2, 0, 255).astype(np.uint8)
    out = solid(Image.fromarray(np.dstack([big, np.clip((alpha - .25) * 1.5, 0, 1) * 255]).astype(np.uint8), 'RGBA'))
    out = out.crop(out.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox())
    out.thumbnail((240, 240), Image.LANCZOS)
    square = Image.new('RGBA', (240, 240), (0, 0, 0, 0))
    square.paste(out, ((240 - out.width) // 2, (240 - out.height) // 2))
    return save(square, f'items/{name}', 86)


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
    jobs += [(cut, files[n], (560, 560), f'folk/{i}') for i, n in FOLK.items()]
    jobs += [(fish, files[TABLE], i, *how) for i, how in FISH.items()]
    jobs += [(seed, i, *colors) for i, colors in SEEDS.items()] + [(lure, 208)]
    jobs += [(zone, name) for name in ZONES]
    only = sys.argv[1:]
    if only:
        jobs = [job for job in jobs if job[0].__name__ in only or any(str(part).split('/')[-1] in only for part in job[1:])]
    with ThreadPoolExecutor(6) as pool:
        total = sum(pool.map(lambda job: job[0](*job[1:]), jobs))
    print(f'{len(jobs)} made, {total / 1e6:.2f} MB, in {TO}')


main()
