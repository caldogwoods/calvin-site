import React from 'react';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';
import PlatformChip from './PlatformChip';
import { formatDate } from './format';
import { TYPE_LABELS, TYPE_ORDER } from './trophyTypes';
import styles from './styles/TrophyHeader.module.css';

function formatHoursPlayed(minutes) {
  if (!minutes) {
    return null;
  }
  if (minutes < 60) {
    return `${minutes}m played`;
  }
  return `${Math.round(minutes / 60).toLocaleString()}h played`;
}

const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);

function TrophyProgress({ game }) {
  return (
    <>
      <div className={styles.progress}>
        <ProgressBar percent={game.progress} label="Trophies earned" size="sm" />
        <span>{game.progress}%</span>
      </div>
      <div className={styles.counts}>
        <span className={styles.countTotal}>
          {sum(game.earnedCounts)} / {sum(game.definedCounts)} trophies
        </span>
        {TYPE_ORDER.filter((type) => game.definedCounts[type]).map((type) => (
          <span key={type} className={styles.count}>
            <span className={`${styles.dot} ${styles[type]}`} aria-hidden="true" />
            {TYPE_LABELS[type]} {game.earnedCounts[type]}/{game.definedCounts[type]}
          </span>
        ))}
      </div>
    </>
  );
}

// Cover, name, and progress at the top of the trophy page.
// game is null until the trophies load.
export default function TrophyHeader({
  name,
  cover,
  platform,
  playMinutes,
  updatedAt,
  refreshing,
  onRefresh,
  game,
}) {
  return (
    <div className={styles.header}>
      {cover ? (
        <img className={styles.cover} src={cover} alt="" />
      ) : (
        <div className={`${styles.cover} ${styles.coverPlaceholder}`}>🎮</div>
      )}
      <div className={styles.heading}>
        <h2 className={styles.title}>{name}</h2>
        <div className={styles.subline}>
          {platform && <PlatformChip platform={platform} />}
          {formatHoursPlayed(playMinutes)}
        </div>
        {updatedAt && (
          <div className={styles.updated}>
            Updated {formatDate(updatedAt)}
            <Button variant="text" onClick={onRefresh} disabled={refreshing}>
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </Button>
          </div>
        )}
        {game && <TrophyProgress game={game} />}
      </div>
    </div>
  );
}
