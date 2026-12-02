import React from 'react';
import { Link } from 'react-router-dom';
import styles from './styles/LevelBadge.module.css';

// The level and points in the tracker header; it links to the stats page
export default function LevelBadge({ currentLevel, nextLevel, totalPoints }) {
  return (
    <Link to="/exercise-stats" className={styles.link}>
      <div className={styles.badge}>
        <span className={styles.emoji}>{currentLevel.emoji}</span>
        <div>
          <div className={styles.title}>{currentLevel.title}</div>
          <div className={styles.points}>{Math.round(totalPoints * 10) / 10} points</div>
          {nextLevel && (
            <div className={styles.nextLevel}>
              {Math.round((nextLevel.points - totalPoints) * 10) / 10} to {nextLevel.title}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
