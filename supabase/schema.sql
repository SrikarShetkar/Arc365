-- Arc365 private cloud sync: run in Supabase SQL Editor after creating a project.
create table if not exists public.arc_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  entry_date date not null,
  status text not null default 'done' check (status in ('done')),
  minutes integer not null default 0 check (minutes between 0 and 1440),
  note text not null default '',
  review text,
  proof text,
  updated_at timestamptz not null default now(),
  primary key(user_id,module_id,entry_date)
);
alter table public.arc_entries add column if not exists proof text;
alter table public.arc_entries enable row level security;
drop policy if exists "Users read their own entries" on public.arc_entries;
drop policy if exists "Users insert their own entries" on public.arc_entries;
drop policy if exists "Users update their own entries" on public.arc_entries;
drop policy if exists "Users delete their own entries" on public.arc_entries;

create policy "Users read their own entries" on public.arc_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert their own entries" on public.arc_entries for insert to authenticated with check ((select auth.uid()) = user_id and entry_date = (now() at time zone 'Asia/Kolkata')::date and entry_date between date '2027-01-01' and date '2027-12-31' and proof is not null);
create policy "Users update their own entries" on public.arc_entries for update to authenticated using ((select auth.uid()) = user_id and entry_date = (now() at time zone 'Asia/Kolkata')::date and entry_date between date '2027-01-01' and date '2027-12-31' and proof is not null) with check ((select auth.uid()) = user_id and entry_date = (now() at time zone 'Asia/Kolkata')::date and entry_date between date '2027-01-01' and date '2027-12-31' and proof is not null);
-- Historical records are read-only through client policies. Account deletion remains supported by cascade.
create index if not exists arc_entries_by_date on public.arc_entries(user_id,entry_date desc);
