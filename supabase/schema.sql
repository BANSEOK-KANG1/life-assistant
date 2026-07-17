-- Life Assistant schema (Supabase / Postgres)
-- Optional when migrating off local SQLite. Prisma schema is the local source of truth.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  name text,
  created_at timestamptz default now()
);

create table if not exists user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references profiles(id) on delete cascade,
  briefing_hour int default 7,
  interest_keywords jsonb default '[]'::jsonb,
  english_level text default 'intermediate'
);

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  feed_url text unique not null,
  category text not null,
  enabled boolean default true,
  outlet text
);

create table if not exists briefings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  date text not null,
  type text not null,
  payload jsonb not null,
  created_at timestamptz default now(),
  unique (user_id, date, type)
);

create index if not exists briefings_date_type_idx on briefings(date, type);

create table if not exists english_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  word text not null,
  meaning text not null,
  example_en text,
  example_ko text,
  status text default 'new',
  source_title text,
  source_url text,
  created_at timestamptz default now(),
  next_review_at timestamptz
);

alter table briefings enable row level security;
alter table english_items enable row level security;
alter table user_settings enable row level security;

create policy "own briefings" on briefings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own english" on english_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own settings" on user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
