import React from 'react';
import { Link } from 'react-router-dom';
import styles from './styles/BackLink.module.css';

// A plain accent-colored link to the page before, such as "← Play History"
export default function BackLink({ to, children }) {
  return (
    <Link to={to} className={styles.backLink}>
      {children}
    </Link>
  );
}
