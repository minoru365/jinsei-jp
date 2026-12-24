import React, { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Body, Button, Heading, Page, Title, useUI } from '../components/Design';
import { MenuRow } from '../components/MenuRow';
import { GUIDE_GROUPS, guideCheckedOn, guideContent, guideTitle, GuideTopic } from '../utils/guide';

export default function GuideScreen({ onTopic }: { onTopic: (topic: GuideTopic) => void }) {
  const s = useUI();
  return <Page>
    <Title>知恵袋</Title>
    {GUIDE_GROUPS.map(group => <View key={group.heading} style={s.section}>
      <Heading>{group.heading}</Heading>
      {group.topics.map(topic => <MenuRow key={topic} title={guideContent(topic).title} sub={guideContent(topic).subtitle} onPress={() => onTopic(topic)} />)}
    </View>)}
  </Page>;
}

export function GuideTopicScreen({ topic, onBack }: { topic: GuideTopic; onBack: () => void }) {
  const s = useUI();
  const [error, setError] = useState('');
  const guide = guideContent(topic);
  return <Page bar={{ glyph: 'back', onPress: onBack }}>
    <Title>{guideTitle(topic)}</Title>
    <Body muted>{guide.note}</Body>
    {guide.sections.map(section => <View key={section.heading} style={s.card}>
      <Heading>{section.heading}</Heading>
      {section.items.map(item => <Body key={item}>・{item}</Body>)}
    </View>)}
    {!!guide.links && <View style={s.section}>
      <Heading>確認元</Heading>
      {guide.links.map(link => <Button key={link.url} label={link.title}
        onPress={() => { setError(''); void Linking.openURL(link.url).catch(() => setError('リンクを開けませんでした')); }} />)}
      {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
      <Body muted>確認日：{guideCheckedOn}</Body>
    </View>}
  </Page>;
}
