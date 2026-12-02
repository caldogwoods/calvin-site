import React from 'react';
import ProgressBar from '../ui/ProgressBar';
import styles from './styles/OpmProgressBar.module.css';

// Bar for one exercise; it shows the percent of the goal, which can go over 100
export default function OpmProgressBar({ label, total, goal }) {
  const percent = Math.round((total / goal) * 100);
  const percentClass = percent > 100 ? `${styles.percent} ${styles.over}` : styles.percent;
  return (
    <div className={styles.progress}>
      <ProgressBar percent={percent} label={label} muted={percent < 100} />
      <span className={percentClass}>{percent}%</span>
    </div>
  );
}
