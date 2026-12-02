import React from 'react';
import styles from './styles/PageHeader.module.css';

// Page title, with an optional subtitle, a button or link on the right (action),
// and content under the title, such as tabs (children)
export default function PageHeader({ title, subtitle, action, children }) {
  return (
    <header className={styles.header}>
      <div className={styles.titleRow}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children && <div className={styles.below}>{children}</div>}
    </header>
  );
}
