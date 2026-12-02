import React from 'react';
import styles from './styles/Button.module.css';

const VARIANT_CLASSES = {
  primary: styles.primary,
  secondary: styles.secondary,
  text: styles.text,
  danger: `${styles.text} ${styles.danger}`,
};

// variant: 'primary' (filled), 'secondary' (white with a border),
//          'text' (small link-like), or 'danger' (red text)
// fullWidth: the button fills its row, as in a sign-in form
export default function Button({
  variant = 'primary',
  type = 'button',
  fullWidth = false,
  onClick,
  disabled,
  children,
}) {
  let className = VARIANT_CLASSES[variant];
  if (fullWidth) {
    className = `${className} ${styles.fullWidth}`;
  }
  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
