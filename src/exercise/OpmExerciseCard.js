import React, { useState } from 'react';
import OpmProgressBar from './OpmProgressBar';
import { formatAmount, formatChunk } from './opmWorkout';
import styles from './styles/OpmExerciseCard.module.css';

function CustomAmountForm({ exercise, onAdd }) {
  const [custom, setCustom] = useState('');

  const addCustom = (e) => {
    e.preventDefault();
    const amount = Math.round(Number(custom));
    if (amount > 0) {
      onAdd(exercise.key, amount);
    }
    setCustom('');
  };

  return (
    <form className={styles.custom} onSubmit={addCustom}>
      <input
        className={styles.customInput}
        type="number"
        min="1"
        inputMode="numeric"
        value={custom}
        onChange={(e) => {
          setCustom(e.target.value);
        }}
        placeholder={exercise.unit}
        aria-label={`Custom ${exercise.label} amount in ${exercise.unit}`}
      />
      <button type="submit" className={styles.chunk} disabled={!custom}>
        Add
      </button>
    </form>
  );
}

function EntryList({ exercise, entries, onRemove }) {
  return (
    <ul className={styles.entries} aria-label={`${exercise.label} log`}>
      {entries.map((entry) => (
        <li key={entry.id} className={styles.entry}>
          {formatChunk(exercise, entry.amount)}
          <button
            type="button"
            className={styles.remove}
            onClick={() => {
              onRemove(entry.id);
            }}
            aria-label={`Remove ${formatChunk(exercise, entry.amount)}`}
            title="Remove"
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function OpmExerciseCard({ exercise, entries, onAdd, onRemove }) {
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const extra = total - exercise.goal;
  const cardClass = total >= exercise.goal ? `${styles.card} ${styles.done}` : styles.card;

  return (
    <section className={cardClass}>
      <header className={styles.header}>
        <h3 className={styles.title}>{exercise.label}</h3>
        <span className={styles.total}>
          <strong>{formatAmount(exercise, total)}</strong> / {formatAmount(exercise, exercise.goal)}
          {exercise.unit === 'reps' && ' reps'}
        </span>
      </header>

      <OpmProgressBar label={`${exercise.label} progress`} total={total} goal={exercise.goal} />
      {extra > 0 && <p className={styles.extra}>{formatAmount(exercise, extra)} over the goal</p>}

      <div className={styles.add}>
        {exercise.chunks.map((amount) => (
          <button
            key={amount}
            type="button"
            className={styles.chunk}
            onClick={() => {
              onAdd(exercise.key, amount);
            }}
          >
            {formatChunk(exercise, amount)}
          </button>
        ))}
        <CustomAmountForm exercise={exercise} onAdd={onAdd} />
      </div>

      {entries.length > 0 && (
        <EntryList exercise={exercise} entries={entries} onRemove={onRemove} />
      )}
    </section>
  );
}
