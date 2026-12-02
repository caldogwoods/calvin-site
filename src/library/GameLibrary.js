import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import Banner from '../ui/Banner';
import AddGameForm from './AddGameForm';
import LibraryList from './LibraryList';
import { FORMATS } from './gameFormats';
import styles from './styles/GameLibrary.module.css';

const COLUMNS = 'id, name, platform, format, cover_url';

const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });

function matchesQuery(game, query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return game.name.toLowerCase().includes(q) || game.platform.toLowerCase().includes(q);
}

// "All", then one choice for each format, each with its number of games
function formatFilterOptions(games) {
  const countOf = (key) => games.filter((game) => game.format === key).length;
  const formatOptions = FORMATS.map((format) => ({
    key: format.key,
    label: `${format.label} ${countOf(format.key)}`,
  }));
  return [{ key: 'all', label: `All ${games.length}` }, ...formatOptions];
}

// Games the user owns: add new purchases, and search to see what is owned
export default function GameLibrary() {
  const { user } = useAuth();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');

  const fetchGames = useCallback(async () => {
    const { data, error: queryError } = await supabase
      .from('game_library')
      .select(COLUMNS)
      .eq('user_id', user.id);
    if (queryError) {
      setError(`Could not load your library: ${queryError.message}`);
    } else {
      setGames(data);
    }
    setLoading(false);
  }, [user.id]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  // Gives back true when the game was saved, so the form can clear
  const addGame = async ({ name, platform, format, coverUrl }) => {
    setError('');
    const { data, error: queryError } = await supabase
      .from('game_library')
      .insert({
        user_id: user.id,
        name: name.trim(),
        platform,
        format,
        cover_url: coverUrl.trim() || null,
      })
      .select(COLUMNS)
      .single();
    if (queryError) {
      setError(`Could not save: ${queryError.message}`);
      return false;
    }
    setGames((current) => [...current, data]);
    return true;
  };

  const removeGame = async (game) => {
    if (!window.confirm(`Remove "${game.name}" (${game.platform}) from your library?`)) {
      return;
    }
    setError('');
    // .select() gives back the deleted rows. Row-level security blocks a delete
    // without an error, so an empty result means nothing was removed.
    const { data, error: queryError } = await supabase
      .from('game_library')
      .delete()
      .eq('id', game.id)
      .select('id');
    if (queryError) {
      setError(`Could not remove: ${queryError.message}`);
    } else if (data.length === 0) {
      setError('Could not remove: the database did not allow it. Is the delete policy set up?');
    } else {
      setGames((current) => current.filter((item) => item.id !== game.id));
    }
  };

  const shown = useMemo(() => {
    const inFormat = (game) => formatFilter === 'all' || game.format === formatFilter;
    return games.filter((game) => inFormat(game) && matchesQuery(game, query)).sort(byName);
  }, [games, query, formatFilter]);

  const filterOptions = useMemo(() => formatFilterOptions(games), [games]);

  if (loading) {
    return (
      <Page>
        <p>Loading...</p>
      </Page>
    );
  }

  const countLabel = games.length === 1 ? '1 game' : `${games.length.toLocaleString()} games`;

  return (
    <Page>
      <PageHeader title="Game Library" subtitle={countLabel} />

      {error && (
        <div className={styles.error}>
          <Banner tone="error">{error}</Banner>
        </div>
      )}

      <div className={styles.grid}>
        <Card title="Add a game" padded>
          <AddGameForm games={games} onAdd={addGame} />
        </Card>
        <Card title="Owned games">
          <LibraryList
            games={shown}
            total={games.length}
            query={query}
            onQueryChange={setQuery}
            filterOptions={filterOptions}
            formatFilter={formatFilter}
            onFormatFilterChange={setFormatFilter}
            onRemove={removeGame}
          />
        </Card>
      </div>
    </Page>
  );
}
