"""
Makes the pictures of the show in public/images/adventure/show: the bush an enemy hides behind, the treasure map that unfolds, the
chest in two pieces so that it can open, what a lost Heart leaves behind, the skull and crossbones, and the tent with its fire. They are made from the friend's own
pieces (roll20-art.local, only on the owner's computer) wherever he has one: bush 55, chest 311, sand 217, bone 223, fire 281, wood 56, heart 51.
The skull, the canvas of the tent and the ink on the map are drawn. Needs Python with Pillow, NumPy and OpenCV. At the top of the repo:

    python src/Adventure/tools/show_art.py            all of them, a few seconds
    python src/Adventure/tools/show_art.py skull      only what has that word in its name
"""

import csv
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FROM = 'roll20-art.local'
TO = 'public/images/adventure/show'


def files():
    with open(f'{FROM}/index.csv', encoding='utf-8') as sheet:
        return {int(row['number']): f"{FROM}/{row['file']}" for row in csv.DictReader(sheet)}


FILES = files() if os.path.exists(f'{FROM}/index.csv') else {}
piece = lambda n: Image.open(FILES[n]).convert('RGBA')
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def save(image, name, quality=84):
    os.makedirs(TO, exist_ok=True)
    path = f'{TO}/{name}.webp'
    image.save(path, quality=quality, method=6)
    print(f'{name}: {image.size}, {os.path.getsize(path) // 1000} KB')


def trim(image, least=12):
    return image.crop(image.getchannel('A').point(lambda a: 255 if a > least else 0).getbbox())


