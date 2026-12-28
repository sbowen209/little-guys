"""
Makes the pieces the living map is built from, and where they lie: public/images/adventure/world and src/Adventure/data/maps.js.
From the full-size art and _layout/zones.json in roll20-art.local, which is only on the owner's computer. Needs Python with
Pillow, NumPy and OpenCV. Run it at the top of the repo, about 20 seconds:

    python src/Adventure/tools/world_art.py

  pieces.webp   every tree, plant and stone of his maps on one sheet. Shadows of trees are pieces of their own, so they can lie still
  tokens.webp   everyone you can meet, small, for beside the zones
  grass, water  his two grounds, made to repeat without a seam
  shores.png    for each zone with water: how far every spot is from the shore. 128 is the shore itself, more is water
"""

import csv
import json
import os

import cv2
import numpy as np
from PIL import Image

FROM = 'roll20-art.local'
TO = 'public/images/adventure/world'
DATA = 'src/Adventure/data/maps.js'

# name: number, width on the sheet
PIECES = {
    'tree_dark': (148, 400), 'tree_light': (143, 400), 'bramble': (155, 560), 'fern_green': (146, 190), 'fern_violet': (145, 190), 'aloe': (9, 250),
    'thistle': (144, 230), 'bud': (147, 260), 'beast': (150, 320), 'smoke': (18, 260), 'mist': (12, 400), 'roots': (7, 400), 'wall': (10, 580),
    'paving': (11, 210), 'waterfall': (40, 300), 'cliff': (47, 380), 'bell': (325, 150), 'lotus': (326, 170), 'rose': (327, 150), 'altar': (22, 330), 'fish': (26, 460),
}
TREES = ('tree_dark', 'tree_light')
WATER, GRASS = 5, 172
PLATES = (149, 151, 152, 156, 169, 171, 173, 219, 220, 221, 222)
TOKENS = {
    'bog_bug': 166, 'bramble_hound': 71, 'corpse_flower': 70, 'minor_entropy': 120, 'kalvadi_raider': 58, 'poacher': 61, 'hydra': 161,
    'mire_man': 160, 'mantis': 167, 'bramble_thrasher': 94, 'viralmander': 164, 'sars_strand': 157, 'bramble_terrorhound': 162,
    'scourge_strand': 158, 'devastation_strand': 159, 'entropy_elemental': 119, 'plaguespreader': 153, 'corpsepile_flower': 191,
    'chaos_entropy': 121, 'veggiesaur': 68,
}
GAP = 6             # Between pieces on a sheet, so that small copies do not run into each other.
SHORE = (352, 248)  # One zone on shores.png.
REACH = 40          # How far from the shore it still counts, in the measure of the map: a zone is 700 by 490.


