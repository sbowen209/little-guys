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
from PIL import Image

FROM = 'roll20-art.local'
TO = 'public/images/adventure'

ENEMIES = {
    'bog_bug': 166, 'bramble_hound': 71, 'corpse_flower': 70, 'minor_entropy': 120, 'kalvadi_raider': 58, 'poacher': 61, 'hydra': 161,
    'mire_man': 160, 'mantis': 167, 'bramble_thrasher': 94, 'viralmander': 164, 'sars_strand': 157, 'bramble_terrorhound': 162,
    'scourge_strand': 158, 'devastation_strand': 159, 'entropy_elemental': 119, 'plaguespreader': 153, 'corpsepile_flower': 191,
    'chaos_entropy': 121, 'veggiesaur': 68,
}
ITEMS = {
    'part_small': 223, 'part_medium': 225, 'part_large': 224, 'motes': 72, 'delc': 22, 'red_flower': 63, 'blue_flower': 64, 'green_flower': 65,
    'yellow_flower': 66, 'black_flower': 101, 'bramble_bush': 155, 'poison_sludge': 267, 'toxic_sludge': 266, 'mount_food': 269,
    'pet_food': 268, 'sigil_dust': 270, 'sigil': 317, 'exp': 261, 'prize': 305, 'heart': 51,
}
HEROES = {'gil': 'Gil', 'marinska': 'Marinska', 'tornado_werewolf': 'Tornadowerewolf', 'crocagator': 'Crocagator', 'shiva': 'shiva'}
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
    jobs += [(cut, files[n], (208, 208), f'items/{i}', 84) for i, n in ITEMS.items()]
    jobs += [(zone, name) for name in ZONES]
    only = sys.argv[1:]
    if only:
        jobs = [job for job in jobs if any(str(part).split('/')[-1] in only for part in job[1:])]
    with ThreadPoolExecutor(6) as pool:
        total = sum(pool.map(lambda job: job[0](*job[1:]), jobs))
    print(f'{len(jobs)} made, {total / 1e6:.2f} MB, in {TO}')


main()
