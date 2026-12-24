import React, { useState } from 'react';
import { View } from 'react-native';
import { dateString, displayDate, parseDate } from '../utils/dates';
import { WheelDate, wheelDate } from '../utils/dateWheel';
import { Body, Button } from './Design';
import { WheelDialog } from './Wheel';

function DateWheel({ value, maximum, onSelect, onCancel }: { value: string; maximum: Date; onSelect: (value: string) => void; onCancel: () => void }) {
  const [wish, setWish] = useState<WheelDate>(() => { const d = parseDate(value); return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; });
  const { shown, last } = wheelDate(wish, maximum);
  const column = (id: keyof WheelDate, unit: string, first: number) => ({ id, unit, first, label: unit, last: last[id], value: shown[id],
    onChange: (next: number) => setWish(current => ({ ...current, [id]: next })) });
  return <WheelDialog title="日付を選ぶ" columns={[column('year', '年', 1900), column('month', '月', 1), column('day', '日', 1)]}
    onCancel={onCancel} onConfirm={() => onSelect(dateString(new Date(shown.year, shown.month - 1, shown.day)))} />;
}

export default function DateField({ value, onChange, maximumDate }: { value: string; onChange: (value: string) => void; maximumDate?: Date }) {
  const [open, setOpen] = useState(false);
  return <View style={{ gap: 8 }}>
    <Button glyph="down" label={displayDate(value)} onPress={() => setOpen(true)} />
    {open && <DateWheel value={value} maximum={maximumDate ?? new Date(2399, 11, 31)} onCancel={() => setOpen(false)}
      onSelect={next => { onChange(next); setOpen(false); }} />}
    {value.endsWith('02-29') && <Body muted>毎年の表示は、平年には3月1日になります。</Body>}
  </View>;
}
