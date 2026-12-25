/**
 * @file cloud/api.js
 * @description The calls the game makes to Supabase. They are defined in
 * supabase/migrations. The VITE_ values are public by design and end up in the
 * browser; never put a secret or service role key in a VITE_ variable.
 */

const PROJECT_URL = import.meta.env.VITE_SUPABASE_URL;
const PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
/** Everyone who opens the game plays on this one save, so there is nothing to type in. */
export const SHARED_SAVE = import.meta.env.VITE_SHARED_SAVE;
const TIMEOUT = 10_000;

/** Without these values a game keeps its save on the device only. */
export const cloudAvailable = (code) => Boolean(PROJECT_URL && PUBLISHABLE_KEY && code);

let client = null;

/** Loaded separately, so the game does not wait for it. */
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
  load: (code) => call('load_squad_save', { save_code: code }),
  write: (code, revision, save) => call('write_squad_save', { save_code: code, last_revision: revision, new_save: save }),
};
