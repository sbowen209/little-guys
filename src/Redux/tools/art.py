"""Makes every picture of the Redux from the originals in roll20-art.local/redux/originals (not in git).

    python src/Redux/tools/art.py [name ...]

With names, only those are made. That is a lot quicker: all of them take a few minutes.

Each one is cut to its edges, its body made fully solid (some come a few percent see-through), and saved as .webp in
public/images/redux. Units also get a small copy in public/images/small/redux, for wherever they are drawn small.
"""
import os
import sys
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
    # 30 December 2026. "Mire Man (the green one)", "Bog Bully (the purple mire man one)".
    'bog_bully': '48b176ca-b0e8-4764-8207-8550415a738e', 'bog_bat': 'bog-bat', 'mimic': 'mimic', 'mimic_chest': 'chest-closed',
    'phage_germ': 'phage-germ', 'phage_scourge': 'phage-scourge', 'phage_pandemic': 'phage-pandemic', 'phage_apocalypse': 'phage-apocalypse',
    'entropy_elemental': 'entropy-elemental', 'lesser_entropy': 'lesser-entropy',
    'poacher_bruiser': 'poacher-bruiser', 'beast_tamer': 'beast-tamer', 'sharpshooter': 'sharpshooter',
    # The third guide, of the same night. His second Corpse Flower is the Corpse Garden: "a more advanced corpse flower".
    'snapdragon': 'later-snake', 'mire_mantis': 'later-mantis', 'paralisk': 'paralisk', 'blightmaw': 'blightmaw', 'willow_wasp': 'willow-wasp', 'phage_contagion': 'phage-contagion',
    'hydra': 'hydra', 'vile_wurm': 'vile-wurm', 'corpse_garden': '625c5495-b4db-4369-bd11-1022d3777ede',
    # 31 December 2026: "You made his larvae him." The large picture is the Wurm, and the one he had is a grub. The older man is the Beast Master.
    'grub': 'wurm-larva', 'beast_master': 'later-grey-whip-man',
    'red_death': 'boss-red-death', 'end_times': 'boss-end-times', 'decay': 'boss-decay', 'cage': 'prop-cage-empty',
}
THINGS = {
    'puddle_poison': ('6ac04b20-7bf0-4110-9073-edc25334f092', 700), 'puddle_toxic': ('puddle-purple', 700),
    'campfire': ('camp-campfire', 700), 'tent': ('camp-tent', 760), 'event': ('event-question-mark', 640), 
    'sentinel': ('friendly-sentinel', 1000), 'card': ('cards3', 760),
    'chest': ('chest-closed', 760), 'chest_open': ('chest-open', 760), 'cage': ('prop-cage-empty', 760),
    'sea_mine': ('sea-mine', 420),
    'sign_danger': ('prop-sign-skull-red', 640), 'sign': ('prop-sign-skull-white', 640),
    'hunny': ('item-hunny', 560), 'fallen_hero': ('fallen-hero', 1000),
    'vex': ('vex', 1000), 'banner': ('emblem-banner', 560),
    # Since 31 December 2026 the emblem of the Dark Stalkers is the white and gold tree the owner chose.
    'crest': ('darkstalkers-logo', 640),
}
# Sorrow's Children, who stand by Remielle. They lie with the heroes, because the Squad Battler has them too.
CHILDREN = {'sorrows_son': 'sorrows-son', 'sorrows_daughter': 'sorrows-daughter'}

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

ONLY = sys.argv[1:]
wanted = lambda name: not ONLY or name in ONLY

def save(im, path, quality=88):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=quality, method=6)

def read(name):
    return solid(Image.open(f'{FROM}/{name}.png'))

