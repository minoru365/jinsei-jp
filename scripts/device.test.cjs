const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: file,
}).outputText, file);
const original = Module._load;
const calls = []; let permission = true; let rejectSchedule = false; let holdPermission; let picker = { canceled: true }; let available = true; let shareFail = false;
const platform = { OS: 'ios', Version: '17.0' }; let calendarStatus = { granted: false, canAskAgain: true }; let calendarGrant = false; let dialog = 'saved'; const opened = [];
const files = new Map(); const deleted = [];
const notifications = {
  SchedulableTriggerInputTypes: { DATE: 'date' }, IosAuthorizationStatus: { PROVISIONAL: 3 },
  async getPermissionsAsync() { if (holdPermission) await holdPermission; return { granted: permission, canAskAgain: true }; },
  async requestPermissionsAsync() { calls.push('request'); return { granted: permission }; },
  async cancelAllScheduledNotificationsAsync() { calls.push('cancel'); },
  async scheduleNotificationAsync(plan) { calls.push(plan); if (rejectSchedule) throw Error('partial schedule'); },
};
const mocks = {
  'react-native': { Platform: platform, Linking: { async openURL(url) { opened.push(url); } } },
  'expo-calendar/legacy': { CalendarDialogResultActions: { saved: 'saved' },
    async getCalendarPermissionsAsync() { calls.push('calendar-get'); return calendarStatus; },
    async requestCalendarPermissionsAsync() { calls.push('calendar-request'); return { granted: calendarGrant }; },
    async createEventInCalendarAsync(event) { calls.push({ calendar: event }); if (dialog === 'fail') throw Error('dialog in progress'); return { action: dialog }; },
  },
  'expo-notifications': notifications,
  'expo-file-system/legacy': { cacheDirectory: 'file:///cache/', EncodingType: { UTF8: 'utf8' },
    async writeAsStringAsync(path, content) { files.set(path, content); },
    async readAsStringAsync(path) { return files.get(path); },
    async getInfoAsync(path) { return { exists: files.has(path), isDirectory: false, size: Buffer.byteLength(files.get(path) ?? '') }; },
    async deleteAsync(path) { deleted.push(path); files.delete(path); },
  },
  'expo-sharing': { async isAvailableAsync() { return available; }, async shareAsync(path, options) { assert.ok(files.has(path)); if (shareFail) throw Error('sharing failed'); calls.push({ share: options.mimeType }); } },
  'expo-document-picker': { async getDocumentAsync() { return picker; } },
};
Module._load = function(name, ...args) { return mocks[name] ?? original.call(this, name, ...args); };
const device = require('../src/services/device.ts');
Module._load = original;
const snapshot = reminder => ({ version: 1, people: [{ id: 'a', name: '架空', dob: '2000-12-29', sex: 'unknown' }], anniversaries: [], reminder });

