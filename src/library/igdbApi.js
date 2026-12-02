import { supabase } from '../supabaseClient';

// Calls the `igdb` Supabase edge function (supabase/functions/igdb) as the
// signed-in user. Returns [{ id, name, year, platforms, coverUrl, thumbUrl }].
export async function searchGames(query) {
  const { data, error } = await supabase.functions.invoke('igdb', { body: { query } });
  if (error) {
    let message = 'Game search is not available right now.';
    try {
      const details = await error.context.json();
      if (details.error) {
        message = details.error;
      }
    } catch {
      // Not a JSON error response; keep the general message
    }
    throw new Error(message);
  }
  return data.results;
}
