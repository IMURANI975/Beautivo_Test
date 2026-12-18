export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(value) {
  if (!value) return '—';
  return String(value).slice(0, 5);
}

export function formatCurrency(value) {
  return `RWF ${Number(value || 0).toLocaleString('en-RW', { maximumFractionDigits: 0 })}`;
}

export function formatDuration(minutes) {
  const total = Number(minutes || 0);
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const remainder = total % 60;
  return remainder === 0 ? `${hours} hr` : `${hours} hr ${remainder} min`;
}

export function formatDay(dayOfWeek) {
  return DAY_NAMES[Number(dayOfWeek)] || 'Day';
}

export function titleCase(value) {
  if (!value) return '';
  return String(value).charAt(0).toUpperCase() + String(value).slice(1);
}

export function personName(firstName, lastName, fallback = 'Professional') {
  return [firstName, lastName].filter(Boolean).join(' ') || fallback;
}
