import React from 'react';
import Card from '../ui/Card';
import styles from './styles/CoverPreview.module.css';

// The cover (or poster) beside the form, so a bad image link is easy to see
export default function CoverPreview({ config, imageUrl, failed, onError }) {
  let image;
  if (imageUrl && !failed) {
    image = (
      <img
        className={styles.image}
        src={imageUrl}
        alt={`${config.imageLabel} preview`}
        onError={onError}
      />
    );
  } else if (failed) {
    image = <div className={`${styles.placeholder} ${styles.failed}`}>Image did not load</div>;
  } else {
    image = <div className={styles.placeholder}>{config.icon}</div>;
  }

  return (
    <Card padded>
      <h3 className={styles.title}>{config.imageLabel} preview</h3>
      <div className={styles.cover}>{image}</div>
    </Card>
  );
}
