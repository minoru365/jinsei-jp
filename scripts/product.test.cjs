const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: file,
}).outputText, file);
const dates = require('../src/utils/dates.ts');
const model = require('../src/utils/model.ts');
const { LocalStore } = require('../src/utils/localStore.ts');
const { buildAllEvents } = require('../src/utils/events.ts');
const { buildYearlyEvents, upcomingEvents, formatEventDate } = require('../src/utils/yearlyEvents.ts');
const { toCalendarFile } = require('../src/utils/calendarFile.ts');
const { wheelDate } = require('../src/utils/dateWheel.ts');
const { googleCalendarUrl } = require('../src/utils/calendarLink.ts');
const { notificationPlan, NotificationSync } = require('../src/utils/notificationPlan.ts');
const ceremoniesUtil = require('../src/utils/ceremonies.ts');
const guideUtil = require('../src/utils/ceremonyGuide.ts');
const guide = require('../src/utils/guide.ts');
const category = require('../src/utils/eventCategory.ts');
const appearance = require('../src/utils/appearance.ts');
const { STORAGE_KEY } = require('../src/utils/localStore.ts');
const person = { id: 'a', name: '架空の人', dob: '2020-12-29', sex: 'unknown' };
const data = (people = [person]) => ({ version: 1, people, anniversaries: [], reminder: 'off' });
const fake = (raw = JSON.stringify([person])) => ({ raw, calls: 0, fail: false,
  async getItem() { if (this.fail) throw Error('read'); return this.raw; },
  async setItem(key, value) { this.calls++; if (this.fail) throw Error('write'); this.raw = value; },
});

