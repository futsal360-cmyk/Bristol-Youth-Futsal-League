-- Run this once in the Supabase SQL editor.
-- The website server uses the service role key. Parents never receive it.
-- Anonymous visitors cannot read this table. The site publishes first name,
-- team, division, position, and shirt number only.

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  parent_name text not null check (char_length(parent_name) between 2 and 80),
  parent_email text not null check (char_length(parent_email) between 5 and 120),
  parent_phone text not null check (char_length(parent_phone) between 10 and 16),
  child_full_name text not null check (char_length(child_full_name) between 3 and 80),
  child_first_name text not null check (char_length(child_first_name) between 1 and 40),
  team text not null check (char_length(team) between 2 and 80),
  division text not null check (char_length(division) between 2 and 20),
  position text not null check (position in ('Goalkeeper', 'Outfielder', 'Fixo', 'Ala', 'Pivot')),
  shirt_number integer not null check (shirt_number between 1 and 99)
);

create index if not exists registrations_team_number_idx
  on public.registrations (team, shirt_number);

create unique index if not exists registrations_team_child_idx
  on public.registrations (team, lower(child_full_name));

alter table public.registrations enable row level security;

revoke all on table public.registrations from anon, authenticated;
grant select, insert, update on table public.registrations to service_role;

-- Existing projects: parents can correct a player from their account.
grant update on table public.registrations to service_role;

-- Existing projects: allow the simpler position, and keep older rows valid.
alter table public.registrations drop constraint if exists registrations_position_check;
alter table public.registrations add constraint registrations_position_check
  check (position in ('Goalkeeper', 'Outfielder', 'Fixo', 'Ala', 'Pivot'));

-- Existing projects: more than one player on a team may share a shirt number.
drop index if exists public.registrations_team_number_idx;
create index if not exists registrations_team_number_idx
  on public.registrations (team, shirt_number);
