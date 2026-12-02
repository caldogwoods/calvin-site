import React from 'react';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import SegmentedControl from '../ui/SegmentedControl';
import CoverThumb from './CoverThumb';
import { FORMAT_LABELS } from './gameFormats';
import styles from './styles/LibraryList.module.css';

const FORMAT_CLASSES = {
  physical: styles.physical,
  digital: styles.digital,
  subscription: styles.subscription,
};

function GameRow({ game, onRemove }) {
  return (
    <li className={styles.row}>
      <CoverThumb src={game.cover_url} />
      <div className={styles.info}>
        <span className={styles.name}>{game.name}</span>
        <span className={styles.platform}>{game.platform}</span>
      </div>
      <span className={`${styles.format} ${FORMAT_CLASSES[game.format]}`}>
        {FORMAT_LABELS[game.format]}
      </span>
      <Button
        variant="danger"
        onClick={() => {
          onRemove(game);
        }}
      >
        Remove
      </Button>
    </li>
  );
}

// Search box, format filter, and the owned games (already filtered and sorted).
// total is the size of the whole library, to tell "empty" from "no match".
export default function LibraryList({
  games,
  total,
  query,
  onQueryChange,
  filterOptions,
  formatFilter,
  onFormatFilterChange,
  onRemove,
}) {
  let noMatchText = 'No games in this format yet.';
  if (query.trim()) {
    noMatchText = `No games match “${query}”.`;
  }

  let body;
  if (total === 0) {
    body = (
      <EmptyState icon="🎮">
        <p>No games yet. Add the first one with the form.</p>
      </EmptyState>
    );
  } else if (games.length === 0) {
    body = (
      <EmptyState>
        <p>{noMatchText}</p>
      </EmptyState>
    );
  } else {
    body = (
      <ul className={styles.list}>
        {games.map((game) => (
          <GameRow key={game.id} game={game} onRemove={onRemove} />
        ))}
      </ul>
    );
  }

  return (
    <>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          type="search"
          placeholder="Search by name or platform"
          aria-label="Search games"
          value={query}
          onChange={(e) => {
            onQueryChange(e.target.value);
          }}
        />
        <div className={styles.filters}>
          <SegmentedControl
            label="Format"
            options={filterOptions}
            value={formatFilter}
            onChange={onFormatFilterChange}
          />
        </div>
      </div>
      {body}
    </>
  );
}
