import React from 'react';
import CoverThumb from './CoverThumb';
import styles from './styles/GameSearchResults.module.css';

const MAX_PLATFORMS = 4;

function platformText(platforms) {
  if (platforms.length <= MAX_PLATFORMS) {
    return platforms.join(', ');
  }
  return `${platforms.slice(0, MAX_PLATFORMS).join(', ')} +${platforms.length - MAX_PLATFORMS}`;
}

function ResultButton({ game, onPick }) {
  const details = [game.year, platformText(game.platforms)].filter(Boolean).join(' · ');
  return (
    <button
      type="button"
      className={styles.result}
      onClick={() => {
        onPick(game);
      }}
    >
      <CoverThumb src={game.thumbUrl} size="md" />
      <span className={styles.text}>
        <span className={styles.name}>{game.name}</span>
        {details && <span className={styles.details}>{details}</span>}
      </span>
    </button>
  );
}

// IGDB matches for the typed name; picking one fills in the name and cover
export default function GameSearchResults({ results, searching, error, onPick }) {
  if (error) {
    return <p className={styles.status}>{error} You can still type the name.</p>;
  }
  if (searching && results.length === 0) {
    return <p className={styles.status}>Searching IGDB…</p>;
  }
  if (results.length === 0) {
    return null;
  }
  return (
    <ul className={styles.list} aria-label="Matching games">
      {results.map((game) => (
        <li key={game.id}>
          <ResultButton game={game} onPick={onPick} />
        </li>
      ))}
    </ul>
  );
}
