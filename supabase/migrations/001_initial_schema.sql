-- Bharat Politics: Supabase PostgreSQL Schema & Row-Level Security
-- Run this migration in your Supabase SQL Editor or via Supabase CLI.

create extension if not exists "pgcrypto";

-- 1. Player Profiles (linked to auth.users)
create table if not exists public.player_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  preferred_difficulty text default 'normal' check (preferred_difficulty in ('easy', 'normal', 'hard')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Game Sessions / Save Slots (stores structured summary + full serialized simulation state)
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_name text not null,
  character_name text not null,
  party_name text not null,
  party_abbr text not null,
  difficulty text not null check (difficulty in ('easy', 'normal', 'hard')),
  current_turn integer not null default 1,
  current_date_label text not null default 'Jan 2026',
  current_role text not null default 'Party Founder',
  national_popularity numeric(5,2) not null default 5.0,
  party_funds numeric(14,2) not null default 100.0,
  state_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Political Parties Table (normalized queryable metadata)
create table if not exists public.political_parties (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  abbreviation text not null,
  president_name text not null,
  ideology text not null,
  color text not null,
  funds numeric(14,2) not null default 0,
  national_popularity numeric(5,2) not null default 0,
  is_player_party boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Party Members & Candidates
create table if not exists public.party_members (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_key text not null,
  name text not null,
  role text not null,
  state_id text not null,
  constituency_id text,
  experience integer not null default 50,
  popularity integer not null default 50,
  loyalty integer not null default 70,
  leadership integer not null default 50,
  created_at timestamptz not null default now()
);

-- 5. Election Results History
create table if not exists public.election_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  election_type text not null check (election_type in ('MLA', 'MP')),
  state_id text,
  title text not null,
  turn_conducted integer not null,
  total_seats integer not null,
  majority_mark integer not null,
  is_hung boolean not null default false,
  winning_party_id text not null,
  party_seats jsonb not null,
  party_vote_shares jsonb not null,
  created_at timestamptz not null default now()
);

-- 6. Governments (State CM & Central PM)
create table if not exists public.governments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  level text not null check (level in ('STATE', 'CENTRAL')),
  state_id text,
  leader_name text not null,
  ruling_party_id text not null,
  coalition_parties jsonb not null default '[]'::jsonb,
  ministers jsonb not null default '[]'::jsonb,
  active_policies jsonb not null default '[]'::jsonb,
  budget_crores numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Political Events & News Log
create table if not exists public.political_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  turn integer not null,
  headline text not null,
  category text not null,
  impact text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.player_profiles enable row level security;
alter table public.game_sessions enable row level security;
alter table public.political_parties enable row level security;
alter table public.party_members enable row level security;
alter table public.election_results enable row level security;
alter table public.governments enable row level security;
alter table public.political_events enable row level security;

-- Policies: Users can only read/write their own rows
create policy "Users manage own profile" on public.player_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own game sessions" on public.game_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own parties" on public.political_parties
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own party members" on public.party_members
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own election results" on public.election_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own governments" on public.governments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own political events" on public.political_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Performance indexes
create index if not exists idx_game_sessions_user_updated on public.game_sessions(user_id, updated_at desc);
create index if not exists idx_election_results_session on public.election_results(session_id, turn_conducted desc);
