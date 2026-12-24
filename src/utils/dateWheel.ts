export type WheelDate = { year: number; month: number; day: number };

/**
 * Resolves the reels' last selectable values and the date they show.
 * `wish` keeps what the user picked, so passing through a shorter month does not lose the day.
 */
export function wheelDate(wish: WheelDate, maximum: Date): { shown: WheelDate; last: WheelDate } {
  const lastYear = maximum.getFullYear();
  const year = Math.max(1900, Math.min(wish.year, lastYear));
  const lastMonth = year === lastYear ? maximum.getMonth() + 1 : 12;
  const month = Math.min(wish.month, lastMonth);
  const lastDay = year === lastYear && month === lastMonth ? maximum.getDate() : new Date(year, month, 0).getDate();
  return { shown: { year, month, day: Math.min(wish.day, lastDay) }, last: { year: lastYear, month: lastMonth, day: lastDay } };
}
