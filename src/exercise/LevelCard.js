import React from 'react';
import CardHeading from '../ui/CardHeading';
import styles from './styles/LevelCard.module.css';

export default function LevelCard({ currentLevel, totalPoints }) {
  return (
    <section className={styles.card}>
      <CardHeading onGradient>Current Level</CardHeading>
      <div className={styles.display}>
        <span className={styles.emoji}>{currentLevel.emoji}</span>
        <div>
          <div className={styles.title}>{currentLevel.title}</div>
          <div className={styles.points}>{Math.round(totalPoints * 10) / 10} points</div>
        </div>
      </div>
    </section>
  );
}
