import { MEDIA_TYPES } from './mediaTypes';
import { slugify } from './github';

// Form state for the Add Review page, and how it becomes an entry file

export const ongoingKey = (field) => `${field.endKey}Ongoing`;

export function emptyForm(type) {
  const form = {};
  MEDIA_TYPES[type].fields.forEach((field) => {
    if (field.type === 'range') {
      form[field.startKey] = '';
      form[field.endKey] = '';
      form[ongoingKey(field)] = false;
    } else if (field.type === 'select') {
      const [firstOption] = field.options;
      form[field.key] = firstOption;
    } else {
      form[field.key] = '';
    }
  });
  return form;
}

// Convert the form state to the shape of an entry file
export function toEntry(type, form) {
  const entry = {};
  MEDIA_TYPES[type].fields.forEach((field) => {
    if (field.type === 'range') {
      const start = form[field.startKey] || null;
      entry[field.startKey] = start;
      if (field.singleIf && field.singleIf(form)) {
        entry[field.endKey] = start;
      } else if (form[ongoingKey(field)]) {
        entry[field.endKey] = null;
      } else {
        entry[field.endKey] = form[field.endKey] || null;
      }
      return;
    }
    const value = form[field.key];
    if (field.showIf && !field.showIf(form)) {
      entry[field.key] = null;
    } else if (field.type === 'number') {
      entry[field.key] = value === '' ? null : Number(value);
    } else if (field.type === 'date') {
      entry[field.key] = value || null;
    } else {
      entry[field.key] = typeof value === 'string' ? value.trim() : value;
    }
  });
  return entry;
}

// File name for a new entry; adds the start year (or a number) if the name is taken
export function uniqueId(type, entry) {
  const ids = new Set(MEDIA_TYPES[type].entries.map((e) => e.id));
  const base = slugify(entry.name || '') || type;
  if (!ids.has(base)) {
    return base;
  }
  const range = MEDIA_TYPES[type].fields.find((field) => field.type === 'range');
  const year = range && entry[range.startKey] && entry[range.startKey].slice(0, 4);
  if (year && !ids.has(`${base}-${year}`)) {
    return `${base}-${year}`;
  }
  let n = 2;
  while (ids.has(`${base}-${n}`)) {
    n += 1;
  }
  return `${base}-${n}`;
}

// Sorted distinct values of one field across a type's entries, for input suggestions
export function distinct(type, key) {
  return [...new Set(MEDIA_TYPES[type].entries.map((e) => e[key]).filter(Boolean))].sort();
}
