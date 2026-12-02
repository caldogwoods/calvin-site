import React from 'react';
import styles from './styles/Tabs.module.css';

// Tabs that switch a panel on the same page (buttons, not links).
//   options   [{ key, label }]
//   idPrefix  each tab gets the id `${idPrefix}-${key}`
//   panelId   the id of the panel that the tabs control
export default function TabList({ label, options, value, onChange, idPrefix, panelId }) {
  return (
    <div className={styles.tabs} role="tablist" aria-label={label}>
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            role="tab"
            id={`${idPrefix}-${option.key}`}
            aria-selected={selected}
            aria-controls={panelId}
            className={selected ? `${styles.tab} ${styles.active}` : styles.tab}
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
