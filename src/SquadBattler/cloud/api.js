/**
 * @file cloud/api.js
 * @description The three calls the game can make to Supabase. They are defined in
 * supabase/migrations. The two VITE_ values are public by design and end up in the
 * browser; never put a secret or service role key in a VITE_ variable.
 */

const PROJECT_URL = import.meta.env.VITE_SUPABASE_URL;
const PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const TIMEOUT = 10_000;

/** Without both values the game hides cloud saves and plays as before. */
export const cloudAvailable = Boolean(PROJECT_URL && PUBLISHABLE_KEY);

let client = null;

/** Loaded on first use, so players who never use cloud saves do not download it. */
const connect = () => {
  client ??= import('@supabase/supabase-js')
    .then(({ createClient }) => createClient(PROJECT_URL, PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }))
    .catch((error) => { client = null; throw error; });
  return client;
};

const call = async (name, args) => {
  const supabase = await connect();
  const { data, error } = await supabase.rpc(name, args).abortSignal(AbortSignal.timeout(TIMEOUT));
  if (error) throw new Error(error.message);
  return data;
};

export const api = {
  create: (save) => call('create_squad_save', { new_save: save }),
  load: (code) => call('load_squad_save', { save_code: code }),
  write: (code, revision, save) => call('write_squad_save', { save_code: code, last_revision: revision, new_save: save }),
};
