import type { YearlyEventItem } from './yearlyEvents';
import { addDays, dateString, parseDate } from './dates';

/** The only details handed to an external calendar: title and a confirmed date. */
export function calendarEntry(event: YearlyEventItem): { title: string; date: Date } {
  if (event.precision !== 'exact' || !event.date) throw Error('日付が確定した予定だけ追加できます');
  return { title: `${event.personName}・${event.label}`, date: parseDate(event.date) };
}

export function googleCalendarUrl(event: YearlyEventItem): string {
  const { title, date } = calendarEntry(event);
  const day = (value: Date) => dateString(value).replace(/-/g, '');
  // Google treats the end of an all-day event as exclusive.
  const query = { action: 'TEMPLATE', text: title, dates: `${day(date)}/${day(addDays(date, 1))}` };
  return 'https://calendar.google.com/calendar/render?'
    + Object.entries(query).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
}
