import type { Anniversary, AnniversaryCategory, Person } from './model';
import { buildAllEvents, FilterKey, Sex } from './events';
import { annualDate, dateString, parseDate } from './dates';
import { buildMemorialEvents, formatWeddingTitle } from './ceremonies';

export interface YearlyEventItem {
  id: string;
  personId?: string;
  personName: string;
  personSex?: Sex;
  label: string;
  kind: 'birthday' | 'lifeEvent' | 'anniversary' | 'memorial';
  year: number;
  precision: 'exact' | 'approximate' | 'year';
  date?: string;
  note: string;
  filter?: FilterKey | 'memorial';
  customId?: string;
  anniversaryCategory?: AnniversaryCategory;
  repeat?: Anniversary['repeat'];
}

const leapNote = (original: string, year: number) => original.slice(5) === '02-29' && annualDate(original, year).getMonth() === 2
  ? '2月29日は平年には3月1日として表示・通知します。法律上の年齢到達日の判定ではありません。' : '';

export function buildYearlyEvents(people: Person[], year: number, anniversaries: Anniversary[] = []): YearlyEventItem[] {
  const items: YearlyEventItem[] = [];
  for (const p of people) {
    const dodYear = p.dod ? parseDate(p.dod).getFullYear() : undefined;

    if (p.dob) {
      const birth = parseDate(p.dob);
      if (year >= birth.getFullYear()) {
        const bdayDate = dateString(annualDate(p.dob, year));
        if (!p.dod || bdayDate <= p.dod) {
          items.push({
            id: `${p.id}:birthday:${year}`, personId: p.id, personName: p.name, personSex: p.sex,
            label: year === birth.getFullYear() ? '誕生' : `${year - birth.getFullYear()}歳の誕生日`,
            kind: 'birthday', year, date: bdayDate, precision: 'exact', note: leapNote(p.dob, year),
          });
        }
        buildAllEvents(birth, p.sex)
          .filter(e => e.year === year)
          .filter(e => !p.dod || (e.date ? e.date <= p.dod : e.year < dodYear!))
          .forEach(e => items.push({
            id: `${p.id}:${e.label}:${year}`, personId: p.id, personName: p.name, personSex: p.sex,
            label: e.label, kind: 'lifeEvent', year, date: e.date, precision: e.precision ?? 'year',
            note: e.note, filter: e.filter,
          }));
      }
    }

    if (p.dod) {
      buildMemorialEvents(p.dod, year).forEach(m => items.push({
        id: `${p.id}:memorial:${m.label}:${year}`, personId: p.id, personName: p.name, personSex: p.sex,
        label: m.label, kind: 'memorial', year, date: m.date, precision: m.precision,
        note: m.note, filter: 'memorial',
      }));
    }
  }

  for (const a of anniversaries) {
    const startYear = parseDate(a.date).getFullYear();
    if (year < startYear || (a.repeat === 'once' && year !== startYear)) continue;
    const years = year - startYear;
    const category = a.category ?? 'general';
    const label = category === 'wedding' && a.repeat === 'yearly' ? formatWeddingTitle(a.title, years) : a.title;
    const kindText = category === 'wedding'
      ? (a.repeat === 'yearly' ? (years > 0 ? `結婚${years}周年の記念日` : '結婚記念日') : '結婚の予定')
      : category === 'memorial' ? (a.repeat === 'yearly' ? '毎年の法事・お悔やみの予定' : '法事・お悔やみの予定')
      : category === 'ceremony' ? (a.repeat === 'yearly' ? '毎年のお祝いの予定' : 'お祝いの予定')
        : (a.repeat === 'yearly' ? '毎年の記念日' : '一度きりの予定');
    items.push({
      id: `${a.id}:anniversary:${year}`, customId: a.id, personId: a.personId,
      personName: people.find(p => p.id === a.personId)?.name ?? (category === 'memorial' ? 'みんなの予定' : 'みんなの記念日'),
      label, kind: 'anniversary', anniversaryCategory: category, repeat: a.repeat, year,
      precision: 'exact', date: dateString(a.repeat === 'yearly' ? annualDate(a.date, year) : parseDate(a.date)),
      note: `${kindText}。${leapNote(a.date, year)}`,
    });
  }

  return items.sort((a, b) => (a.date ?? `${year}-12-31`).localeCompare(b.date ?? `${year}-12-31`) || a.id.localeCompare(b.id));
}

export function upcomingEvents(people: Person[], anniversaries: Anniversary[], now = new Date()): YearlyEventItem[] {
  const today = dateString(now);
  return Array.from({ length: Math.max(0, Math.min(3, 2400 - now.getFullYear())) }, (_, i) => buildYearlyEvents(people, now.getFullYear() + i, anniversaries)).flat()
    .filter(e => e.precision === 'exact' && e.date! >= today).sort((a, b) => a.date!.localeCompare(b.date!) || a.id.localeCompare(b.id));
}

export function formatEventDate(event: YearlyEventItem): string {
  if (!event.date) return '年内の目安';
  const date = parseDate(event.date);
  return `${date.getMonth() + 1}月${date.getDate()}日${event.precision === 'approximate' ? '頃（目安）' : ''}`;
}
