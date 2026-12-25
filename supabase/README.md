# Supabase

The database behind the shared saves of the Squad Battler and mount racing. Both work without it.

- `migrations/` is the database, as SQL. Add a new file for each change; do not edit one that has been run.
- `check-access.mjs` tests the live access rules with only the public key.

Settings are at the top of the repo: the project address and its publishable key in `.env`, and the codes
of the shared saves in `.env.production`. All three are public, and anyone can read them in the browser.
**Never put the secret key, service role key or database password in this repo or in a `VITE_` variable.**

How it works: a save is opened with a 12-character code, and the database stores only a hash of it. The
`squad_saves` table is closed to the browser. Three functions can reach it: create, load and write.

The games have no accounts and ask for no code. Everyone who opens the Squad Battler uses the one save in
`VITE_SHARED_SAVE`, so anyone who finds the page can change those wins and that squad. Other saves stay
private to their codes. To start over, make a new save with `create_squad_save` and change that value.

Mount racing works the same way with a save of its own, `VITE_RACING_SAVE`. It is another row in the same
table: the functions take any object up to 4096 bytes, so it needed no change here. Neither game ever
writes to the other's save. `src/cloud` has the code both use.
`npm run dev` has no shared save, so testing cannot change the real ones. To try it in development, put
the code of a test save in `.env.local`, which git ignores, under either name.

`20261224120000_squad_saves.sql` was run by hand in the dashboard's SQL editor. Before using
`supabase db push` for the first time, tell the CLI it is already there:
`supabase migration repair --status applied 20261224120000`.
