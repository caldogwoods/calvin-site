import React from 'react';
import styles from './styles/EmptyState.module.css';

// Centered message for "loading", "nothing here", and errors in place of content
export default function EmptyState({ icon, title, children }) {
  return (
    <div className={styles.empty}>
      {icon && (
        <div className={styles.icon} aria-hidden="true">
          {icon}
        </div>
      )}
      {title && <h3 className={styles.title}>{title}</h3>}
      {children}
    </div>
  );
}
