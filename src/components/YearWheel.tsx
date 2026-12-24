import React, { useState } from 'react';
import { WheelDialog } from './Wheel';

export function YearWheel({ year, onSelect, onCancel }: { year: number; onSelect: (year: number) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(year);
  return <WheelDialog title="年を選ぶ" onCancel={onCancel} onConfirm={() => onSelect(draft)}
    columns={[{ id: 'year', label: '表示する年', unit: '年', first: 1900, last: 2399, value: draft, onChange: setDraft }]} />;
}
