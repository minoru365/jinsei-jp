// src/utils/events.ts

import { addDays, addMonths, annualDate, dateString } from './dates';
export type Sex = 'male' | 'female' | 'unknown';
export type FilterKey = 'kids' | 'school' | 'adult' | 'longevity';

export interface LifeEvent {
  label:  string;
  year:   number;
  note:   string;
  filter: FilterKey;
  tag:    string;
  color:  string;
  precision?: 'exact' | 'approximate' | 'year';
  date?: string;
}

export function buildAllEvents(birthDate: Date, sex: Sex): LifeEvent[] {
  const y = birthDate.getFullYear();
  const m = birthDate.getMonth() + 1;
  const d = birthDate.getDate();
  const sb       = (m > 4 || (m === 4 && d >= 2)) ? y + 1 : y;
  const lateNov  = m > 11 || (m === 11 && d > 15);
  const isMale   = sex === 'male';
  const isFemale = sex === 'female';
  const both     = sex === 'unknown';

  const ev: LifeEvent[] = [];

  // ── 子ども ──────────────────────────────────────────────────
  const approximate = (label: string, date: Date, note: string) => ev.push({ label, year: date.getFullYear(), date: dateString(date), precision: 'approximate', note, filter: 'kids', tag: '', color: '#6ee7b7' });
  approximate('お七夜', addDays(birthDate, 6), '出生当日を1日目とした7日目の目安。命名のお祝い。');
  approximate('お宮参り', addDays(birthDate, isFemale ? 32 : 31), '生後約1か月の目安。地域の慣習や体調に合わせて日程を調整します。');
  approximate('お食い初め（百日祝い）', addDays(birthDate, 100), '生後100〜120日頃の目安。一生食べ物に困らないよう願うお祝い。');
  approximate('ハーフバースデー', addMonths(birthDate, 6), '生後6か月の目安。月末生まれは対象月の末日として表示します。');
  for (const month of isMale ? [5] : isFemale ? [3] : [3, 5]) {
    let date = new Date(y, month - 1, month === 3 ? 3 : 5);
    if (date <= birthDate) date = new Date(y + 1, month - 1, month === 3 ? 3 : 5);
    approximate(`初節句（${month === 3 ? '桃' : '端午'}の節句）`, date, '初めて迎える節句の目安。誕生直後の場合は翌年など、ご家庭の慣習に合わせます。');
  }
  approximate('1歳誕生日（一升餅）', annualDate(dateString(birthDate), y + 1), '一升餅などを用いた1歳のお祝い。実施日はご家庭で調整します。');

  if (isMale || both) {
    ev.push({ label:'七五三 3歳', year:y+3+(lateNov?1:0), note:'満3歳で迎える11月頃の目安。数え年で祝う地域もあります。', filter:'kids', tag:'🎎', color:'#fb923c' });
    ev.push({ label:'七五三 5歳（男）', year:y+5+(lateNov?1:0), note:'袴着の儀 11/15ごろ',   filter:'kids', tag:'👘', color:'#fb923c' });
  }
  if (isFemale || both) {
    if (!both) ev.push({ label:'七五三 3歳', year:y+3+(lateNov?1:0), note:'満3歳で迎える11月頃の目安。数え年で祝う地域もあります。', filter:'kids', tag:'🎎', color:'#fb923c' });
    ev.push({ label:'七五三 7歳（女）', year:y+7+(lateNov?1:0), note:'帯解きの儀 11/15ごろ',  filter:'kids', tag:'👗', color:'#fb923c' });
  }

  // ── 学校 ────────────────────────────────────────────────────
  ev.push({ label:'保育園・幼稚園 入園', year:sb+3,  note:'3歳（年少）', filter:'school', tag:'🏫', color:'#a78bfa' });
  ev.push({ label:'小学校 入学',         year:sb+6,  note:'6歳',         filter:'school', tag:'📖', color:'#a78bfa' });
  ev.push({ label:'中学校 入学',         year:sb+12, note:'12歳',        filter:'school', tag:'📖', color:'#a78bfa' });
  ev.push({ label:'高校 入学',           year:sb+15, note:'15歳',        filter:'school', tag:'🎒', color:'#a78bfa' });
  ev.push({ label:'大学 入学（目安）',   year:sb+18, note:'18歳',        filter:'school', tag:'🎓', color:'#a78bfa' });
  ev.push({ label:'大学 卒業（目安）',   year:sb+22, note:'22歳',        filter:'school', tag:'🎓', color:'#a78bfa' });

  // ── 成人・節目 ───────────────────────────────────────────────
  ev.push({ label:'原付免許の年齢目安（16歳）', year:y+16, note:'現在の一般的な受験年齢の目安。車両区分や必要な条件は警察の案内で確認してください。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'普通自動車免許の年齢目安（18歳）', year:y+18, note:'現在の一般的な免許取得年齢の目安。試験・教習などの条件があります。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'選挙権の年齢目安（18歳）', year:y+18, note:'現在の制度の年齢目安。国籍・住所などの要件があり、過去年の権利を判定するものではありません。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'18歳の節目（現在の成年年齢）', year:y+18, note:'成年年齢は2022年4月から18歳。過去年には当時の制度が適用されます。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'二十歳の式典（目安）', year:sb+20, note:'同学年が20歳になる年度の翌年を目安に表示。対象年齢・開催日は自治体により異なります。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'中型自動車免許の年齢目安（20歳）', year:y+20, note:'一般要件では20歳・普通免許等2年以上。19歳・1年以上に緩和される特例もあります。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'大型自動車免許の年齢目安（21歳）', year:y+21, note:'一般要件では21歳・普通免許等3年以上。19歳・1年以上に緩和される特例もあります。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'被選挙権の年齢目安（25歳）', year:y+25, note:'現在の衆議院・地方議会・市区町村長などの年齢目安。国籍・住所など別の要件があります。', filter:'adult', tag:'', color:'#60a5fa' });
  ev.push({ label:'被選挙権の年齢目安（30歳）', year:y+30, note:'現在の参議院・都道府県知事の年齢目安。国籍など別の要件があります。', filter:'adult', tag:'', color:'#60a5fa' });

  if (isMale || both) {
    ev.push({ label:'厄年 前厄（男・23歳）', year:y+23, note:'男性 25歳前厄（数え24歳）', filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 本厄（男・24歳）', year:y+24, note:'男性 25歳本厄（数え25歳）', filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 後厄（男・25歳）', year:y+25, note:'男性 25歳後厄（数え26歳）', filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 前厄（男・40歳）', year:y+40, note:'男性 大厄前厄（数え41歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 本厄（男・41歳）', year:y+41, note:'男性 大厄本厄（数え42歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 後厄（男・42歳）', year:y+42, note:'男性 大厄後厄（数え43歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 前厄（男・59歳）', year:y+59, note:'男性 61歳前厄（数え60歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 本厄（男・60歳）', year:y+60, note:'男性 61歳本厄（数え61歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 後厄（男・61歳）', year:y+61, note:'男性 61歳後厄（数え62歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
  }
  if (isFemale || both) {
    ev.push({ label:'厄年 前厄（女・17歳）', year:y+17, note:'女性 19歳前厄（数え18歳）', filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 本厄（女・18歳）', year:y+18, note:'女性 19歳本厄（数え19歳）', filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 後厄（女・19歳）', year:y+19, note:'女性 19歳後厄（数え20歳）', filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 前厄（女・31歳）', year:y+31, note:'女性 大厄前厄（数え32歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 本厄（女・32歳）', year:y+32, note:'女性 大厄本厄（数え33歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 後厄（女・33歳）', year:y+33, note:'女性 大厄後厄（数え34歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 前厄（女・35歳）', year:y+35, note:'女性 37歳前厄（数え36歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 本厄（女・36歳）', year:y+36, note:'女性 37歳本厄（数え37歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
    ev.push({ label:'厄年 後厄（女・37歳）', year:y+37, note:'女性 37歳後厄（数え38歳）',  filter:'adult', tag:'⚠️', color:'#60a5fa' });
  }
  ev.push({ label:'年金受給開始（目安）', year:y+65, note:'原則65歳、受給資格期間10年以上などの条件があります。繰上げ・繰下げ等により変わります。', filter:'adult', tag:'', color:'#60a5fa' });

  // ── 長寿 ────────────────────────────────────────────────────
  const longevity: Array<{ label: string; year: number; note: string }> = [
    { label:'還暦', year:y+60,  note:'満60歳・赤いちゃんちゃんこ 🔴' },
    { label:'古希', year:y+70,  note:'満70歳 🟣' },
    { label:'喜寿', year:y+77,  note:'満77歳 🟣' },
    { label:'傘寿', year:y+80,  note:'満80歳 🟡' },
    { label:'米寿', year:y+88,  note:'満88歳 🟡' },
    { label:'卒寿', year:y+90,  note:'満90歳 🟡' },
    { label:'白寿', year:y+99,  note:'満99歳 ⚪' },
    { label:'百寿', year:y+100, note:'満100歳 🎉' },
    { label:'茶寿', year:y+108, note:'満108歳' },
    { label:'皇寿', year:y+111, note:'満111歳' },
  ];
  longevity.forEach(e => ev.push({ ...e, filter:'longevity', tag:'🎊', color:'#e8c547' }));

  // 重複除去 → 年順ソート
  const seen = new Set<string>();
  return ev
    .filter(e => { const k = `${e.label}${e.year}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .map(e => ({ ...e, precision: e.precision ?? 'year' as const }))
    .sort((a, b) => a.year - b.year);
}
