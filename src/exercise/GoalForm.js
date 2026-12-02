import React from 'react';
import Button from '../ui/Button';
import Field from '../ui/Field';
import styles from './styles/GoalForm.module.css';

// The form to set a new goal or edit the current one.
// idPrefix keeps the input ids unique when both forms could exist ('' or 'edit-').
export default function GoalForm({
  idPrefix,
  goalName,
  targetPoints,
  endDate,
  onGoalNameChange,
  onTargetPointsChange,
  onEndDateChange,
  onSubmit,
  submitLabel,
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <Field label="Goal Name (Optional)" htmlFor={`${idPrefix}goal-name`}>
        <input
          id={`${idPrefix}goal-name`}
          type="text"
          value={goalName}
          onChange={(e) => {
            onGoalNameChange(e.target.value);
          }}
          placeholder="e.g., Summer Fitness Challenge"
        />
      </Field>
      <Field label="Target Points" htmlFor={`${idPrefix}target-points`}>
        <input
          id={`${idPrefix}target-points`}
          type="number"
          value={targetPoints}
          onChange={(e) => {
            onTargetPointsChange(e.target.value);
          }}
          required
          min="1"
        />
      </Field>
      <Field label="End Date" htmlFor={`${idPrefix}end-date`}>
        <input
          id={`${idPrefix}end-date`}
          type="date"
          value={endDate}
          onChange={(e) => {
            onEndDateChange(e.target.value);
          }}
          required
          min={new Date().toISOString().split('T')[0]}
        />
      </Field>
      <div className={styles.buttons}>
        <Button type="submit">{submitLabel}</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