test('calendar dates reject rollover, invalid dates and invalid formats', () => {
  for (const value of ['2023-02-29', '2020-13-01', '2020-00-01', '2020-1-1', 'no']) assert.throws(() => dates.parseDate(value));
  assert.equal(dates.dateString(dates.parseDate('2024-02-29')), '2024-02-29');
  assert.equal(dates.dateString(dates.annualDate('2020-02-29', 2025)), '2025-03-01');
  assert.equal(dates.dateString(dates.addMonths(dates.parseDate('2020-08-31'), 6)), '2021-02-28');
});
test('newborn approximate events cross into their actual year without becoming exact dates', () => {
  const events = buildAllEvents(dates.parseDate(person.dob), 'unknown');
  for (const label of ['お七夜', 'お宮参り', 'お食い初め（百日祝い）', 'ハーフバースデー']) {
    const event = events.find(e => e.label === label);
    assert.equal(event.year, 2021, label);
    assert.equal(event.precision, 'approximate');
  }
  assert.equal(events.find(e => e.label === 'お七夜').date, '2021-01-04');
  assert.equal(events.find(e => e.label === 'ハーフバースデー').date, '2021-06-29');
});
test('birthdays do not precede birth and leap birthdays use explicit March 1 display policy', () => {
  assert.equal(buildYearlyEvents([person], 2019).length, 0);
  const item = buildYearlyEvents([{ ...person, dob: '2020-02-29' }], 2025).find(e => e.kind === 'birthday');
  assert.equal(item.date, '2025-03-01');
  assert.match(item.note, /3月1日/);
});
test('school-year boundary April 1 and April 2 is preserved', () => {
  const year = dob => buildAllEvents(dates.parseDate(dob), 'unknown').find(e => e.label === '小学校 入学').year;
  assert.equal(year('2020-04-01'), 2026);
  assert.equal(year('2020-04-02'), 2027);
});
test('unspecified sex does not duplicate the three-year celebration', () => {
  const events = buildAllEvents(dates.parseDate('2020-01-01'), 'unknown');
  assert.equal(events.filter(e => e.label.startsWith('七五三 3歳')).length, 1);
  assert.equal(events.filter(e => e.label.startsWith('初節句')).length, 2);
});
test('upcoming milestones include next year and exclude approximate dates', () => {
  const events = upcomingEvents([person], [], dates.parseDate('2026-12-30'));
  assert.equal(events[0].date, '2027-12-29');
  assert.ok(events.every(e => e.precision === 'exact'));
  const approx = buildYearlyEvents([person], 2027).find(e => e.precision !== 'exact');
  assert.match(formatEventDate(approx), /目安|年内/);
});
test('date reels stay on real dates, respect the latest date and keep the chosen day', () => {
  const end = new Date(2399, 11, 31); const pick = (year, month, day, max = end) => wheelDate({ year, month, day }, max);
  assert.deepEqual(pick(2026, 2, 31).shown, { year: 2026, month: 2, day: 28 });
  assert.equal(pick(2028, 2, 31).last.day, 29); assert.equal(pick(2100, 2, 31).last.day, 28);
  assert.equal(pick(2026, 3, 31).shown.day, 31, 'the chosen day returns after a shorter month');
  const today = new Date(2026, 11, 24);
  assert.deepEqual(pick(2026, 12, 31, today).shown, { year: 2026, month: 12, day: 24 });
  assert.deepEqual(pick(2030, 5, 31, today), { shown: { year: 2026, month: 5, day: 31 }, last: { year: 2026, month: 12, day: 31 } });
  assert.deepEqual(pick(2027, 6, 20, new Date(2027, 0, 5)).shown, { year: 2027, month: 1, day: 5 });
  assert.deepEqual(pick(1956, 12, 31, today).last, { year: 2026, month: 12, day: 31 });
  assert.equal(pick(1800, 1, 1).shown.year, 1900);
  for (let month = 1; month <= 12; month++) for (const year of [1900, 2000, 2026, 2028]) {
    const { shown } = pick(year, month, 31);
    dates.parseDate([shown.year, shown.month, shown.day].map(n => String(n).padStart(2, '0')).join('-'));
  }
});
test('upper display-year boundary never generates unsupported calendar dates', () => {
  const events = upcomingEvents([person], [], dates.parseDate('2399-01-01'));
  assert.ok(events.every(e => e.year === 2399));
  events.forEach(e => assert.doesNotThrow(() => dates.parseDate(e.date)));
});
test('annual and one-time anniversaries respect start year and assigned member', () => {
  const anniversaries = [{ id: 'e', title: '結婚記念日', date: '2024-02-29', repeat: 'yearly', personId: 'a' },
    { id: 'f', title: '発表会', date: '2026-05-01', repeat: 'once' }];
  assert.equal(buildYearlyEvents([], 2023, anniversaries).length, 0);
  const events = buildYearlyEvents([person], 2026, anniversaries).filter(e => e.kind === 'anniversary');
  assert.equal(events.length, 2);
  assert.equal(events.find(e => e.customId === 'e').date, '2026-03-01');
  assert.equal(events.find(e => e.customId === 'e').personName, person.name);
  assert.equal(buildYearlyEvents([], 2027, anniversaries).filter(e => e.kind === 'anniversary').length, 1);
});
test('old arrays load without automatic writes and save as one validated document', async () => {
  const io = fake(); const store = new LocalStore(io);
  await store.load(); assert.equal(io.calls, 0); assert.equal(store.snapshot.people[0].name, person.name);
  await store.change(s => ({ ...s, people: s.people.map(p => ({ ...p, name: '編集後' })) }));
  assert.equal(io.calls, 1); assert.equal(JSON.parse(io.raw).version, 1); assert.equal(store.snapshot.people[0].id, 'a');
});
test('read failures and corrupt documents block every write', async () => {
  for (const raw of ['{', JSON.stringify({ version: 2 }), JSON.stringify([{ ...person, dob: '2020-02-31' }])]) {
    const io = fake(raw); const store = new LocalStore(io);
    await assert.rejects(store.load()); await assert.rejects(store.change(() => data([]))); assert.equal(io.calls, 0);
  }
  const io = fake(); io.fail = true; const store = new LocalStore(io);
  await assert.rejects(store.load()); await assert.rejects(store.change(() => data())); assert.equal(io.calls, 0);
  io.fail = false; await store.load(); assert.equal(store.snapshot.people.length, 1);
});
test('write failure leaves committed data untouched; retry commits once', async () => {
  const io = fake(); const store = new LocalStore(io); await store.load(); io.fail = true;
  await assert.rejects(store.change(() => data([]))); assert.equal(store.snapshot.people.length, 1);
  io.fail = false; await store.change(() => data([])); assert.equal(store.snapshot.people.length, 0);
});
test('overlapping writes and reload while writing are denied', async () => {
  const io = fake(); const store = new LocalStore(io); await store.load();
  let release; io.setItem = () => new Promise(resolve => release = resolve);
  const pending = store.change(() => data([]));
  await assert.rejects(store.change(() => data())); await assert.rejects(store.load());
  release(); await pending; assert.equal(store.snapshot.people.length, 0);
});
test('snapshots cannot be mutated outside a validated write', async () => {
  const store = new LocalStore(fake()); await store.load();
  store.snapshot.people[0].name = 'bypass';
  assert.equal(store.snapshot.people[0].name, person.name);
});
test('backup validation and round-trip enforce version, IDs, references, size and dates', () => {
  assert.deepEqual(model.parseBackup(model.exportBackup(data())), data());
  const invalid = [ { ...data(), version: 9 }, { ...data(), people: [person, person] },
    { ...data(), anniversaries: [{ id: 'e', title: 'x', repeat: 'once', date: '2026-04-31' }] },
    { ...data(), anniversaries: [{ id: 'e', title: 'x', repeat: 'once', date: '2026-01-01', personId: 'missing' }] } ];
  invalid.forEach(d => assert.throws(() => model.validateData(d)));
  assert.throws(() => model.parseBackup(' '.repeat(1_000_001)));
});
test('merge remaps collisions and member references, replacement failures retain previous data', async () => {
  const incoming = { ...data(), anniversaries: [{ id: 'e', title: 'x', repeat: 'once', date: '2026-01-01', personId: 'a' }] };
  const merged = model.mergeBackup(data(), incoming);
  assert.equal(merged.people.length, 2); assert.notEqual(merged.people[1].id, 'a');
  assert.equal(merged.anniversaries[0].personId, merged.people[1].id);
  assert.equal(merged.reminder, 'off');
  const io = fake(); const store = new LocalStore(io); await store.load(); io.fail = true;
  await assert.rejects(store.change(() => incoming)); assert.equal(store.snapshot.anniversaries.length, 0);
});
test('removing a member also removes their assigned anniversaries in the same document', () => {
  const s = { ...data(), anniversaries: [{ id: 'e', title: 'x', repeat: 'once', date: '2026-01-01', personId: 'a' }] };
  const result = model.removePerson(s, 'a'); assert.equal(result.people.length, 0); assert.equal(result.anniversaries.length, 0);
});
test('ICS uses stable UID, escaped fields and exclusive next-day end; approximate dates denied', () => {
  const event = buildYearlyEvents([person], 2026).find(e => e.kind === 'birthday');
  const a = toCalendarFile({ ...event, label: 'test\nBEGIN:VEVENT,;\\' });
  assert.match(a, /DTSTART;VALUE=DATE:20261229/); assert.match(a, /DTEND;VALUE=DATE:20261230/);
  assert.equal(a.split('\r\n').filter(line => line === 'BEGIN:VEVENT').length, 1);
  assert.ok(!a.includes('\r\nBEGIN:VEVENT,'));
  assert.equal(a.match(/UID:(.*)/)[1], toCalendarFile(event).match(/UID:(.*)/)[1]);
  assert.throws(() => toCalendarFile({ ...event, precision: 'year' }));
  const yearEnd = toCalendarFile({ ...event, date: '2026-12-31' }); assert.match(yearEnd, /DTEND;VALUE=DATE:20270101/);
  const long = toCalendarFile({ ...event, label: '架空の日本語記念日'.repeat(30) });
  assert.ok(long.split('\r\n').every(line => Buffer.byteLength(line, 'utf8') <= 75));
});
test('Google link carries only encoded title and an exclusive end date; approximate dates denied', () => {
  const event = { ...buildYearlyEvents([person], 2026).find(e => e.kind === 'birthday'), date: '2026-12-31', label: '祝い&dates=1#＋+', note: '渡さない補足' };
  const url = new URL(googleCalendarUrl(event));
  assert.equal(url.origin + url.pathname, 'https://calendar.google.com/calendar/render');
  assert.deepEqual([...url.searchParams], [['action', 'TEMPLATE'], ['text', `${event.personName}・${event.label}`], ['dates', '20261231/20270101']]);
  assert.ok(!decodeURIComponent(url.href).includes(event.note));
  for (const precision of ['year', 'approximate']) assert.throws(() => googleCalendarUrl({ ...event, precision }));
  assert.throws(() => googleCalendarUrl({ ...event, date: undefined }));
});
test('notifications omit approximate/past events, use local 9am, cap at 48 and avoid personal names', () => {
  const many = Array.from({ length: 60 }, (_, i) => ({ ...person, id: String(i) }));
  const plan = notificationPlan({ ...data(many), reminder: 'day' }, dates.parseDate('2026-01-01'));
  assert.equal(plan.length, 48); assert.ok(plan.every(p => p.at.getHours() === 9));
  assert.ok(plan.every(p => !JSON.stringify(p.content).includes(person.name)));
  assert.equal(notificationPlan(data(), new Date()).length, 0);
  const week = notificationPlan({ ...data(), reminder: 'week' }, dates.parseDate('2026-01-01'));
  assert.equal(dates.dateString(week[0].at), '2026-12-22');
});
test('notification sync serializes snapshots, clears on OFF, reports and retries partial failures', async () => {
  const calls = []; let fail = true;
  const sync = new NotificationSync({ async cancel() { calls.push('cancel'); }, async schedule(p) { calls.push(p.id); if (fail) throw Error('schedule'); } });
  const now = dates.parseDate('2026-01-01'); const enabled = { ...data(), reminder: 'day' };
  await assert.rejects(sync.update(enabled, now)); fail = false;
  await Promise.all([sync.update(enabled, now), sync.update(data(), now)]);
  assert.equal(calls.at(-1), 'cancel'); assert.equal(calls.filter(c => c === 'cancel').length, 3);
});

