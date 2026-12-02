import { useEffect, useState } from 'react';
import { searchGames } from './igdbApi';

const MIN_LENGTH = 3;
const WAIT_MS = 400;

// Searches IGDB for the name being typed, after a short pause in typing.
// skip is true when the name came from a picked result, so it is not searched again.
export default function useGameSearch(name, skip) {
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const query = name.trim();
    if (skip || query.length < MIN_LENGTH) {
      setResults([]);
      setSearching(false);
      return undefined;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const found = await searchGames(query);
        if (!cancelled) {
          setResults(found);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setResults([]);
          setError(err.message);
        }
      }
      if (!cancelled) {
        setSearching(false);
      }
    }, WAIT_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [name, skip]);

  return { results, searching, error };
}
