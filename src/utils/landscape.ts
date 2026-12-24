import { dateString } from './dates';

export const landscapeColors = {
  morning: '#303b1a', day: '#163e39', evening: '#522833', night: '#162040',
};

export function landscape(now: Date, exactDate?: string) {
  const month = now.getMonth() + 1;
  const hour = now.getHours();
  const season = month < 3 || month === 12 ? 'winter' : month < 6 ? 'spring' : month < 9 ? 'summer' : 'autumn';
  const time = hour < 5 || hour >= 19 ? 'night' : hour < 10 ? 'morning' : hour < 16 ? 'day' : 'evening';
  return { season, time, today: exactDate === dateString(now) } as const;
}

// Refresh even if the app stays in the foreground across a boundary.
export function nextLandscapeChange(now: Date) {
  const next = [5, 10, 16, 19, 24].find(hour => hour > now.getHours())!;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), next);
}
