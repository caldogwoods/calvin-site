-- Game Library: let users remove games, and allow only the listed platforms.
-- Run once in the Supabase SQL editor, after the other game_library migrations.

create policy "Users delete from their own library"
  on public.game_library for delete
  using (auth.uid() = user_id);

-- Keep this list the same as PLATFORMS in src/game-library/gameFormats.js.
-- `not valid` checks only new and changed rows, so older rows with other
-- platform text stay. To find them:
--   select id, name, platform from public.game_library
--   where platform not in ('PS5', 'PS4', 'Nintendo Switch 2', 'Nintendo Switch',
--                          'Steam', 'GOG', 'Epic Games Store');
-- To add a platform later: drop this constraint and add it again with the new list.
alter table public.game_library
  add constraint game_library_platform_check
  check (
    platform in (
      'PS5',
      'PS4',
      'Nintendo Switch 2',
      'Nintendo Switch',
      'Steam',
      'GOG',
      'Epic Games Store'
    )
  )
  not valid;
