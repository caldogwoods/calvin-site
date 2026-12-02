import React from 'react';
import { OPM_EXERCISES, addDays, dayLabel } from './opmWorkout';
import styles from './styles/OpmDayPicker.module.css';

// "‹ Today ›" row: step one day back or forward (not past today)
export default function OpmDayPicker({ selectedDay, today, goalsMetCount, onSelect }) {
  return (
    <div className={styles.picker}>
      <button
        type="button"
        className={styles.step}
        onClick={() => {
          onSelect(addDays(selectedDay, -1));
        }}
        aria-label="Previous day"
      >
        ‹
      </button>
      <div className={styles.label}>
        <h3 className={styles.title}>{dayLabel(selectedDay, today)}</h3>
        <span className={styles.summary}>
          {goalsMetCount} of {OPM_EXERCISES.length} goals met
          {goalsMetCount === OPM_EXERCISES.length && ' 👊'}
        </span>
      </div>
      <button
        type="button"
        className={styles.step}
        onClick={() => {
          onSelect(addDays(selectedDay, 1));
        }}
        disabled={selectedDay === today}
        aria-label="Next day"
      >
        ›
      </button>
    </div>
  );
}
