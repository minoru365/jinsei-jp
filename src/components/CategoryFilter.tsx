import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Heading, useTheme, useUI } from './Design';
import { categorySummary, EVENT_CATEGORIES, EventCategory, normalizeCategories } from '../utils/eventCategory';

function CheckRow({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  const s = useUI(); const c = useTheme();
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked }} onPress={onPress}
    style={({ pressed }) => ({ minHeight: 54, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14, opacity: pressed ? 0.65 : 1 })}>
    <View style={{ width: 28, height: 28, borderRadius: 7, borderWidth: 2, borderColor: checked ? c.accent : c.control, backgroundColor: checked ? c.accent : c.surface, alignItems: 'center' }}>
      {checked && <View style={{ width: 9, height: 16, marginTop: 2, borderRightWidth: 3, borderBottomWidth: 3, borderColor: c.onAccent, transform: [{ rotate: '45deg' }] }} />}
    </View>
    <Text style={[s.text, { flex: 1, fontWeight: checked ? '700' : '400' }]}>{label}</Text>
  </Pressable>;
}

/** One button until it is needed; the choices live in a sheet and apply only on 決定. */
export function CategoryFilter({ value, onChange }: { value: EventCategory[]; onChange: (next: EventCategory[]) => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width / fontScale < 300;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<EventCategory[]>([]);
  const close = () => setOpen(false);
  const toggle = (key: EventCategory) => setDraft(now => now.includes(key) ? now.filter(k => k !== key) : [...now, key]);
  const summary = categorySummary(value);

  return <>
    <Button compact glyph="down" label={`絞り込み：${summary}`} name={`絞り込み、${summary}`} onPress={() => { setDraft(value); setOpen(true); }} />
    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <View accessibilityViewIsModal onAccessibilityEscape={close} style={{ flex: 1, backgroundColor: '#10180788', justifyContent: 'flex-end' }}>
        <Pressable accessible={false} onPress={close} style={{ position: 'absolute', width: '100%', height: '100%' }} />
        <View style={{ maxHeight: '95%', backgroundColor: c.bg, borderWidth: 1, borderBottomWidth: 0, borderColor: c.border, borderTopLeftRadius: 26, borderTopRightRadius: 26 }}>
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 16, paddingBottom: 8 }}>
            <Heading>見たい予定を選ぶ</Heading>
            <CheckRow label="すべて" checked={normalizeCategories(draft).length === 0} onPress={() => setDraft([])} />
            {EVENT_CATEGORIES.map(({ key, label }) => <CheckRow key={key} label={label} checked={draft.includes(key)} onPress={() => toggle(key)} />)}
          </ScrollView>
          <View style={{ flexDirection: stacked ? 'column-reverse' : 'row', gap: 12, paddingHorizontal: 22, paddingTop: 12, paddingBottom: Math.max(36, insets.bottom + 12), borderTopWidth: 1, borderTopColor: c.border }}>
            <View style={stacked ? undefined : { flex: 1 }}><Button maxScale={2} label="キャンセル" onPress={close} /></View>
            <View style={stacked ? undefined : { flex: 1 }}><Button maxScale={2} primary label="決定" onPress={() => { onChange(normalizeCategories(draft)); close(); }} /></View>
          </View>
        </View>
      </View>
    </Modal>
  </>;
}
