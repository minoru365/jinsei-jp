import React, { useEffect, useRef } from 'react';
import { FlatList, Modal, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Button, useTheme, useUI } from './Design';
import { radius, space } from './matcha';

export type WheelColumn = { id: 'year' | 'month' | 'day'; label: string; unit: string; first: number; last: number; value: number; onChange: (value: number) => void };
type Layout = { row: number; sides: number; scale: number; inline: boolean };
const gap = 6;
const fontSize = 25;
/** Approximate width in ems: digits, the unit when it sits beside them, and breathing room. */
const ems = (column: WheelColumn, inline: boolean) => String(column.last).length * 0.6 + (inline ? 1 : 0) + 0.4;

function Reel({ column, layout }: { column: WheelColumn; layout: Layout }) {
  const c = useTheme();
  const { id, label, unit, first, last, value, onChange } = column;
  const { row, sides, scale, inline } = layout;
  const list = useRef<FlatList<number>>(null);
  const position = useRef(value);
  const clamp = (next: number) => Math.max(first, Math.min(last, next));
  const scrollTo = (next: number) => {
    position.current = next;
    list.current?.scrollToOffset({ offset: (next - first) * row, animated: false });
  };
  const jump = (next: number) => { onChange(clamp(next)); scrollTo(clamp(next)); };
  // Another reel can only move this one by changing its length, e.g. 31 days to 28.
  useEffect(() => { if (position.current !== value) scrollTo(value); }, [last]);

  return <View accessible accessibilityRole="adjustable" accessibilityLabel={label}
    accessibilityValue={{ min: first, max: last, now: value, text: `${value}${unit}` }}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={({ nativeEvent }) => jump(value + (nativeEvent.actionName === 'increment' ? 1 : -1))}
    style={{ flexGrow: ems(column, inline), flexBasis: 0, height: row * (2 * sides + 1), overflow: 'hidden' }}>
    <FlatList testID={`${id}-reel`} ref={list} extraData={value}
      data={Array.from({ length: last - first + 1 }, (_, i) => first + i)}
      keyExtractor={String} initialScrollIndex={value - first} initialNumToRender={31}
      getItemLayout={(_, index) => ({ length: row, offset: index * row, index })}
      contentContainerStyle={{ paddingVertical: sides * row }}
      snapToInterval={row} decelerationRate="fast" bounces={false} showsVerticalScrollIndicator={false}
      scrollEventThrottle={16} onScroll={e => {
        const next = clamp(first + Math.round(e.nativeEvent.contentOffset.y / row));
        position.current = next;
        if (next !== value) onChange(next);
      }}
      renderItem={({ item }) => <Pressable accessible={false} onPress={() => jump(item)}
        style={{ justifyContent: 'center', height: row, alignItems: 'center' }}>
        <Text numberOfLines={1} allowFontScaling={false} style={{ fontVariant: ['tabular-nums'], color: item === value ? c.text : c.muted,
          fontSize: (item === value ? fontSize : 20) * scale, fontWeight: item === value ? '700' : '400' }}>{item}{inline ? unit : ''}</Text>
      </Pressable>} />
  </View>;
}

export function WheelDialog({ title, columns, onCancel, onConfirm }: { title: string; columns: WheelColumn[]; onCancel: () => void; onConfirm: () => void }) {
  const c = useTheme();
  const s = useUI();
  const { height, fontScale, width } = useWindowDimensions();
  // Side by side only while キャンセル fits on one line.
  const compact = width < 2 * (88 * fontScale + 2 * space.s3 + space.s3) + space.s1_5 + 24;
  const padding = compact ? 10 : space.s3;
  const inner = Math.min(420, width - 24) - 2 * padding - gap * (columns.length - 1);
  // キャンセル is the longest label and stays on one line.
  const buttonScale = Math.min(fontScale, (Math.min(420, width - 24) - 2 * padding - 2 * space.s3 - 2) / (17 * 5.2));
  const needed = (inline: boolean) => columns.reduce((sum, column) => sum + ems(column, inline), 0) * fontSize;
  // Large text moves the units above the reels; beyond that, digits stop growing where they would be cut off.
  const inline = needed(true) * fontScale <= inner;
  const scale = Math.min(fontScale, inner / needed(inline));
  const row = Math.max(52, Math.ceil(36 * scale));
  const units = inline ? 0 : Math.ceil(28 * scale);
  const available = height - 92 - units - (compact ? 2 : 1) * Math.max(54, 24 * buttonScale + 2 * space.s2);
  const showHeading = available > 3 * row + 40 * fontScale;
  const sides = available > 5 * row + 40 * fontScale ? 2 : available > 3 * row ? 1 : 0;

  return <Modal transparent animationType="fade" onRequestClose={onCancel}>
    <View accessibilityViewIsModal onAccessibilityEscape={onCancel}
      style={{ flex: 1, backgroundColor: '#10180788', justifyContent: 'center', alignItems: 'center', padding: 12 }}>
      <Pressable accessible={false} onPress={onCancel} style={{ position: 'absolute', width: '100%', height: '100%' }} />
      <View style={[s.card, { width: '100%', maxWidth: 420, padding }]}>
        {showHeading && <Text accessibilityRole="header" style={[s.heading, { textAlign: 'center', marginTop: 0 }]}>{title}</Text>}
        <View>
          {!inline && <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flexDirection: 'row', gap, height: units }}>
            {columns.map(column => <Text key={column.id} allowFontScaling={false}
              style={{ flexGrow: ems(column, inline), flexBasis: 0, textAlign: 'center', fontSize: 17 * scale, color: c.muted }}>{column.unit}</Text>)}
          </View>}
          <View style={{ flexDirection: 'row', gap }}>
            <View pointerEvents="none" style={{ position: 'absolute', top: row * sides, height: row,
              width: '100%', backgroundColor: c.tint, borderRadius: radius.element }} />
            {columns.map(column => <Reel key={`${column.id}-${row}-${sides}`} column={column} layout={{ row, sides, scale, inline }} />)}
          </View>
        </View>
        <View style={{ flexDirection: compact ? 'column-reverse' : 'row', gap: space.s1_5 }}>
          <View style={compact ? undefined : { flex: 1 }}><Button maxScale={buttonScale} label="キャンセル" onPress={onCancel} /></View>
          <View style={compact ? undefined : { flex: 1 }}><Button maxScale={buttonScale} primary label="決定" onPress={onConfirm} /></View>
        </View>
      </View>
    </View>
  </Modal>;
}
