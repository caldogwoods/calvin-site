import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SegmentedControl from '../ui/SegmentedControl';
import EmptyState from '../ui/EmptyState';
import PlatformChip from './PlatformChip';
import { formatDate, formatHours } from './format';
import styles from './styles/GameList.module.css';

const PAGE_SIZE = 25;

const SORTS = [
  {
    key: 'recent',
    label: 'Recent',
    compare: (a, b) => (b.lastPlayed || '').localeCompare(a.lastPlayed || ''),
  },
  {
    key: 'most',
    label: 'Most played',
    compare: (a, b) => (b.playMinutes || 0) - (a.playMinutes || 0),
  },
  {
    key: 'name',
    label: 'A–Z',
    compare: (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  },
];

function GameCover({ src, name }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`${styles.cover} ${styles.coverPlaceholder}`} aria-hidden="true">
        🎮
      </div>
    );
  }
  return (
    <img
      className={styles.cover}
      src={src}
      alt=""
      loading="lazy"
      onError={() => {
        setFailed(true);
      }}
      title={name}
    />
  );
}

function GameRow({ game }) {
  return (
    // Opens the game's trophies; the game is passed along for the header
    <Link className={styles.row} to={`/play-history/playstation/${game.id}`} state={{ game }}>
      <GameCover src={game.imageUrl} name={game.name} />
      <div className={styles.main}>
        <span className={styles.name}>{game.name}</span>
        <span className={styles.meta}>
          <PlatformChip platform={game.platform} />
          <span>
            <span className={styles.dateLabel}>First played</span> {formatDate(game.firstPlayed)}
          </span>
          <span>
            <span className={styles.dateLabel}>Last played</span> {formatDate(game.lastPlayed)}
          </span>
        </span>
      </div>
      <div className={styles.numbers}>
        <span className={styles.hours}>{formatHours(game.playMinutes)}</span>
        <span className={styles.sessions}>
          {game.playCount.toLocaleString()} {game.playCount === 1 ? 'session' : 'sessions'}
        </span>
      </div>
      <span className={styles.arrow} aria-hidden="true">
        ›
      </span>
    </Link>
  );
}

export default function GameList({ games }) {
  const [sortKey, setSortKey] = useState('recent');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const shown = useMemo(() => {
    const sort = SORTS.find((s) => s.key === sortKey);
    const q = query.trim().toLowerCase();
    return games.filter((game) => !q || game.name.toLowerCase().includes(q)).sort(sort.compare);
  }, [games, sortKey, query]);

  return (
    <>
      <div className={styles.toolbar}>
        <SegmentedControl
          label="Sort games"
          options={SORTS}
          value={sortKey}
          onChange={(key) => {
            setSortKey(key);
            setVisible(PAGE_SIZE);
          }}
        />
        <input
          className={styles.search}
          type="search"
          placeholder="Search games"
          aria-label="Search games"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisible(PAGE_SIZE);
          }}
        />
      </div>

      <ul className={styles.list}>
        {shown.slice(0, visible).map((game) => (
          <li key={game.id}>
            <GameRow game={game} />
          </li>
        ))}
      </ul>

      {shown.length === 0 && (
        <EmptyState>
          <p>No games match “{query}”.</p>
        </EmptyState>
      )}

      {visible < shown.length && (
        <button
          type="button"
          className={styles.more}
          onClick={() => {
            setVisible((v) => v + PAGE_SIZE);
          }}
        >
          Show more ({(shown.length - visible).toLocaleString()} left)
        </button>
      )}
    </>
  );
}
