"""The pictures of the title screen, out of art the game already has: the swamp at night, the five heroes lit from behind by their tree, and Belle for The Farm.

    python src/Redux/tools/title_art.py [name ...]      all of them, or only those you name. Needs roll20-art.local, and writes public/images/redux/title
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
ART, PUBLIC = ROOT / 'roll20-art.local', ROOT / 'public/images'
OUT = PUBLIC / 'redux/title'


def mix(a, b, t):
    return a * (1 - t) + b * t


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def night():
    """The friend's swamp, dark but for where the tree stands, with the far trees out of focus and mist over the water."""
    im = Image.open(ART / 'backdrops/swamp.png').convert('RGB')
    soft = im.filter(ImageFilter.GaussianBlur(3.2))
    h, w = im.height, im.width
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w]).reshape(2, 1, 1)
    a = mix(np.asarray(soft, float), np.asarray(im, float), smooth(y, 0.66, 0.9)[..., None]) / 255
    a = mix(a, (a @ [0.3, 0.55, 0.15])[..., None], 0.62)
    a = a ** 1.45 * np.array([0.42, 0.74, 0.70])
    away = np.hypot((x - 0.5) * 1.5, (y - 0.34) * 1.05)
    a = a * (0.34 + 1.25 * np.exp(-(away / 0.42) ** 2))[..., None]
    a += np.exp(-(away / 0.30) ** 2)[..., None] * np.array([0.085, 0.10, 0.075])
    mist = np.exp(-((y - 0.60) / 0.085) ** 2) * np.exp(-((x - 0.5) / 0.42) ** 2)
    a = mix(a, np.array([0.34, 0.47, 0.42]), (mist * 0.30)[..., None])
    Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(OUT / 'night.webp', quality=86, method=4)


def unholed(im):
    """Fills what the cut-out lost inside a figure, such as the light on Belle's bell, with the light it was."""
    solid = im.getchannel('A').point(lambda v: 255 if v > 127 else 0)
    around = Image.new('L', (im.width + 2, im.height + 2), 0)
    around.paste(solid, (1, 1))
    ImageDraw.floodfill(around, (0, 0), 128)
    hole = around.crop((1, 1, im.width + 1, im.height + 1)).point(lambda v: 255 if v == 0 else 0)
    # Only small ones: the gap between an arm and a skirt is no mistake.
    large = hole.filter(ImageFilter.MinFilter(41)).filter(ImageFilter.MaxFilter(51))
    mask = Image.fromarray(np.where(np.asarray(large) > 0, 0, np.asarray(hole)).astype('uint8')).filter(ImageFilter.MaxFilter(3))
    return Image.composite(Image.new('RGBA', im.size, (226, 224, 220, 255)), im, mask)


def figure(name, source, high, rim=1.0, erode=1, cool=0.16, dark=0.50, fill=False):
    """Somebody in this light: pale gold on all that looks up at the tree, a little of the night in the colours, and darker towards the mist."""
    im = Image.open(source).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    im = unholed(im) if fill else im
    alpha = im.getchannel('A')
    for _ in range(erode):
        alpha = alpha.filter(ImageFilter.MinFilter(3))  # the pale line the cut-out left around them
    im.putalpha(alpha)
    im = im.resize((round(im.width * high / im.height), high), Image.LANCZOS)
    px = np.asarray(im, float) / 255
    rgb, al = px[..., :3], px[..., 3]
    s = high / 900
    below = Image.new('L', im.size)
    below.paste(im.getchannel('A'), (0, round(7 * s)))
    below = np.asarray(below.filter(ImageFilter.GaussianBlur(3 * s)), float) / 255
    y = (np.arange(high) / high)[:, None]
    lum = (rgb @ [0.3, 0.55, 0.15])[..., None]
    out = mix(rgb, lum * np.array([0.70, 1.0, 0.95]), cool) * mix(1.0, dark, smooth(y, 0.45, 1.0))[..., None]
    edge = np.clip(al - below, 0, 1) * mix(1.0, 0.25, smooth(y, 0.35, 0.85))
    out += (edge * 0.95 * rim)[..., None] * np.array([1.0, 0.90, 0.62])
    Image.fromarray((np.dstack([np.clip(out, 0, 1), al]) * 255).astype('uint8'), 'RGBA').save(OUT / f'{name}.webp', quality=86, method=4)


def tree():
    """The owner's own logo as it is, only large."""
    im = Image.open(ART / 'guild-hall/logo/darkstalkers-logo.png').convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    im.thumbnail((900, 900), Image.LANCZOS)
    im.save(OUT / 'tree.webp', quality=80, alpha_quality=80, method=4)


PICTURES = {
    'night': (night,),
    'tree': (tree,),
    'remielle': (figure, 'remielle', PUBLIC / 'heroes/remielle.webp', 680),
    'renekton': (figure, 'renekton', ART / 'heroes/174_Crocagator.png', 780, 1.0, 2),
    'marinska': (figure, 'marinska', ART / 'heroes/260_Marinska.png', 780, 0.7),
    'garou': (figure, 'garou', ART / 'heroes/165_TornadoWerewolf.png', 780, 1.0, 2),
    'shiva': (figure, 'shiva', ART / 'heroes/190_Shiva.png', 780, 0.8),
    'belle': (figure, 'belle', ART / 'characters/103.png', 1200, 0.8, 1, 0.10, 0.62, True),
}


def make(name):
    how, *rest = PICTURES[name]
    how(*rest)
    return f'{name} {(OUT / f"{name}.webp").stat().st_size // 1024} KB'


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with Pool(3) as pool:
        for line in pool.imap(make, sys.argv[1:] or list(PICTURES)):
            print(line)
