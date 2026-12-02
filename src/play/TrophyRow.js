import React from 'react';
import { TYPE_LABELS } from './trophyTypes';
import styles from './styles/TrophyRow.module.css';

// PlayStation's rarity bands
function rarityLabel(rate) {
  if (rate == null) {
    return null;
  }
  if (rate <= 5) {
    return 'Ultra rare';
  }
  if (rate <= 15) {
    return 'Very rare';
  }
  if (rate <= 50) {
    return 'Rare';
  }
  return 'Common';
}

const RARITY_CLASSES = {
  'Ultra rare': styles.ultraRare,
  'Very rare': styles.veryRare,
  Rare: styles.rare,
  Common: styles.common,
};

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function TrophyRow({ trophy, groupName, reveal }) {
  const concealed = trophy.hidden && !trophy.earned && !reveal;
  const rarity = rarityLabel(trophy.earnedRate);
  const rowClass = trophy.earned ? styles.row : `${styles.row} ${styles.unearned}`;
  return (
    <li className={rowClass}>
      {concealed ? (
        <div className={`${styles.icon} ${styles.hiddenIcon}`} aria-hidden="true">
          ?
        </div>
      ) : (
        <img className={styles.icon} src={trophy.iconUrl} alt="" loading="lazy" />
      )}
      <div className={styles.main}>
        <span className={styles.name}>
          <span className={`${styles.type} ${styles[trophy.type]}`}>
            {TYPE_LABELS[trophy.type]}
          </span>
          {concealed ? 'Hidden trophy' : trophy.name}
        </span>
        <span className={styles.detail}>
          {concealed ? 'Earn this trophy, or reveal hidden trophies, to see it.' : trophy.detail}
        </span>
        {groupName && <span className={styles.group}>{groupName}</span>}
      </div>
      <div className={styles.side}>
        {trophy.earnedRate != null && (
          <span className={`${styles.rarity} ${RARITY_CLASSES[rarity]}`}>
            {trophy.earnedRate}% · {rarity}
          </span>
        )}
        <span className={styles.earnedDate}>
          {trophy.earned ? formatDateTime(trophy.earnedAt) : 'Not earned'}
        </span>
      </div>
    </li>
  );
}