def bigger(image):
    """Twice the size for a picture made of dots: corners are rounded off, and nothing gets blurred (Scale2x, which looks at like colours)."""
    a = np.pad(np.asarray(image).astype(np.int32), ((1, 1), (1, 1), (0, 0)), 'edge')
    p, up, down, left, right = a[1:-1, 1:-1], a[:-2, 1:-1], a[2:, 1:-1], a[1:-1, :-2], a[1:-1, 2:]
    like = lambda x, y: np.abs(x - y).sum(-1, keepdims=True) < 26
    out = np.repeat(np.repeat(p, 2, 0), 2, 1)
    out[0::2, 0::2] = np.where(like(left, up) & ~like(left, down) & ~like(up, right), (left + up) // 2, p)
    out[0::2, 1::2] = np.where(like(up, right) & ~like(up, left) & ~like(right, down), (up + right) // 2, p)
    out[1::2, 0::2] = np.where(like(down, left) & ~like(down, right) & ~like(left, up), (down + left) // 2, p)
    out[1::2, 1::2] = np.where(like(right, down) & ~like(right, up) & ~like(down, left), (right + down) // 2, p)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA')


def solid(image):
    """Edges in the colour of what is inside them: many of the pictures were cut from white, and keep a pale line."""
    a = np.asarray(image.convert('RGBA')).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3:] / 255
    core = cv2.erode((alpha[..., 0] > .97).astype(np.float32), np.ones((3, 3)))[..., None]
    near = lambda r: (cv2.GaussianBlur(rgb * core, (0, 0), r), cv2.GaussianBlur(core, (0, 0), r)[..., None])
    (c1, w1), (c2, w2) = near(1.6), near(9)
    around = np.where(w1 > .02, c1 / np.maximum(w1, 1e-4), np.where(w2 > 1e-3, c2 / np.maximum(w2, 1e-4), rgb))
    rgb = rgb * core + around * (1 - core)
    return Image.fromarray(np.clip(np.dstack([rgb, a[..., 3]]), 0, 255).astype(np.uint8), 'RGBA')


def tree(image, width):
    """His tree in two: the tree, and the shadow it throws."""
    a = np.asarray(image).astype(np.float32)
    dark = (a[..., :3].sum(-1) < 12) & (a[..., 3] < 200)
    crown = a.copy()
    crown[dark, 3] = 0
    big = bigger(bigger(Image.fromarray(crown.astype(np.uint8), 'RGBA')))
    big = big.resize((width, width), Image.LANCZOS)
    b = np.asarray(big).astype(np.float32)
    # A little life back in the leaves: light and dark of the crown itself, once more at half the size.
    light = b[..., :3].mean(-1)
    fine = light - cv2.GaussianBlur(light, (0, 0), 3)
    half = cv2.resize(fine, (width // 2, width // 2), interpolation=cv2.INTER_AREA)
    half = np.tile(half, (2, 2))[:width, :width]
    is_leaf = (b[..., 1] > b[..., 0] * 1.05)[..., None]
    b[..., :3] += half[..., None] * .55 * is_leaf
    shade = np.zeros(a.shape[:2], np.float32)
    shade[a[..., 3] > 10] = 1
    shade[: int(a.shape[0] * .60)] = 0
    grown = cv2.morphologyEx(shade, cv2.MORPH_CLOSE, np.ones((9, 9)))
    grown = cv2.resize(grown, (width, width), interpolation=cv2.INTER_CUBIC)
    grown = np.clip((cv2.GaussianBlur(grown, (0, 0), 2.2) - .5) * 3 + .5, 0, 1)
    shadow = np.zeros((width, width, 4), np.float32)
    shadow[..., 3] = grown * 255
    return solid(Image.fromarray(np.clip(b, 0, 255).astype(np.uint8), 'RGBA')), Image.fromarray(shadow.astype(np.uint8), 'RGBA')


def sheet(pictures, name, width, quality):
    """All of them on one picture, in rows, the tallest first. Returns where each one is."""
    at, x, y, row = {}, GAP, GAP, 0
    for key, image in sorted(pictures.items(), key=lambda item: -item[1].height):
        if x + image.width + GAP > width:
            x, y, row = GAP, y + row + GAP, 0
        at[key] = (x, y, image.width, image.height)
        x, row = x + image.width + GAP, max(row, image.height)
    height = int(np.ceil((y + row + GAP) / 4) * 4)
    out = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    for key, image in pictures.items():
        out.paste(image, at[key][:2])
    out.save(f'{TO}/{name}.webp', quality=quality, method=6, exact=True)
    print(name, out.size, os.path.getsize(f'{TO}/{name}.webp') // 1024, 'KB')
    return out.size, at


def endless(image, size, lap):
    """A picture that repeats without a seam."""
    a = np.asarray(image.convert('RGB').resize((size + lap, size + lap), Image.LANCZOS)).astype(np.float32)
    t = np.linspace(0, 1, lap)
    t = (t * t * (3 - 2 * t))[None, :, None]
    # The square root keeps grass as sharp in the overlap as next to it.
    mean = a.mean((0, 1))
    a -= mean
    a[:, :lap] = a[:, :lap] * np.sqrt(t) + a[:, size:] * np.sqrt(1 - t)
    a[:lap] = a[:lap] * np.sqrt(t).transpose(1, 0, 2) + a[size:] * np.sqrt(1 - t).transpose(1, 0, 2)
    return Image.fromarray(np.clip(a[:size, :size] + mean, 0, 255).astype(np.uint8))


def shore(path):
    alpha = np.asarray(Image.open(path).convert('RGBA'))[..., 3]
    hole = (alpha < 128).astype(np.uint8)
    # Water that runs off the edge of the zone goes on past it.
    pad = 60
    hole = np.pad(hole, pad, 'edge')
    far = cv2.distanceTransform(hole, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - hole, cv2.DIST_L2, 5)
    far = far[pad:-pad, pad:-pad] * 700 / alpha.shape[1]
    far = cv2.resize(far, SHORE, interpolation=cv2.INTER_AREA)
    return np.clip(128 + far / REACH * 127, 0, 255).astype(np.uint8)


def main():
    os.makedirs(TO, exist_ok=True)
    with open(f'{FROM}/index.csv', encoding='utf-8') as listing:
        files = {int(row['number']): row['file'] for row in csv.DictReader(listing)}
    names = {files[n]: key for key, (n, _) in PIECES.items()}

    pictures = {}
    for key, (number, width) in PIECES.items():
        image = Image.open(f'{FROM}/{files[number]}').convert('RGBA')
        if key in TREES:
            pictures[key], pictures['tree_shadow'] = tree(image, width)
            continue
        if key == 'altar':
            image = bigger(image)
        image = image.resize((width, round(width * image.height / image.width)), Image.LANCZOS)
        pictures[key] = image if key in ('smoke', 'mist') else solid(image)
    size, where = sheet(pictures, 'pieces', 2048, 84)

    small = {}
    for key, number in TOKENS.items():
        image = Image.open(f'{FROM}/{files[number]}').convert('RGBA')
        image = image.crop(image.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
        image.thumbnail((190, 190), Image.LANCZOS)
        small[key] = solid(image)
    token_size, tokens = sheet(small, 'tokens', 1024, 84)

    grass = Image.open(f'{FROM}/{files[GRASS]}').convert('RGB').crop((300, 200, 1484, 1384))
    endless(grass, 1024, 160).save(f'{TO}/grass.webp', quality=72, method=6)
    water = Image.open(f'{FROM}/{files[WATER]}').convert('RGB')
    endless(water, 512, 128).save(f'{TO}/water.webp', quality=86, method=6)

    with open(f'{FROM}/_layout/zones.json', encoding='utf-8') as layout:
        zones = json.load(layout)
    plates = [files[n] for n in PLATES]
    cells = Image.new('L', (SHORE[0] * 4, SHORE[1] * 3))
    for i, path in enumerate(plates):
        cells.paste(Image.fromarray(shore(f'{FROM}/{path}')), (i % 4 * SHORE[0], i // 4 * SHORE[1]))
    cells.save(f'{TO}/shores.png', optimize=True)
    for file in ('grass.webp', 'water.webp', 'shores.png'):
        print(file, os.path.getsize(f'{TO}/{file}') // 1024, 'KB')

    kinds, lines = list(PIECES), []
    for zone in sorted(zones, key=lambda z: ('start', *'12345', 'goal').index(z if len(z) > 2 else z[0]) * 10 + ord(z[-1])):
        cell, out = -1, []
        for piece in zones[zone]:
            if piece['file'] in plates:
                cell = plates.index(piece['file'])
            elif piece['file'] in names:
                key = names[piece['file']]
                out.append(f"[{kinds.index(key)},{piece['x']},{piece['y']},{piece['w']},{piece['h']}{',1' if piece['flipX'] else ''}]")
        lines.append(f"  '{zone}': {{ shore: {cell}, pieces: [{','.join(out)}] }},")
    spots = lambda at: ', '.join(f'{key}: [{x}, {y}, {w}, {h}]' for key, (x, y, w, h) in at.items())
    with open(DATA, 'w', encoding='utf-8', newline='\n') as out:
        out.write('\n'.join([
            '/** Made by tools/world_art.py from the friend\'s own maps: do not edit by hand. What lies where in all 17 places, from the bottom up.',
            ' *  A zone is 700 by 490. A piece is [kind, x, y, width, height, turned round?], with x and y in its middle. `shore` is its cell on shores.png, 4 in a row. */',
            '', f'export const KINDS_OF_PIECE = [{", ".join(repr(kind) for kind in kinds)}];', '',
            f'export const PIECES_SHEET = {{ width: {size[0]}, height: {size[1]}, at: {{ {spots(where)} }} }};',
            f'export const TOKENS_SHEET = {{ width: {token_size[0]}, height: {token_size[1]}, at: {{ {spots(tokens)} }} }};', '',
            f'export const SHORE_REACH = {REACH};', '', 'export const MAPS = {', *lines, '};', '']))
    print(DATA, os.path.getsize(DATA) // 1024, 'KB')


main()
