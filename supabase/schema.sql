-- MotionOS Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- USER SETTINGS
-- ============================================
create table public.user_settings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null unique,
  focus_duration int default 25 not null,
  break_duration int default 5 not null,
  wake_time text default '07:00' not null,
  work_start_time text default '09:00' not null,
  morning_reminder_time text default '07:30' not null,
  first_block_reminder_time text default '09:00' not null,
  evening_reminder_time text default '21:00' not null,
  theme text default 'system' not null,
  morning_checklist_items jsonb default '["meds_taken","water","protein","light","movement","no_inbox_before_first_block","no_wandering"]'::jsonb not null,
  custom_trigger_categories jsonb default '[]'::jsonb not null,
  custom_structure_items jsonb default '[]'::jsonb not null,
  notifications_enabled boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.user_settings enable row level security;
create policy "Users can view own settings" on public.user_settings for select using (auth.uid() = user_id);
create policy "Users can update own settings" on public.user_settings for update using (auth.uid() = user_id);
create policy "Users can insert own settings" on public.user_settings for insert with check (auth.uid() = user_id);

-- ============================================
-- DAILY PLANS (Must / Should / If-extra)
-- ============================================
create table public.daily_plans (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  must_task text default '' not null,
  should_task text default '' not null,
  extra_task text default '' not null,
  locked boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, date)
);

alter table public.daily_plans enable row level security;
create policy "Users can view own plans" on public.daily_plans for select using (auth.uid() = user_id);
create policy "Users can insert own plans" on public.daily_plans for insert with check (auth.uid() = user_id);
create policy "Users can update own plans" on public.daily_plans for update using (auth.uid() = user_id);
create policy "Users can delete own plans" on public.daily_plans for delete using (auth.uid() = user_id);

-- ============================================
-- MORNING CHECK-INS
-- ============================================
create table public.morning_checkins (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  sleep_quality int check (sleep_quality between 1 and 5),
  physical_energy int check (physical_energy between 1 and 5),
  mental_clarity int check (mental_clarity between 1 and 5),
  anxiety_tension int check (anxiety_tension between 1 and 5),
  shame_self_attack int check (shame_self_attack between 1 and 5),
  meds_taken boolean,
  protocol_completed boolean default false not null,
  checklist_state jsonb default '{}'::jsonb not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, date)
);

alter table public.morning_checkins enable row level security;
create policy "Users can view own morning checkins" on public.morning_checkins for select using (auth.uid() = user_id);
create policy "Users can insert own morning checkins" on public.morning_checkins for insert with check (auth.uid() = user_id);
create policy "Users can update own morning checkins" on public.morning_checkins for update using (auth.uid() = user_id);

-- ============================================
-- EVENING CHECK-INS
-- ============================================
create table public.evening_checkins (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  physical_energy int check (physical_energy between 1 and 5),
  mental_clarity int check (mental_clarity between 1 and 5),
  anxiety_tension int check (anxiety_tension between 1 and 5),
  shame_self_attack int check (shame_self_attack between 1 and 5),
  did_start boolean,
  did_finish_ugly_thing boolean,
  did_protect_first_block boolean,
  what_helped text default '' not null,
  what_derailed text default '' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, date)
);

alter table public.evening_checkins enable row level security;
create policy "Users can view own evening checkins" on public.evening_checkins for select using (auth.uid() = user_id);
create policy "Users can insert own evening checkins" on public.evening_checkins for insert with check (auth.uid() = user_id);
create policy "Users can update own evening checkins" on public.evening_checkins for update using (auth.uid() = user_id);

-- ============================================
-- TIMER SESSIONS
-- ============================================
create table public.timer_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  planned_duration int not null default 25,
  actual_duration int,
  result text check (result in ('completed', 'partial', 'bailed')),
  note text default '' not null,
  before_noon boolean default false not null,
  created_at timestamptz default now() not null
);

alter table public.timer_sessions enable row level security;
create policy "Users can view own sessions" on public.timer_sessions for select using (auth.uid() = user_id);
create policy "Users can insert own sessions" on public.timer_sessions for insert with check (auth.uid() = user_id);
create policy "Users can update own sessions" on public.timer_sessions for update using (auth.uid() = user_id);

-- ============================================
-- AVOIDANCE LOGS
-- ============================================
create table public.avoidance_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  avoided_task text not null,
  substitute_behavior text default '' not null,
  trigger_category text not null,
  emotion_state text default '' not null,
  time_of_day text default '' not null,
  note text default '' not null,
  created_at timestamptz default now() not null
);

alter table public.avoidance_logs enable row level security;
create policy "Users can view own logs" on public.avoidance_logs for select using (auth.uid() = user_id);
create policy "Users can insert own logs" on public.avoidance_logs for insert with check (auth.uid() = user_id);
create policy "Users can update own logs" on public.avoidance_logs for update using (auth.uid() = user_id);
create policy "Users can delete own logs" on public.avoidance_logs for delete using (auth.uid() = user_id);

-- ============================================
-- DAILY NOTES
-- ============================================
create table public.daily_notes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  content text not null,
  created_at timestamptz default now() not null
);

alter table public.daily_notes enable row level security;
create policy "Users can view own notes" on public.daily_notes for select using (auth.uid() = user_id);
create policy "Users can insert own notes" on public.daily_notes for insert with check (auth.uid() = user_id);
create policy "Users can update own notes" on public.daily_notes for update using (auth.uid() = user_id);
create policy "Users can delete own notes" on public.daily_notes for delete using (auth.uid() = user_id);

-- ============================================
-- EXTERNAL STRUCTURE LOGS
-- ============================================
create table public.structure_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  items jsonb default '{}'::jsonb not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, date)
);

alter table public.structure_logs enable row level security;
create policy "Users can view own structure logs" on public.structure_logs for select using (auth.uid() = user_id);
create policy "Users can insert own structure logs" on public.structure_logs for insert with check (auth.uid() = user_id);
create policy "Users can update own structure logs" on public.structure_logs for update using (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================
create index idx_daily_plans_user_date on public.daily_plans(user_id, date);
create index idx_morning_checkins_user_date on public.morning_checkins(user_id, date);
create index idx_evening_checkins_user_date on public.evening_checkins(user_id, date);
create index idx_timer_sessions_user_date on public.timer_sessions(user_id, date);
create index idx_avoidance_logs_user_date on public.avoidance_logs(user_id, date);
create index idx_daily_notes_user_date on public.daily_notes(user_id, date);
create index idx_structure_logs_user_date on public.structure_logs(user_id, date);
