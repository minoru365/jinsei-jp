import type { CeremonyType } from './model';
import { addDays, annualDate, dateString, parseDate } from './dates';
import type { YearlyEventItem } from './yearlyEvents';

export const NENKI_YEARS: ReadonlyArray<{ offset: number; label: string; note: string }> = [
  { offset: 1, label: '一周忌', note: 'ご逝去から満1年の法要。法要は命日までの土日などに行うのが一般的です。宗派や地域により異なります。' },
  { offset: 2, label: '三回忌', note: 'ご逝去から満2年（数え3年目）の法要。法要は命日までの土日などに行うのが一般的です。宗派や地域により異なります。' },
  { offset: 6, label: '七回忌', note: 'ご逝去から満6年の法要。宗派や地域により異なります。' },
  { offset: 12, label: '十三回忌', note: 'ご逝去から満12年の法要。宗派や地域により異なります。' },
  { offset: 16, label: '十七回忌', note: 'ご逝去から満16年の法要。宗派や地域により異なります。' },
  { offset: 22, label: '二十三回忌', note: 'ご逝去から満22年の法要。宗派によっては二十五回忌（満24年）を行う場合もあります。' },
  { offset: 26, label: '二十七回忌', note: 'ご逝去から満26年の法要。宗派や地域により異なります。' },
  { offset: 32, label: '三十三回忌', note: 'ご逝去から満32年の法要。弔い上げの目安とすることが多い節目です。宗派や地域により異なります。' },
  { offset: 49, label: '五十回忌', note: 'ご逝去から満49年の法要。宗派や地域により異なります。' },
];

export const WEDDING_NAMES: Readonly<Record<number, string>> = {
  1: '紙婚式', 2: '藁婚式', 3: '革婚式', 4: '花婚式', 5: '木婚式',
  10: '錫婚式', 15: '水晶婚式', 20: '磁器婚式', 25: '銀婚式',
  30: '真珠婚式', 35: '珊瑚婚式', 40: 'ルビー婚式', 45: 'サファイア婚式',
  50: '金婚式', 55: 'エメラルド婚式', 60: 'ダイヤモンド婚式',
};

export function weddingAnniversaryName(years: number): string | undefined {
  return WEDDING_NAMES[years];
}

export function formatWeddingTitle(title: string, years: number): string {
  if (years <= 0) return title;
  const name = weddingAnniversaryName(years);
  return name ? `${title}（${years}周年・${name}）` : `${title}（${years}周年）`;
}

export interface MemorialItem {
  label: string;
  date: string;
  precision: 'exact' | 'approximate';
  note: string;
}

const leapNote = (original: string, year: number) =>
  original.slice(5) === '02-29' && annualDate(original, year).getMonth() === 2
    ? '2月29日は平年には3月1日として表示・通知します。' : '';

/**
 * 仏式の一般的な数え方（命日当日を1日目）で、その年に該当する法事・命日を算出する。
 */
export function buildMemorialEvents(dodStr: string, year: number): MemorialItem[] {
  const dod = parseDate(dodStr);
  const dodYear = dod.getFullYear();
  if (year < dodYear) return [];
  const items: MemorialItem[] = [];

  if (year === dodYear) {
    items.push({
      label: 'ご逝去（命日）',
      date: dodStr,
      precision: 'exact',
      note: '大切な命日です。毎年の祥月命日と年忌法要を自動で表示します。',
    });
  }

  // 忌日法要（命日当日を1日目として加算）
  const kibi: Array<{ days: number; label: string; note: string }> = [
    { days: 6, label: '初七日', note: '命日を1日目とした7日目の目安。近年は葬儀当日に繰り上げ初七日を行うこともあります。' },
    { days: 48, label: '四十九日（忌明け）', note: '命日を1日目とした49日目の目安。納骨や忌明け法要は宗派・地域やご都合に合わせて調整します。' },
    { days: 99, label: '百箇日', note: '命日を1日目とした100日目の目安。宗派や地域により実施の有無が異なります。' },
  ];
  for (const k of kibi) {
    const dt = addDays(dod, k.days);
    if (dt.getFullYear() === year) {
      items.push({ label: k.label, date: dateString(dt), precision: 'approximate', note: k.note });
    }
  }

  // 初盆（新盆）：四十九日（忌明け）後に初めて迎える8月13日頃
  const day49 = addDays(dod, 48);
  const obonSameYear = new Date(dodYear, 7, 13);
  const hatsubonYear = day49 < obonSameYear ? dodYear : dodYear + 1;
  if (year === hatsubonYear) {
    items.push({
      label: '初盆（新盆）',
      date: `${hatsubonYear}-08-13`,
      precision: 'approximate',
      note: '四十九日（忌明け）後に初めて迎えるお盆の目安（8月13日〜16日頃）。7月盆の地域や宗派により異なります。',
    });
  }

  // 翌年以降：年忌法要または祥月命日
  const offset = year - dodYear;
  if (offset >= 1) {
    const dt = annualDate(dodStr, year);
    const nenki = NENKI_YEARS.find(n => n.offset === offset);
    const leap = leapNote(dodStr, year);
    if (nenki) {
      items.push({
        label: nenki.label,
        date: dateString(dt),
        precision: 'exact',
        note: `${nenki.note}${leap ? ' ' + leap : ''}`,
      });
    } else {
      items.push({
        label: `祥月命日（満${offset}年）`,
        date: dateString(dt),
        precision: 'exact',
        note: `毎年の命日です。${leap}`,
      });
    }
  }

  return items;
}

export function isCelebratoryEvent(event?: Pick<YearlyEventItem, 'kind' | 'anniversaryCategory'>): boolean {
  return event?.kind !== 'memorial' && event?.anniversaryCategory !== 'memorial';
}

export function guideCategoryForEvent(event: YearlyEventItem): CeremonyType | null {
  if (event.kind === 'memorial' || event.anniversaryCategory === 'memorial') return 'memorial';
  if (event.anniversaryCategory === 'wedding' || /結婚/.test(event.label)) return 'wedding';
  if (event.anniversaryCategory === 'ceremony') return 'celebration';
  if (event.kind === 'lifeEvent' && (event.filter === 'kids' || event.filter === 'longevity' || /入学|卒業|入園|二十歳/.test(event.label))) {
    return 'celebration';
  }
  return null;
}
