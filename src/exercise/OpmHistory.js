import React from 'react';
import { OPM_EXERCISES, addDays, dayLabel, fromDateKey, goalsMet } from './opmWorkout';
import styles from './styles/OpmHistory.module.css';

const HISTORY_DAYS = 14;

// The dot is darker when more goals were met that day (0 to 5)
const DOT_CLASSES = {
  1: styles.dotLow,
  2: styles.dotLow,
  3: styles.dotHigh,
  4: styles.dotHigh,
  5: styles.dotAll,
};

function HistoryDay({ day, totals, today, selected, onSelect }) {
  const met = goalsMet(totals[day]);
  const dayClass = selected ? `${styles.day} ${styles.selected}` : styles.day;
  const dotClass = DOT_CLASSES[met] ? `${styles.dot} ${DOT_CLASSES[met]}` : styles.dot;
  return (
    <button
      type="button"
      className={dayClass}
      onClick={() => {
        onSelect(day);
      }}
      title={`${dayLabel(day, today)}: ${met} of ${OPM_EXERCISES.length} goals`}
    >
      <span className={styles.weekday}>
        {fromDateKey(day).toLocaleDateString(undefined, { weekday: 'narrow' })}
      </span>
      <span className={dotClass}>{met || ''}</span>
    </button>
  );
}

export default function OpmHistory({ totals, today, selectedDay, onSelect }) {
  const days = Array.from({ length: HISTORY_DAYS }, (_, i) => addDays(today, i - HISTORY_DAYS + 1));
  return (
    <div className={styles.history} aria-label={`Last ${HISTORY_DAYS} days`}>
      {days.map((day) => (
        <HistoryDay
          key={day}
          day={day}
          totals={totals}
          today={today}
          selected={day === selectedDay}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
