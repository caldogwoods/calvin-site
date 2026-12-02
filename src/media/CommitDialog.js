import React, { useEffect, useRef, useState } from 'react';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import { newFileUrl } from './github';
import styles from './styles/CommitDialog.module.css';

// Browsers and GitHub can reject very long URLs; above this, suggest copying instead
const MAX_URL_LENGTH = 8000;

// Shows the new file and a link that opens it, already filled in, on GitHub
export default function CommitDialog({ path, content, onKeepEditing, onDone }) {
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const url = newFileUrl(path, content);
  const tooLong = url.length > MAX_URL_LENGTH;

  useEffect(() => {
    // React StrictMode runs effects twice in dev, and showModal throws if already open
    if (!dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <dialog ref={dialogRef} className={styles.dialog} onCancel={onKeepEditing}>
      <h3 className={styles.title}>Commit on GitHub</h3>
      <p className={styles.hint}>
        Click <strong>Open on GitHub</strong>, then <strong>Commit changes</strong>. The site
        updates about 2 minutes later once GitHub actions completes its process.
      </p>
      {tooLong && (
        <Banner tone="error">
          This entry is long, and GitHub may not accept it in a link. If the file opens empty, copy
          the JSON and paste it in.
        </Banner>
      )}
      <p className={styles.path}>
        <code>{path}</code>
      </p>
      <pre className={styles.output}>{content}</pre>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onKeepEditing}>
          Keep editing
        </Button>
        <Button variant="secondary" onClick={copy}>
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
        <Button variant="secondary" onClick={onDone}>
          Done, clear form
        </Button>
        <a className={styles.githubLink} href={url} target="_blank" rel="noreferrer">
          Open on GitHub ↗
        </a>
      </div>
    </dialog>
  );
}
