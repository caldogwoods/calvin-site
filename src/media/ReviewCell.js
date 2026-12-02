import React from 'react';
import { formatDate, isMissing } from './reviewValues';
import styles from './styles/ReviewCell.module.css';

// The value in one table cell, shown by the column's kind (see mediaTypes.js)

const MAX_SCORE = 10;

const SCORE_CLASSES = {
  great: styles.great,
  good: styles.good,
  mixed: styles.mixed,
  poor: styles.poor,
};

function scoreTier(score) {
  if (score >= 9) {
    return 'great';
  }
  if (score >= 7) {
    return 'good';
  }
  if (score >= 5) {
    return 'mixed';
  }
  return 'poor';
}

const MISSING = <span className={styles.muted}>—</span>;

function DateRange({ start, end, ongoingLabel }) {
  if (!start) {
    return MISSING;
  }
  return (
    <div className={styles.range}>
      <span>{formatDate(start)}</span>
      {!end && <span className={styles.ongoing}>{ongoingLabel}</span>}
      {/* A one-day range (such as a movie) shows only the one date */}
      {end && end !== start && <span className={styles.muted}>to {formatDate(end)}</span>}
    </div>
  );
}

function ScoreBadge({ score }) {
  return (
    <span className={`${styles.score} ${SCORE_CLASSES[scoreTier(score)]}`}>
      {score}
      <span className={styles.scoreMax}>/{MAX_SCORE}</span>
    </span>
  );
}

export default function ReviewCell({ column, entry }) {
  const value = entry[column.key];
  switch (column.kind) {
    case 'range':
      return (
        <DateRange start={value} end={entry[column.endKey]} ongoingLabel={column.ongoingLabel} />
      );
    case 'date':
      return formatDate(value) || MISSING;
    case 'chip':
      return isMissing(value) ? MISSING : <span className={styles.chip}>{value}</span>;
    case 'score':
      return typeof value === 'number' ? <ScoreBadge score={value} /> : MISSING;
    default:
      return isMissing(value) ? MISSING : value;
  }
}
