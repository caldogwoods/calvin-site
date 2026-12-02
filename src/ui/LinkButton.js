import React from 'react';
import { Link } from 'react-router-dom';
import styles from './styles/LinkButton.module.css';

// A router link that looks like a filled button, such as "Add review".
// state is passed on to the next page, as with <Link state>.
export default function LinkButton({ to, state, children }) {
  return (
    <Link to={to} state={state} className={styles.linkButton}>
      {children}
    </Link>
  );
}