test('native adapters serialize permission checks with OFF, preserving latest preference', async () => {
  calls.length = 0; let release; holdPermission = new Promise(r => release = r);
  const first = device.syncReminders(snapshot('day')); const second = device.syncReminders(snapshot('off'));
  await new Promise(resolve => setImmediate(resolve)); release(); holdPermission = null;
  await Promise.all([first, second]);
  assert.equal(calls.at(-1), 'cancel'); assert.equal(calls.filter(c => c === 'request').length, 0);
});
test('revoked notification permission cancels stale schedules and surfaces failure', async () => {
  permission = false; calls.length = 0;
  await assert.rejects(device.syncReminders(snapshot('day'))); assert.deepEqual(calls, ['cancel']);
  assert.equal(await device.requestReminders(), false); assert.ok(calls.includes('request')); permission = true;
});
test('partial native scheduling is reported and a new sync clears it before retry', async () => {
  calls.length = 0; rejectSchedule = true;
  await assert.rejects(device.syncReminders(snapshot('day'))); rejectSchedule = false;
  await device.syncReminders(snapshot('day')); assert.equal(calls.filter(c => c === 'cancel').length, 2);
  assert.ok(calls.filter(c => c.trigger).every(c => c.trigger.type === 'date' && !JSON.stringify(c.content).includes('架空')));
});
test('JSON and calendar sharing use isolated temporary files and clean them after completion', async () => {
  for (const kind of ['json', 'ics']) { const count = files.size; await device.shareFile('synthetic fixture', kind); assert.equal(files.size, count); }
  available = false; await assert.rejects(device.shareFile('x', 'json')); available = true;
  shareFail = true; const count = files.size; await assert.rejects(device.shareFile('x', 'json')); assert.equal(files.size, count); shareFail = false;
});
const milestone = { id: 'a:1', personName: '架空', label: '誕生日', kind: 'birthday', year: 2026, precision: 'exact', date: '2026-12-29', note: '渡さない補足' };
const created = () => calls.filter(c => c.calendar);
test('iOS 17+ opens the system event form without requesting calendar access', async () => {
  for (const version of ['17.0', '26.1']) {
    platform.Version = version; calls.length = 0; dialog = 'saved';
    assert.equal(await device.addToDeviceCalendar(milestone), 'saved');
    assert.equal(calls.length, 1); const event = calls[0].calendar;
    assert.deepEqual([event.title, event.allDay], ['架空・誕生日', true]);
    assert.deepEqual([event.startDate, event.endDate], [new Date(2026, 11, 29), new Date(2026, 11, 29)]);
    assert.ok(!JSON.stringify(event).includes(milestone.note));
  }
});
test('iOS 16 asks at the point of use and never opens the form after denial', async () => {
  platform.Version = '16.4'; dialog = 'saved';
  calls.length = 0; calendarStatus = { granted: true }; assert.equal(await device.addToDeviceCalendar(milestone), 'saved'); assert.ok(!calls.includes('calendar-request'));
  calls.length = 0; calendarStatus = { granted: false, canAskAgain: true }; calendarGrant = true; assert.equal(await device.addToDeviceCalendar(milestone), 'saved'); assert.ok(calls.includes('calendar-request'));
  calls.length = 0; calendarGrant = false; assert.equal(await device.addToDeviceCalendar(milestone), 'denied'); assert.equal(created().length, 0);
  calls.length = 0; calendarStatus = { granted: false, canAskAgain: false }; assert.equal(await device.addToDeviceCalendar(milestone), 'denied'); assert.deepEqual(calls, ['calendar-get']);
  platform.Version = '17.0';
});
test('only a confirmed native save counts as added; failures surface', async () => {
  for (const action of ['canceled', 'deleted', 'done']) { dialog = action; assert.equal(await device.addToDeviceCalendar(milestone), 'closed'); }
  dialog = 'fail'; await assert.rejects(device.addToDeviceCalendar(milestone)); dialog = 'saved';
});
test('uncertain dates and other platforms never reach a calendar', async () => {
  calls.length = 0; opened.length = 0;
  for (const precision of ['year', 'approximate']) {
    await assert.rejects(device.addToDeviceCalendar({ ...milestone, precision })); await assert.rejects(device.openGoogleCalendar({ ...milestone, precision }));
  }
  for (const OS of ['android', 'web']) { platform.OS = OS; await assert.rejects(device.addToDeviceCalendar(milestone)); }
  platform.OS = 'ios'; assert.deepEqual([calls, opened], [[], []]);
  await device.openGoogleCalendar(milestone); assert.equal(opened.length, 1); assert.match(opened[0], /^https:\/\/calendar\.google\.com\/.*dates=20261229%2F20261230$/);
});
test('backup picker cancellation does not read or restore anything', async () => {
  picker = { canceled: true }; const count = deleted.length;
  assert.equal(await device.selectBackup(), null); assert.equal(deleted.length, count);
});
test('picker rejects invalid/oversized input and removes only its cached copy', async () => {
  for (const content of ['{', 'x'.repeat(1_000_001), JSON.stringify(snapshot('off'))]) {
    const path = 'file:///cache/fixture.json'; files.set(path, content); picker = { canceled: false, assets: [{ uri: path }] };
    if (content.startsWith('{"version"')) assert.equal((await device.selectBackup()).people.length, 1);
    else await assert.rejects(device.selectBackup()); assert.equal(files.has(path), false);
  }
  const originalFile = 'file:///documents/original.json'; files.set(originalFile, '{'); picker = { canceled: false, assets: [{ uri: originalFile }] };
  await assert.rejects(device.selectBackup()); assert.equal(files.has(originalFile), true);
});
