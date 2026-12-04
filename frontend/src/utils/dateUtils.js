/**
 * Shared timezone-safe date, currency, and validation utilities.
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatLocalIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIso() {
  return formatLocalIso(new Date());
}

export function addDaysIso(baseDateStr, days = 1) {
  const parsed = parseDateSafe(baseDateStr) || new Date();
  const next = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + days);
  return formatLocalIso(next);
}

export function getTomorrowIso() {
  return addDaysIso(getTodayIso(), 1);
}

export function parseDateSafe(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (ymd) {
    return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function nightsBetween(startStr, endStr) {
  const start = parseDateSafe(startStr);
  const end = parseDateSafe(endStr);
  if (!start || !end) return 0;
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  const diff = Math.round((utcEnd - utcStart) / 86400000);
  return diff > 0 ? diff : 0;
}

export function formatDisplayDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  const date = parseDateSafe(value);
  if (!date) return value ? String(value) : '—';
  return date.toLocaleDateString('en-US', options);
}

export function formatCurrency(value, { minimumFractionDigits = 2, maximumFractionDigits = 2 } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return `$${num.toLocaleString('en-US', { minimumFractionDigits, maximumFractionDigits })}`;
}
