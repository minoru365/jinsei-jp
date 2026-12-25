import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, BackHandler, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Body, BusyContext, Button, Glyph, Heading, Page, ThemeProvider, Title, useTheme, useUI } from '../src/components/Design';
import { Anniversary, AnniversaryCategory, AppData, mergeBackup, Person, Reminder, removePerson } from '../src/utils/model';
import { Appearance, DEFAULT_APPEARANCE } from '../src/utils/appearance';
import { appearanceStore, localStore } from '../src/utils/storage';
import { ageAt, dateString, displayDate, parseDate } from '../src/utils/dates';
import { buildYearlyEvents, YearlyEventItem } from '../src/utils/yearlyEvents';
import { requestReminders, syncReminders } from '../src/services/device';
import { nextLandscapeChange } from '../src/utils/landscape';
import { inCategories } from '../src/utils/eventCategory';
import { GuideTopic } from '../src/utils/guide';
import HomeScreen, { HomeView } from '../src/screens/HomeScreen';
import AddPersonScreen from '../src/screens/AddPersonScreen';
import EventsScreen, { TimelineView } from '../src/screens/EventsScreen';
import AnniversaryScreen from '../src/screens/AnniversaryScreen';
import EventDetailScreen from '../src/screens/EventDetailScreen';
import AddMenuScreen from '../src/screens/AddMenuScreen';
import GuideScreen, { GuideTopicScreen } from '../src/screens/GuideScreen';
import SettingsScreen from '../src/screens/SettingsScreen';

type Tab = 'home' | 'members' | 'add' | 'guide' | 'settings';
// `short` replaces the label only where very large text would otherwise not fit a fifth of the screen.
const TABS: ReadonlyArray<{ key: Tab; label: string; short: string }> = [
  { key: 'home', label: 'ホーム', short: '予定' },
  { key: 'members', label: 'メンバー', short: '家族' },
  { key: 'add', label: '追加', short: '追加' },
  { key: 'guide', label: '知恵袋', short: '知恵' },
  { key: 'settings', label: '設定', short: '設定' },
];
type Screen =
  | { kind: Tab }
  | { kind: 'person'; id: string }
  | { kind: 'personForm'; id?: string; initialDeceased?: boolean }
  | { kind: 'anniversaryForm'; id?: string; initialCategory?: AnniversaryCategory }
  | { kind: 'guideTopic'; topic: GuideTopic }
  | { kind: 'event'; event: YearlyEventItem };

export default function App() {
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [appearanceError, setAppearanceError] = useState('');
  const appearanceGen = useRef(0);

  useEffect(() => {
    let active = true;
    void appearanceStore.load().then(saved => {
      if (active && appearanceGen.current === 0) setAppearance(saved);
    });
    return () => { active = false; };
  }, []);

  const changeAppearance = useCallback((next: Appearance) => {
    const gen = ++appearanceGen.current;
    setAppearance(next);
    void appearanceStore.save(next).then(ok => {
      if (gen !== appearanceGen.current) return;
      setAppearanceError(ok ? '' : '保存できないため、今回はこの画面だけに適用します。');
    });
  }, []);

  return <ThemeProvider mode={appearance.mode} theme={appearance.theme}>
    <FamilyApp appearance={appearance} appearanceError={appearanceError} onAppearance={changeAppearance} />
  </ThemeProvider>;
}

