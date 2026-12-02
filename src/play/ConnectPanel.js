import React, { useState } from 'react';
import Button from '../ui/Button';
import ErrorText from '../ui/ErrorText';
import { linkPsn } from './psnApi';
import styles from './styles/ConnectPanel.module.css';

const SSO_COOKIE_URL = 'https://ca.account.sony.com/api/v1/ssocookie';

// Accepts the bare token or the whole {"npsso":"..."} text from the Sony page
function extractNpsso(text) {
  const trimmed = text.trim();
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed.npsso === 'string') {
      return parsed.npsso;
    }
  } catch {
    // Not JSON; use the text as is
  }
  return trimmed.replace(/^"|"$/g, '');
}

export default function ConnectPanel({ reconnect, onConnected, onCancel }) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onConnected(await linkPsn(extractNpsso(value)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  let submitLabel = 'Connect';
  if (busy) {
    submitLabel = 'Connecting…';
  } else if (reconnect) {
    submitLabel = 'Reconnect';
  }

  return (
    <form className={styles.panel} onSubmit={handleSubmit}>
      <h4 className={styles.title}>
        {reconnect ? 'Reconnect your PlayStation account' : 'Connect your PlayStation account'}
      </h4>
      <ol className={styles.steps}>
        <li>
          Sign in at{' '}
          <a href="https://www.playstation.com/" target="_blank" rel="noreferrer">
            playstation.com ↗
          </a>
          .
        </li>
        <li>
          In the same browser, open{' '}
          <a href={SSO_COOKIE_URL} target="_blank" rel="noreferrer">
            your sign-in token ↗
          </a>
          . The page shows <code>{'{"npsso":"…"}'}</code>.
        </li>
        <li>Copy the value (or the whole text) and paste it here.</li>
      </ol>
      <div className={styles.row}>
        <input
          className={styles.input}
          type="password"
          autoComplete="off"
          spellCheck="false"
          placeholder="Paste your NPSSO token"
          aria-label="NPSSO token"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
          }}
          required
          disabled={busy}
        />
        <Button type="submit" disabled={busy || !value.trim()}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="text" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      <p className={styles.finePrint}>
        The token lets this site read your PlayStation account, and Sony expires it after about 2
        months. It is stored encrypted and is used only to load your game list. You can disconnect
        at any time to delete it.
      </p>
    </form>
  );
}
