import React, { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Body, Button, Heading, Page, Title, useUI } from '../components/Design';
import { YearlyEventItem, formatEventDate } from '../utils/yearlyEvents';
import { CalendarAdd } from '../components/CalendarAdd';
import { checkedOn, eventSource } from '../utils/eventSources';
import { guideTitle, GuideTopic, guideTopicsForEvent } from '../utils/guide';

export default function EventDetailScreen({ event, onBack, onPerson, onEditAnniversary, onDeleteAnniversary, onOpenGuide }: {
  event: YearlyEventItem;
  onBack: () => void;
  onPerson: () => void;
  onEditAnniversary: () => void;
  onDeleteAnniversary: () => void;
  onOpenGuide: (topic: GuideTopic) => void;
}) {
  const s = useUI();
  const [error, setError] = useState('');
  const source = event.kind === 'lifeEvent' ? eventSource(event.label) : null;

  return <Page bar={{ glyph: 'back', onPress: onBack, action: event.customId ? { label: '編集', name: '記念日を編集', onPress: onEditAnniversary } : undefined }}>
    <Text style={s.eyebrow}>{event.personName}</Text>
    <Title>{event.label}</Title>
    <View style={s.card}>
      <Heading>{event.year}年 {formatEventDate(event)}</Heading>
      <Body>{event.precision === 'exact' ? '日付が決まった予定' : '時期の目安'}</Body>
      {!!event.note && <Body muted>{event.note}</Body>}
    </View>
    {event.precision !== 'exact' && <Body muted>行事の時期・数え方は宗派・地域やご家庭により異なります。日取りが決まったら、下の「追加」から登録できます。</Body>}
    {source && <View style={s.section}>
      <Heading>確認元</Heading>
      <Body muted>{source.note}</Body>
      <Button label={source.title} onPress={() => { void Linking.openURL(source.url).catch(() => setError('リンクを開けませんでした')); }} />
      <Body muted>制度情報の確認日：{checkedOn}</Body>
    </View>}
    <CalendarAdd event={event} />
    {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
    {guideTopicsForEvent(event).map(topic => <Button key={topic} glyph="next" label={guideTitle(topic)} onPress={() => onOpenGuide(topic)} />)}
    {event.personId && <Button glyph="next" label={`${event.personName}の年表`} onPress={onPerson} />}
    {event.customId && <Button label={event.anniversaryCategory === 'memorial' ? '予定を削除' : '記念日を削除'} danger onPress={onDeleteAnniversary} />}
  </Page>;
}
