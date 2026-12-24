import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Body, Button, Choice, Field, Heading, Page, Title, useUI } from '../components/Design';
import DateField from '../components/DateField';
import { dateString, newId, parseDate } from '../utils/dates';
import { emptyData, Person, validateData } from '../utils/model';

interface Props {
  initial?: Person;
  initialDeceased?: boolean;
  onSave: (person: Person) => Promise<boolean>;
  onCancel: () => void;
  onDelete?: () => void;
}

/** Without `initialDeceased` (editing, or adding from the members tab) the form also asks whether the person has died. */
export default function AddPersonScreen({ initial, initialDeceased, onSave, onCancel, onDelete }: Props) {
  const todayStr = dateString(new Date());
  const [name, setName] = useState(initial?.name ?? '');
  const [deceased, setDeceased] = useState<boolean>(initial ? !!initial.dod : !!initialDeceased);
  const [hasDob, setHasDob] = useState<boolean>(initial ? !!initial.dob : !initialDeceased);
  const [dob, setDob] = useState(initial?.dob ?? todayStr);
  const [dod, setDod] = useState(initial?.dod ?? todayStr);
  const [sex, setSex] = useState<Person['sex']>(initial?.sex ?? 'unknown');
  const [error, setError] = useState('');
  const s = useUI();
  const asksDeceased = !!initial || initialDeceased === undefined;
  const [id] = useState(initial?.id ?? newId());

  async function save() {
    try {
      const candidate: Person = {
        id, name, sex,
        ...((!deceased || hasDob) ? { dob } : {}),
        ...(deceased ? { dod } : {}),
      };
      const p = validateData({ ...emptyData(), people: [candidate] }).people[0];
      setError('');
      await onSave(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : '名前と日付を確認してください。');
    }
  }

  return <Page bar={{ glyph: 'close', onPress: onCancel }}>
    <Title>{initial ? 'メンバーを編集' : initialDeceased ? '命日を追加' : 'メンバーを追加'}</Title>
    <Body muted>ニックネームでも大丈夫です。登録した情報はこの端末に保存します。</Body>
    <Heading>名前</Heading>
    <Field accessibilityLabel="名前" placeholder={deceased ? '例：おじいちゃん' : '例：あおい'} value={name} onChangeText={setName} maxLength={80} autoComplete="off" />
    {asksDeceased && <View style={s.row}>
      <Choice label="ご健在" selected={!deceased} onPress={() => { setDeceased(false); setHasDob(true); }} />
      <Choice label="亡くなった" selected={deceased} onPress={() => setDeceased(true)} />
    </View>}
    {deceased && <>
      <Heading>命日</Heading>
      <DateField value={dod} onChange={setDod} maximumDate={new Date()} />
      <Heading>生年月日（任意）</Heading>
      <View style={s.row}>
        <Choice label="分からない" selected={!hasDob} onPress={() => setHasDob(false)} />
        <Choice label="入力する" selected={hasDob} onPress={() => setHasDob(true)} />
      </View>
    </>}
    {(!deceased || hasDob) && <>
      {!deceased && <Heading>生年月日</Heading>}
      <DateField value={dob} onChange={setDob} maximumDate={deceased ? parseDate(dod) : new Date()} />
    </>}
    <Heading>性別</Heading>
    <Body muted>七五三・節句・厄年など、一部の行事の表示に使います。未設定でも利用できます。</Body>
    <View style={s.row}>
      {([{ value: 'unknown', label: '未設定' }, { value: 'male', label: '男性' }, { value: 'female', label: '女性' }] as const).map(o =>
        <Choice key={o.value} label={o.label} selected={sex === o.value} onPress={() => setSex(o.value)} />
      )}
    </View>
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    <Button label="保存" primary onPress={() => void save()} disabled={!name.trim()} />
    {initial && onDelete && <Button label="メンバーを削除" danger onPress={onDelete} />}
  </Page>;
}
