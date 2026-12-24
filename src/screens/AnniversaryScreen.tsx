import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Body, Button, Choice, Field, Heading, Page, Title, useUI } from '../components/Design';
import DateField from '../components/DateField';
import { dateString, newId } from '../utils/dates';
import { Anniversary, AnniversaryCategory, emptyData, Person, validateData } from '../utils/model';

const CATEGORIES: ReadonlyArray<{ value: AnniversaryCategory; label: string }> = [
  { value: 'general', label: '記念日・予定' },
  { value: 'wedding', label: '結婚記念日' },
  { value: 'ceremony', label: 'お祝い' },
  { value: 'memorial', label: '法事・お悔やみ' },
];
const EXAMPLES: Record<AnniversaryCategory, string> = { general: '例：発表会', wedding: '例：結婚記念日', ceremony: '例：入学のお祝い', memorial: '例：祖父の三回忌' };
const usualRepeat = (category: AnniversaryCategory) => category === 'ceremony' || category === 'memorial' ? 'once' : 'yearly';

export default function AnniversaryScreen({ initial, initialCategory, people, onSave, onCancel }: {
  initial?: Anniversary;
  initialCategory?: AnniversaryCategory;
  people: Person[];
  onSave: (a: Anniversary) => Promise<boolean>;
  onCancel: () => void;
}) {
  const s = useUI();
  const [id] = useState(initial?.id ?? newId());
  // A new entry starts unchosen: a default would silently file a memorial as an ordinary anniversary.
  const startCategory = initial ? initial.category ?? 'general' : initialCategory;
  const [category, setCategory] = useState(startCategory);
  const [title, setTitle] = useState(initial?.title ?? (startCategory === 'wedding' ? '結婚記念日' : ''));
  const [date, setDate] = useState(initial?.date ?? dateString(new Date()));
  const [repeat, setRepeat] = useState<Anniversary['repeat']>(initial?.repeat ?? usualRepeat(startCategory ?? 'general'));
  const [repeatChosen, setRepeatChosen] = useState(!!initial);
  const [personId, setPersonId] = useState(initial?.personId);
  const [error, setError] = useState('');

  function selectCategory(next: AnniversaryCategory) {
    setCategory(next);
    if (next === 'wedding' && !title.trim()) setTitle('結婚記念日');
    if (!repeatChosen) setRepeat(usualRepeat(next));
  }

  async function save() {
    if (!category) return;
    try {
      const a = validateData({
        ...emptyData(), people,
        anniversaries: [{ id, title, date, repeat, category, ...(personId ? { personId } : {}) }],
      }).anniversaries[0];
      setError('');
      await onSave(a);
    } catch {
      setError('タイトルと日付を確認してください。タイトルは100文字以内で入力できます。');
    }
  }

  const newWedding = !initial && startCategory === 'wedding';
  const categories = initial ? CATEGORIES : CATEGORIES.filter(o => o.value !== 'wedding');

  return <Page bar={{ glyph: 'close', onPress: onCancel }}>
    <Title>{initial ? '記念日・予定を編集' : newWedding ? '結婚記念日を追加' : '記念日・予定を追加'}</Title>
    {!newWedding && <><Heading>{category ? '種類' : '種類を選んでください'}</Heading>
    <View style={s.row}>
      {categories.map(o => <Choice key={o.value} label={o.label} selected={category === o.value} onPress={() => selectCategory(o.value)} />)}
    </View></>}
    <Heading>タイトル</Heading>
    <Field accessibilityLabel="記念日のタイトル" placeholder={EXAMPLES[category ?? 'general']} value={title} onChangeText={setTitle} maxLength={100} />
    <Heading>{newWedding ? '結婚した日' : '日付'}</Heading>
    <DateField value={date} onChange={setDate} />
    <Heading>繰り返し</Heading>
    <View style={s.row}>
      <Choice label="毎年" selected={repeat === 'yearly'} onPress={() => { setRepeat('yearly'); setRepeatChosen(true); }} />
      <Choice label="一度きり" selected={repeat === 'once'} onPress={() => { setRepeat('once'); setRepeatChosen(true); }} />
    </View>
    <Body muted>毎年の場合は、入力した年から表示します。</Body>
    <Heading>メンバー</Heading>
    <View style={s.row}>
      <Choice label="みんな" selected={!personId} onPress={() => setPersonId(undefined)} />
      {people.map(p => <Choice key={p.id} label={p.name} selected={personId === p.id} onPress={() => setPersonId(p.id)} />)}
    </View>
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    <Button label="保存" primary disabled={!category || !title.trim()} onPress={() => void save()} />
  </Page>;
}
