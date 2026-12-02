import React from 'react';
import styles from './styles/Card.module.css';

// A white panel with an optional small title bar.
//   accentColor  the line under the title; it defaults to the site accent
//   padded       adds padding around the content, for forms and text
export default function Card({ title, accentColor, padded = false, children }) {
  const accentStyle = accentColor ? { '--card-accent': accentColor } : undefined;
  return (
    <section className={styles.card} style={accentStyle}>
      {title && <h3 className={styles.title}>{title}</h3>}
      {padded ? <div className={styles.body}>{children}</div> : children}
    </section>
  );
}
