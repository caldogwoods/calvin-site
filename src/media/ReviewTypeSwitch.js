import React from 'react';
import { MEDIA_TYPES, TYPE_KEYS } from './mediaTypes';
import styles from './styles/ReviewTypeSwitch.module.css';

// Radio buttons that look like a segmented control: Game, Book, Show, ...
export default function ReviewTypeSwitch({ value, onChange }) {
  return (
    <div className={styles.switch} role="radiogroup" aria-label="Review type">
      {TYPE_KEYS.map((key) => (
        <label
          key={key}
          className={key === value ? `${styles.option} ${styles.active}` : styles.option}
        >
          <input
            type="radio"
            name="review-type"
            value={key}
            checked={key === value}
            onChange={() => {
              onChange(key);
            }}
          />
          <span aria-hidden="true">{MEDIA_TYPES[key].icon}</span>
          {MEDIA_TYPES[key].label}
        </label>
      ))}
    </div>
  );
}