test('deceased members support dob+dod and dod-only, and reject invalid combinations', () => {
  const withBoth = { id: 'd1', name: '架空の祖父', dob: '1940-05-10', dod: '2020-03-15', sex: 'male' };
  const dodOnly = { id: 'd2', name: '架空の祖母', dod: '2022-07-01', sex: 'female' };
  const valid = model.validateData({ ...data([withBoth, dodOnly]) });
  assert.equal(valid.people.length, 2);
  assert.equal(valid.people[0].dod, '2020-03-15');
  assert.equal(valid.people[1].dob, undefined);
  assert.equal(valid.people[1].dod, '2022-07-01');
  // 既存 version 1 データの読み込み互換
  const legacy = model.decodeStored(JSON.stringify({ version: 1, people: [person], anniversaries: [], reminder: 'off' }));
  assert.deepEqual(legacy, data());
  // 拒否ケース（1条件ずつ偽）
  const tomorrow = dates.dateString(dates.addDays(new Date(), 1));
  const invalidPeople = [
    { id: 'x1', name: '日付なし', sex: 'unknown' },
    { id: 'x2', name: '逆転', dob: '2020-05-01', dod: '2020-04-30', sex: 'unknown' },
    { id: 'x3', name: '未来命日', dob: '1980-01-01', dod: tomorrow, sex: 'unknown' },
    { id: 'x4', name: '不正暦日', dod: '2023-02-29', sex: 'unknown' },
  ];
  invalidPeople.forEach(p => assert.throws(() => model.validateData({ ...data([p]) })));
});

