import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Glyph, useTheme, useUI } from './Design';

/** One large, whole-row target per destination. */
export function MenuRow({ title, sub, onPress }: { title: string; sub?: string; onPress: () => void }) {
  const s = useUI(); const c = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={[title, sub].filter(Boolean).join('、')} onPress={onPress}
    style={({ pressed }) => ({ ...s.card, minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.65 : 1 })}>
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={{ ...s.text, fontSize: 19, fontWeight: '700' }}>{title}</Text>
      {!!sub && <Text style={s.muted}>{sub}</Text>}
    </View>
    <Glyph name="next" color={c.accent} />
  </Pressable>;
}
