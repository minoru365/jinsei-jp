import React, { createContext, useContext, useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, useWindowDimensions, View } from 'react-native';

import { IconButton } from '@astryxdesign/react-native';
import { AstryxProvider, useAstryx } from '@astryxdesign/react-native/theme';
import type { ColorMode, ColorTheme } from '../utils/appearance';
import { matchaTheme, palette, radius, space, THEME_PALETTES, type } from './matcha';

export const BusyContext = createContext(false);
const ThemeNameContext = createContext<ColorTheme>('matcha');
export function ThemeProvider({ mode = 'system', theme = 'matcha', children }: { mode?: ColorMode; theme?: ColorTheme; children: React.ReactNode }) {
  const tokens = useMemo(() => theme === 'matcha' ? undefined : {
    light: { color: { accent: THEME_PALETTES[theme].light.accent, neutral: THEME_PALETTES[theme].light.tint, backgroundBody: THEME_PALETTES[theme].light.bg, backgroundCard: THEME_PALETTES[theme].light.surface } },
    dark: { color: { accent: THEME_PALETTES[theme].dark.accent, neutral: THEME_PALETTES[theme].dark.tint, backgroundBody: THEME_PALETTES[theme].dark.bg, backgroundCard: THEME_PALETTES[theme].dark.surface } },
  }, [theme]);
  return <ThemeNameContext.Provider value={theme}>
    <AstryxProvider theme={matchaTheme} tokens={tokens} mode={mode}>{children}</AstryxProvider>
  </ThemeNameContext.Provider>;
}
export function useTheme() {
  const { mode } = useAstryx();
  const theme = useContext(ThemeNameContext);
  return useMemo(() => palette(mode, theme), [mode, theme]);
}
export function useCompactLayout() {
  const { width, fontScale } = useWindowDimensions();
  return width <= 360 || width / fontScale < 340;
}
export function useUI() {
  const c = useTheme();
  const compact = useCompactLayout();
  return useMemo(() => StyleSheet.create({
    page: { flex: 1, backgroundColor: c.bg },
    content: { padding: compact ? space.s2 : space.s3, paddingBottom: 36, gap: space.s3, width: '100%', maxWidth: 660, alignSelf: 'center' },
    bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s2, paddingHorizontal: compact ? space.s2 : space.s3, paddingVertical: space.s1, width: '100%', maxWidth: 660, alignSelf: 'center' },
    title: { ...type.heading1, fontWeight: '700', color: c.text },
    heading: { ...type.heading3, fontWeight: '700', color: c.text, marginTop: space.s1 },
    text: { fontSize: 18, lineHeight: 28, color: c.text },
    muted: { ...type.heading4, lineHeight: 26, color: c.muted },
    eyebrow: { ...type.heading4, fontWeight: '700', color: c.accent },
    row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.s1_5 },
    card: { backgroundColor: c.surface, padding: compact ? space.s2 : space.s3, borderRadius: radius.container, gap: space.s2 },
    divider: { borderBottomColor: c.border, borderBottomWidth: 1 },
    field: { backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.control, borderRadius: radius.element, padding: space.s2, minHeight: 54, fontSize: 18, color: c.text },
    section: { gap: space.s2, marginTop: space.s1 },
    error: { fontSize: 17, lineHeight: 26, color: c.danger },
  }), [c, compact]);
}
export type GlyphName = 'back' | 'next' | 'down' | 'close';
/** Drawn with native views, like the tab icons, so every arrow in the app shares one line weight. */
export function Glyph({ name, color, size = 10 }: { name: GlyphName; color: string; size?: number }) {
  const { fontScale } = useWindowDimensions();
  const side = size * Math.min(fontScale, 1.6); const line = Math.max(2, side * 0.2);
  const turn = { back: '-135deg', next: '45deg', down: '135deg' };
  return <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
    style={{ width: side * 1.5, height: side * 1.5, alignItems: 'center', justifyContent: 'center' }}>
    {name === 'close' ? ['45deg', '-45deg'].map(rotate => <View key={rotate} style={{ position: 'absolute', width: side * 1.6, height: line, borderRadius: line, backgroundColor: color, transform: [{ rotate }] }} />)
      : <View style={{ width: side, height: side, borderTopWidth: line, borderRightWidth: line, borderColor: color, transform: [{ rotate: turn[name] }, { translateX: -side / 5 }, { translateY: side / 5 }] }} />}
  </View>;
}
export function RoundButton({ glyph, label, onPress, disabled = false }: { glyph: GlyphName; label: string; onPress: () => void; disabled?: boolean }) {
  const c = useTheme(); const busy = useContext(BusyContext);
  return <IconButton size="lg" variant="secondary" label={label} isDisabled={disabled || busy} onPress={onPress} icon={<Glyph name={glyph} color={c.accent} size={11} />} />;
}
type Bar = { glyph: 'back' | 'close'; onPress: () => void; action?: { label: string; name: string; onPress: () => void } };
/** `back` returns to the previous screen; `close` leaves a form without saving. */
export function Page({ children, bar }: { children: React.ReactNode; bar?: Bar }) {
  const s = useUI();
  return <View style={s.page}>
    {bar && <View style={s.bar}>
      <RoundButton glyph={bar.glyph} label={bar.glyph === 'back' ? '戻る' : '保存せずに閉じる'} onPress={bar.onPress} />
      {bar.action && <Button compact label={bar.action.label} name={bar.action.name} onPress={bar.action.onPress} />}
    </View>}
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.content, bar && { paddingTop: space.s1 }]} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>{children}</ScrollView>
  </View>;
}
export const serif = Platform.select({ ios: 'Hiragino Mincho ProN', android: 'serif', web: '"Yu Mincho", serif' });
export function Title({ children }: { children: React.ReactNode }) { const s = useUI(); return <Text accessibilityRole="header" style={[s.title, { fontFamily: serif }]}>{children}</Text>; }
export function Heading({ children }: { children: React.ReactNode }) { const s = useUI(); return <Text accessibilityRole="header" style={s.heading}>{children}</Text>; }
export function Body({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) { const s = useUI(); return <Text style={muted ? s.muted : s.text}>{children}</Text>; }
type ButtonProps = { label: string; name?: string; glyph?: 'next' | 'down'; compact?: boolean; onPress: () => void; primary?: boolean; danger?: boolean; disabled?: boolean; maxScale?: number };
/** `name` replaces the spoken label where the visible one relies on its surroundings. */
export function Button({ label, name, glyph, compact = false, onPress, primary = false, danger = false, disabled = false, maxScale }: ButtonProps) {
  const c = useTheme(); const busy = useContext(BusyContext); const blocked = disabled || busy;
  const color = primary ? c.onAccent : danger ? c.danger : c.accent;
  return <Pressable accessibilityRole="button" accessibilityLabel={name ?? label} accessibilityState={{ disabled: blocked }} disabled={blocked} onPress={onPress}
    style={({ pressed }) => ({
      minHeight: compact ? 48 : 54, minWidth: 76, maxWidth: '100%', flexShrink: 1, flexDirection: 'row', gap: space.s1_5,
      paddingHorizontal: compact ? space.s2 : space.s3, paddingVertical: compact ? 10 : space.s2,
      borderRadius: radius.full, alignItems: 'center', justifyContent: glyph === 'next' ? 'space-between' : 'center',
      borderWidth: 1, borderColor: primary ? c.accent : danger ? c.danger : c.control,
      backgroundColor: primary ? c.accent : c.surface, opacity: blocked ? 0.55 : pressed ? 0.72 : 1,
    })}>
    <Text maxFontSizeMultiplier={maxScale} style={{ fontSize: 17, flexShrink: 1, textAlign: glyph === 'next' ? 'left' : 'center', fontWeight: '700', color }}>{label}</Text>
    {glyph && <Glyph name={glyph} color={color} size={glyph === 'down' ? 8 : 9} />}
  </Pressable>;
}
type Swatch = { bg: string; accent: string; border: string };
export function Choice({ label, selected, onPress, segment = false, swatch }: { label: string; segment?: boolean; selected: boolean; onPress: () => void; swatch?: Swatch }) {
  const c = useTheme(); const busy = useContext(BusyContext); const { width } = useWindowDimensions();
  return <Pressable disabled={busy} accessibilityRole="button" accessibilityState={{ selected, disabled: busy }} onPress={onPress}
    style={({ pressed }) => ({
      minHeight: space.s8, maxWidth: width - space.s3 * 2, flexShrink: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
      borderRadius: radius.full, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1,
      borderColor: selected ? c.accent : c.control, backgroundColor: selected ? c.accent : c.surface,
      ...(segment && { flexGrow: 1, flexBasis: 0, maxWidth: '100%' as const,
        paddingHorizontal: space.s1, borderColor: 'transparent', backgroundColor: selected ? c.accent : 'transparent' }),
      opacity: pressed ? 0.72 : 1,
    })}>
    {swatch && <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
      style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: swatch.border, backgroundColor: swatch.bg, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: swatch.accent }} />
    </View>}
    <Text style={{ color: selected ? c.onAccent : c.text, flexShrink: 1, textAlign: 'center', fontSize: 17, fontWeight: selected ? '700' : '500' }}>{label}</Text>
  </Pressable>;
}
export function Field(props: TextInputProps) {
  const s = useUI(); const c = useTheme(); const busy = useContext(BusyContext);
  return <TextInput {...props} editable={!busy && props.editable !== false} placeholderTextColor={c.muted} style={[s.field, props.style]} />;
}