test('memorial schedules calculate kibi, hatsubon, nenki, and suppress post-death life events', () => {
  const grandfather = { id: 'g1', name: '架空の祖父', dob: '1960-06-10', dod: '2020-04-01', sex: 'male' };
  // 2020年：6/10の誕生日と還暦（year精度）は没後のため出ない。忌日法要と初盆が出る
  const y2020 = buildYearlyEvents([grandfather], 2020);
  assert.equal(y2020.some(e => e.kind === 'birthday'), false);
  assert.equal(y2020.some(e => e.label === '還暦'), false);
  assert.equal(y2020.find(e => e.label === 'ご逝去（命日）').date, '2020-04-01');
  assert.equal(y2020.find(e => e.label === 'ご逝去（命日）').precision, 'exact');
  assert.equal(y2020.find(e => e.label === '初七日').date, '2020-04-07');
  assert.equal(y2020.find(e => e.label === '初七日').precision, 'approximate');
  assert.equal(y2020.find(e => e.label === '四十九日（忌明け）').date, '2020-05-19');
  assert.equal(y2020.find(e => e.label === '百箇日').date, '2020-07-09');
  // 四十九日(5/19) < 8/13 なので当年が初盆
  assert.equal(y2020.find(e => e.label === '初盆（新盆）').date, '2020-08-13');
  assert.equal(y2020.find(e => e.label === '初盆（新盆）').precision, 'approximate');
  // 生前（2019年）の誕生日は残る
  assert.equal(buildYearlyEvents([grandfather], 2019).some(e => e.kind === 'birthday'), true);
  // 没後（2030年）の古希・誕生日は出ない
  const y2030 = buildYearlyEvents([grandfather], 2030);
  assert.equal(y2030.some(e => e.kind === 'birthday' || e.kind === 'lifeEvent'), false);
  // 誕生日のほうが命日より前の年は生前最後の誕生日が残る
  const beforeDod = { id: 'g2', name: '架空の先祖', dob: '1960-01-10', dod: '2020-04-01', sex: 'male' };
  assert.equal(buildYearlyEvents([beforeDod], 2020).some(e => e.kind === 'birthday'), true);
  assert.equal(buildYearlyEvents([beforeDod], 2021).some(e => e.kind === 'birthday'), false);
  // 7/10逝去 → 四十九日8/27 >= 8/13 のため初盆は翌年
  const summerDod = { id: 'g3', name: '架空の祖母', dod: '2024-07-10', sex: 'female' };
  assert.equal(buildYearlyEvents([summerDod], 2024).some(e => e.label === '初盆（新盆）'), false);
  assert.equal(buildYearlyEvents([summerDod], 2025).find(e => e.label === '初盆（新盆）').date, '2025-08-13');
  // 年忌法要と祥月命日
  const expectedNenki = [
    [1, '一周忌'], [2, '三回忌'], [3, '祥月命日（満3年）'], [6, '七回忌'], [12, '十三回忌'],
    [16, '十七回忌'], [22, '二十三回忌'], [26, '二十七回忌'], [32, '三十三回忌'], [49, '五十回忌'], [50, '祥月命日（満50年）'],
  ];
  for (const [offset, label] of expectedNenki) {
    const found = buildYearlyEvents([grandfather], 2020 + offset).find(e => e.kind === 'memorial' && e.precision === 'exact');
    assert.equal(found.label, label, `offset ${offset}`);
    assert.equal(found.date, `${2020 + offset}-04-01`);
  }
  // うるう日命日の平年は3月1日
  const leapDod = { id: 'g4', name: '架空の故人', dod: '2024-02-29', sex: 'unknown' };
  const leapOne = buildYearlyEvents([leapDod], 2025).find(e => e.label === '一周忌');
  assert.equal(leapOne.date, '2025-03-01');
  assert.match(leapOne.note, /3月1日/);
  // 法要はホームのお祝い演出対象外
  assert.equal(ceremoniesUtil.isCelebratoryEvent(leapOne), false);
  assert.equal(ceremoniesUtil.isCelebratoryEvent(buildYearlyEvents([person], 2026)[0]), true);
});

