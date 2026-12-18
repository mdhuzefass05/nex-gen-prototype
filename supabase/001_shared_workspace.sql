-- Run this in Supabase SQL Editor after creating the two Auth users.
-- Replace the two UUID placeholders at the bottom with their Auth user IDs.

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username in ('salman11', 'huzefa05'))
);

alter table public.app_admins enable row level security;
revoke all on table public.app_admins from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select on table public.app_admins to authenticated;

drop policy if exists "Admins can read their own allowlist row" on public.app_admins;
create policy "Admins can read their own allowlist row"
  on public.app_admins for select to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.app_state (
  id integer primary key check (id = 1),
  payload jsonb not null default '{"projects":[],"members":[],"workLogs":[]}'::jsonb,
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now()
);

insert into public.app_state (id) values (1) on conflict (id) do nothing;

alter table public.app_state enable row level security;
revoke all on table public.app_state from public, anon, authenticated;
grant select, update on table public.app_state to authenticated;

drop policy if exists "Allowlisted admins can read shared app state" on public.app_state;
create policy "Allowlisted admins can read shared app state"
  on public.app_state for select to authenticated
  using (exists (
    select 1 from public.app_admins a
    where a.user_id = (select auth.uid())
  ));

drop policy if exists "Allowlisted admins can update shared app state" on public.app_state;
create policy "Allowlisted admins can update shared app state"
  on public.app_state for update to authenticated
  using (exists (
    select 1 from public.app_admins a
    where a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.app_admins a
    where a.user_id = (select auth.uid())
  ));

-- After creating both users in Authentication > Users, paste their UUIDs below
-- and run these two statements. Find IDs in Authentication > Users.
-- insert into public.app_admins (user_id, username)
-- values
--   ('PASTE-SALMAN-USER-UUID-HERE', 'salman11'),
--   ('PASTE-HUZEFA-USER-UUID-HERE', 'huzefa05');
