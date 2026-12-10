-- Run this once in the Supabase SQL editor, after registrations.sql.
-- The website server uses the service role key. Club passwords are stored as
-- scrypt hashes, never as the password itself. Anonymous visitors cannot read
-- these tables.

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 120),
  password_hash text not null check (char_length(password_hash) between 20 and 200),
  approved boolean not null default false
);

alter table public.clubs add column if not exists approved boolean not null default false;
alter table public.clubs add column if not exists kit_colours text;
alter table public.clubs add column if not exists logo_url text;
alter table public.clubs drop constraint if exists clubs_kit_colours_length;
alter table public.clubs add constraint clubs_kit_colours_length
  check (kit_colours is null or char_length(kit_colours) between 2 and 60);

create unique index if not exists clubs_email_idx on public.clubs (lower(email));

create table if not exists public.club_teams (
  club_id uuid not null references public.clubs (id) on delete cascade,
  team text not null check (char_length(team) between 2 and 80),
  primary key (club_id, team)
);

alter table public.clubs enable row level security;
alter table public.club_teams enable row level security;

revoke all on table public.clubs from anon, authenticated;
revoke all on table public.club_teams from anon, authenticated;

grant select, insert, update, delete on table public.clubs to service_role;
grant select, insert, update, delete on table public.club_teams to service_role;
