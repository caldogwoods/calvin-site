-- Games the user owns, for the Game Library page.
-- Run once in the Supabase SQL editor (or with `supabase db push`).
--
-- One row per copy: the same game on two platforms is two rows. `platform` is
-- free text (the page suggests common names). See src/game-library/gameFormats.js.

create table if not exists public.game_library (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  platform text not null check (char_length(trim(platform)) > 0),
  format text not null check (format in ('physical', 'digital', 'subscription')),
  created_at timestamptz not null default now()
);

create index if not exists game_library_user on public.game_library (user_id);

alter table public.game_library enable row level security;

create policy "Users read their own library"
  on public.game_library for select
  using (auth.uid() = user_id);

create policy "Users add to their own library"
  on public.game_library for insert
  with check (auth.uid() = user_id);
