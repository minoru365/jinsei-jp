import { Linking, Platform } from 'react-native';
import * as Calendar from 'expo-calendar/legacy';
import * as Notifications from 'expo-notifications';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { AppData, parseBackup } from '../utils/model';
import { newId } from '../utils/dates';
import type { YearlyEventItem } from '../utils/yearlyEvents';
import { calendarEntry, googleCalendarUrl } from '../utils/calendarLink';
import { notificationPlan, NotificationSync } from '../utils/notificationPlan';

const sync = new NotificationSync({
  cancel: () => Notifications.cancelAllScheduledNotificationsAsync(),
  schedule: plan => Notifications.scheduleNotificationAsync({ identifier: plan.id, content: plan.content,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: plan.at, ...(Platform.OS === 'android' ? { channelId: 'milestones' } : {}) } }),
});
export async function requestReminders(): Promise<boolean> {
  if (Platform.OS === 'web') throw Error('通知はiOS・Androidアプリで利用できます');
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('milestones', { name: '節目のお知らせ', importance: Notifications.AndroidImportance.DEFAULT });
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: false, allowBadge: false } });
  return permission.granted || permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}
let reminderQueue: Promise<unknown> = Promise.resolve();
export function syncReminders(data: AppData): Promise<number> {
  const snapshot = JSON.parse(JSON.stringify(data)) as AppData;
  const operation = reminderQueue.catch(() => {}).then(() => applyReminders(snapshot));
  reminderQueue = operation;
  return operation;
}
async function applyReminders(data: AppData): Promise<number> {
  if (Platform.OS === 'web') { if (data.reminder !== 'off') throw Error('通知はアプリで利用できます'); return 0; }
  if (data.reminder !== 'off') {
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && permission.ios?.status !== Notifications.IosAuthorizationStatus.PROVISIONAL) {
      await sync.update({ ...data, reminder: 'off' }); throw Error('通知が許可されていません。端末の設定から許可してください。');
    }
  }
  const now = new Date(); await sync.update(data, now); return notificationPlan(data, now).length;
}
export async function shareFile(contents: string, kind: 'json' | 'ics'): Promise<void> {
  if (!FileSystem.cacheDirectory || !await Sharing.isAvailableAsync()) throw Error('ファイル共有はアプリで利用してください');
  const path = `${FileSystem.cacheDirectory}jinsei-${newId()}.${kind}`;
  try {
    await FileSystem.writeAsStringAsync(path, contents, { encoding: FileSystem.EncodingType.UTF8 });
    await Sharing.shareAsync(path, { mimeType: kind === 'json' ? 'application/json' : 'text/calendar', UTI: kind === 'json' ? 'public.json' : 'com.apple.ical.ics', dialogTitle: kind === 'json' ? '人生.jpのバックアップ' : 'カレンダーに追加・共有' });
  } finally { await FileSystem.deleteAsync(path, { idempotent: true }); }
}
/** Opens the system event form. The user saves there; this app never writes to a calendar itself. */
export async function addToDeviceCalendar(event: YearlyEventItem): Promise<'saved' | 'closed' | 'denied'> {
  const { title, date } = calendarEntry(event);
  if (Platform.OS !== 'ios') throw Error('iPhoneアプリで利用してください');
  // iOS 17+ shows the form without calendar access; earlier versions require it.
  if (parseInt(String(Platform.Version), 10) < 17) {
    let permission = await Calendar.getCalendarPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) permission = await Calendar.requestCalendarPermissionsAsync();
    if (!permission.granted) return 'denied';
  }
  // EventKit counts the end day of an all-day event, so one day starts and ends on the same date.
  const { action } = await Calendar.createEventInCalendarAsync({ title, startDate: date, endDate: date, allDay: true });
  return action === Calendar.CalendarDialogResultActions.saved ? 'saved' : 'closed';
}
export async function openGoogleCalendar(event: YearlyEventItem): Promise<void> {
  await Linking.openURL(googleCalendarUrl(event));
}
export async function selectBackup(): Promise<AppData | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'], copyToCacheDirectory: true, multiple: false });
  if (result.canceled) return null;
  const file = result.assets[0];
  try {
    const info = await FileSystem.getInfoAsync(file.uri);
    if (!info.exists || info.isDirectory || info.size > 1_000_000) throw Error('1MB以下のJSONバックアップを選んでください');
    return parseBackup(await FileSystem.readAsStringAsync(file.uri));
  } finally {
    if (FileSystem.cacheDirectory && file.uri.startsWith(FileSystem.cacheDirectory)) await FileSystem.deleteAsync(file.uri, { idempotent: true });
  }
}
