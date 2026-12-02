import React, { useMemo } from 'react';
import Field from '../ui/Field';
import { distinct, ongoingKey } from './reviewForm';
import styles from './styles/ReviewField.module.css';

// One field of the Add Review form, built from a field in mediaTypes.js

const resolve = (value, form) => (typeof value === 'function' ? value(form) : value);

function SuggestInput({ id, type, field, value, onChange, required }) {
  const options = useMemo(() => distinct(type, field.key), [type, field.key]);
  return (
    <>
      <input id={id} list={`${id}-options`} value={value} onChange={onChange} required={required} />
      <datalist id={`${id}-options`}>
        {options.map((option) => (
          <option key={option} value={option} aria-label={option} />
        ))}
      </datalist>
    </>
  );
}

// Start and end dates, with an "ongoing" checkbox; one date only when singleIf is true
function DateRangeField({ type, field, form, update }) {
  const single = field.singleIf && field.singleIf(form);
  const ongoing = form[ongoingKey(field)];
  const startId = `${type}-${field.startKey}`;
  const endId = `${type}-${field.endKey}`;
  return (
    <>
      <div className={single ? '' : styles.row}>
        <Field label={resolve(field.startLabel, form)} htmlFor={startId}>
          <input
            id={startId}
            type="date"
            value={form[field.startKey]}
            onChange={update(field.startKey)}
            required
          />
        </Field>
        {!single && (
          <Field label={resolve(field.endLabel, form)} htmlFor={endId}>
            <input
              id={endId}
              type="date"
              value={ongoing ? '' : form[field.endKey]}
              onChange={update(field.endKey)}
              min={form[field.startKey] || undefined}
              disabled={ongoing}
            />
          </Field>
        )}
      </div>
      {!single && (
        <label className={styles.checkbox}>
          <input type="checkbox" checked={ongoing} onChange={update(ongoingKey(field))} />
          {field.ongoingLabel}
        </label>
      )}
    </>
  );
}

export default function ReviewField({ type, field, form, update }) {
  if (field.showIf && !field.showIf(form)) {
    return null;
  }

  if (field.type === 'range') {
    return <DateRangeField type={type} field={field} form={form} update={update} />;
  }

  const id = `${type}-${field.key}`;
  const value = form[field.key];
  const onChange = update(field.key);

  let input;
  if (field.type === 'textarea') {
    input = (
      <textarea
        id={id}
        rows="6"
        placeholder={field.placeholder}
        value={value}
        onChange={onChange}
        required={field.required}
      />
    );
  } else if (field.type === 'select') {
    input = (
      <select id={id} value={value} onChange={onChange} required={field.required}>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  } else if (field.suggest) {
    input = (
      <SuggestInput
        id={id}
        type={type}
        field={field}
        value={value}
        onChange={onChange}
        required={field.required}
      />
    );
  } else {
    input = (
      <input
        id={id}
        type={field.type}
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        onChange={onChange}
        required={field.required}
      />
    );
  }

  return (
    <Field label={resolve(field.label, form)} htmlFor={id}>
      {input}
    </Field>
  );
}
