// IGDB game search, for the "Add a game" form on the Game Library page.
//
// POST body (JSON), with the user's Supabase session as the Bearer token:
//   { "query": "elden ring" }
// Response:
//   { "results": [{ id, name, year, platforms, coverUrl, thumbUrl }] }
//
// IGDB (https://api-docs.igdb.com) signs in with a Twitch app. Function secrets:
//   IGDB_CLIENT_ID      the app's Client ID (https://dev.twitch.tv/console/apps)
//   IGDB_CLIENT_SECRET  the app's Client Secret

import { createClient } from 'npm:@supabase/supabase-js@2';

const ALLOWED_ORIGINS = ['https://caldogwoods.github.io', 'http://localhost:3000'];

const TOKEN_URL = 'https://id.twitch.tv/oauth2/token';
const GAMES_URL = 'https://api.igdb.com/v4/games';
const IMAGE_URL = 'https://images.igdb.com/igdb/image/upload';
const MAX_RESULTS = 8;

const clientId = Deno.env.get('IGDB_CLIENT_ID') || '';
const clientSecret = Deno.env.get('IGDB_CLIENT_SECRET') || '';

const admin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  {
    auth: { persistSession: false },
  },
);

// ---------------------------------------------------------------------------
// Twitch app token
// ---------------------------------------------------------------------------

// Kept while this function instance runs; a token lasts about 60 days
let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }
  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'client_credentials',
  });
  const response = await fetch(`${TOKEN_URL}?${params}`, { method: 'POST' });
  if (!response.ok) {
    throw new Error(`Twitch token request failed with status ${response.status}`);
  }
  const body = await response.json();
  // Renew one minute before it expires
  cachedToken = {
    value: body.access_token,
    expiresAt: Date.now() + (body.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

// The query goes inside quotes in IGDB's query text, so quotes and backslashes
// would break it
function cleanQuery(text: unknown): string {
  return String(text || '')
    .replace(/["\\]/g, ' ')
    .trim()
    .slice(0, 100);
}

function imageUrl(imageId: string, size: string): string {
  return `${IMAGE_URL}/${size}/${imageId}.jpg`;
}

// deno-lint-ignore no-explicit-any
function toResult(game: any) {
  const imageId = game.cover?.image_id;
  // IGDB dates are seconds since 1970
  let year = null;
  if (game.first_release_date) {
    year = new Date(game.first_release_date * 1000).getUTCFullYear();
  }
  const platforms = (game.platforms || [])
    // deno-lint-ignore no-explicit-any
    .map((platform: any) => platform.abbreviation)
    .filter(Boolean);
  return {
    id: game.id,
    name: game.name,
    year,
    platforms,
    coverUrl: imageId ? imageUrl(imageId, 't_cover_big') : null,
    thumbUrl: imageId ? imageUrl(imageId, 't_cover_small') : null,
  };
}

async function searchGames(query: string) {
  const token = await getToken();
  const response = await fetch(GAMES_URL, {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: [
      `search "${query}";`,
      'fields name, first_release_date, cover.image_id, platforms.abbreviation;',
      `limit ${MAX_RESULTS};`,
    ].join(' '),
  });
  // A token that Twitch no longer accepts: get a new one on the next search
  if (response.status === 401) {
    cachedToken = null;
  }
  if (!response.ok) {
    throw new Error(`IGDB search failed with status ${response.status}`);
  }
  const games = await response.json();
  return games.map(toResult);
}

// ---------------------------------------------------------------------------
// Request handler
// ---------------------------------------------------------------------------

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

Deno.serve(async (request) => {
  const headers = corsHeaders(request);
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers });
  }

  const json = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...headers, 'Content-Type': 'application/json' },
    });

  if (!clientId || !clientSecret) {
    return json({ error: 'Game search is not set up yet.' }, 503);
  }

  try {
    const jwt = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
    const {
      data: { user },
    } = await admin.auth.getUser(jwt);
    if (!user) {
      return json({ error: 'Not signed in.' }, 401);
    }

    const body = await request.json().catch(() => ({}));
    const query = cleanQuery(body.query);
    if (query.length < 2) {
      return json({ results: [] });
    }
    return json({ results: await searchGames(query) });
  } catch (err) {
    console.error(err);
    return json({ error: 'Could not reach IGDB. Try again later.' }, 502);
  }
});
