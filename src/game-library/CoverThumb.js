import React, { useState } from 'react';
import styles from './styles/CoverThumb.module.css';

const SIZE_CLASSES = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

// A small game cover; shows 🎮 when there is no image or it does not load.
// size: 'sm' (list rows), 'md' (search results and the form preview), or 'lg' (top 10 list)
export default function CoverThumb({ src, size = 'sm' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const className = `${styles.cover} ${SIZE_CLASSES[size]}`;

  if (!src || failedSrc === src) {
    return (
      <div className={`${className} ${styles.placeholder}`} aria-hidden="true">
        🎮
      </div>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt=""
      loading="lazy"
      onError={() => {
        setFailedSrc(src);
      }}
    />
  );
}
