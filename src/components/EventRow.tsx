import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatEventDate, YearlyEventItem } from '../utils/yearlyEvents';
import { parseDate } from '../utils/dates';
import { Glyph, useCompactLayout, useTheme, useUI } from './Design';

export default function EventRow({ event, onPress, showYear = false }: { event: YearlyEventItem; onPress: () => void; showYear?: boolean }) {
  const c = useTheme(); const s = useUI(); const compact = useCompactLayout();
  const dateObj = event.date ? parseDate(event.date) : null;
  const dateMain = dateObj ? `${dateObj.getMonth() + 1}月${dateObj.getDate()}日${event.precision === 'approximate' ? '頃' : ''}` : '年内の目安';
  const isApproxDate = !!dateObj && event.precision === 'approximate';

  return <Pressable accessibilityRole="button" accessibilityLabel={`${event.personName}、${event.label}、${event.year}年${formatEventDate(event)}`} onPress={onPress}
    style={({ pressed }) => ({ ...s.card, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 9, opacity: pressed ? 0.65 : 1 })}>
    <View style={{ flex: 1, flexDirection: compact ? 'column' : 'row', gap: compact ? 6 : 10, alignItems: compact ? 'flex-start' : 'center' }}>
      <View style={{ flex: compact ? undefined : 1, maxWidth: '100%', gap: 4 }}>
        <Text style={{ ...s.text, fontWeight: '600' }}>{event.label}</Text>
        <Text style={s.muted}>{event.personName}</Text>
      </View>
      <View style={{ maxWidth: compact ? '100%' : '42%', alignItems: compact ? 'flex-start' : 'flex-end' }}>
        <Text style={{ ...s.eyebrow, textAlign: compact ? 'left' : 'right', color: c.accent }}>
          {showYear ? `${event.year}年\n` : ''}{dateMain}
        </Text>
        {isApproxDate && <Text style={{ ...s.muted, fontSize: 13, lineHeight: 18, textAlign: compact ? 'left' : 'right' }}>（目安）</Text>}
      </View>
    </View>
    <Glyph name="next" color={c.accent} />
  </Pressable>;
}
