export function parseUTC(isoString) {
  if (!isoString) return null;
  const hasZone = /[Zz]|[+-]\d{2}:?\d{2}$/.test(isoString);
  const normalized = hasZone ? isoString : `${isoString}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toUTCISOString(localDateTimeValue) {
  if (!localDateTimeValue) return null;
  const date =
    localDateTimeValue instanceof Date
      ? localDateTimeValue
      : new Date(localDateTimeValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function toLocalDateTimeInput(isoOrDate) {
  if (!isoOrDate) return '';
  const date =
    isoOrDate instanceof Date ? isoOrDate : parseUTC(isoOrDate);
  if (!date) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatLocalDate(
  isoString,
  options = { month: 'short', day: 'numeric' }
) {
  const date = parseUTC(isoString);
  if (!date) return '';
  return date.toLocaleDateString(undefined, options);
}

export function formatLocalTime(isoString) {
  const date = parseUTC(isoString);
  if (!date) return '';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatLocalDateTime(isoString) {
  const date = parseUTC(isoString);
  if (!date) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isSameLocalDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function localDayKey(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}

export function splitLocalDateTime(isoOrDate) {
  const localStr = toLocalDateTimeInput(isoOrDate);
  if (!localStr || !localStr.includes('T')) {
    return { date: '', time: '' };
  }
  const [date, time] = localStr.split('T');
  return { date, time };
}

export function combineLocalDateTimeToUTC(dateStr, timeStr = '09:00') {
  if (!dateStr) return null;
  const safeTime = timeStr || '09:00';
  return toUTCISOString(`${dateStr}T${safeTime}`);
}
