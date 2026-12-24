import type { Sex } from './events';
import { dateString, newId, parseDate } from './dates';

export type AnniversaryCategory = 'general' | 'wedding' | 'ceremony' | 'memorial';
export type CeremonyType = 'celebration' | 'wedding' | 'funeral' | 'memorial';

export interface Person { id: string; name: string; dob?: string; dod?: string; sex: Sex }
export interface Anniversary {
  id: string; title: string; date: string; repeat: 'once' | 'yearly';
  category?: AnniversaryCategory; personId?: string;
}
export type Reminder = 'off' | 'day' | 'week';
export interface AppData {
  version: 1;
  people: Person[];
  anniversaries: Anniversary[];
  reminder: Reminder;
}
export const emptyData = (): AppData => ({ version: 1, people: [], anniversaries: [], reminder: 'off' });

const text = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max && !/[\u0000-\u001f]/.test(v);

const CATEGORIES: AnniversaryCategory[] = ['general', 'wedding', 'ceremony', 'memorial'];

// Unknown fields are dropped, so data from trial builds that still holds gift records (`ceremonies`) stays readable.
export function validateData(input: unknown): AppData {
  const d = input as Partial<AppData>;
  if (!d || d.version !== 1 || !Array.isArray(d.people) || !Array.isArray(d.anniversaries)
    || d.people.length > 200 || d.anniversaries.length > 1000
    || !['off', 'day', 'week'].includes(d.reminder as string)) {
    throw Error('対応していないデータです');
  }
  const today = dateString(new Date());
  const ids = new Set<string>();
  const people = d.people.map(p => {
    if (!p || !text(p.id, 100) || ids.has(p.id) || !text(p.name, 80) || !['male', 'female', 'unknown'].includes(p.sex)) {
      throw Error('メンバー情報が正しくありません');
    }
    const dob = p.dob === undefined || p.dob === '' ? undefined : p.dob;
    const dod = p.dod === undefined || p.dod === '' ? undefined : p.dod;
    if (!dob && !dod) throw Error('生年月日か命日のどちらかが必要です');
    if (dob) { parseDate(dob); if (dob > today) throw Error('生年月日が未来になっています'); }
    if (dod) { parseDate(dod); if (dod > today) throw Error('命日が未来になっています'); }
    if (dob && dod && dod < dob) throw Error('命日が生年月日より前になっています');
    ids.add(p.id);
    return { id: p.id, name: p.name.trim(), ...(dob ? { dob } : {}), ...(dod ? { dod } : {}), sex: p.sex };
  });

  const eventIds = new Set<string>();
  const anniversaries = d.anniversaries.map(e => {
    const category = e?.category === undefined ? undefined : e.category;
    if (!e || !text(e.id, 100) || eventIds.has(e.id) || !text(e.title, 100) || !['once', 'yearly'].includes(e.repeat)
      || (category !== undefined && !CATEGORIES.includes(category))
      || (e.personId !== undefined && !ids.has(e.personId))) {
      throw Error('記念日情報が正しくありません');
    }
    parseDate(e.date); eventIds.add(e.id);
    return {
      id: e.id, title: e.title.trim(), date: e.date, repeat: e.repeat,
      ...(category && category !== 'general' ? { category } : {}),
      ...(e.personId === undefined ? {} : { personId: e.personId }),
    };
  });

  return { version: 1, people, anniversaries, reminder: d.reminder as Reminder };
}

export function decodeStored(raw: string | null): AppData {
  if (raw === null) return emptyData();
  if (raw.length > 1_000_000) throw Error('データが大きすぎます');
  const parsed = JSON.parse(raw);
  return validateData(Array.isArray(parsed) ? { ...emptyData(), people: parsed } : parsed);
}
export function exportBackup(data: AppData): string { return JSON.stringify({ ...validateData(data), reminder: 'off' }, null, 2); }
export function parseBackup(raw: string): AppData {
  if (raw.length > 1_000_000) throw Error('1MB以下のバックアップを選んでください');
  return { ...validateData(JSON.parse(raw)), reminder: 'off' };
}
export function mergeBackup(current: AppData, incoming: AppData): AppData {
  const valid = validateData(incoming);
  const ids = new Set(current.people.map(p => p.id));
  const mapping = new Map<string, string>();
  const people = valid.people.map(p => {
    let id = p.id; while (ids.has(id)) id = newId();
    ids.add(id); mapping.set(p.id, id); return { ...p, id };
  });
  const eventIds = new Set(current.anniversaries.map(e => e.id));
  const anniversaries = valid.anniversaries.map(e => {
    let id = e.id; while (eventIds.has(id)) id = newId();
    eventIds.add(id);
    return { ...e, id, ...(e.personId ? { personId: mapping.get(e.personId)! } : {}) };
  });
  return validateData({
    ...current,
    people: [...current.people, ...people],
    anniversaries: [...current.anniversaries, ...anniversaries],
  });
}
export function removePerson(data: AppData, id: string): AppData {
  return {
    ...data,
    people: data.people.filter(p => p.id !== id),
    anniversaries: data.anniversaries.filter(e => e.personId !== id),
  };
}
