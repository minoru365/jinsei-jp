import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { formatEventDate, YearlyEventItem } from '../utils/yearlyEvents';
import { landscape, landscapeColors } from '../utils/landscape';
import { isCelebratoryEvent } from '../utils/ceremonies';
import { scenery } from './Scenery';
import { Glyph, useUI } from './Design';
import { radius, space, type } from './matcha';

export function Milestone({ now, event, onEvent }: { now: Date; event?: YearlyEventItem; onEvent: (event: YearlyEventItem) => void }) {
  const s = useUI();
  const { season, time, today } = landscape(now, event?.precision === 'exact' ? event.date : undefined);
  const celebrate = today && isCelebratoryEvent(event);
  const caption = today ? '今日の節目' : '次の節目';
  const date = event && `${event.year}年 ${formatEventDate(event)}`;
  const panel = <>
    <View style={{ padding: space.s3, paddingBottom: 0, gap: space.s1 }}>
      {event && <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Text style={[s.eyebrow, { color: '#ffdf96' }]}>{caption}</Text>
        <Glyph name="next" color="#ffffff" />
      </View>}
      {event && <Text style={[s.text, { color: '#ffffff' }]}>{event.personName}</Text>}
      <Text accessibilityRole={event ? undefined : 'header'} style={{ ...type.heading2, color: '#ffffff', fontWeight: '700' }}>
        {event ? event.label : '家族の年表をつくる'}
      </Text>
      <Text style={[s.text, { color: '#ffffff', fontWeight: event ? '600' : '400' }]}>
        {event ? date : '生年月日や命日を登録すると、誕生日や法事などの節目が年表に並びます。'}
      </Text>
    </View>
    <View style={{ width: '100%', aspectRatio: 360 / 112 }}>
      <Image accessible={false} source={scenery[season][time]} fadeDuration={0}
        resizeMode="stretch" style={{ width: '100%', height: '100%' }} />
      {celebrate && <Image accessible={false} source={require('../../assets/images/seasons/celebration.png')}
        resizeMode="stretch" style={{ position: 'absolute', width: '100%', height: '100%' }} />}
    </View>
  </>;
  const style = { backgroundColor: landscapeColors[time], overflow: 'hidden' as const, borderRadius: radius.container };
  if (!event) return <View style={style}>{panel}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${caption}、${event.personName}、${event.label}、${date}`}
    onPress={() => onEvent(event)} style={({ pressed }) => [style, { opacity: pressed ? 0.85 : 1 }]}>
    {panel}
  </Pressable>;
}
