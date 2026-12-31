/**
 * Checks the canon save in the real project the way a stranger would: with only the public key.
 *   node --env-file=.env supabase/check-canon.mjs
 * It writes to the row that is there to try things out with. Of the canon save it only reads how often it was written.
 */

import assert from 'node:assert/strict';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env;
assert.ok(url && key, 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY');
const [CANON, TEST] = ['EH8H-85VV-FPGY', 'DYVE-39XA-Z1ZZ'];

const request = async (method, path, body) => {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, 'content-type': 'application/json', prefer: 'return=representation' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  return { ok: response.ok, status: response.status, data: text ? JSON.parse(text) : null };
};
const check = (label, passed, got) => { assert.ok(passed, `${label}: ${JSON.stringify(got)?.slice(0, 300)}`); console.log('ok  ', label); };
const load = (save_code, known_revision = null) => request('POST', 'rpc/load_canon_save', { save_code, known_revision });
const write = (last_revision, new_save, keep_copy = false, save_code = TEST) => request('POST', 'rpc/write_canon_save', { save_code, last_revision, new_save, keep_copy });
const canonAt = async () => (await load(CANON)).data?.revision;

const canon = await canonAt();
check('the canon save is there', Number.isInteger(canon), canon);
const { data: before } = await load(TEST);
check('so is the one to try things out with', Number.isInteger(before?.revision), before);

// Its cycle only goes up, like a real one. The spaces and the order of the keys have to come back as they were sent.
const cycle = (JSON.parse(before.save ?? 'null')?.book.cycle ?? 0) + 1;
const game = (n, more = '') => `{"stamp": "${n}",  "book":{"cycle":${n},"b":1,"a":2${more}},"run":null}`;
const at = before.revision;
const first = await write(at, game(cycle));
check('the code changes it', first.data?.ok === true && first.data.revision === at + 1, first);
const back = await load(TEST);
check('it comes back letter for letter', back.data.save === game(cycle) && back.data.quiet >= 0 && back.data.quiet < 60, back);
check('it is not sent again to whoever has it', (await load(TEST, at + 1)).data.save === null);
const late = await write(at, game(cycle + 1));
check('a device that is behind is refused, and gets the newer one', late.data?.ok === false && late.data.save === game(cycle) && late.data.revision === at + 1, late);
const big = await write(at + 1, game(cycle, `,"c":"${'x'.repeat(300_000)}"`));
check('a save as large as many cycles fits', big.data?.ok === true, big);

const refused = [
  ['a cycle that goes back is refused', () => write(at + 2, game(cycle - 1))],
  ['a huge save is refused', () => write(at + 2, game(cycle, `,"c":"${'x'.repeat(2_000_001)}"`))],
  ['a save that is not an object is refused', () => write(at + 2, '[1]')],
  ['a save that is not JSON is refused', () => write(at + 2, 'hello')],
  ['the saves cannot be read', () => request('GET', 'canon_saves?select=*')],
  ['the saves cannot be added to', () => request('POST', 'canon_saves', { code_hash: '\\x00' })],
  ['the saves cannot be changed', () => request('PATCH', 'canon_saves?revision=gte.0', { revision: 99 })],
  ['the saves cannot be emptied', () => request('DELETE', 'canon_saves?revision=gte.0')],
  ['the copies cannot be read', () => request('GET', 'canon_copies?select=*')],
  ['the copies cannot be emptied', () => request('DELETE', 'canon_copies?id=gte.0')],
];
await Promise.all(refused.map(async ([label, run]) => { const r = await run(); check(`${label} (${r.status})`, !r.ok, r); }));
check('a wrong code opens nothing', (await load('0000-0000-0000')).data === null);
check('a wrong code changes nothing', (await write(0, game(1), false, '0000-0000-0000')).data === null);

const small = await write(at + 2, game(cycle), true);
check('the save is untouched after all that', small.data?.ok === true && small.data.revision === at + 3, small);
check('and so is the canon save', await canonAt() >= canon);
console.log(canon ? `The canon save has been written ${canon} times.` : 'The canon save is empty: nobody has made their game the canon one yet.');
