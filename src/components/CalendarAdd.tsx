import React, { useRef, useState } from 'react';
import { Modal, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Body, Button, Heading, useTheme, useUI } from './Design';
import { addToDeviceCalendar, openGoogleCalendar, shareFile } from '../services/device';
import { toCalendarFile } from '../utils/calendarFile';
import { YearlyEventItem, formatEventDate } from '../utils/yearlyEvents';

type Target = 'device' | 'google' | 'file';
const targets: Record<Target, { label: string; detail: string; confirm: string; failed: string }> = {
  device: { label: 'iPhoneのカレンダー', detail: '予定の作成画面で保存先を選べます。', confirm: '作成画面を開く',
    failed: 'カレンダーを開けませんでした。時間をおいて再試行してください。' },
  google: { label: 'Google カレンダー', detail: '名前と予定を含むリンクがGoogleに渡り、ブラウザの履歴に残ることがあります。', confirm: 'Googleで開く',
    failed: 'Google カレンダーを開けませんでした。時間をおいて再試行してください。' },
  file: { label: 'ファイルで共有（.ics）', detail: '共有先で同じ予定が重複することがあります。', confirm: '共有先を選ぶ',
    failed: '共有できませんでした。時間をおいて再試行してください。' },
};
const available: Target[] = Platform.OS === 'ios' ? ['device', 'google', 'file'] : ['google', 'file'];

export function CalendarAdd({ event }: { event: YearlyEventItem }) {
  const s = useUI(); const c = useTheme(); const insets = useSafeAreaInsets();
  // The target outlives `open` so the sheet keeps its text while it fades out.
  const [target, setTarget] = useState<Target>(available[0]); const [open, setOpen] = useState(false);
  const [done, setDone] = useState(''); const [error, setError] = useState('');
  const confirmed = useRef<Target | null>(null);

  function choose(next: Target) { confirmed.current = null; setDone(''); setError(''); setTarget(next); setOpen(true); }
  function confirm() {
    if (confirmed.current) return;
    confirmed.current = target; setOpen(false);
    if (Platform.OS !== 'ios') void run();
  }
  // iOS runs this from onDismiss: system screens presented over a closing sheet are dismissed with it.
  async function run() {
    const next = confirmed.current; confirmed.current = null;
    if (!next) return;
    try {
      if (next === 'google') { await openGoogleCalendar(event); setDone('Google カレンダーの画面で保存すると追加されます。'); }
      else if (next === 'file') await shareFile(toCalendarFile(event), 'ics');
      else {
        const result = await addToDeviceCalendar(event);
        if (result === 'saved') setDone('カレンダーに追加しました。');
        if (result === 'denied') setError('カレンダーの利用が許可されていません。端末の設定で許可するか、ファイルで共有してください。');
      }
    } catch { setError(targets[next].failed); }
  }

  if (event.precision !== 'exact' || !event.date) return null;
  const { label, detail, confirm: action } = targets[target];
  return <>
    <Heading>カレンダーに追加</Heading>
    {available.map((key, i) => <Button key={key} primary={i === 0} label={targets[key].label} onPress={() => choose(key)} />)}
    {!!done && <Body>{done}</Body>}
    {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} onDismiss={() => void run()}>
      <View accessibilityViewIsModal onAccessibilityEscape={() => setOpen(false)}
        style={{ flex: 1, backgroundColor: '#10180788', justifyContent: 'flex-end' }}>
        <ScrollView style={{ flexGrow: 0, maxHeight: '95%', backgroundColor: c.bg, borderWidth: 1, borderBottomWidth: 0, borderColor: c.border, borderTopLeftRadius: 26, borderTopRightRadius: 26 }}
          contentContainerStyle={{ padding: 22, paddingBottom: Math.max(36, insets.bottom + 12), gap: 16 }}>
          <Heading>{label}</Heading>
          <View style={s.card}>
            <Heading>{`${event.personName}・${event.label}`}</Heading>
            <Body>{event.year}年 {formatEventDate(event)}　終日</Body>
            {target === 'file' && !!event.note && <Body muted>{event.note}</Body>}
          </View>
          <Body>{detail}</Body>
          <Button primary label={action} onPress={confirm} />
          <Button label="キャンセル" onPress={() => setOpen(false)} />
        </ScrollView>
      </View>
    </Modal>
  </>;
}
