"""Makes every picture of the Redux from the originals in roll20-art.local/redux/originals (not in git).

    python src/Redux/tools/art.py

Each one is cut to its edges, its body made fully solid (some come a few percent see-through), and saved as .webp in
public/images/redux. Units also get a small copy in public/images/small/redux, for wherever they are drawn small.
"""
import os
from PIL import Image, ImageEnhance

FROM = 'roll20-art.local/redux/originals'
TO = 'public/images/redux'
SMALL = 'public/images/small/redux'

UNITS = {
    'corpse_flower': '51c682e2-c930-45d5-9d63-3118208d66ea',
    'bog_bug': '4b834273-e4f4-40a3-886d-c764bc322a40',
    'mire_man': 'ea2f686a-d168-4574-9f92-ce5fe0063923',
    'swamp_dragon': 'testimg-fixed',
    'viralmander': 'viralmander',
    'bramble_elemental': 'bramble-elemental',
    'bramble': 'plant6',
    'toxic_cluster': 'toxic-cluster',
    'poison_plant': 'plant-green-pitcher-cannon',
    'toxic_plant': 'plant-purple-pod-spitter',
}
THINGS = {
    'puddle_poison': ('6ac04b20-7bf0-4110-9073-edc25334f092', 700), 'puddle_toxic': ('puddle-purple', 700),
    'campfire': ('camp-campfire', 700), 'tent': ('camp-tent', 760), 'event': ('event-question-mark', 640), 
    'sentinel': ('friendly-sentinel', 1000), 'card': ('cards3', 760),
}

def solid(im):
    """Trimmed, and with nothing see-through but its soft edge."""
    im = im.convert('RGBA')
    alpha = im.getchannel('A').point(lambda a: 0 if a < 10 else 255 if a > 236 else a)
    im.putalpha(alpha)
    return im.crop(alpha.getbbox())

def fit(im, side):
    im = im.copy()
    im.thumbnail((side, side), Image.LANCZOS)
    return im

def save(im, path, quality=88):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=quality, method=6)

def read(name):
    return solid(Image.open(f'{FROM}/{name}.png'))

for name, source in UNITS.items():
    im = read(source)
    save(fit(im, 820), f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')

def recolour(im, turn, light=1.0):
    """The same picture with every colour turned round the wheel by `turn` of 256."""
    h, s, v = im.convert('RGB').convert('HSV').split()
    out = Image.merge('HSV', (h.point(lambda x: (x + turn) % 256), s, v)).convert('RGB')
    out = ImageEnhance.Brightness(out).enhance(light).convert('RGBA')
    out.putalpha(im.getchannel('A'))
    return out

# "It has a different coloration" (the friend): a Bog Bug in amber and blue, until it has a picture of its own.
sipper = recolour(read(UNITS['bog_bug']), 118, 1.12)
save(fit(sipper, 820), f'{TO}/units/sap_sipper.webp')
save(fit(sipper, 384), f'{SMALL}/units/sap_sipper.webp')

for name, (source, side) in THINGS.items():
    save(fit(read(source), side), f'{TO}/{name}.webp')

# These two are in the Swamp that is online as well, so they lie with its pictures. The three new fish are made by src/Adventure/tools/small_art.py.
save(fit(read('trader'), 900), 'public/images/adventure/folk/trader.webp')
save(fit(read('water8'), 900), 'public/images/adventure/show/whirlpool.webp')

# "Use random plant images for herb and thorn, we'll replace later" (the owner): two of the friend's own from Roll20.
for name, source in {'healthy_herb': '326', 'pricklethorn': '327'}.items():
    im = solid(Image.open(f'roll20-art.local/plants/{source}.png'))
    save(fit(im, 700), f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')
# What grows there as loot, standing on the field.
for name, source in {'poison_poppy': 'poison_poppy', 'tox_spewer': 'tox_spewer', 'bramble_bush': 'bramble_bush'}.items():
    im = solid(Image.open(f'public/images/adventure/items/{source}.webp'))
    save(im, f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')
