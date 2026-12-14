-- GreekLOG: таблиця для синхронізації прогресу між пристроями
-- Запустити один раз: Supabase → SQL Editor → New query → вставити → Run

create table if not exists public.greeklog_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.greeklog_state enable row level security;

drop policy if exists "greeklog own select" on public.greeklog_state;
drop policy if exists "greeklog own insert" on public.greeklog_state;
drop policy if exists "greeklog own update" on public.greeklog_state;
drop policy if exists "greeklog own delete" on public.greeklog_state;

create policy "greeklog own select" on public.greeklog_state for select using (auth.uid() = user_id);
create policy "greeklog own insert" on public.greeklog_state for insert with check (auth.uid() = user_id);
create policy "greeklog own update" on public.greeklog_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "greeklog own delete" on public.greeklog_state for delete using (auth.uid() = user_id);
