-- Cover images for the Game Library page.
-- Run once in the Supabase SQL editor, after 20261201000000_game_library.sql.
--
-- A link to the image, not the image itself. The add form fills it from an IGDB
-- search (supabase/functions/igdb), or the user pastes any image link.

alter table public.game_library
  add column if not exists cover_url text;
