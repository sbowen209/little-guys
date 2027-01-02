"""Plum without Gil: the plain Buoffolaunt, in the purple of Plum's own picture. Both are the same drawing, so each shade of purple is read off where they overlap.

    python src/Racing/tools/plum_alone.py      writes public/images/mounts/Plum.webp. Run small-art.mjs after it
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

MOUNTS = Path(__file__).resolve().parents[3] / 'public/images/mounts'
#: How much larger the drawing is in the picture with Gil, and where it lies there. Found by laying the edges of both over each other.
SCALE, DOWN, RIGHT = 1.063, 72, 56
GREY = np.array([0.3, 0.55, 0.15])


def main():
    plain = np.asarray(Image.open(MOUNTS / 'Buoffolaunt.webp').convert('RGBA')).astype(float)
    ridden = Image.open(MOUNTS / 'Buoffolaunt_Gil.webp').convert('RGBA')
    ridden = np.asarray(ridden.resize((round(ridden.width / SCALE), round(ridden.height / SCALE)), Image.LANCZOS)).astype(float)
    there = np.zeros_like(plain)
    cut = ridden[DOWN:DOWN + plain.shape[0], RIGHT:RIGHT + plain.shape[1]]
    there[:cut.shape[0], :cut.shape[1]] = cut

    rgb, to = plain[..., :3], there[..., :3]
    light = rgb @ GREY
    strong = (rgb.max(-1) - rgb.min(-1)) / np.maximum(rgb.max(-1), 1)
    warm = rgb[..., 0] > rgb[..., 2]
    purple = (to[..., 2] > to[..., 0] * 1.02) & (to[..., 0] > to[..., 1] * 1.05)
    both = (plain[..., 3] > 250) & (there[..., 3] > 250) & purple
    pale = warm & (light > 150) & (strong > 0.10)
    body = warm & ~pale & (strong > 0.46)
    wool = warm & ~pale & ~body & (strong > 0.09)

    out = rgb.copy()
    for part, lowest in ((wool, 25), (body, 25), (pale & (strong < 0.42), 150), (pale & (strong >= 0.42), 150)):
        seen = part & both & (light > lowest)
        step = (light[seen] // 6).astype(int)
        # Black stays black, so the outlines do.
        shades = [(0, np.zeros(3))] + [(k * 6 + 3, np.median(to[seen][step == k], 0)) for k in np.unique(step) if (step == k).sum() > 40]
        at, colour = np.array([s[0] for s in shades]), np.array([s[1] for s in shades])
        out[part] = np.stack([np.interp(light[part], at, colour[:, c]) for c in range(3)], -1) * np.maximum(light[part] / at[-1], 1)[:, None]

    # Where two parts meet a pixel is a mix of both, and can land in the wrong one.
    parts = Image.fromarray(np.select([wool, body, pale], [80, 160, 240], 0).astype('uint8'))
    seam = np.asarray(parts.filter(ImageFilter.MaxFilter(3))) != np.asarray(parts.filter(ImageFilter.MinFilter(3)))
    out = np.clip(out, 0, 255).round().astype('uint8')
    out[seam] = np.asarray(Image.fromarray(out).filter(ImageFilter.MedianFilter(3)))[seam]
    Image.fromarray(np.dstack([out, plain[..., 3].astype('uint8')])).save(MOUNTS / 'Plum.webp', quality=92, method=4)


if __name__ == '__main__':
    main()
