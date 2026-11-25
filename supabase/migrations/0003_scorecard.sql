-- PRD v2 5.3 — Karta dnia: jeden wiersz na dzień, 7 punktów (checks: {"word":true,...}).
-- Uruchom w Supabase → SQL Editor po 0001 i 0002.

create table if not exists public.scorecard_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  date date not null,
  checks jsonb not null default '{}'::jsonb,
  unique (user_id, date)
);

alter table public.scorecard_days enable row level security;
drop policy if exists owner_all on public.scorecard_days;
create policy owner_all on public.scorecard_days for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- „Usuń wszystkie moje dane” obejmuje też kartę dnia.
create or replace function public.delete_my_data()
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  delete from chat_messages; delete from oaths; delete from profile_facts; delete from habit_logs;
  delete from habits; delete from relapses; delete from streaks; delete from triggers_log;
  delete from daily_interviews; delete from priorities; delete from scorecard_days; delete from calendar_blocks; delete from goal_steps;
  delete from goals; delete from notes; delete from ideas; delete from incomes; delete from expenses;
  delete from categories; delete from budgets; delete from measurements; delete from leads_log;
  delete from weekly_reviews; delete from monthly_reviews; delete from push_subscriptions; delete from settings;
  -- RLS scopes every delete to auth.uid(); nobody else's rows are visible here.
end $$;
