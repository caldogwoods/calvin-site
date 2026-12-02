import React from 'react';
import styles from './styles/ProgressBar.module.css';

const SIZE_CLASSES = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

// A rounded bar that fills from left to right.
//   percent  0–100; values over 100 show a full bar
//   label    what the bar measures, for screen readers
//   size     'sm' (8px), 'md' (12px), or 'lg' (24px)
//   muted    a lighter fill, for a goal that is not done yet
export default function ProgressBar({ percent, label, size = 'md', muted = false }) {
  const fillWidth = Math.max(0, Math.min(percent, 100));
  const fillClass = muted ? `${styles.fill} ${styles.muted}` : styles.fill;
  return (
    <div
      className={`${styles.track} ${SIZE_CLASSES[size]}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fillWidth)}
    >
      <div className={fillClass} style={{ width: `${fillWidth}%` }} />
    </div>
  );
}
