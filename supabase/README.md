# Supabase

The database behind cloud saves in Squad Battler. The game works without it.

- `migrations/` is the database, as SQL. Add a new file for each change; do not edit one that has been run.
- `check-access.mjs` tests the live access rules with only the public key.

Settings are in `.env` at the top of the repo: the project address and its publishable key. Both are
public, and anyone can read them in the browser. The access rules are what protect the data, not the key.
**Never put the secret key, service role key or database password in this repo or in a `VITE_` variable.**

How it works: the database makes a private 12-character code for each save and stores only a hash of it.
The `squad_saves` table is closed to the browser. Three functions can reach it: create, load and write.

`20261224120000_squad_saves.sql` was run by hand in the dashboard's SQL editor. Before using
`supabase db push` for the first time, tell the CLI it is already there:
`supabase migration repair --status applied 20261224120000`.
