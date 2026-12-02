import React from 'react';
import { editFileUrl } from './github';
import { isMissing, resolve } from './reviewValues';
import styles from './styles/ReviewDetails.module.css';

// The panel under a table row when it is open: details, then "My thoughts"
export default function ReviewDetails({ config, entry, canEdit }) {
  const paragraphs = (entry.review || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const details = config.details.filter((detail) => !isMissing(entry[detail.key]));
  return (
    <div className={styles.details}>
      <dl className={styles.meta}>
        {details.map((detail) => (
          <div key={detail.key}>
            <dt>{resolve(detail.label, entry)}</dt>
            <dd>{entry[detail.key]}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.review}>
        <h4>My thoughts</h4>
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
        ) : (
          <p className={styles.muted}>No thoughts written yet.</p>
        )}
      </div>
      {canEdit && (
        <a
          className={styles.editLink}
          href={editFileUrl(`${config.dir}/${entry.id}.json`)}
          target="_blank"
          rel="noreferrer"
        >
          Edit on GitHub ↗
        </a>
      )}
    </div>
  );
}
