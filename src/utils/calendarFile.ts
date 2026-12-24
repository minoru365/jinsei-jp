import { YearlyEventItem } from './yearlyEvents';
import { addDays, dateString, parseDate } from './dates';
const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
function fold(line: string): string {
  const lines: string[] = []; let current = ''; let bytes = 0;
  for (const char of line) {
    const size = encodeURIComponent(char).replace(/%[A-F\d]{2}/g, 'x').length;
    if (bytes + size > 73) { lines.push(current); current = ' '; bytes = 1; }
    current += char; bytes += size;
  }
  lines.push(current); return lines.join('\r\n');
}
export function toCalendarFile(event: YearlyEventItem): string {
  if (event.precision !== 'exact' || !event.date) throw Error('日付が確定した予定だけ共有できます');
  const date = parseDate(event.date); const uid = encodeURIComponent(event.id) + '@jinsei.jp';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//jinsei.jp//Milestones//JA', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${uid}`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART;VALUE=DATE:${event.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${dateString(addDays(date, 1)).replace(/-/g, '')}`,
    `SUMMARY:${escape(`${event.personName}・${event.label}`)}`, `DESCRIPTION:${escape(event.note)}`, 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
