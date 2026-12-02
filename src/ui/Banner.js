import React from 'react';
import styles from './styles/Banner.module.css';

const TONE_CLASSES = {
  warning: styles.warning,
  error: styles.error,
};

// A colored notice box.
//   tone   'warning' (yellow, the default) or 'error' (red)
//   inset  adds the side margins for a notice at the top of a Card
export default function Banner({ tone = 'warning', inset = false, children }) {
  const classes = [styles.banner, TONE_CLASSES[tone]];
  if (inset) {
    classes.push(styles.inset);
  }
  return <div className={classes.join(' ')}>{children}</div>;
}
