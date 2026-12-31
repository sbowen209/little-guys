# Supabase

The database behind the shared saves of the Squad Battler and mount racing. Both games work without it.

- `migrations/` is the database, as SQL. Add a new file for each change; do not edit one that has been run.
- `check-access.mjs` tests the live access rules with only the public key.

Settings are at the top of the repo: the project address and its publishable key in `.env`, and the codes
of the two shared saves in `.env.production`. All of these are public, and anyone can read them in the browser.
**Never put the secret key, service role key or database password in this repo or in a `VITE_` variable.**

How it works: a save is opened with a 12-character code, and the database stores only a hash of it. The
`squad_saves` table is closed to the browser. Three functions can reach it: create, load and write.

The game has no accounts and asks for no code. Everyone who opens it uses the one save in
`VITE_SHARED_SAVE`, so anyone who finds the page can change those wins and that squad. Other saves stay
private to their codes. To start over, make a new save with `create_squad_save` and change that value.
Mount racing has a save of its own in the same table, opened with `VITE_RACING_SAVE`. The database does not look inside a
save, so this needed no migration.

`npm run dev` has no shared save, so testing cannot change the real one. To try it in development, put
the code of a test save in `.env.local`, which git ignores.

`20261224120000_squad_saves.sql` was run by hand in the dashboard's SQL editor. Before using
`supabase db push` for the first time, tell the CLI it is already there:
`supabase migration repair --status applied 20261224120000`.

## The canon save of Dark Stalkers

One game that everybody who opens it plays on (`docs/swamp-redux/DECISIONS.md`). It has a table of its own, `canon_saves`, because one cycle
is more than the 4 KB of `squad_saves`. It is made by `20261231200000_canon_saves.sql`, run by hand in the SQL editor like the first one. After that:
`node --env-file=.env supabase/check-canon.mjs`. That checks it as a stranger would, on a second row that is only for trying things out.

- The code is `VITE_CANON_SAVE` in `.env.production`. It is public, like the others: anyone who finds the page can play on the canon save.
- Nobody can start a save from the browser. There are two rows, and the canon one is empty until somebody presses "Make it canon".
- `canon_copies` has older copies: one every ten minutes while somebody plays, one for every new cycle, and one of whatever was replaced by hand. The newest
  hundred of each kind stay, and the very first save always does.

**To bring a copy back**, look for it in the SQL editor:

```sql
select id, revision, is_cycle, copied_at, save::jsonb #>> '{book,cycle}' as cycle from canon_copies order by id desc;
```

Then put it in place. The first line keeps a copy of what is there now, and the revision has to go up, so that every device takes it in:

```sql
insert into canon_copies (code_hash, save, revision, is_cycle) select code_hash, save, revision, false from canon_saves where code_hash = (select code_hash from canon_copies where id = 123);
update canon_saves s set save = c.save, revision = s.revision + 1, updated_at = now() from canon_copies c where c.id = 123 and s.code_hash = c.code_hash;
```
