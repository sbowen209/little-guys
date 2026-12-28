"""
Makes the cave where every fight happens: public/images/adventure/world/cave.webp, the friend's own painted scene, and
cave-map.png, which says of every spot how near it is (red), whether it is dark water (green), and whether it glows by itself
(blue). With that the painting can move in depth without being cut into pieces. The shapes are drawn by hand, on the 1600 by 900
of the painting. Needs Python with Pillow, NumPy and OpenCV, and roll20-art.local. Run it at the top of the repo:

    python src/Adventure/tools/cave_art.py
"""

import os

import cv2
import numpy as np
from PIL import Image

FROM = 'roll20-art.local/terrain/271.png'
TO = 'public/images/adventure/world'
W, H = 1600, 900
SMALL = (640, 360)

# How near things are, from the back of the cave to the pools in front. Later ones lie over earlier ones.
NEAR = [
    (0.10, [(0, 0), (W, 0), (W, H), (0, H)]),
    (0.30, [(0, 0), (520, 0), (500, 160), (400, 220), (390, 420), (330, 470), (0, 470)]),                # the wall on the left
    (0.30, [(900, 0), (W, 0), (W, 470), (1080, 470), (1100, 330), (980, 200)]),                          # and on the right
    (0.24, [(640, 100), (870, 90), (990, 230), (980, 330), (860, 360), (800, 520), (560, 520), (650, 300)]),  # crystal and tree
    (0.36, [(0, 470), (400, 440), (600, 500), (900, 510), (1050, 440), (W, 440), (W, H), (0, H)]),       # the village
    (0.50, [(0, 580), (420, 560), (640, 600), (700, 640), (880, 640), (1160, 590), (W, 560), (W, H), (0, H)]),
    (0.66, [(0, 660), (440, 640), (560, 700), (610, 800), (600, H), (0, H)]),                            # the left bank
    (0.66, [(900, 690), (1160, 670), (W, 640), (W, H), (1010, H), (1000, 800)]),                         # the right bank
    (0.62, [(690, 650), (860, 650), (1010, 800), (1010, H), (640, H), (610, 760)]),                      # the water between them
    (0.94, [(0, 760), (250, 800), (610, 790), (670, 820), (640, H), (0, H)]),                            # the landing stage
    (0.94, [(1010, 720), (1050, 705), (1140, 790), (1190, 690), (1380, 650), (1545, 680), (W, 760), (W, H), (1030, H)]),  # boat and pools
]
WATER = [[(700, 645), (850, 645), (880, 690), (940, 740), (1010, 790), (1030, 850), (1060, H), (655, H), (665, 830), (615, 790), (612, 730), (650, 690)],
         [(1200, 690), (1300, 700), (1345, 740), (1500, 735), (1470, 800), (1240, 790)], [(1350, 665), (1510, 670), (1530, 700), (1380, 715)]]


def main():
    painting = Image.open(FROM).convert('RGB').resize((W, H), Image.LANCZOS)
    painting = painting.crop((2, 2, W - 2, H - 6)).resize((W, H), Image.LANCZOS)     # it has a thin line round it
    painting.save(f'{TO}/cave.webp', quality=80, method=6)

    depth = np.zeros((H, W), np.float32)
    for near, shape in NEAR:
        layer = np.zeros((H, W), np.float32)
        cv2.fillPoly(layer, [np.array(shape, np.int32)], 1.0)
        layer = cv2.GaussianBlur(layer, (0, 0), 17)
        depth = depth * (1 - layer) + near * layer
    # Within a layer, what stands lower is nearer.
    depth += np.linspace(-.04, .05, H)[:, None]

    water = np.zeros((H, W), np.float32)
    cv2.fillPoly(water, [np.array(shape, np.int32) for shape in WATER], 1.0)
    water = cv2.GaussianBlur(water, (0, 0), 7)

    a = np.asarray(painting).astype(np.float32)
    bright = a.max(-1)
    glow = np.clip((bright - 168) / 66, 0, 1)
    # Bright stone in the light is not a lamp, but the lamps are blue-green, the windows yellow and the crystals white.
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lamp = np.clip((np.minimum(g, b) - r - 50) / 60, 0, 1) * np.clip((bright - 110) / 60, 0, 1)
    glow = np.maximum(glow * (1 - water), lamp)
    glow = np.maximum(cv2.GaussianBlur(glow, (0, 0), 2), cv2.GaussianBlur(glow, (0, 0), 9) * .8)

    out = np.dstack([depth, water, glow])
    out = cv2.resize(out, SMALL, interpolation=cv2.INTER_AREA)
    Image.fromarray(np.clip(out * 255, 0, 255).astype(np.uint8)).save(f'{TO}/cave-map.png', optimize=True)
    for name in ('cave.webp', 'cave-map.png'):
        print(name, os.path.getsize(f'{TO}/{name}') // 1024, 'KB')


main()
