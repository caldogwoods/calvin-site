import React from 'react';
import styles from './styles/AuthLayout.module.css';

// A centered white card on the gradient background, for the sign-in pages.
// footer is the line under the card content, such as "Register here".
export default function AuthLayout({ title, footer, children }) {
  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <h2 className={styles.title}>{title}</h2>
        {children}
        {footer && <p className={styles.footer}>{footer}</p>}
      </div>
    </div>
  );
}
