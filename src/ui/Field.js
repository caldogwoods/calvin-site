import React from 'react';
import styles from './styles/Field.module.css';

// A form label with its input, select, or textarea under it.
// htmlFor must match the id of the control in children.
// hint is a small gray line under the control.
export default function Field({ label, htmlFor, hint, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}
