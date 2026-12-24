-- Cloud saves for Squad Battler.
--
-- Players do not sign in. A save is opened with a private code that the database
-- makes up, and only a hash of the code is stored. The table itself is closed to
-- the browser: the three functions below are the only way in, and each one needs
-- the code (or makes a new one).

create table public.squad_saves (
  code_hash  bytea primary key,
  save       jsonb not null,
  revision   integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint squad_saves_small_object check (jsonb_typeof(save) = 'object' and octet_length(save::text) <= 4096)
);

create index squad_saves_created_at on public.squad_saves (created_at);

-- No policies on purpose: with row level security on, no policy means no access.
alter table public.squad_saves enable row level security;
revoke all on table public.squad_saves from public, anon, authenticated;

-- Not in the API's schema, so the browser cannot call it.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.squad_code_hash(code text) returns bytea
language sql immutable set search_path = ''
as $$ select sha256(convert_to(code, 'UTF8')) $$;

-- Starts a save and returns { code, revision }. The code is 12 random characters (60 bits).
create function public.create_squad_save(new_save jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  letters constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  random_bytes bytea := sha256(uuid_send(gen_random_uuid()));
  code text := '';
begin
  -- Anyone can call this, so it is capped. Existing saves keep working when it is full.
  if (select count(*) from public.squad_saves where created_at > now() - interval '1 hour') >= 200
    or (select count(*) from public.squad_saves) >= 50000 then
    raise exception 'too_many_new_saves';
  end if;

  for i in 0..11 loop
    code := code || case when i in (4, 8) then '-' else '' end || substr(letters, (get_byte(random_bytes, i) & 31) + 1, 1);
  end loop;

  insert into public.squad_saves (code_hash, save) values (private.squad_code_hash(code), new_save);
  return jsonb_build_object('code', code, 'revision', 1);
end $$;

-- Returns { save, revision }, or null when no save has this code.
create function public.load_squad_save(save_code text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('save', s.save, 'revision', s.revision)
  from public.squad_saves s
  where s.code_hash = private.squad_code_hash(save_code)
$$;

-- Writes only if nobody else has since `last_revision`. Returns { ok: true, revision },
-- or { ok: false, save, revision } with the newer save, or null when no save has this code.
create function public.write_squad_save(save_code text, last_revision integer, new_save jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  new_revision integer;
begin
  update public.squad_saves s
  set save = new_save, revision = s.revision + 1, updated_at = now()
  where s.code_hash = private.squad_code_hash(save_code) and s.revision = last_revision
  returning s.revision into new_revision;

  if found then
    return jsonb_build_object('ok', true, 'revision', new_revision);
  end if;
  return public.load_squad_save(save_code) || jsonb_build_object('ok', false);
end $$;

-- Postgres lets everyone run a new function, so close them and open only these three.
revoke all on function private.squad_code_hash(text) from public, anon, authenticated;
revoke all on function public.create_squad_save(jsonb) from public, anon, authenticated;
revoke all on function public.load_squad_save(text) from public, anon, authenticated;
revoke all on function public.write_squad_save(text, integer, jsonb) from public, anon, authenticated;
grant execute on function public.create_squad_save(jsonb) to anon;
grant execute on function public.load_squad_save(text) to anon;
grant execute on function public.write_squad_save(text, integer, jsonb) to anon;
