import React from 'react';
import styles from './styles/SegmentedControl.module.css';

// A row of buttons where one is chosen, such as sort orders or tabs.
// options: [{ key, label }]; onChange gets the chosen key.
export default function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {options.map((option) => {
        const chosen = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            className={chosen ? `${styles.option} ${styles.chosen}` : styles.option}
            aria-pressed={chosen}
            onClick={() => {
              onChange(option.key);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
