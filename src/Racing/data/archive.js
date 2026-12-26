/**
 * @file data/archive.js
 * @description Every circuit from August 2026 and earlier, as the shared save had them on 2026-12-26.
 * They are in the Codex under Archive. Here they take no room in the save, and nothing can clear them.
 * A device that still has older ones shows those there too (save/device.js).
 *
 * In the form of save/shared.js: [your look, level, space, rival's look, level, space, profit].
 */

/** What started before this moment is archived. The same on every device, so in UTC. */
export const ARCHIVED_UNTIL = Date.UTC(2026, 8, 1);

export const ARCHIVE = [
  { id: '1785800209962vx3vb', heats: [['mudsdale.fudgedale', 5, 150, 'warhog', 2, 109, 38], ['bolt_bison.beefcake', 4, 150, 'perseus', 3, 125, 63], ['buoffolaunt.plum', 5, 130, 'buoffolaunt', 5, 150, -200]] },
  { id: '1785664340288kxcw0', heats: [['mudsdale.fudgedale', 5, 125, 'harehorse', 3, 150, -100], ['buoffolaunt.plum', 5, 150, 'harehorse', 3, 147, 54], ['bolt_bison.beefcake', 4, 136, 'tauros.yoked', 5, 150, -200]] },
  { id: '1785660512435vb2aw', heats: [['mudsdale.fudgedale', 5, 150, 'tauros', 4, 139, 67], ['buoffolaunt.plum', 5, 115, 'tauros.yoked', 5, 150, -100], ['bolt_bison.beefcake', 2, 150, 'goraffe', 5, 132, 299]] },
  { id: '17856558219336vo4t', heats: [['mudsdale.fudgedale', 5, 150, 'harehorse', 4, 136, 66], ['buoffolaunt.plum', 5, 150, 'tauros', 3, 115, 54], ['bolt_bison.beefcake', 2, 150, 'warhog', 5, 115, 302]] },
  { id: '17856508715404gm0a', heats: [['mudsdale.fudgedale', 5, 125, 'harehorse', 2, 150, -100], ['bolt_bison.beefcake', 2, 150, 'warhog', 5, 101, 147], ['buoffolaunt.plum', 5, 150, 'harehorse', 5, 145, 163]] },
  { id: '1785149267889qvpv6', heats: [['mudsdale.fudgedale', 5, 121, 'tauros', 4, 150, -100], ['bolt_bison.beefcake', 2, 150, 'goraffe', 5, 127, 148], ['buoffolaunt.plum', 5, 115, 'tauros.yoked', 5, 150, -200]] },
  { id: '1785137960214b6m19', heats: [['mudsdale.fudgedale', 5, 111, 'mudsdale', 2, 150, -100], ['bolt_bison.beefcake', 2, 150, 'mudsdale', 2, 125, 78], ['buoffolaunt.plum', 5, 150, 'tauros.yoked', 5, 143, 160]] },
  { id: '17846446780382tyhe', heats: [['buoffolaunt.plum', 5, 150, 'harehorse', 2, 118, 38], ['mudsdale.fudgedale', 5, 150, 'harehorse', 2, 100, 40], ['bolt_bison.beefcake', 2, 150, 'tauros.yoked', 5, 138, 314]] },
  { id: '1784636766897xpjjr', heats: [['bolt_bison.beefcake', 2, 150, 'harehorse', 3, 133, 105], ['buoffolaunt.plum', 5, 150, 'tunnel_viper', 4, 129, 68], ['mudsdale.fudgedale', 5, 115, 'mudsdale', 5, 150, -200]] },
  { id: '1784624848329gcysw', heats: [['bolt_bison.beefcake', 2, 142, 'harehorse', 4, 150, -100], ['mudsdale.fudgedale', 5, 125, 'mudsdale', 4, 150, -100], ['buoffolaunt.plum', 5, 100, 'harehorse', 5, 150, -100]] },
];
