export function formatHours(minutes) {
  if (!minutes) {
    return '0h';
  }
  if (minutes < 60) {
    return `${minutes}m`;
  }
  return `${Math.round(minutes / 60).toLocaleString()}h`;
}

export function formatDate(iso) {
  if (!iso) {
    return '—';
  }
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
