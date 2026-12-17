-- Health tracker: run this once in Supabase → SQL Editor → New query → Run.
-- Sign-in is first name + 4-digit PIN, handled entirely inside the database.
-- The app can only reach data through the functions below; the tables themselves are closed to it.

create extension if not exists pgcrypto with schema extensions;

-- People ---------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key default gen_random_uuid(),
  name_key        text not null unique,          -- lower-case name used to sign in
  display_name    text not null,                 -- name as they typed it
  pin_hash        text not null,                 -- PIN, scrambled with bcrypt (never stored as digits)
  failed_attempts int  not null default 0,
  locked_until    timestamptz,
  created_at      timestamptz not null default now()
);

-- Signed-in devices ------------------------------------------------------
create table if not exists public.sessions (
  token      uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '180 days'
);

-- Daily log --------------------------------------------------------------
create table if not exists public.entries (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  date       date not null,
  phase      text check (phase in ('Cutting','Maintenance','Bulking','Deload')),
  weight     real check (weight between 20 and 300),
  kj         integer check (kj between 0 and 40000),
  sleep      smallint check (sleep between 0 and 100),
  steps      integer check (steps between 0 and 200000),
  note       text check (char_length(note) <= 1000),
  updated_at timestamptz not null default now(),
  primary key (profile_id, date)
);

-- Lock the tables: the app (anon / authenticated roles) cannot read or write them directly.
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.entries  enable row level security;
revoke all on public.profiles, public.sessions, public.entries from anon, authenticated;

-- Helpers ----------------------------------------------------------------
create or replace function public.name_key(n text) returns text
language sql immutable set search_path = '' as $$ select lower(regexp_replace(btrim(coalesce(n,'')), '\s+', ' ', 'g')) $$;

create or replace function public._profile_for(p_token uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select profile_id from sessions where token = p_token and expires_at > now()
$$;

create or replace function public._new_session(p_profile uuid) returns json
language plpgsql security definer set search_path = public as $$
declare t uuid; n text;
begin
  insert into sessions(profile_id) values (p_profile) returning token into t;
  select display_name into n from profiles where id = p_profile;
  return json_build_object('token', t, 'name', n);
end $$;

-- Create an account: returns {token, name} or {error}
create or replace function public.create_account(p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare k text := name_key(p_name); pid uuid;
begin
  if char_length(k) < 1 or char_length(k) > 40 then return json_build_object('error','Enter your first name.'); end if;
  if p_pin !~ '^\d{4}$' then return json_build_object('error','Your PIN must be 4 digits.'); end if;
  begin
    insert into profiles(name_key, display_name, pin_hash)
    values (k, btrim(p_name), crypt(p_pin, gen_salt('bf', 8)))
    returning id into pid;
  exception when unique_violation then
    return json_build_object('error','That name is already taken. Try adding your last initial, e.g. "Sam T".');
  end;
  return _new_session(pid);
end $$;

-- Sign in: returns {token, name} or {error}. 5 wrong PINs locks that name for 15 minutes.
create or replace function public.sign_in(p_name text, p_pin text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare p profiles%rowtype; mins int;
begin
  select * into p from profiles where name_key = name_key(p_name);
  if not found then return json_build_object('error','Name or PIN is wrong.'); end if;
  if p.locked_until is not null and p.locked_until > now() then
    mins := ceil(extract(epoch from (p.locked_until - now())) / 60);
    return json_build_object('error', format('Too many wrong tries. Try again in %s min.', mins));
  end if;
  if p_pin ~ '^\d{4}$' and p.pin_hash = crypt(p_pin, p.pin_hash) then
    update profiles set failed_attempts = 0, locked_until = null where id = p.id;
    return _new_session(p.id);
  end if;
  update profiles
     set failed_attempts = case when failed_attempts + 1 >= 5 then 0 else failed_attempts + 1 end,
         locked_until    = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else null end
   where id = p.id;
  return json_build_object('error','Name or PIN is wrong.');
end $$;

-- Who is this device signed in as: {name} or {error}
create or replace function public.whoami(p_token uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare pid uuid := _profile_for(p_token); n text;
begin
  if pid is null then return json_build_object('error','signed_out'); end if;
  select display_name into n from profiles where id = pid;
  return json_build_object('name', n);
end $$;

-- Read your own log
create or replace function public.get_entries(p_token uuid)
returns table(date date, phase text, weight real, kj integer, sleep smallint, steps integer, note text)
language plpgsql stable security definer set search_path = public as $$
declare pid uuid := _profile_for(p_token);
begin
  if pid is null then raise exception 'signed_out'; end if;
  return query select e.date, e.phase, e.weight, e.kj, e.sleep, e.steps, e.note
               from entries e where e.profile_id = pid order by e.date;
end $$;

-- Save (add or replace) one day of your own log
create or replace function public.save_entry(p_token uuid, p_date date, p_phase text, p_weight numeric,
  p_kj integer, p_sleep integer, p_steps integer, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare pid uuid := _profile_for(p_token);
begin
  if pid is null then raise exception 'signed_out'; end if;
  insert into entries(profile_id, date, phase, weight, kj, sleep, steps, note)
  values (pid, p_date, p_phase, p_weight::real, p_kj, p_sleep::smallint, p_steps, nullif(btrim(p_note), ''))
  on conflict (profile_id, date) do update set
    phase = excluded.phase, weight = excluded.weight, kj = excluded.kj, sleep = excluded.sleep,
    steps = excluded.steps, note = excluded.note, updated_at = now();
end $$;

-- Sign this device out
create or replace function public.sign_out(p_token uuid) returns void
language sql security definer set search_path = public as $$ delete from sessions where token = p_token $$;

-- Only the app-facing functions can be called from the app.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.create_account(text, text), public.sign_in(text, text), public.whoami(uuid),
  public.get_entries(uuid),
  public.save_entry(uuid, date, text, numeric, integer, integer, integer, text),
  public.sign_out(uuid)
  to anon, authenticated;
