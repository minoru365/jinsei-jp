import { AppData } from './model';
import { addDays, parseDate } from './dates';
import { upcomingEvents } from './yearlyEvents';
export interface PlannedNotification { id: string; at: Date; content: { title: string; body: string } }
export function notificationPlan(data: AppData, now = new Date()): PlannedNotification[] {
  if (data.reminder === 'off') return [];
  return upcomingEvents(data.people, data.anniversaries, now).map(e => {
    const at = addDays(parseDate(e.date!), data.reminder === 'week' ? -7 : 0); at.setHours(9, 0, 0, 0);
    return { id: e.id, at, content: { title: '人生.jp', body: data.reminder === 'week' ? '1週間後に節目があります。アプリで確認しましょう。' : '今日は節目の日です。アプリで確認しましょう。' } };
  }).filter(p => p.at > now).sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 48);
}
interface NotificationIO { cancel(): Promise<void>; schedule(plan: PlannedNotification): Promise<unknown> }
export class NotificationSync {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private io: NotificationIO) {}
  update(data: AppData, now = new Date()): Promise<void> {
    const snapshot = JSON.parse(JSON.stringify(data)) as AppData;
    const operation = this.queue.catch(() => {}).then(async () => {
      await this.io.cancel(); for (const plan of notificationPlan(snapshot, now)) await this.io.schedule(plan);
    });
    this.queue = operation; return operation;
  }
}
