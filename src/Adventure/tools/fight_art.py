"""
Makes what is behind every fight: public/images/adventure/world/fight-a.webp, -b and -c, the friend's own pictures of the Poison Swamp, the Deep Woods and
the Toxic Bog, and fight-map.png beside them. That says for all three, one above the other, where there is water (red) and where smoke (green), so that those
two can move a little while everything else stands still. The shapes are drawn by hand on the 1672 by 941 of his pictures, and his colours say the rest.
Needs Python with Pillow, NumPy and OpenCV, and roll20-art.local/backdrops. Run it at the top of the repo:

    python src/Adventure/tools/fight_art.py
"""

import os

import cv2
import numpy as np
from PIL import Image

FROM = 'roll20-art.local/backdrops'
TO = 'public/images/adventure/world'
W, H = 1672, 941
SMALL = (418, 235)

# Which picture, where its water can be, and where its smoke.
ZONES = {
    'a': ('swamp', [[(300, 520), (640, 500), (900, 486), (1420, 484), (1480, 600), (1330, 690), (1010, 752), (600, 752), (330, 700)], [(880, 860), (1130, 860), (1130, 915), (880, 915)], [(1080, 805), (1300, 805), (1300, 845), (1080, 845)]],
          []),
    'b': ('woods', [], []),
    'c': ('bog', [[(400, 520), (700, 494), (1100, 486), (1400, 500), (1330, 610), (1010, 752), (440, 756), (560, 690), (430, 610)], [(980, 800), (1420, 780), (1300, 870), (980, 880)]],
          [[(100, 10), (400, 10), (400, 330), (190, 330)], [(815, 225), (1080, 225), (1080, 425), (815, 425)], [(460, 325), (650, 325), (650, 440), (460, 440)], [(1380, 210), (1640, 210), (1640, 440), (1440, 440)]]),
}


def inside(shapes, soft):
    out = np.zeros((H, W), np.float32)
    if shapes:
        cv2.fillPoly(out, [np.array(shape, np.int32) for shape in shapes], 1.0)
    return cv2.GaussianBlur(out, (0, 0), soft)


def main():
    maps = []
    for zone, (name, water, smoke) in ZONES.items():
        picture = Image.open(f'{FROM}/{name}.png').convert('RGB')
        assert picture.size == (W, H), picture.size
        picture.save(f'{TO}/fight-{zone}.webp', quality=82, method=6)
        r, g, b = (np.asarray(picture).astype(np.float32)[..., i] for i in range(3))
        # His water is yellow-green, or violet. Banks, roots and leaves in front of it are not, and stand still.
        if zone == 'a':
            is_water = np.clip((g - b - 60) / 50, 0, 1) * np.clip((g - r + 10) / 30, 0, 1)
        else:
            is_water = np.clip((np.minimum(r, b) - g - 22) / 30, 0, 1)
        wet = inside(water, 9) * cv2.GaussianBlur(is_water, (0, 0), 5)
        # Smoke is more violet than the haze behind it.
        hazy = inside(smoke, 14) * cv2.GaussianBlur(np.clip((np.minimum(r, b) - g - 34) / 40, 0, 1), (0, 0), 8)
        maps.append(np.dstack([wet, hazy, np.zeros_like(wet)]))
        print(f'fight-{zone}.webp', os.path.getsize(f'{TO}/fight-{zone}.webp') // 1024, 'KB')
    small = np.vstack([cv2.resize(one, SMALL, interpolation=cv2.INTER_AREA) for one in maps])
    Image.fromarray(np.clip(small * 255, 0, 255).astype(np.uint8)).save(f'{TO}/fight-map.png', optimize=True)
    print('fight-map.png', os.path.getsize(f'{TO}/fight-map.png') // 1024, 'KB')


main()
