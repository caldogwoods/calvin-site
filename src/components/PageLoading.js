import React from 'react';
import styles from './styles/PageLoading.module.css';

// Full-height "Loading..." while the sign-in state is not known yet
export default function PageLoading() {
  return <div className={styles.loading}>Loading...</div>;
}
