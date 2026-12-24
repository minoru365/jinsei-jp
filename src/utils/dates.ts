// Calendar dates stay in local time; recurring leap days explicitly display on March 1.
export function parseDate(value: string): Date {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('日付の形式が正しくありません');
  const [y, m, d] = value.split('-').map(Number); const result = new Date(y, m - 1, d);
  if (y < 1900 || y > 2399 || result.getFullYear() !== y || result.getMonth() !== m - 1 || result.getDate() !== d) throw Error('日付が正しくありません（1900〜2399年）');
  return result;
}
export function dateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function addDays(date: Date, days: number): Date { return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days); }
export function addMonths(date: Date, months: number): Date {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay));
}
export function annualDate(original: string, year: number): Date { const d = parseDate(original); return new Date(year, d.getMonth(), d.getDate()); }
export function ageAt(dob: string, today = new Date()): number {
  return today.getFullYear() - parseDate(dob).getFullYear() - (today < annualDate(dob, today.getFullYear()) ? 1 : 0);
}
export function displayDate(value: string): string { const d = parseDate(value); return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`; }
export function newId(): string { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`; }
