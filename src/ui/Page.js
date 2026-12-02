import React from 'react';
import styles from './styles/Page.module.css';

// The centered column that holds a whole page
export default function Page({ children }) {
  return <div className={styles.page}>{children}</div>;
}
