import React from 'react';
import styles from './styles/VisuallyHidden.module.css';

// Text for screen readers only; it takes no space on the page
export default function VisuallyHidden({ children }) {
  return <span className={styles.hidden}>{children}</span>;
}
