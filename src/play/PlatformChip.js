import React from 'react';
import styles from './styles/PlatformChip.module.css';

// Small blue label such as "PS5"
export default function PlatformChip({ platform }) {
  return <span className={styles.chip}>{platform}</span>;
}