def solid(image):
    """Edges in the colour of what is inside them: his pieces were cut from white, and keep a pale line in the dark."""
    a = np.asarray(image).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3] / 255
    core = cv2.erode((alpha > .97).astype(np.float32), np.ones((5, 5)))[..., None]
    around, weight = cv2.GaussianBlur(rgb * core, (0, 0), 3), cv2.GaussianBlur(core, (0, 0), 3)[..., None]
    out = np.where(core > 0, rgb, np.where(weight > .02, around / np.maximum(weight, 1e-4), rgb))
    return Image.fromarray(np.dstack([out, a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')


def tinted(image, dark, middle, light, much=1.0):
    """The same picture in other colours, by how light each spot is."""
    a = np.asarray(image).astype(np.float32)
    grey = (a[..., :3] @ np.array([.3, .55, .15], np.float32)) / 255
    inside = a[..., 3] > 128
    low, high = np.percentile(grey[inside], (2, 98))
    grey = np.clip((grey - low) / (high - low), 0, 1)
    ink = np.dstack([np.interp(grey, (0, .5, 1), [tone[i] for tone in (dark, middle, light)]) for i in range(3)])
    return Image.fromarray(np.dstack([ink * much + a[..., :3] * (1 - much), a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')


def carved(mask, high=26):
    """A flat shape as something round, lit from the upper left like everything else. `mask` from 0 to 1. Gives the light on it, about 0 to 1.4."""
    far = np.minimum(cv2.distanceTransform((mask > .5).astype(np.uint8), cv2.DIST_L2, 5), high)
    height = cv2.GaussianBlur(np.sqrt(np.clip(1 - (1 - far / high) ** 2, 0, 1)) * high, (0, 0), 2.2)
    dx, dy = cv2.Sobel(height, cv2.CV_32F, 1, 0, ksize=5) / 48, cv2.Sobel(height, cv2.CV_32F, 0, 1, ksize=5) / 48
    n = np.dstack([-dx, -dy, np.full_like(dx, .62)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    way = np.array([-.52, -.62, .60])
    return np.clip(n @ (way / np.linalg.norm(way)), 0, 1) * 1.15 + .16


# Poison is green, toxic is violet, and what is only a danger is bone.
TONES = {'skull_poison': ((10, 44, 6), (94, 176, 40), (226, 255, 150)), 'skull_toxic': ((38, 6, 66), (150, 74, 214), (240, 206, 255))}


def skull(name):
    n = 1000
    art = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    # His own bone. It is short and thick, so nothing of a crossed pair would show: each arm of the cross is one of its own, and starts behind the skull.
    bone = trim(solid(piece(223)))
    bone = bone.resize((430, int(430 * bone.height / bone.width)), Image.LANCZOS)
    for left in (True, False):
        for up in (True, False):
            one = bone.transpose(Image.FLIP_LEFT_RIGHT) if left == up else bone
            at = (20 if left else n - 20 - one.width, 180 if up else n - 20 - one.height)
            shade = Image.new('RGBA', (n, n), (0, 0, 0, 0))
            shade.paste((0, 0, 0, 200), (at[0], at[1] + 8), one.getchannel('A'))
            art.alpha_composite(shade.filter(ImageFilter.GaussianBlur(9)))
            art.alpha_composite(one, at)
    # The skull: a dome, cheeks and a jaw, and what is dark in it.
    head = Image.new('L', (n, n), 0)
    d = ImageDraw.Draw(head)
    d.ellipse((222, 60, 778, 590), fill=255)
    d.polygon([(250, 380), (750, 380), (716, 560), (668, 640), (332, 640), (284, 560)], fill=255)
    d.rounded_rectangle((348, 560, 652, 800), 56, fill=255)
    head = head.filter(ImageFilter.GaussianBlur(13)).point(lambda a: 255 if a > 128 else 0).filter(ImageFilter.GaussianBlur(2.2))
    holes = Image.new('L', (n, n), 0)
    d = ImageDraw.Draw(holes)
    for side in (-1, 1):
        d.polygon([(500 + side * x, y) for x, y in ((46, 418), (92, 344), (190, 320), (226, 392), (202, 478), (116, 506), (56, 476))], fill=255)
    d.polygon([(500, 498), (540, 584), (516, 600), (500, 580), (484, 600), (460, 584)], fill=255)
    for i in range(-2, 3):
        d.rounded_rectangle((500 + i * 54 - 6, 664, 500 + i * 54 + 6, 806), 6, fill=255)
    d.rounded_rectangle((362, 716, 638, 730), 7, fill=255)
    holes = holes.filter(ImageFilter.GaussianBlur(9)).point(lambda a: 255 if a > 128 else 0).filter(ImageFilter.GaussianBlur(2))
    h, o = np.asarray(head).astype(np.float32) / 255, np.asarray(holes).astype(np.float32) / 255
    rng = np.random.default_rng(3)
    grain = cv2.resize(rng.random((60, 60)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC) - .5
    light = carved(h * (1 - o), 60) * (1 + .14 * grain)
    rgb = np.dstack([light * c for c in (236, 214, 170)])
    # Down in the sockets it is dark, darkest under their upper edge.
    deep = o[..., None]
    rgb = rgb * (1 - deep) + np.array((16, 9, 5)) * deep
    line = np.clip(cv2.dilate(h, np.ones((13, 13))) - h, 0, 1)
    face = Image.fromarray(np.dstack([rgb * (1 - line[..., None]), np.maximum(h, cv2.GaussianBlur(cv2.dilate(h, np.ones((11, 11))), (0, 0), 1.5)) * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    face = trim(face).resize((560, 741), Image.LANCZOS)
    shade = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    shade.paste((0, 0, 0, 235), (220, 96), face.getchannel('A'))
    art.alpha_composite(shade.filter(ImageFilter.GaussianBlur(20)))
    art.alpha_composite(face, (220, 76))
    art = trim(tinted(art, *TONES[name], .86))
    art.thumbnail((300, 300), Image.LANCZOS)
    save(art, name)


def camp(name):
    """A tent of old canvas under his trees, and his fire in front of it."""
    n = 1000
    art = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    rng = np.random.default_rng(5)
    cloth = cv2.resize(rng.random((120, 34)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC) * .5 + cv2.resize(rng.random((9, 14)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC) * .5
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)

    def panel(points, light, color, folds):
        mask = Image.new('L', (n, n), 0)
        ImageDraw.Draw(mask).polygon(points, fill=255)
        m = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
        tone = light(x, y) * (.80 + .34 * cloth) * (1 + folds * np.sin(x * .045 + y * .012))
        art.alpha_composite(Image.fromarray(np.dstack([*(tone * c for c in color), m * 255]).clip(0, 255).astype(np.uint8), 'RGBA'))

    canvas = (226, 190, 128)
    # The long side, the front with its opening, and the flap that is folded back.
    panel([(372, 128), (770, 214), (948, 700), (600, 806)], lambda x, y: .52 + .25 * (1 - (y - 120) / 700), canvas, .07)
    panel([(372, 128), (600, 806), (92, 776)], lambda x, y: .80 + .30 * (1 - (y - 120) / 700), canvas, .05)
    panel([(372, 214), (468, 792), (262, 784)], lambda x, y: .10 + .16 * (y - 214) / 580, (190, 110, 50), 0)
    panel([(372, 206), (262, 784), (176, 774), (322, 300)], lambda x, y: 1.0 - .2 * (y - 200) / 600, canvas, .09)
    d = ImageDraw.Draw(art)
    for a, b, wide in (((372, 128), (770, 214), 15), ((372, 128), (92, 776), 13), ((372, 128), (600, 806), 13), ((600, 806), (948, 700), 12), ((770, 214), (948, 700), 11)):
        d.line([a, b], fill=(58, 32, 14, 255), width=wide)
        d.line([(a[0] - 2, a[1] - 3), (b[0] - 2, b[1] - 3)], fill=(150, 98, 48, 255), width=max(2, wide // 3))
    d.line([(372, 150), (366, 70)], fill=(58, 32, 14, 255), width=18)
    d.line([(770, 230), (776, 158)], fill=(58, 32, 14, 255), width=16)
    # Logs from his wood, and his fire on them.
    wood = Image.open(FILES[56]).convert('RGBA').rotate(90).crop((40, 40, 470, 112)).resize((360, 62), Image.LANCZOS)
    for turn in (16, -16):
        log = Image.new('RGBA', (360, 62), (0, 0, 0, 0))
        round_ = Image.new('L', (360, 62), 0)
        ImageDraw.Draw(round_).rounded_rectangle((2, 2, 357, 59), 26, fill=255)
        shade = np.asarray(wood).astype(np.float32)
        shade[..., :3] *= (1.35 - 1.1 * np.abs(np.linspace(-.35, 1, 62)))[:, None, None]
        log.paste(Image.fromarray(shade.clip(0, 255).astype(np.uint8), 'RGBA'), (0, 0), round_)
        log = log.rotate(turn, Image.BICUBIC, expand=True)
        art.alpha_composite(log, (690 - log.width // 2, 880 - log.height // 2))
    glow = np.exp(-(((x - 690) / 330) ** 2 + ((y - 760) / 270) ** 2) * 1.6)
    lit = np.asarray(art).astype(np.float32)
    lit[..., :3] += glow[..., None] * np.array((120, 62, 10)) * (lit[..., 3:] / 255)
    art = Image.fromarray(lit.clip(0, 255).astype(np.uint8), 'RGBA')
    fire = trim(solid(piece(281)))
    fire = fire.resize((330, int(330 * fire.height / fire.width)), Image.LANCZOS)
    art.alpha_composite(fire, (690 - 165, 890 - fire.height))
    art = trim(art)
    art.thumbnail((300, 300), Image.LANCZOS)
    save(art, name)


def bush(name):
    """His bush, larger and darker, with a second and a third one behind it, so that a whole creature fits behind."""
    one = trim(solid(piece(55)))
    one = one.resize((one.width * 2, one.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 70, 2))
    front = tinted(one, (4, 24, 10), (34, 104, 26), (150, 214, 78), .80)
    back = tinted(one, (2, 14, 10), (16, 62, 22), (70, 138, 50), .9)
    art = Image.new('RGBA', (1560, 1100), (0, 0, 0, 0))
    for picture, (x, y), flip, much in ((back, (300, 40), True, .86), (back, (60, 150), False, .84), (back, (480, 170), True, .84), (front, (140, 262), False, 1)):
        put = picture.transpose(Image.FLIP_LEFT_RIGHT) if flip else picture
        put = put.resize((int(put.width * much), int(put.height * much)), Image.LANCZOS)
        shade = Image.new('RGBA', put.size, (0, 0, 0, 0))
        shade.putalpha(put.getchannel('A').filter(ImageFilter.GaussianBlur(14)).point(lambda a: int(a * .6)))
        art.alpha_composite(shade, (max(0, x - 6), max(0, y - 14)))
        art.alpha_composite(put, (x, y))
    art = trim(art)
    art.thumbnail((960, 720), Image.LANCZOS)
    save(art, name, 80)


def chest(name):
    """His chest, cut where the lid lies on it. Both pieces have the same frame, so the lid can be lifted off."""
    whole = trim(solid(piece(311)))
    w, h = whole.size
    # The seam under the band of the lid, from the left end to the corner and on to the right, in parts of the picture.
    seam = [(0, .452), (.225, .566), (.29, .560), (1, .438)]
    lid = Image.new('L', (w, h), 0)
    ImageDraw.Draw(lid).polygon([(0, 0), (w, 0)] + [(int(x * w), int(y * h)) for x, y in reversed(seam)], fill=255)
    # The lock hangs from the lid and goes with it.
    ImageDraw.Draw(lid).polygon([(int(x * w), int(y * h)) for x, y in ((.512, .42), (.522, .60), (.560, .69), (.622, .752), (.684, .69), (.724, .60), (.736, .42))], fill=255)
    lid = lid.filter(ImageFilter.GaussianBlur(1.5))
    alpha = whole.getchannel('A')
    top = whole.copy()
    top.putalpha(Image.fromarray((np.asarray(alpha).astype(np.float32) * np.asarray(lid) / 255).astype(np.uint8)))
    under = np.asarray(whole).astype(np.float32).copy()
    keep = np.asarray(alpha).astype(np.float32) * (1 - np.asarray(lid).astype(np.float32) / 255)
    base = Image.fromarray(np.dstack([under[..., :3], keep]).clip(0, 255).astype(np.uint8), 'RGBA')
    # Where the lock was there is wood, taken from beside it.
    hole = Image.new('L', (w, h), 0)
    ImageDraw.Draw(hole).ellipse((int(.495 * w), int(.30 * h), int(.745 * w), int(.785 * h)), fill=255)
    below = Image.new('L', (w, h), 0)
    ImageDraw.Draw(below).polygon([(0, h), (w, h)] + [(int(x * w), int(y * h) - 2) for x, y in reversed(seam)], fill=255)
    patch = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    moved = whole.transform((w, h), Image.AFFINE, (1, 0, -.215 * w, 0, 1, .026 * h))
    patch.paste(moved, (0, 0), Image.fromarray((np.asarray(hole).astype(np.float32) * np.asarray(below) / 255).astype(np.uint8)))
    # The inside is full of light. While it is shut the lid lies on it.
    back = [(.985, .438), (.80, .335), (.055, .425), (.0, .452)]
    inside = Image.new('L', (w, h), 0)
    ImageDraw.Draw(inside).polygon([(int(x * w), int(y * h)) for x, y in seam + back], fill=255)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lit = np.exp(-(((xx / w - .47) / .36) ** 2 + ((yy / h - .455) / .085) ** 2))[..., None]
    gold = np.array((92, 40, 6), np.float32) * (1 - lit) + np.array((255, 226, 128), np.float32) * lit
    mouth = Image.fromarray(np.dstack([gold, np.asarray(inside).astype(np.float32)]).clip(0, 255).astype(np.uint8), 'RGBA')
    d = ImageDraw.Draw(mouth)
    d.line([(int(x * w), int(y * h)) for x, y in [(0, .452), (.055, .425), (.80, .335), (.985, .438)]], fill=(96, 62, 30, 255), width=12)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.alpha_composite(mouth)
    out.alpha_composite(patch)
    out.alpha_composite(base)
    for picture, end in ((out, 'base'), (top, 'lid')):
        picture = picture.resize((720, int(720 * h / w)), Image.LANCZOS)
        save(picture, f'{name}_{end}')


def socket(name):
    """What a Heart leaves behind: his crystal, dark and empty."""
    heart = trim(solid(piece(51))).resize((160, 160), Image.LANCZOS)
    a = np.asarray(heart).astype(np.float32)
    grey = (a[..., :3] @ np.array([.3, .55, .15], np.float32))[..., None]
    save(Image.fromarray(np.dstack([grey * .17 + np.array((9, 7, 6)), a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA'), name)


def treasure_map(name):
    """An old map on his sand, with nothing on it yet but a border, a rose and a few faint hills."""
    sand = np.asarray(piece(217)).astype(np.float32)
    # Its largest piece only: some crumbs lie beside it.
    count, labels, stats, _ = cv2.connectedComponentsWithStats((sand[..., 3] > 128).astype(np.uint8))
    label = 1 + stats[1:, cv2.CC_STAT_AREA].argmax()
    x, y, w, h = stats[label][:4]
    alpha = (labels == label).astype(np.float32)[y:y + h, x:x + w]
    grey = (sand[y:y + h, x:x + w, :3] @ np.array([.3, .55, .15], np.float32)) / 255
    size = (1600, 1010)
    alpha, grey = cv2.resize(alpha, size, interpolation=cv2.INTER_AREA), cv2.resize(grey, size, interpolation=cv2.INTER_AREA)
    rng = np.random.default_rng(12)
    noise = lambda n, m: cv2.resize(rng.random((n, m)).astype(np.float32), size, interpolation=cv2.INTER_CUBIC) - .5
    # Torn edges: finer than the sand has them.
    ragged = cv2.GaussianBlur(alpha, (0, 0), 12) + .30 * noise(60, 95) + .18 * noise(150, 240)
    alpha = smooth(.47, .53, np.where(cv2.erode(alpha, np.ones((51, 51))) > .5, 1, ragged))
    inside = cv2.distanceTransform((alpha > .5).astype(np.uint8), cv2.DIST_L2, 5)
    fibres = cv2.GaussianBlur(noise(505, 800), (0, 0), .8)
    stains = noise(7, 11) * .8 + noise(19, 30) * .5
    tone = .84 + (grey - grey.mean()) * .55 + .10 * stains + .16 * fibres
    # Burnt at the rim, and browned a good way in.
    tone *= .30 + .70 * smooth(0, 46, inside + 22 * noise(40, 62)) * (.74 + .26 * smooth(20, 230, inside))
    # Folded in three, and once across.
    yy, xx = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
    for at, line in ((size[0] / 3, xx), (size[0] * 2 / 3, xx), (size[1] / 2, yy)):
        off = line - at + 5 * noise(8, 8)
        tone *= 1 - .20 * np.exp(-(off / 5) ** 2) + .10 * np.exp(-((off - 9) / 7) ** 2)
    paper = np.dstack([tone * c for c in (232, 196, 136)])
    ink = Image.new('L', (size[0] * 2, size[1] * 2), 0)
    d = ImageDraw.Draw(ink)
    s = lambda *p: [(x * 2, y * 2) for x, y in p]
    d.rounded_rectangle([*s((92, 84))[0], *s((1508, 926))[0]], 40, outline=170, width=7)
    d.rounded_rectangle([*s((106, 98))[0], *s((1494, 912))[0]], 30, outline=120, width=3)
    # The rose in the lower right corner.
    cx, cy = 1394, 806
    for i in range(16):
        a, far = i * np.pi / 8, (78 if i % 4 == 0 else 50 if i % 2 == 0 else 28)
        tip, side = (cx + far * np.sin(a), cy - far * np.cos(a)), .085 * far + 3
        d.polygon(s(tip, (cx + side * np.cos(a), cy + side * np.sin(a)), (cx, cy)), fill=190)
        d.line(s(tip, (cx - side * np.cos(a), cy - side * np.sin(a)), (cx, cy)), fill=190, width=3)
    for r in (58, 63):
        d.ellipse([*s((cx - r, cy - r))[0], *s((cx + r, cy + r))[0]], outline=130, width=3)
    # Hills and firs along the edges, so that the middle stays free.
    for x, y, r in ((190, 840, 34), (238, 852, 26), (288, 846, 30), (1296, 172, 30), (1346, 160, 38), (1400, 176, 28), (180, 200, 26), (222, 190, 32)):
        d.arc([*s((x - r, y - r))[0], *s((x + r, y + r))[0]], 188, 352, fill=165, width=6)
        d.arc([*s((x - r * .45, y - r * .7))[0], *s((x + r * 1.2, y + r))[0]], 230, 300, fill=100, width=4)
    for x, y in ((342, 862), (366, 850), (150, 768), (172, 780), (1450, 230), (1430, 250), (268, 214), (160, 262)):
        for k in range(3):
            d.line(s((x - 5 - 3 * k, y - 22 + 9 * k), (x, y - 32 + 9 * k), (x + 5 + 3 * k, y - 22 + 9 * k)), fill=150, width=4)
        d.line(s((x, y - 30), (x, y + 4)), fill=150, width=3)
    lines = np.asarray(ink.resize(size, Image.LANCZOS)).astype(np.float32) / 255 * (.72 + .7 * noise(120, 190))
    lines = np.clip(lines, 0, 1)[..., None] * .8
    paper = paper * (1 - lines) + np.array((74, 34, 12)) * lines
    out = Image.fromarray(np.dstack([paper, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    save(out.resize((1360, 858), Image.LANCZOS), name, 80)
    # A phone held upright needs it the other way round. The rose and the hills lie on their side there, as on any map you turn.
    save(out.rotate(90, expand=True).resize((760, 1204), Image.LANCZOS), f'{name}_tall', 78)


JOBS = [(skull, 'skull_poison'), (skull, 'skull_toxic'), (camp, 'camp'), (bush, 'bush'), (chest, 'chest'), (treasure_map, 'map'), (socket, 'heart_gone')]


def main():
    if not FILES:
        sys.exit(f'{FROM} is not on this computer. The pictures in {TO} are made already.')
    for make, name in JOBS:
        if not sys.argv[1:] or any(word in name for word in sys.argv[1:]):
            make(name)


main()
