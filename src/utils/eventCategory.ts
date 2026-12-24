import type { YearlyEventItem } from './yearlyEvents';

export type EventCategory = 'anniversary' | 'kids' | 'school' | 'adult' | 'longevity' | 'ceremony';

/** 絞り込みの選択肢。どの予定も、必ずこのうちの1つだけに入る。 */
export const EVENT_CATEGORIES: ReadonlyArray<{ key: EventCategory; label: string }> = [
  { key: 'anniversary', label: '誕生日・記念日' },
  { key: 'kids', label: '子ども' },
  { key: 'school', label: '学校' },
  { key: 'adult', label: '成人・節目' },
  { key: 'longevity', label: '長寿' },
  { key: 'ceremony', label: '冠婚葬祭' },
];

type Categorized = Pick<YearlyEventItem, 'kind' | 'filter' | 'anniversaryCategory' | 'repeat'>;

export function eventCategory(event: Categorized): EventCategory {
  if (event.kind === 'memorial') return 'ceremony';
  if (event.kind === 'anniversary') {
    const type = event.anniversaryCategory ?? 'general';
    if (type === 'memorial' || type === 'ceremony') return 'ceremony';
    // 毎年の結婚記念日は記念日、一度きりの結婚の予定（結婚式など）は冠婚葬祭。
    return type === 'wedding' && event.repeat === 'once' ? 'ceremony' : 'anniversary';
  }
  if (event.kind === 'lifeEvent' && event.filter && event.filter !== 'memorial') return event.filter;
  return 'anniversary';
}

/** 選択なしと全選択は、どちらも「すべて」（空の配列）。 */
export function normalizeCategories(selected: readonly EventCategory[]): EventCategory[] {
  const keys = EVENT_CATEGORIES.map(c => c.key).filter(key => selected.includes(key));
  return keys.length === EVENT_CATEGORIES.length ? [] : keys;
}

export function inCategories(event: Categorized, selected: readonly EventCategory[]): boolean {
  return selected.length === 0 || selected.includes(eventCategory(event));
}

export function categorySummary(selected: readonly EventCategory[]): string {
  return selected.length === 0 ? 'すべて' : EVENT_CATEGORIES.filter(c => selected.includes(c.key)).map(c => c.label).join('、');
}
