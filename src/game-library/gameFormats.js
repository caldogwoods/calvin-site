export const FORMATS = [
  { key: 'physical', label: 'Physical' },
  { key: 'digital', label: 'Digital' },
  { key: 'subscription', label: 'Subscription' },
];

export const FORMAT_LABELS = Object.fromEntries(
  FORMATS.map((format) => [format.key, format.label]),
);

// The only platforms a game can have. The database allows the same list; keep it the same
// as the check in supabase/migrations/20261203000000_game_library_delete_and_platforms.sql.
export const PLATFORMS = [
  'PS5',
  'PS4',
  'PS4/PS5',
  'Nintendo Switch 2',
  'Nintendo Switch',
  'Steam',
  'GOG',
  'Epic Games Store',
];

// For comparing names: "  Elden Ring" and "elden ring" are the same game
export function sameName(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}
