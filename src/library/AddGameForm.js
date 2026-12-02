import React, { useState } from 'react';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import Field from '../ui/Field';
import SegmentedControl from '../ui/SegmentedControl';
import CoverThumb from './CoverThumb';
import GameSearchResults from './GameSearchResults';
import { FORMATS, FORMAT_LABELS, PLATFORMS, sameName } from './gameFormats';
import useGameSearch from './useGameSearch';
import styles from './styles/AddGameForm.module.css';

// Copies already in the library with the name that is being typed
function OwnedNotice({ copies }) {
  return (
    <Banner>
      Already in your library:
      <ul className={styles.ownedList}>
        {copies.map((copy) => (
          <li key={copy.id}>
            {copy.platform}, {FORMAT_LABELS[copy.format].toLowerCase()}
          </li>
        ))}
      </ul>
    </Banner>
  );
}

export default function AddGameForm({ games, onAdd }) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [format, setFormat] = useState('physical');
  const [coverUrl, setCoverUrl] = useState('');
  // The name of the IGDB result that was picked; it is not searched again
  const [pickedName, setPickedName] = useState('');
  const [busy, setBusy] = useState(false);

  const search = useGameSearch(name, name === pickedName);

  const ownedCopies = name.trim() ? games.filter((game) => sameName(game.name, name)) : [];

  const pickGame = (game) => {
    setName(game.name);
    setPickedName(game.name);
    setCoverUrl(game.coverUrl || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const added = await onAdd({ name, platform, format, coverUrl });
    setBusy(false);
    // Keep platform and format, so several games from one purchase are quick to add
    if (added) {
      setName('');
      setPickedName('');
      setCoverUrl('');
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Field label="Name" htmlFor="game-name">
        <input
          id="game-name"
          type="text"
          autoComplete="off"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          required
          disabled={busy}
        />
      </Field>

      <GameSearchResults
        results={search.results}
        searching={search.searching}
        error={search.error}
        onPick={pickGame}
      />

      {ownedCopies.length > 0 && <OwnedNotice copies={ownedCopies} />}

      <Field
        label="Cover image (optional)"
        htmlFor="game-cover"
        hint="Filled in when you pick a game above, or paste any image link."
      >
        <div className={styles.coverRow}>
          <input
            id="game-cover"
            type="url"
            autoComplete="off"
            placeholder="https://…"
            value={coverUrl}
            onChange={(e) => {
              setCoverUrl(e.target.value);
            }}
            disabled={busy}
          />
          <CoverThumb src={coverUrl.trim()} size="md" />
        </div>
      </Field>

      <Field label="Platform" htmlFor="game-platform">
        <select
          id="game-platform"
          value={platform}
          onChange={(e) => {
            setPlatform(e.target.value);
          }}
          required
          disabled={busy}
        >
          <option value="" disabled>
            Choose a platform
          </option>
          {PLATFORMS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </Field>

      <div className={styles.format}>
        <span className={styles.formatLabel}>Format</span>
        <SegmentedControl label="Format" options={FORMATS} value={format} onChange={setFormat} />
      </div>

      <Button type="submit" fullWidth disabled={busy || !name.trim() || !platform}>
        {busy ? 'Adding…' : 'Add to library'}
      </Button>
    </form>
  );
}