// Small icons drawn with native views: no additional font or image loading on launch.
function NavIcon({ tab, color }: { tab: Tab; color: string }) {
  const line = { borderColor: color, borderWidth: 1.6 };
  return <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: 25, height: 25, alignItems: 'center', justifyContent: 'center' }}>
    {tab === 'home' ? <>
      <View style={{ ...line, width: 13, height: 13, transform: [{ rotate: '45deg' }], borderRightWidth: 0, borderBottomWidth: 0, position: 'absolute', top: 3 }} />
      <View style={{ ...line, width: 16, height: 13, borderTopWidth: 0, position: 'absolute', top: 10 }} />
    </> : tab === 'members' ? <>
      <View style={{ ...line, width: 9, height: 9, borderRadius: 5, top: 1, position: 'absolute' }} />
      <View style={{ ...line, width: 20, height: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12, top: 13, position: 'absolute' }} />
    </> : tab === 'add' ? <>
      <View style={{ ...line, width: 23, height: 23, borderRadius: 12, position: 'absolute' }} />
      <View style={{ width: 11, height: 1.8, backgroundColor: color, position: 'absolute' }} />
      <View style={{ width: 1.8, height: 11, backgroundColor: color, position: 'absolute' }} />
    </> : tab === 'guide' ? <>
      <View style={{ ...line, width: 12, height: 17, borderTopLeftRadius: 5, borderBottomLeftRadius: 2, position: 'absolute', left: 1, top: 4 }} />
      <View style={{ ...line, width: 12, height: 17, borderTopRightRadius: 5, borderBottomRightRadius: 2, position: 'absolute', right: 1, top: 4 }} />
      {[9, 13].map(top => [5, 15].map(left => <View key={`${top}-${left}`} style={{ width: 5, height: 1.4, backgroundColor: color, position: 'absolute', top, left }} />))}
    </> : <>
      {[5, 12, 19].map(top => <View key={top} style={{ width: 23, height: 1.6, backgroundColor: color, position: 'absolute', top }} />)}
      {[5, 12, 19].map((top, i) => <View key={top} style={{ ...line, position: 'absolute', left: i === 1 ? 15 : 5, top: top - 3, width: 6, height: 7, borderRadius: 3, backgroundColor: color }} />)}
    </>}
  </View>;
}

