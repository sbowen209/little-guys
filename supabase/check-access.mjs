/**
 * Checks the real project the way a stranger would: with only the public key.
 *   node --env-file=.env supabase/check-access.mjs
 * Leaves one small test save behind each time it runs.
 */

import assert from 'node:assert/strict';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env;
assert.ok(url && key, 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY');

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
const call = (name, args) => request('POST', `rpc/${name}`, args);
const check = (label, passed, got) => { assert.ok(passed, `${label}: ${JSON.stringify(got)}`); console.log('ok  ', label); };

const save = { squad: { 1: 'fluffy' }, teamId: 'stampede', record: { stampede: { won: 1, fought: 2 } } };
const made = await call('create_squad_save', { new_save: save });
check('a new save gets a code', made.ok && /^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(made.data.code), made.status);
const { code } = made.data;
const load = async (save_code) => (await call('load_squad_save', { save_code })).data;
const write = (save_code, last_revision, new_save) => call('write_squad_save', { save_code, last_revision, new_save });

const loaded = await load(code);
check('the code opens it', loaded.save.squad[1] === 'fluffy' && loaded.revision === 1, loaded);
const changed = { ...save, record: { stampede: { won: 2, fought: 3 } } };
const written = await write(code, 1, changed);
check('the code changes it', written.data.ok === true && written.data.revision === 2, written);

const guarded = [
  ['a wrong code opens nothing', async () => (await load('0000-0000-0000')) === null],
  ['a wrong code changes nothing', async () => (await write('0000-0000-0000', 1, save)).data === null],
  ['an old copy cannot overwrite a newer one', async () => { const r = (await write(code, 1, save)).data; return r.ok === false && r.revision === 2; }],
  ['a huge save is refused', async () => !(await write(code, 2, { a: 'x'.repeat(5000) })).ok],
  ['a save that is not an object is refused', async () => !(await write(code, 2, [1])).ok],
];
const closed = [
  ['the table cannot be read', 'GET', 'squad_saves?select=*'],
  ['the table cannot be added to', 'POST', 'squad_saves', { code_hash: '\\x00', save }],
  ['the table cannot be changed', 'PATCH', 'squad_saves?revision=gte.0', { revision: 99 }],
  ['the table cannot be emptied', 'DELETE', 'squad_saves?revision=gte.0'],
  ['the hash function cannot be called', 'POST', 'rpc/squad_code_hash', { code }],
];
await Promise.all([
  ...guarded.map(async ([label, run]) => check(label, await run())),
  ...closed.map(async ([label, method, path, body]) => { const r = await request(method, path, body); check(`${label} (${r.status})`, !r.ok, r); }),
]);

const after = await load(code);
check('the save is untouched after all that', after.revision === 2 && after.save.record.stampede.won === 2, after);
