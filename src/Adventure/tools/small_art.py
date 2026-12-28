"""
Makes the pictures in public/images/adventure from the full-size art, which is only on the owner's computer
(roll20-art.local, not in the repo). Numbers are those of its index.csv. Empty edges are cut off.
Needs Python with Pillow. Run it at the top of the repo:

    python src/Adventure/tools/small_art.py            all of them, about 20 seconds
    python src/Adventure/tools/small_art.py heart 1A   only those
"""

import csv
import os
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

FROM = 'roll20-art.local'
TO = 'public/images/adventure'

ENEMIES = {
    'bog_bug': 166, 'bramble_hound': 71, 'corpse_flower': 70, 'minor_entropy': 120, 'kalvadi_raider': 58, 'poacher': 61, 'hydra': 161,
    'mire_man': 160, 'mantis': 167, 'bramble_thrasher': 94, 'viralmander': 164, 'sars_strand': 157, 'bramble_terrorhound': 162,
    'scourge_strand': 158, 'devastation_strand': 159, 'entropy_elemental': 119, 'plaguespreader': 153, 'corpsepile_flower': 191,
    'chaos_entropy': 121, 'veggiesaur': 68,
}
BADGES = {'fight': 228, 'explore': 229, 'treasure': 227, 'clear': 231, 'full': 230}
ITEMS = {
    'part_small': 223, 'part_medium': 225, 'part_large': 224, 'motes': 72, 'delc': 22, 'red_flower': 63, 'blue_flower': 64, 'green_flower': 65,
    'yellow_flower': 66, 'black_flower': 101, 'bramble_bush': 155, 'poison_sludge': 267, 'toxic_sludge': 266, 'mount_food': 269,
    'pet_food': 268, 'sigil_dust': 270, 'sigil': 252, 'exp': 261, 'prize': 305, 'heart': 51,
}
# What the scenery is dressed with: scenery.js says where.
PROPS = {
    'bog_tree': 47, 'bramble': 155, 'fern_green': 146, 'fern_purple': 145, 'aloe': 144, 'crystal_bud': 147, 'petal_beast': 150, 'bush': 55, 'thistle': 324,
    'lotus': 326, 'dark_rose': 327, 'pool_purple': 266, 'pool_green': 267, 'altar': 22,
}
HEROES = {'gil': 'Gil', 'marinska': 'Marinska', 'tornado_werewolf': 'Tornadowerewolf', 'crocagator': 'Crocagator', 'shiva': 'shiva'}
ZONES = ['start', 'goal'] + [f'{level}{zone}' for level in range(1, 6) for zone in 'ABC']


def save(image, name, quality):
    path = f'{TO}/{name}.webp'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    image.save(path, quality=quality, method=6)
    return os.path.getsize(path)


def cut(file, size, name, quality=84):
    image = Image.open(file).convert('RGBA')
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
    jobs += [(cut, files[n], (260, 260), f'badges/{i}', 88) for i, n in BADGES.items()]
    jobs += [(cut, files[n], (112, 112), f'items/{i}', 86) for i, n in ITEMS.items()]
    jobs += [(cut, files[n], (460, 460), f'props/{i}', 82) for i, n in PROPS.items()]
    jobs += [(zone, name) for name in ZONES]
    only = sys.argv[1:]
    if only:
        jobs = [job for job in jobs if any(str(part).split('/')[-1] in only for part in job[1:])]
    with ThreadPoolExecutor(6) as pool:
        total = sum(pool.map(lambda job: job[0](*job[1:]), jobs))
    print(f'{len(jobs)} made, {total / 1e6:.2f} MB, in {TO}')


main()