function FamilyApp({ appearance, appearanceError, onAppearance }: { appearance: Appearance; appearanceError: string; onAppearance: (next: Appearance) => void }) {
  const { height, width, fontScale } = useWindowDimensions();
  const effectiveWidth = width / fontScale;
  const compactTabs = effectiveWidth < 330;
  const shortTabs = effectiveWidth < 170;
  const tabFont = compactTabs ? 14 : 15;
  // The longest label (メンバー) stays on one line inside its fifth of the screen.
  const tabScale = Math.max(1, (width / TABS.length - 6) / (tabFont * (shortTabs ? 2 : 4)));
  const c = useTheme(); const s = useUI();
  const [data, setData] = useState<AppData | null>(null);
  const [loadError, setLoadError] = useState(false); const [busy, setBusy] = useState(false); const lock = useRef(false);
  const [saveError, setSaveError] = useState(''); const [notice, setNotice] = useState(''); const [notifyError, setNotifyError] = useState(false);
  const [now, setNow] = useState(() => new Date()); const [year, setYear] = useState(now.getFullYear());
  const [stack, setStack] = useState<Screen[]>([{ kind: 'home' }]); const screen = stack[stack.length - 1];
  const [homeView, setHomeView] = useState<HomeView>({ span: 1, showPast: false, categories: [] });
  const [timeline, setTimeline] = useState<TimelineView>({ fromNow: true, categories: [] });
  const dataRef = useRef(data); dataRef.current = data; const notifyGeneration = useRef(0);

  const push = (next: Screen) => { setSaveError(''); setStack(previous => [...previous, next]); };
  const back = useCallback(() => { if (!lock.current) { setSaveError(''); setStack(previous => previous.length > 1 ? previous.slice(0, -1) : previous); } }, []);
  const openTab = (kind: Tab) => { setSaveError(''); setStack([{ kind }]); };
  const openPerson = (id: string) => { setTimeline({ fromNow: true, categories: [] }); push({ kind: 'person', id }); };

  const load = useCallback(async () => {
    if (lock.current) return; lock.current = true; setBusy(true); setLoadError(false);
    try { setData(await localStore.load()); } catch { setLoadError(true); } finally { lock.current = false; setBusy(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const updateNotifications = useCallback(async (snapshot: AppData) => {
    const generation = ++notifyGeneration.current;
    try {
      const count = await syncReminders(snapshot);
      if (generation === notifyGeneration.current) { setNotifyError(false); setNotice(snapshot.reminder === 'off' ? '通知はOFFです。' : `${count}件のお知らせを予約しました。`); }
    } catch {
      if (generation === notifyGeneration.current) { setNotifyError(true); setNotice('通知を更新できませんでした。一部だけ予約されている可能性があります。端末の許可を確認し、再試行してください。'); }
    }
  }, []);
  useEffect(() => { if (data) void updateNotifications(data); }, [data, updateNotifications]);

  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), Math.max(1, nextLandscapeChange(now).getTime() - Date.now()));
    return () => clearTimeout(timer);
  }, [now]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') { setNow(new Date()); if (dataRef.current) void updateNotifications(dataRef.current); } });
    return () => subscription.remove();
  }, [updateNotifications]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const handler = BackHandler.addEventListener('hardwareBackPress', () => { if (stack.length > 1) { back(); return true; } return lock.current; });
    return () => handler.remove();
  }, [stack.length, back]);

  async function commit(transform: (current: AppData) => AppData): Promise<boolean> {
    if (lock.current) return false; lock.current = true; setBusy(true); setSaveError('');
    try { const next = await localStore.change(transform); dataRef.current = next; setData(next); return true; }
    catch { setSaveError('保存できませんでした。変更はまだ確定していません。入力内容を確認し、もう一度保存してください。'); return false; }
    finally { lock.current = false; setBusy(false); }
  }

  async function savePerson(person: Person) {
    const success = await commit(current => ({ ...current, people: current.people.some(p => p.id === person.id) ? current.people.map(p => p.id === person.id ? person : p) : [...current.people, person] }));
    if (success) { setTimeline({ fromNow: true, categories: [] }); setStack([{ kind: 'members' }, { kind: 'person', id: person.id }]); } return success;
  }

  function deletePerson(person: Person) {
    Alert.alert(`${person.name}を削除しますか？`, 'このメンバーの情報と、この人に割り当てた記念日が端末から削除されます。取り消せません。共有済みの予定は共有先で削除してください。', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => { void (async () => { if (await commit(current => removePerson(current, person.id))) setStack([{ kind: 'members' }]); })(); } },
    ]);
  }

  async function saveAnniversary(anniversary: Anniversary) {
    const editing = data?.anniversaries.some(e => e.id === anniversary.id);
    const success = await commit(current => ({ ...current, anniversaries: current.anniversaries.some(e => e.id === anniversary.id) ? current.anniversaries.map(e => e.id === anniversary.id ? anniversary : e) : [...current.anniversaries, anniversary] }));
    if (success) {
      const start = Number(anniversary.date.slice(0, 4));
      const shownYear = start < now.getFullYear() && anniversary.repeat === 'yearly' ? now.getFullYear() : start;
      setYear(shownYear);
      // What was just saved must be visible: drop only the filters that would hide it.
      const [saved] = buildYearlyEvents([], shownYear, [anniversary]);
      const keep = <T extends { categories: HomeView['categories'] }>(view: T): T => inCategories(saved, view.categories) ? view : { ...view, categories: [] };
      setHomeView(view => ({ ...keep(view), showPast: view.showPast || saved.date! < dateString(now), person: view.person === anniversary.personId ? view.person : undefined }));
      setTimeline(keep);
      // An edit started from the event's detail, whose year may no longer exist: return to the list behind it.
      setStack(previous => editing && previous.length > 2 ? previous.slice(0, -2) : [{ kind: 'home' }]);
    }
    return success;
  }

  function deleteAnniversary(event: YearlyEventItem) {
    Alert.alert(`${event.label}を削除しますか？`, '毎年の記念日は、すべての年から削除されます。共有済みの予定は共有先で削除してください。', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => void (async () => {
        const success = await commit(current => ({ ...current, anniversaries: current.anniversaries.filter(e => e.id !== event.customId) }));
        if (success) back();
      })() },
    ]);
  }

  async function changeReminder(reminder: Reminder) {
    if (reminder !== 'off' && !await requestReminders()) { Alert.alert('通知は許可されていません', '通知を使わずに利用できます。必要な場合は端末の設定から許可してください。'); return; }
    await commit(current => ({ ...current, reminder }));
  }

  function memberSummary(p: Person) {
    if (p.dod) {
      const badge = p.dob ? `満${ageAt(p.dob, parseDate(p.dod))}歳` : 'ご逝去';
      const sub = `${displayDate(p.dod)} 永眠`;
      return { badge, sub, spoken: `${p.name}、故人、${sub}、${badge}、年表を開く` };
    }
    const age = ageAt(p.dob!, now);
    return { badge: `${age}歳`, sub: `${displayDate(p.dob!)} 生まれ`, spoken: `${p.name}、${age}歳、年表を開く` };
  }

  function content() {
    if (!data) return <Page><Title>人生.jp</Title>{loadError ? <><Heading>データを読み込めませんでした</Heading><Body>登録済みの情報を守るため、保存は行いません。時間をおいて再試行してください。</Body><Button label="読み込みを再試行" onPress={() => void load()} /></> : <><ActivityIndicator color={c.accent} /><Body muted>大切な節目を読み込んでいます…</Body></>}</Page>;
    if (screen.kind === 'home') return <HomeScreen data={data} now={now} view={homeView} onView={change => setHomeView(view => ({ ...view, ...change }))} viewYear={year} onYearChange={setYear} onEvent={event => push({ kind: 'event', event })} onAdd={() => openTab('add')} />;
    if (screen.kind === 'add') return <AddMenuScreen
      onPerson={() => push({ kind: 'personForm', initialDeceased: false })}
      onDeceased={() => push({ kind: 'personForm', initialDeceased: true })}
      onWedding={() => push({ kind: 'anniversaryForm', initialCategory: 'wedding' })}
      onAnniversary={() => push({ kind: 'anniversaryForm' })} />;
    if (screen.kind === 'members') return <Page><Title>メンバー</Title><Button label="メンバーを追加" primary onPress={() => push({ kind: 'personForm' })} />
      {data.people.length === 0 && <Body>まだメンバーが登録されていません。</Body>}
      {data.people.map(p => {
        const info = memberSummary(p);
        return <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={info.spoken} onPress={() => openPerson(p.id)}
          style={({ pressed }) => ({ ...s.card, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[s.heading, { marginTop: 0 }]}>{p.name}</Text>
              <Body muted>{info.sub}</Body>
            </View>
            <Text style={s.eyebrow}>{info.badge}</Text>
            <Glyph name="next" color={c.accent} />
          </Pressable>;
      })}
    </Page>;
    if (screen.kind === 'guide') return <GuideScreen onTopic={topic => push({ kind: 'guideTopic', topic })} />;
    if (screen.kind === 'guideTopic') return <GuideTopicScreen key={screen.topic} topic={screen.topic} onBack={back} />;
    if (screen.kind === 'personForm') { const person = data.people.find(p => p.id === screen.id); return <AddPersonScreen key={`${screen.id ?? 'new'}-${screen.initialDeceased ? 'd' : 'a'}`} initial={person} initialDeceased={screen.initialDeceased} onCancel={back} onSave={savePerson} onDelete={person ? () => deletePerson(person) : undefined} />; }
    if (screen.kind === 'anniversaryForm') return <AnniversaryScreen key={`${screen.id ?? 'new'}-${screen.initialCategory ?? 'g'}`} initial={data.anniversaries.find(e => e.id === screen.id)} initialCategory={screen.initialCategory} people={data.people} onCancel={back} onSave={saveAnniversary} />;
    if (screen.kind === 'person') { const person = data.people.find(p => p.id === screen.id); if (person) return <EventsScreen key={person.id} person={person} data={data} now={now} view={timeline} onView={change => setTimeline(view => ({ ...view, ...change }))} onBack={back} onEdit={() => push({ kind: 'personForm', id: person.id })} onEvent={event => push({ kind: 'event', event })} />; }
    if (screen.kind === 'event') {
      const event = buildYearlyEvents(data.people, screen.event.year, data.anniversaries).find(e => e.id === screen.event.id);
      if (event) return <EventDetailScreen key={event.id} event={event} onBack={back}
        onPerson={() => { if (event.personId) openPerson(event.personId); }}
        onEditAnniversary={() => push({ kind: 'anniversaryForm', id: event.customId })}
        onDeleteAnniversary={() => deleteAnniversary(event)}
        onOpenGuide={topic => push({ kind: 'guideTopic', topic })} />;
    }
    if (screen.kind === 'settings') return <SettingsScreen data={data} notice={notice} appearance={appearance} appearanceError={appearanceError} onAppearance={onAppearance} onReminder={changeReminder} onRetryNotification={() => void updateNotifications(data)} onRestore={async (incoming, replace) => commit(current => replace ? { ...incoming, reminder: 'off' } : mergeBackup(current, incoming))} />;
    return <Page bar={{ glyph: 'back', onPress: back }}><Title>予定が見つかりません</Title></Page>;
  }

  const insets = useSafeAreaInsets();
  const form = screen.kind === 'personForm' || screen.kind === 'anniversaryForm';
  const showTabs = !!data && !form;
  const activeTab = stack[0].kind;

  return <BusyContext.Provider value={busy}><SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: c.bg }}><StatusBar style={c.scheme === 'dark' ? 'light' : 'dark'} />
    {(!!saveError || (notifyError && data)) && <ScrollView style={{ flexGrow: 0, maxHeight: Math.min(160, height * 0.25) }}>
      {!!saveError && <View style={{ padding: 16, backgroundColor: c.surface }}><Text accessibilityRole="alert" style={s.error}>{saveError}</Text></View>}
      {notifyError && data && <Pressable accessibilityRole="button" onPress={() => openTab('settings')} style={{ minHeight: 44, padding: 12, backgroundColor: c.tint, flexDirection: 'row', alignItems: 'center', gap: 10 }}><Text style={[s.muted, { flex: 1 }]}>通知を更新できませんでした。設定で確認してください。</Text><Glyph name="next" color={c.accent} /></Pressable>}
    </ScrollView>}
    {busy && data && <Text accessibilityLiveRegion="polite" style={{ ...s.muted, paddingHorizontal: 22 }}>保存中です…</Text>}
    <View style={{ flex: 1, paddingBottom: showTabs ? 0 : insets.bottom, pointerEvents: busy && data ? 'none' : 'auto' }} accessibilityElementsHidden={busy && !!data} importantForAccessibility={busy && data ? 'no-hide-descendants' : 'auto'}>{content()}</View>
    {showTabs && <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface, paddingBottom: insets.bottom }}>
      {TABS.map(tab => <Pressable key={tab.key} disabled={busy} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: activeTab === tab.key, disabled: busy }}
        onPress={() => openTab(tab.key)} style={{ flex: 1, minHeight: insets.bottom > 0 ? 64 : 74, paddingTop: 9, paddingBottom: insets.bottom > 0 ? 4 : 9, paddingHorizontal: 2, alignItems: 'center', gap: 5 }}>
        <View style={{ paddingHorizontal: compactTabs ? 12 : 16, paddingVertical: 3, borderRadius: 24, backgroundColor: activeTab === tab.key ? c.tint : 'transparent' }}>
          <NavIcon tab={tab.key} color={activeTab === tab.key ? c.accent : c.muted} />
        </View>
        <Text numberOfLines={1} maxFontSizeMultiplier={tabScale} style={{ fontSize: tabFont, maxWidth: '100%', textAlign: 'center', flexShrink: 1, color: activeTab === tab.key ? c.accent : c.muted, fontWeight: activeTab === tab.key ? '700' : '400' }}>{shortTabs ? tab.short : tab.label}</Text>
      </Pressable>)}
    </View>}
  </SafeAreaView></BusyContext.Provider>;
}
