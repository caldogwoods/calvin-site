import React from 'react';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';
import styles from './styles/GoalSummary.module.css';

// The current goal: target, what is left, and a progress bar
export default function GoalSummary({
  goal,
  pointsLeft,
  daysLeft,
  progressPercent,
  onEdit,
  onClear,
}) {
  return (
    <div className={styles.summary}>
      <div>
        {goal.name && <div className={styles.name}>{goal.name}</div>}
        <div className={styles.target}>
          {goal.target_points} points by {new Date(goal.end_date).toLocaleDateString()}
        </div>
        <div className={styles.status}>
          <div className={styles.stat}>
            <span className={styles.label}>Points Left:</span>
            <span className={styles.value}>{pointsLeft}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.label}>Days Left:</span>
            <span className={styles.value}>{daysLeft}</span>
          </div>
        </div>
        <ProgressBar percent={progressPercent} label="Goal progress" size="lg" />
        <div className={styles.progressText}>{Math.round(progressPercent)}% complete</div>
      </div>
      <div className={styles.buttons}>
        <Button onClick={onEdit}>Edit Goal</Button>
        <Button variant="secondary" onClick={onClear}>
          Clear Goal
        </Button>
      </div>
    </div>
  );
}
