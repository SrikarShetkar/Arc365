-- Arc365 private cloud sync: run in Supabase SQL Editor after creating a project.
create table if not exists public.arc_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  entry_date date not null,
  status text not null default 'done' check (status in ('done')),
  minutes integer not null default 0 check (minutes between 0 and 1440),
  note text not null default '',
  review text,
  updated_at timestamptz not null default now(),
  primary key(user_id,module_id,entry_date)
);
alter table public.arc_entries enable row level security;
create policy "Users read their own entries" on public.arc_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert their own entries" on public.arc_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own entries" on public.arc_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own entries" on public.arc_entries for delete to authenticated using ((select auth.uid()) = user_id);
create index if not exists arc_entries_by_date on public.arc_entries(user_id,entry_date desc);
