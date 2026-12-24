import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Body, Button, Choice, Heading, Page, RoundButton, useCompactLayout, useTheme, useUI } from '../components/Design';
import { Milestone } from '../components/Milestone';
import { YearWheel } from '../components/YearWheel';
import EventRow from '../components/EventRow';
import { CategoryFilter } from '../components/CategoryFilter';
import { AppData } from '../utils/model';
import { categorySummary, EventCategory, inCategories } from '../utils/eventCategory';
import { dateString, parseDate } from '../utils/dates';
import { buildYearlyEvents, upcomingEvents, YearlyEventItem } from '../utils/yearlyEvents';
/** Held by the app so that opening a detail and coming back keeps what was being looked at. */
export interface HomeView { person?: string; span: number; showPast: boolean; categories: EventCategory[] }
interface Props { data: AppData; now: Date; view: HomeView; onView: (change: Partial<HomeView>) => void; viewYear: number; onYearChange: (year: number) => void; onEvent: (event: YearlyEventItem) => void; onAdd: () => void }
export default function HomeScreen({ data, now, view, onView, viewYear, onYearChange, onEvent, onAdd }: Props) {
  const s = useUI();
  const c = useTheme();
  const compact = useCompactLayout();
  const { fontScale, width } = useWindowDimensions();
  const stacked = width / fontScale < 280;
  const { span, showPast, categories } = view;
  // A removed or replaced member must not leave the home filtered to nobody.
  const person = data.people.some(p => p.id === view.person) ? view.person : undefined;
  const [editingYear, setEditingYear] = useState(false);
  const selectedPeople = useMemo(() => person ? data.people.filter(p => p.id === person) : data.people, [data.people, person]);
  const selectedAnniversaries = useMemo(() => person ? data.anniversaries.filter(e => e.personId === person) : data.anniversaries, [data.anniversaries, person]);
  const next = useMemo(() => upcomingEvents(selectedPeople, selectedAnniversaries, now)[0], [selectedPeople, selectedAnniversaries, now]);
  const events = useMemo(() => Array.from({ length: Math.min(span, 2400 - viewYear) }, (_, i) => buildYearlyEvents(selectedPeople, viewYear + i, selectedAnniversaries)).flat().filter(e => inCategories(e, categories)), [selectedPeople, selectedAnniversaries, viewYear, span, categories]);
  const exact = events.filter(e => e.precision === 'exact'); const approximate = events.filter(e => e.precision !== 'exact');
  const today = dateString(now); const past = exact.filter(e => e.date! < today); const future = exact.filter(e => e.date! >= today);
  const visible = viewYear === now.getFullYear() && !showPast ? future : exact;
  const groups = new Map<string, YearlyEventItem[]>();
  visible.forEach(e => { const key = `${e.year}年${parseDate(e.date!).getMonth() + 1}月`; groups.set(key, [...(groups.get(key) ?? []), e]); });
  if (!data.people.length && !data.anniversaries.length) {
    return <Page>
      <Milestone now={now} onEvent={onEvent} />
      <Button label="追加" primary onPress={onAdd} />
    </Page>;
  }

  const filters = <>
    <Choice label="みんな" selected={!person} onPress={() => onView({ person: undefined })} />
    {data.people.map(p => <Choice key={p.id} label={p.name} selected={person === p.id} onPress={() => onView({ person: p.id })} />)}
  </>;
  const yearButton = <Button compact glyph="down" label={`${viewYear}年`} name={`${viewYear}年、年を選ぶ`} onPress={() => setEditingYear(true)} />;
  return <Page>
    {!!data.people.length && (compact ? <View style={s.row}>{filters}</View> :
      <ScrollView horizontal style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>{filters}</ScrollView>)}
    {next ? <Milestone now={now} event={next} onEvent={onEvent} /> : <Body muted>直近3年に日付の決まった予定はありません。</Body>}
    <View style={{ gap: 9 }}><View style={[s.row, { justifyContent: 'space-between', minHeight: 48 }]}>
      <Heading>年の見通し</Heading>
      {viewYear !== now.getFullYear() && <Button compact label="今年" name="今年に戻る" onPress={() => { onYearChange(now.getFullYear()); onView({ showPast: false }); }} />}
    </View>
    {stacked && yearButton}
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <RoundButton glyph="back" label="前の年" disabled={viewYear <= 1900} onPress={() => onYearChange(viewYear - 1)} />
      {!stacked && <View style={{ flex: 1 }}>{yearButton}</View>}
      <RoundButton glyph="next" label="次の年" disabled={viewYear >= 2399} onPress={() => onYearChange(viewYear + 1)} />
    </View>
    {editingYear && <YearWheel year={viewYear} onCancel={() => setEditingYear(false)}
      onSelect={year => { onYearChange(year); setEditingYear(false); }} />}
    <View style={stacked ? s.row : { flexDirection: 'row', padding: 4, borderRadius: 999, backgroundColor: c.tint }}>
      {[1, 3, 5].map(n => <Choice segment={!stacked} key={n} label={`${n}年間`} selected={span === n} onPress={() => onView({ span: n })} />)}
    </View>
    <CategoryFilter value={categories} onChange={next => onView({ categories: next })} /></View>
    {[...groups.entries()].map(([label, items]) => <View key={label}><Heading>{label}</Heading>{items.map(e => <EventRow key={e.id} event={e} onPress={() => onEvent(e)} />)}</View>)}
    {!visible.length && (categories.length && !approximate.length
      ? <><Body muted>この期間に「{categorySummary(categories)}」の{past.length ? 'これからの' : ''}予定はありません。</Body><Button label="すべての予定を表示" onPress={() => onView({ categories: [] })} /></>
      : <Body muted>この期間に日付の決まった予定はありません。</Body>)}
    {viewYear === now.getFullYear() && past.length > 0 && <Button label={showPast ? '今年の過去の予定を隠す' : `今年の過去の予定を表示（${past.length}件）`} onPress={() => onView({ showPast: !showPast })} />}
    {approximate.length > 0 && <View style={s.section}><Heading>時期の目安</Heading><Body muted>地域やご家庭、制度の条件によって変わります。日付を確定した予定とは分けて表示しています。</Body>{approximate.map(e => <EventRow key={e.id} event={e} showYear={span > 1} onPress={() => onEvent(e)} />)}</View>}
  </Page>;
}
