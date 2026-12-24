import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Body, Choice, Heading, Page, Title, useUI } from '../components/Design';
import EventRow from '../components/EventRow';
import { CategoryFilter } from '../components/CategoryFilter';
import { AppData, Person } from '../utils/model';
import { ageAt, displayDate, parseDate } from '../utils/dates';
import { getEto, getZodiac, toWarekiFromDate, toWarekiYear } from '../utils/calendar';
import { buildYearlyEvents, YearlyEventItem } from '../utils/yearlyEvents';
import { categorySummary, EventCategory, inCategories } from '../utils/eventCategory';

export interface TimelineView { fromNow: boolean; categories: EventCategory[] }

export default function EventsScreen({ person, data, now, view, onView, onBack, onEdit, onEvent }: {
  person: Person; data: AppData; now: Date; view: TimelineView; onView: (change: Partial<TimelineView>) => void; onBack: () => void; onEdit: () => void; onEvent: (e: YearlyEventItem) => void;
}) {
  const s = useUI();
  const { fromNow, categories } = view;
  const birth = person.dob ? parseDate(person.dob) : undefined;
  const dod = person.dod ? parseDate(person.dod) : undefined;
  const age = person.dob ? ageAt(person.dob, dod ?? now) : undefined;
  const zodiac = birth ? getZodiac(birth.getMonth() + 1, birth.getDate()) : undefined;

  const events = useMemo(() => {
    const baseYear = birth ? birth.getFullYear() : dod!.getFullYear();
    const first = fromNow ? Math.max(baseYear, now.getFullYear()) : baseYear;
    const customYears = data.anniversaries.filter(e => e.personId === person.id).map(e => parseDate(e.date).getFullYear());
    const endTarget = dod ? dod.getFullYear() + 50 : birth!.getFullYear() + 111;
    const last = Math.min(2399, Math.max(endTarget, now.getFullYear() + 5, ...customYears));
    const count = Math.max(0, last - first + 1);
    return Array.from({ length: count }, (_, i) => buildYearlyEvents([person], first + i, data.anniversaries.filter(e => e.personId === person.id)))
      .flat()
      .filter(e => inCategories(e, categories));
  }, [person, birth, dod, data.anniversaries, fromNow, categories, now]);

  return <Page bar={{ glyph: 'back', onPress: onBack, action: { label: '編集', name: 'メンバーを編集', onPress: onEdit } }}>
    <View style={s.card}>
      <Title>{person.name}</Title>
      {dod ? <>
        <View style={s.row}>
          <Text style={{ ...s.title, fontSize: 32, lineHeight: 44 }}>{age !== undefined ? `満${age}歳` : 'ご逝去'}</Text>
          <Body muted>{person.dob ? `${displayDate(person.dob)} 〜 ${displayDate(person.dod!)}` : `${displayDate(person.dod!)} 永眠`}</Body>
        </View>
        {birth && zodiac
          ? <Body muted>{toWarekiFromDate(birth)}生まれ · {getEto(birth.getFullYear()).kanji}年 · {zodiac.jp}</Body>
          : <Body muted>{toWarekiFromDate(dod)} ご逝去</Body>}
      </> : <>
        <View style={s.row}>
          <Text style={{ ...s.title, fontSize: 36, lineHeight: 50 }}>{age}歳</Text>
          <Body muted>{displayDate(person.dob!)} 生まれ</Body>
        </View>
        <Body muted>{toWarekiFromDate(birth!)}生まれ · {getEto(birth!.getFullYear()).kanji}年 · {zodiac!.jp}</Body>
      </>}
    </View>
    <Heading>{dod ? '年表・法要' : '人生の年表'}</Heading>
    <View style={s.row}>
      <Choice label="今年から" selected={fromNow} onPress={() => onView({ fromNow: true })} />
      <Choice label={birth ? '生まれた年から' : '命日の年から'} selected={!fromNow} onPress={() => onView({ fromNow: false })} />
    </View>
    <CategoryFilter value={categories} onChange={next => onView({ categories: next })} />
    <Body muted>{dod
      ? '法要は一般的な仏式（命日当日を1日目）の目安です。宗派や地域により異なります。'
      : '行事は満年齢を基準とした目安です。厄年は数え年で説明しています。年だけの行事を完了扱いにはしません。'}</Body>
    {events.length === 0 && <Body muted>{categories.length ? `「${categorySummary(categories)}」の節目はありません。` : '該当する節目はありません。'}</Body>}
    {events.map((e, i) => <View key={e.id}>
      {(i === 0 || events[i - 1].year !== e.year) && <View style={s.section}>
        <Heading>{e.year}年</Heading>
        <Body muted>{toWarekiYear(e.year)} · {e.year < now.getFullYear() ? '過去の年' : e.year === now.getFullYear() ? '今年' : 'これから'}</Body>
      </View>}
      <EventRow event={e} onPress={() => onEvent(e)} />
    </View>)}
  </Page>;
}
