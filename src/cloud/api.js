/**
 * @file cloud/api.js
 * @description The calls the games make to Supabase. They are defined in supabase/migrations,
 * and take any small JSON object under a code, so every game keeps a save of its own there. The
 * VITE_ values are public by design and end up in the browser; never put a secret or service
 * role key in a VITE_ variable.
 */

const PROJECT_URL = import.meta.env.VITE_SUPABASE_URL;
const PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const TIMEOUT = 10_000;

/** Without these values a game keeps its save on the device only. */
export const cloudAvailable = Boolean(PROJECT_URL && PUBLISHABLE_KEY);

let client = null;

/** Loaded separately, so a game does not wait for it. */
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

/** The canon save of Dark Stalkers, in a table of its own that takes more and keeps copies. A save is text here. `known` is the revision this device has already. */
export const canonApi = {
  load: (code, known) => call('load_canon_save', { save_code: code, known_revision: known }),
  write: (code, revision, save, keepCopy) => call('write_canon_save', { save_code: code, last_revision: revision, new_save: save, keep_copy: keepCopy }),
};
