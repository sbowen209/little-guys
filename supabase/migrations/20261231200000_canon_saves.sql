-- The canon save of Dark Stalkers: one game that everybody who opens it plays on.
--
-- squad_saves takes 4 KB, and one cycle with its records is more than that. This works the same way,
-- with room for about a hundred cycles, and it keeps older copies, because a cycle cannot be played again.
-- The tables are closed to the browser. Two functions are the only way in, and both need the code.
-- Nobody can start a save from the browser: the two rows at the end are all there is.

create table public.canon_saves (
  code_hash  bytea primary key,
  -- Text, not jsonb: it comes back letter for letter as the game wrote it. Null until somebody makes their game the canon one.
  save       text,
  revision   integer not null default 0,
  updated_at timestamptz not null default now()
);

create table public.canon_copies (
  id        bigint generated always as identity primary key,
  code_hash bytea not null references public.canon_saves (code_hash),
  save      text not null,
  revision  integer not null,
  -- The last one before a new cycle began.
  is_cycle  boolean not null,
  copied_at timestamptz not null default now()
);

create index canon_copies_newest on public.canon_copies (code_hash, copied_at desc);

-- No policies on purpose: with row level security on, no policy means no access.
alter table public.canon_saves enable row level security;
alter table public.canon_copies enable row level security;
revoke all on table public.canon_saves, public.canon_copies from public, anon, authenticated;

-- Returns { revision, save, quiet }, or null when no save has this code. Revision 0 is a save nobody has begun.
-- "save" is left out when the caller has this revision already. "quiet" is how many seconds ago it last changed.
create function public.load_canon_save(save_code text, known_revision integer default null) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'revision', s.revision,
    'save', case when s.revision is distinct from known_revision then s.save end,
    'quiet', extract(epoch from now() - s.updated_at)::integer)
  from public.canon_saves s
  where s.code_hash = private.squad_code_hash(save_code)
$$;

-- Writes only if nobody else has since "last_revision". Returns { ok: true, revision }, or { ok: false } with what
-- load_canon_save says, or null when no save has this code.
-- What it replaces is copied every ten minutes, whenever a new cycle begins, and whenever "keep_copy" asks for it. The newest
-- hundred of each kind stay, and so does the very first save, always.
create function public.write_canon_save(save_code text, last_revision integer, new_save text, keep_copy boolean default false) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  was public.canon_saves;
  is_new_cycle boolean;
begin
  if octet_length(new_save) > 2000000 then raise exception 'save_too_large'; end if;
  -- This also fails when it is not JSON at all.
  if jsonb_typeof(new_save::jsonb) is distinct from 'object' then raise exception 'save_not_an_object'; end if;

  select * into was from public.canon_saves s where s.code_hash = private.squad_code_hash(save_code) for update;
  if not found then return null; end if;
  if was.revision is distinct from last_revision then
    return public.load_canon_save(save_code) || jsonb_build_object('ok', false);
  end if;

  if was.save is not null then
    -- Cycles only go up. Only somebody who was asked which of two games stays can put back an earlier one.
    if not keep_copy and (new_save::jsonb #>> '{book,cycle}')::integer < (was.save::jsonb #>> '{book,cycle}')::integer then
      raise exception 'save_goes_back';
    end if;
    is_new_cycle := (was.save::jsonb #>> '{book,cycle}') is distinct from (new_save::jsonb #>> '{book,cycle}');
    if keep_copy or is_new_cycle or not exists (
      select 1 from public.canon_copies c where c.code_hash = was.code_hash and c.copied_at > now() - interval '10 minutes'
    ) then
      insert into public.canon_copies (code_hash, save, revision, is_cycle) values (was.code_hash, was.save, was.revision, is_new_cycle);
      delete from public.canon_copies c
      where c.code_hash = was.code_hash and c.revision > 1 and c.id not in (
        select k.id from public.canon_copies k where k.code_hash = c.code_hash and k.is_cycle = c.is_cycle order by k.id desc limit 100
      );
    end if;
  end if;

  update public.canon_saves s set save = new_save, revision = was.revision + 1, updated_at = now() where s.code_hash = was.code_hash;
  return jsonb_build_object('ok', true, 'revision', was.revision + 1);
end $$;

-- Postgres lets everyone run a new function, so close them and open only these two.
revoke all on function public.load_canon_save(text, integer) from public, anon, authenticated;
revoke all on function public.write_canon_save(text, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.load_canon_save(text, integer) to anon;
grant execute on function public.write_canon_save(text, integer, text, boolean) to anon;

-- The canon save, empty until somebody makes their game the canon one, and one to try things out with. Both codes are public.
insert into public.canon_saves (code_hash) values
  (private.squad_code_hash('EH8H-85VV-FPGY')),
  (private.squad_code_hash('DYVE-39XA-Z1ZZ'));
