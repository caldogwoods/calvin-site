import React from 'react';
import styles from './styles/ErrorText.module.css';

export default function ErrorText({ children }) {
  return <p className={styles.error}>{children}</p>;
}