for name, source in UNITS.items():
    if not wanted(name): continue
    im = read(source)
    save(fit(im, 820), f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')

for name, source in CHILDREN.items():
    if not wanted(name): continue
    im = read(source)
    save(fit(im, 820), f'public/images/heroes/{name}.webp')
    save(fit(im, 384), f'public/images/small/heroes/{name}.webp')

def recolour(im, turn, light=1.0):
    """The same picture with every colour turned round the wheel by `turn` of 256."""
    h, s, v = im.convert('RGB').convert('HSV').split()
    out = Image.merge('HSV', (h.point(lambda x: (x + turn) % 256), s, v)).convert('RGB')
    out = ImageEnhance.Brightness(out).enhance(light).convert('RGBA')
    out.putalpha(im.getchannel('A'))
    return out

# "It has a different coloration" (the friend): a Bog Bug in amber and blue, until it has a picture of its own.
if wanted('sap_sipper'):
    sipper = recolour(read(UNITS['bog_bug']), 118, 1.12)
    save(fit(sipper, 820), f'{TO}/units/sap_sipper.webp')
    save(fit(sipper, 384), f'{SMALL}/units/sap_sipper.webp')

# The same for all others that can be tamed: how far each colour is turned round the wheel, and how light it is.
TAMED = {
    'tame_dragon': ('swamp_dragon', 128, 1.1), 'tame_mander': ('viralmander', 90, 1.15), 'tame_mire': ('mire_man', 120, 1.1), 'tame_flower': ('corpse_flower', 150, 1.1), 'tame_bat': ('bog_bat', 90, 1.15),
    'tame_bully': ('bog_bully', 60, 1.15), 'tame_mantis': ('mire_mantis', 100, 1.15), 'tame_snap': ('snapdragon', 70, 1.0), 'tame_wasp': ('willow_wasp', 110, 1.15), 'tame_blight': ('blightmaw', 110, 1.15),
    'tame_para': ('paralisk', 110, 1.1), 'tame_hydra': ('hydra', 120, 1.1), 'tame_wurm': ('vile_wurm', 60, 1.0), 'tame_garden': ('corpse_garden', 90, 1.1),
}
for name, (unit, turn, light) in TAMED.items():
    if not wanted(name): continue
    im = recolour(read(UNITS[unit]), turn, light)
    save(fit(im, 820), f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')
# "ndc425" and the like are numbers of New Donk City on his Roll20 map. Here they have the numbers of roll20-art.local/index.csv.
for name, source in {'turtle': '090', 'whiteolope': '091', 'batty': '092', 'weasel': '082'}.items():
    if wanted(name): save(fit(solid(Image.open(f'roll20-art.local/characters/{source}.png')), 900), f'{TO}/{name}.webp')

# The six orbs of the champions, all on one sheet (31 December 2026): what a beaten one leaves, what goes round it, and what waits where one is announced.
ORBS = ('orb_fire', 'orb_frost', 'orb_earth', 'orb_thunder', 'orb_shadow', 'orb_spirit')
if any(wanted(name) for name in ORBS):
    sheet = Image.open(f'{FROM}/orbs-sheet.png').convert('RGBA')
    wide, high = sheet.width // 3, sheet.height // 2
    for i, name in enumerate(ORBS):
        if wanted(name): save(fit(solid(sheet.crop((i % 3 * wide, i // 3 * high, (i % 3 + 1) * wide, (i // 3 + 1) * high))), 300), f'public/images/adventure/items/{name}.webp')
# And icons of his own for five things you can use, that were drawn until then.
for name, source in {'bribe_bag': 'item-money-bag', 'smoke_bomb': 'item-smoke-bomb', 'forge_hammer': 'item-forge-hammer', 'bandaid': 'item-medic-bag', 'itinerary': 'item-itinerary'}.items():
    if wanted(name): save(fit(read(source), 300), f'{TO}/items/{name}.webp')

# "2-4 recolorations of the med kit" (the friend, 2 January 2027): his medic bag in green, blue, violet and gold, so that none of them looks like the Band-Aid, which has the bag as he drew it.
for name, turn, light in (('kit_1', 62, 1.08), ('kit_2', 140, 1.12), ('kit_3', 190, 1.08), ('kit_4', 20, 1.18)):
    if wanted(name): save(fit(recolour(read('item-medic-bag'), turn, light), 420), f'{TO}/{name}.webp')

for name, (source, side) in THINGS.items():
    if wanted(name): save(fit(read(source), side), f'{TO}/{name}.webp')

# Renekton's mine, and the whirlpool of the fishing hole that it floats in: made round, so that it can turn, and the page lays it flat.
if wanted('whirl'): save(read('water8').resize((460, 460), Image.LANCZOS), f'{TO}/whirl.webp')

# Only when they are asked for by name: these two are in the Swamp that is online as well, so they lie with its pictures. The three new fish are made by src/Adventure/tools/small_art.py.
if 'trader' in ONLY: save(fit(read('trader'), 900), 'public/images/adventure/folk/trader.webp')
if 'whirlpool' in ONLY: save(fit(read('water8'), 900), 'public/images/adventure/show/whirlpool.webp')

# "Use random plant images for herb and thorn, we'll replace later" (the owner): two of the friend's own from Roll20.
for name, source in {'healthy_herb': '326', 'pricklethorn': '327'}.items():
    if not wanted(name): continue
    im = solid(Image.open(f'roll20-art.local/plants/{source}.png'))
    save(fit(im, 700), f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')
# What grows there as loot, standing on the field.
for name, source in {'poison_poppy': 'poison_poppy', 'tox_spewer': 'tox_spewer', 'bramble_bush': 'bramble_bush', 'poison_thistlevine': 'poison_thistlevine', 'toxic_thistlevine': 'toxic_thistlevine'}.items():
    if not wanted(name): continue
    im = solid(Image.open(f'public/images/adventure/items/{source}.webp'))
    save(im, f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')

for name in ('face_melter', 'purple_death'):
    if not wanted(name): continue
    im = solid(Image.open(f'public/images/adventure/items/{name}.webp'))
    save(im, f'{TO}/units/{name}.webp')
    save(fit(im, 384), f'{SMALL}/units/{name}.webp')
# His own Bramblelure. Only the Redux and the fishing pages show it.
if wanted('bramblelure'): save(fit(read('bramblelure'), 420), 'public/images/adventure/items/bramblelure.webp')
# "Take the t-rex skull and just paint it bright gold and sparkly."
if wanted('part_legendary'):
    skull = Image.open('public/images/adventure/items/part_large.webp').convert('RGBA')
    grey = skull.convert('L')
    ramp = [(58, 30, 4), (150, 86, 8), (226, 156, 20), (255, 214, 64), (255, 250, 206)]
    def gold(v):
        at = min(3.999, max(0.0, (v / 255) ** 1.15 * 4)); i = int(at); t = at - i
        return tuple(round(a + (b - a) * t) for a, b in zip(ramp[i], ramp[i + 1]))
    out = Image.merge('RGB', [grey.point([gold(v)[k] for v in range(256)]) for k in range(3)]).convert('RGBA')
    out.putalpha(skull.getchannel('A'))
    from PIL import ImageDraw
    w, h = out.size
    big = Image.new('RGBA', (w * 4, h * 4)); pen = ImageDraw.Draw(big)
    for x, y, r in ((0.16, 0.22, 0.13), (0.62, 0.12, 0.16), (0.88, 0.4, 0.1), (0.4, 0.62, 0.09), (0.74, 0.8, 0.12)):
        cx, cy, far = x * w * 4, y * h * 4, r * w * 4 / 2 * 1.5
        points = []
        for i in range(8):
            import math
            d = far if i % 2 == 0 else far * 0.16
            points.append((cx + math.cos(i * math.pi / 4) * d, cy + math.sin(i * math.pi / 4) * d))
        pen.polygon(points, fill=(255, 255, 240, 255))
    out.alpha_composite(big.resize(out.size, Image.LANCZOS))
    save(out, 'public/images/adventure/items/part_legendary.webp')

# His red banner in two: the cloth, grey, so that every emblem can have it in a colour of its own, and the pole with its gold (ui/Emblems.jsx).
if wanted('banner_cloth'):
    flag = Image.open(f'{TO}/banner.webp').convert('RGBA')
    cloth, pole = flag.copy(), flag.copy()
    spots, bars, seen = cloth.load(), pole.load(), flag.load()
    for y in range(flag.height):
        for x in range(flag.width):
            r, g, b, a = seen[x, y]
            red = max(0.0, min(1.0, ((r - max(g, b)) - 40) / 45)) * (1.0 if g < 78 and y < flag.height * 0.74 else 0.0)
            grey = min(255, int(96 + r * 0.92))
            spots[x, y] = (grey, grey, grey, int(a * red))
            bars[x, y] = (r, g, b, int(a * (1 - red)))
    save(cloth, f'{TO}/banner_cloth.webp', 92); save(pole, f'{TO}/banner_pole.webp', 92)

# The Temple has no picture of its own yet: the gate and the fire bearers are the friend's own, from his map of the farm.
for name, source, side in (('temple_gate', '011_491582282', 1000), ('temple_fire', '005_491577414', 760)):
    if wanted(name): save(fit(solid(Image.open(f'roll20-art.local/guild-hall/from-roll20/Belle-s-Farm/pieces/{source}.png')), side), f'{TO}/{name}.webp')
