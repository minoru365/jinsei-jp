import React, { useRef, useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { Body, Button, Choice, Heading, Page, Title, useTheme, useUI } from '../components/Design';
import { palette } from '../components/matcha';
import { Appearance, COLOR_MODES, COLOR_THEMES } from '../utils/appearance';
import { AppData, exportBackup, Reminder } from '../utils/model';
import { selectBackup, shareFile } from '../services/device';

interface Props {
  data: AppData;
  notice: string;
  appearance: Appearance;
  appearanceError: string;
  onAppearance: (next: Appearance) => void;
  onReminder: (r: Reminder) => Promise<void>;
  onRetryNotification: () => void;
  onRestore: (d: AppData, replace: boolean) => Promise<boolean>;
}

export default function SettingsScreen({ data, notice, appearance, appearanceError, onAppearance, onReminder, onRetryNotification, onRestore }: Props) {
  const c = useTheme();
  const s = useUI();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<AppData | null>(null);
  const running = useRef(false);

  async function run(operation: () => Promise<unknown>) {
    if (running.current) return;
    running.current = true; setBusy(true); setError('');
    try { await operation(); }
    catch (e) { setError(e instanceof Error ? e.message : '操作できませんでした'); }
    finally { running.current = false; setBusy(false); }
  }

  function restore(replace: boolean) {
    if (!preview) return;
    Alert.alert(
      replace ? '現在のデータを置き換えますか？' : 'バックアップを追加しますか？',
      replace ? '今のメンバー・記念日をすべて置き換えます。先にバックアップを保存してください。通知はOFFになります。' : '同じメンバーでも別の登録として追加されます。元のデータは残ります。',
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: replace ? 'すべて置き換える' : '追加', style: replace ? 'destructive' : 'default', onPress: () => void run(async () => { if (await onRestore(preview, replace)) setPreview(null); }) },
      ],
    );
  }

  return <Page>
    <Title>設定</Title>
    <View style={s.card}>
      <Heading>表示</Heading>
      <Text style={s.eyebrow}>明るさ</Text>
      <View style={s.row}>
        {COLOR_MODES.map(o =>
          <Choice key={o.key} label={o.label} selected={appearance.mode === o.key} onPress={() => onAppearance({ ...appearance, mode: o.key })} />
        )}
      </View>
      <Text style={s.eyebrow}>色合い</Text>
      <View style={s.row}>
        {COLOR_THEMES.map(o => {
          const preview = palette(c.scheme, o.key);
          const selected = appearance.theme === o.key;
          return <Choice key={o.key} label={o.label} selected={selected}
            swatch={{ bg: preview.bg, accent: preview.accent, border: selected ? c.onAccent : c.control }}
            onPress={() => onAppearance({ ...appearance, theme: o.key })} />;
        })}
      </View>
      {!!appearanceError && <Body muted>{appearanceError}</Body>}
    </View>
    <View style={s.card}>
      <Heading>節目のお知らせ</Heading>
      <Body>誕生日・記念日・年忌法要など日付の決まった予定を、午前9時にお知らせします。</Body>
      <Body muted>通知に名前・予定名は表示しません。時期の目安だけの行事は通知しません。</Body>
      <View style={s.row}>
        {([{ key: 'off', label: 'OFF' }, { key: 'day', label: '当日' }, { key: 'week', label: '1週間前' }] as const).map(o =>
          <Choice key={o.key} label={o.label} selected={data.reminder === o.key} onPress={() => { if (!busy) void run(() => onReminder(o.key)); }} />
        )}
      </View>
      <Body muted>{notice || '通知は初期設定ではOFFです。'}</Body>
      <Button label="通知の状態を更新" disabled={busy} onPress={onRetryNotification} />
      <Body muted>予約は直近3年間から最大48件です。起動・アプリへの復帰時に更新します。端末設定や省電力などで届かない場合があります。</Body>
      <Button label="端末の通知設定を開く" onPress={() => void Linking.openSettings().catch(() => setError('端末の設定を開けませんでした'))} />
    </View>
    <View style={s.card}>
      <Heading>バックアップ</Heading>
      <Body>メンバー（生年月日・命日）と記念日をJSONファイルに保存できます。</Body>
      <Body muted>保存先・共有先は自分で選びます。内容は暗号化されないため、信頼できる保存先を選んでください。通知設定はバックアップに引き継ぎません。</Body>
      <Button label="バックアップを書き出す" disabled={busy} onPress={() => Alert.alert(
        'バックアップを書き出す',
        'メンバー情報・記念日を含むファイルを作成します。保存先・共有先を確認してください。',
        [{ text: 'キャンセル', style: 'cancel' }, { text: '保存先を選ぶ', onPress: () => void run(() => shareFile(exportBackup(data), 'json')) }],
      )} />
      <Button label="バックアップを読み込む" disabled={busy} onPress={() => void run(async () => { const result = await selectBackup(); if (result) setPreview(result); })} />
    </View>
    {preview && <View style={s.card}>
      <Heading>復元する内容</Heading>
      <Body>メンバー {preview.people.length}人 / 記念日 {preview.anniversaries.length}件</Body>
      <Body muted>内容を検証しました。復元方法を選ぶまでは変更しません。</Body>
      <Button label="今のデータに追加" disabled={busy} onPress={() => restore(false)} />
      <Button label="すべて置き換える" danger disabled={busy} onPress={() => restore(true)} />
      <Button label="キャンセル" disabled={busy} onPress={() => setPreview(null)} />
    </View>}
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {busy && <Body muted>処理中です…</Body>}
    <Heading>このアプリについて</Heading>
    <Body muted>登録データは端末内に保存します。アプリから自動で外部に送信することはありません。行事やマナーは一般的な目安です。日程や条件はご家庭・宗派・地域・各制度の窓口でもご確認ください。</Body>
  </Page>;
}
