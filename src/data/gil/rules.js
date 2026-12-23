// src/data/gil/rules.js
// Splits a rules sentence into typed pieces so dice, reach, damage types and
// conditions stand out in the text, the way they are coloured in the workbook.

const CONDITIONS = [
  'Spell-lock(?:ed)?', 'Immobilized?', 'Knock(?:ed)? ?[Dd]own', 'Stunn?(?:ed)?', 'Stagger', 'Shake', 'Blind',
  'Exposed?', 'Burning', 'Burn', 'Bleed', 'Toxic', 'Paralyze', 'Silence', 'Vulnerable', 'Wet', 'Quilled',
  'Rooted', 'Airborne', 'Truestrike', 'Truedodge', 'Lifesteal', 'Pierce', 'Perdition', 'Drowning', 'Ragdoll',
  'Sanguinate', 'Pacifism', 'Frozen Solid', 'Marked for Death', 'Disadvantage', 'Advantage', 'Lifebloom',
];

const TOKEN = new RegExp([
  '(?<tag>^\\([A-Z][a-z][^)]*\\))',
  '(?<dice>\\+?\\b(?:\\d+|X)?d(?:\\d+|X)(?:\\+(?:\\d+|DM))?\\b)',
  '(?<reach>\\b(?:Range|Wave|Lance|Splash|Cross|Sweep|Knockback)\\s(?:\\+\\s?)?(?:\\d+|X)\\b)',
  '(?<affinity>\\b(?:Earth|Water|Air|Fire|Spirit|Shadow|Ether)(?=\\s(?:dmg|damage|Affinity|Petal|Reduction)))',
  `(?<condition>\\b(?:${CONDITIONS.join('|')})\\b)`,
].join('|'), 'g');

export function tokenize(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    const kind = Object.keys(m.groups).find((k) => m.groups[k] != null);
    out.push({ text: m[0], kind });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

// Teas are written "(T1 …) (T2 …) (T3 COLD)": one effect per turn left to steep.
export function steepingTurns(text) {
  if (!text.startsWith('(T1 ')) return null;
  return [...text.matchAll(/\(T(\d+) ([^)]*)\)/g)].map((m) => ({ turn: m[1], effect: m[2] }));
}
