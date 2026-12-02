import React from 'react';
import styles from './styles/CardHeading.module.css';

// Card title with an accent line under it, as on the exercise cards.
// onGradient makes the text and line white, for a card with the gradient background.
export default function CardHeading({ onGradient = false, children }) {
  const className = onGradient ? `${styles.heading} ${styles.onGradient}` : styles.heading;
  return <h3 className={className}>{children}</h3>;
}