test('wedding anniversaries display milestone names automatically while keeping general anniversaries unchanged', () => {
  const anniversaries = [
    { id: 'w1', title: '結婚記念日', date: '2020-11-22', repeat: 'yearly', category: 'wedding' },
    { id: 'g1', title: '家族旅行の日', date: '2020-08-01', repeat: 'yearly' },
  ];
  assert.equal(buildYearlyEvents([], 2020, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日');
  assert.equal(buildYearlyEvents([], 2021, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日（1周年・紙婚式）');
  assert.equal(buildYearlyEvents([], 2025, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日（5周年・木婚式）');
  assert.equal(buildYearlyEvents([], 2027, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日（7周年）');
  assert.equal(buildYearlyEvents([], 2045, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日（25周年・銀婚式）');
  assert.equal(buildYearlyEvents([], 2070, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日（50周年・金婚式）');
  assert.equal(buildYearlyEvents([], 2080, anniversaries).find(e => e.customId === 'w1').label, '結婚記念日（60周年・ダイヤモンド婚式）');
  assert.equal(buildYearlyEvents([], 2025, anniversaries).find(e => e.customId === 'g1').label, '家族旅行の日');
  assert.throws(() => model.validateData({ ...data(), anniversaries: [{ id: 'bad', title: 'x', date: '2026-01-01', repeat: 'once', category: 'invalid' }] }));
});

test('gift records left by trial builds are dropped without losing members or anniversaries', () => {
  const anniversaries = [{ id: 'm1', title: '架空の法要', date: '2027-04-11', repeat: 'once', category: 'memorial', personId: 'a' }];
  const clean = { ...data(), anniversaries };
  for (const ceremonies of [[{ id: 'c1', type: 'funeral', title: '架空の葬儀', date: '2026-05-01', direction: 'received', amount: 30000, returnDone: false, personId: 'a' }], [{ broken: true }], null]) {
    const old = JSON.stringify({ ...clean, ceremonies });
    assert.deepEqual(model.decodeStored(old), clean); assert.deepEqual(model.parseBackup(old), clean);
    assert.doesNotMatch(model.exportBackup(JSON.parse(old)), /ceremonies|30000/);
    const merged = model.mergeBackup(clean, JSON.parse(old));
    assert.equal(merged.people.length, 2); assert.equal(merged.anniversaries[1].personId, merged.people[1].id);
  }
});

test('approximate memorial dates stay out of notifications and calendars, and every ceremony guide exists', () => {
  // 通知に名前や目安法要が混入しない
  const grandfather = { id: 'g1', name: '架空の祖父', dod: '2026-04-01', sex: 'male' };
  const plan = notificationPlan({ ...data([grandfather]), reminder: 'day' }, dates.parseDate('2026-04-02'));
  assert.ok(plan.length > 0);
  assert.ok(plan.every(p => !JSON.stringify(p).includes('四十九日') && !JSON.stringify(p).includes('架空の祖父')));
  // 忌日法要（approximate）はカレンダー出力拒否、年忌（exact）は出力可
  const approx49 = buildYearlyEvents([grandfather], 2026).find(e => e.label === '四十九日（忌明け）');
  const exactOne = buildYearlyEvents([grandfather], 2027).find(e => e.label === '一周忌');
  assert.throws(() => toCalendarFile(approx49));
  assert.throws(() => googleCalendarUrl(approx49));
  assert.match(toCalendarFile(exactOne), /DTSTART;VALUE=DATE:20270401/);
  assert.match(googleCalendarUrl(exactOne), /dates=20270401%2F20270402/);
  // 参考ガイドが4区分すべて揃っている
  for (const key of ['celebration', 'wedding', 'funeral', 'memorial']) {
    const g = guideUtil.ceremonyGuide(key);
    assert.ok(g.title && g.sections.length >= 2);
  }
});

test('user-entered memorial dates are never treated as celebrations', () => {
  const anniversaries = [
    { id: 'm1', title: '祖父の法要', date: '2027-04-11', repeat: 'once', category: 'memorial' },
    { id: 'c1', title: '入学のお祝い', date: '2027-04-04', repeat: 'once', category: 'ceremony' },
    { id: 'g1', title: '発表会', date: '2027-04-05', repeat: 'once' },
    { id: 'w1', title: '結婚記念日', date: '2020-04-06', repeat: 'yearly', category: 'wedding' },
  ];
  const saved = model.parseBackup(model.exportBackup({ ...data(), anniversaries }));
  assert.equal(saved.anniversaries[0].category, 'memorial');
  const events = buildYearlyEvents([], 2027, saved.anniversaries);
  const by = id => events.find(e => e.customId === id);
  // 種類ごとに：お祝いの絵を出すか／どの絞り込みに入るか／どのマナーへ進むか
  for (const [id, celebratory, group, topic] of [
    ['m1', false, 'ceremony', 'memorial'], ['c1', true, 'ceremony', 'celebration'], ['g1', true, 'anniversary', null], ['w1', true, 'anniversary', 'wedding'],
  ]) {
    assert.equal(ceremoniesUtil.isCelebratoryEvent(by(id)), celebratory, `${id} celebratory`);
    assert.equal(category.eventCategory(by(id)), group, `${id} category`);
    assert.equal(ceremoniesUtil.guideCategoryForEvent(by(id)), topic, `${id} guide`);
    assert.deepEqual(guide.guideTopicsForEvent(by(id)), topic ? [topic] : [], `${id} topics`);
  }
  assert.doesNotMatch(by('m1').note, /お祝い|記念日/);
});

test('hatsubon moves to the next year when the 49th day reaches 13 August, including deaths in late December', () => {
  const obon = dod => [2026, 2027, 2028].flatMap(year => ceremoniesUtil.buildMemorialEvents(dod, year))
    .filter(e => e.label === '初盆（新盆）').map(e => e.date);
  assert.deepEqual(obon('2026-06-25'), ['2026-08-13']);
  assert.deepEqual(obon('2026-06-26'), ['2027-08-13']);
  assert.deepEqual(obon('2026-12-31'), ['2027-08-13']);
});

test('every event belongs to exactly one category, and the categories together show everything once', () => {
  const people = ['male', 'female', 'unknown'].flatMap(sex => [
    { id: sex, name: sex, dob: '1950-04-02', sex },
    { id: sex + '-late', name: sex, dob: '1940-12-20', dod: '2020-06-26', sex },
    { id: sex + '-dod', name: sex, dod: '2020-02-29', sex },
  ]);
  const anniversaries = [undefined, 'general', 'wedding', 'ceremony', 'memorial'].flatMap(type => ['once', 'yearly'].map(repeat => (
    { id: type + '-' + repeat, title: '予定', date: '2000-05-05', repeat, ...(type && { category: type }) })));
  const keys = category.EVENT_CATEGORIES.map(c => c.key); const seen = new Set(); let total = 0;
  for (let year = 1940; year <= 2070; year++) for (const event of buildYearlyEvents(people, year, anniversaries)) {
    total++; seen.add(category.eventCategory(event));
    assert.equal(keys.filter(key => category.inCategories(event, [key])).length, 1, event.id);
    assert.ok(category.inCategories(event, []), event.id);
    if (event.kind === 'lifeEvent') assert.equal(category.eventCategory(event), event.filter, event.id);
    if (event.kind === 'memorial') assert.equal(category.eventCategory(event), 'ceremony', event.id);
  }
  assert.ok(total > 1000); assert.deepEqual([...seen].sort(), [...keys].sort());
  const of = id => category.eventCategory(buildYearlyEvents([], 2000, anniversaries).find(e => e.customId === id));
  assert.equal(of('wedding-once'), 'ceremony'); assert.equal(of('wedding-yearly'), 'anniversary');
  assert.equal(of('ceremony-yearly'), 'ceremony'); assert.equal(of('undefined-once'), 'anniversary');
});

test('choosing nothing or everything both mean すべて, and choices keep a fixed order', () => {
  const keys = category.EVENT_CATEGORIES.map(c => c.key);
  assert.deepEqual(category.normalizeCategories([]), []); assert.deepEqual(category.normalizeCategories(keys), []);
  assert.deepEqual(category.normalizeCategories(['ceremony', 'kids']), ['kids', 'ceremony']);
  assert.equal(category.categorySummary([]), 'すべて'); assert.equal(category.categorySummary(['ceremony', 'kids']), '子ども、冠婚葬祭');
});

test('guide topics are all reachable, complete, and agree with the calculated milestones', () => {
  const topics = guide.GUIDE_GROUPS.flatMap(g => g.topics);
  assert.equal(new Set(topics).size, topics.length); assert.equal(topics.length, 11);
  for (const topic of topics) {
    const content = guide.guideContent(topic);
    assert.ok(content.title && content.subtitle && content.note && content.sections.every(s => s.heading && s.items.length), topic);
    (content.links ?? []).forEach(link => assert.equal(new URL(link.url).protocol, 'https:'));
  }
  const text = topic => guide.guideContent(topic).sections.flatMap(s => s.items).join('\n');
  const events = buildAllEvents(dates.parseDate('2000-06-01'), 'unknown');
  events.filter(e => e.filter === 'longevity').forEach(e => assert.ok(text('longevity').includes((e.year - 2000) + '歳 ' + e.label), e.label));
  for (const [sex, word] of [['male', '男性'], ['female', '女性']]) {
    const ages = buildAllEvents(dates.parseDate('2000-06-01'), sex).filter(e => /本厄/.test(e.label)).map(e => (e.year - 2000 + 1) + '歳');
    assert.ok(text('longevity').includes(word + 'の本厄：' + ages.join('、')), ages.join());
  }
  Object.entries(ceremoniesUtil.WEDDING_NAMES).filter(([n]) => n === '1' || n % 5 === 0)
    .forEach(([n, name]) => assert.ok(text('wedding').replace(/（.*?）/g, '').includes(n + '年 ' + name), name));
});

test('event details lead to the matching guide topics', () => {
  const lead = (label, filter, kind = 'lifeEvent') => guide.guideTopicsForEvent({ label, filter, kind });
  assert.deepEqual(lead('七五三 3歳', 'kids'), ['baby', 'celebration']);
  assert.deepEqual(lead('小学校 入学', 'school'), ['school', 'celebration']);
  assert.deepEqual(lead('普通自動車免許の年齢目安（18歳）', 'adult'), ['driving']);
  assert.deepEqual(lead('厄年 本厄（男・41歳）', 'adult'), ['longevity']);
  assert.deepEqual(lead('年金受給開始（目安）', 'adult'), ['pension']);
  assert.deepEqual(lead('還暦', 'longevity'), ['longevity', 'celebration']);
  assert.deepEqual(lead('四十九日（忌明け）', 'memorial', 'memorial'), ['memorial', 'afterDeath']);
  assert.deepEqual(lead('一周忌', 'memorial', 'memorial'), ['memorial']);
  assert.deepEqual(lead('30歳の誕生日', undefined, 'birthday'), []);
});

test('appearance preferences fall back safely, stay isolated from family storage, and serialize rapid saves', async () => {
  assert.notEqual(appearance.APPEARANCE_KEY, STORAGE_KEY);
  assert.deepEqual(appearance.decodeAppearance(null), appearance.DEFAULT_APPEARANCE);
  assert.deepEqual(appearance.decodeAppearance('{broken'), appearance.DEFAULT_APPEARANCE);
  assert.deepEqual(appearance.decodeAppearance('x'.repeat(1001)), appearance.DEFAULT_APPEARANCE);
  assert.deepEqual(appearance.decodeAppearance(JSON.stringify({ mode: 'neon', theme: 'gothic', extra: 1 })), appearance.DEFAULT_APPEARANCE);
  assert.deepEqual(appearance.decodeAppearance(JSON.stringify({ mode: 'dark', theme: 'butter', extra: 1 })), { mode: 'dark', theme: 'butter' });

  const keys = [];
  const io = {
    raw: null, failRead: false, failWrite: false, writes: [],
    async getItem(k) { keys.push(k); if (this.failRead) throw Error('read'); return this.raw; },
    async setItem(k, v) {
      keys.push(k);
      await new Promise(r => setTimeout(r, this.writes.length === 0 ? 15 : 1));
      if (this.failWrite) throw Error('write');
      this.writes.push(v); this.raw = v;
    },
  };
  const store = new appearance.AppearanceStore(io);
  assert.deepEqual(await store.load(), appearance.DEFAULT_APPEARANCE);
  assert.equal(io.writes.length, 0);

  io.failRead = true;
  assert.deepEqual(await store.load(), appearance.DEFAULT_APPEARANCE);
  io.failRead = false;

  const [ok1, ok2] = await Promise.all([
    store.save({ mode: 'light', theme: 'stone' }),
    store.save({ mode: 'dark', theme: 'chocolate' }),
  ]);
  assert.equal(ok1, true); assert.equal(ok2, true);
  assert.deepEqual(await store.load(), { mode: 'dark', theme: 'chocolate' });
  assert.ok(keys.every(k => k === appearance.APPEARANCE_KEY));

  io.failWrite = true;
  assert.equal(await store.save({ mode: 'light', theme: 'butter' }), false);
  io.failWrite = false;
  assert.deepEqual(await store.load(), { mode: 'dark', theme: 'chocolate' });
});

test('all offered color themes meet WCAG AA contrast in both light and dark modes', () => {
  const lum = hex => {
    const rgb = [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
      .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const pairs = [
    ['text', 'bg', 4.5], ['text', 'surface', 4.5], ['text', 'tint', 4.5],
    ['muted', 'bg', 4.5], ['muted', 'surface', 4.5], ['muted', 'tint', 4.5],
    ['accent', 'bg', 4.5], ['accent', 'surface', 4.5], ['accent', 'tint', 4.5],
    ['onAccent', 'accent', 4.5], ['danger', 'bg', 4.5], ['danger', 'surface', 4.5],
    ['control', 'surface', 3.0],
  ];
  for (const { key } of appearance.COLOR_THEMES) {
    for (const scheme of ['light', 'dark']) {
      const p = appearance.palette(scheme, key);
      assert.notEqual(p.bg, p.surface, `${key}/${scheme} bg equals surface`);
      for (const [fg, bg, min] of pairs) {
        assert.ok(ratio(p[fg], p[bg]) >= min, `${key}/${scheme} ${fg}/${bg} below ${min}`);
      }
    }
  }
});
