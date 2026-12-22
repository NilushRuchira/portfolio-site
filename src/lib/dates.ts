import type { YearMonth } from '@/content/types';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function split(value: YearMonth): { year: number; month: number } {
  const [year = NaN, month = NaN] = value.split('-').map(Number);
  if (!Number.isInteger(year) || !(month >= 1 && month <= 12)) throw new Error(`Not a year and month: ${value}`);
  return { year, month };
}

export function formatMonth(value: YearMonth): string {
  const { year, month } = split(value);
  return `${monthNames[month - 1]} ${year}`;
}

/** "Jul 2023 to Oct 2024", "Nov 2024 to now", or a placeholder when the dates are not known yet. */
export function formatRange(start: YearMonth | null, end: YearMonth | null): string {
  if (!start) return '[PLACEHOLDER: dates]';
  return `${formatMonth(start)} to ${end ? formatMonth(end) : 'now'}`;
}

/** Months from start to end, counting both. A job that is still running counts whole months so far. */
export function countMonths(start: YearMonth, end: YearMonth | null, now = new Date()): number {
  const from = split(start);
  const to = end ? split(end) : { year: now.getFullYear(), month: now.getMonth() };
  return Math.max(1, (to.year - from.year) * 12 + to.month - from.month + 1);
}

/** "1 y 7 mo" */
export function formatSpan(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years ? `${years} y` : '', rest ? `${rest} mo` : ''].filter(Boolean).join(' ');
}
