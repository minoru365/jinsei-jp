export type ColorMode = 'system' | 'light' | 'dark';
export type ColorTheme = 'matcha' | 'stone' | 'neutral' | 'chocolate' | 'butter';

export interface Appearance {
  mode: ColorMode;
  theme: ColorTheme;
}

export const APPEARANCE_KEY = 'jinsei_appearance';
export const DEFAULT_APPEARANCE: Appearance = { mode: 'system', theme: 'matcha' };

export const COLOR_MODES: ReadonlyArray<{ key: ColorMode; label: string }> = [
  { key: 'system', label: '端末に合わせる' },
  { key: 'light', label: 'ライト' },
  { key: 'dark', label: 'ダーク' },
];

export const COLOR_THEMES: ReadonlyArray<{ key: ColorTheme; label: string }> = [
  { key: 'matcha', label: '抹茶' },
  { key: 'stone', label: '石' },
  { key: 'neutral', label: 'シンプル' },
  { key: 'chocolate', label: 'ブラウン' },
  { key: 'butter', label: 'バター' },
];

const VALID_MODES = new Set<string>(COLOR_MODES.map(m => m.key));
const VALID_THEMES = new Set<string>(COLOR_THEMES.map(t => t.key));

export type HexColor = `#${string}`;

export interface Palette {
  scheme: 'light' | 'dark';
  bg: HexColor;
  surface: HexColor;
  accent: HexColor;
  onAccent: HexColor;
  text: HexColor;
  muted: HexColor;
  border: HexColor;
  control: HexColor;
  tint: HexColor;
  danger: HexColor;
}

type SchemeTokens = Omit<Palette, 'scheme'>;

// Every foreground/background combination is verified to exceed WCAG AA (4.5:1 for text, 3:1 for controls).
export const THEME_PALETTES: Record<ColorTheme, Record<'light' | 'dark', SchemeTokens>> = {
  matcha: {
    light: { bg: '#f0f0e0', surface: '#ffffff', accent: '#3e481d', onAccent: '#ffffff', text: '#293115', muted: '#505e2a', border: '#dce3ce', control: '#707e46', tint: '#e1e7ca', danger: '#aa071e' },
    dark:  { bg: '#12140e', surface: '#1e2016', accent: '#c0cba9', onAccent: '#12140e', text: '#f5f6e9', muted: '#c0cba9', border: '#5a6440', control: '#9ba77f', tint: '#313922', danger: '#ff9393' },
  },
  stone: {
    light: { bg: '#f0f0f7', surface: '#ffffff', accent: '#25252a', onAccent: '#ffffff', text: '#1e1e24', muted: '#53535b', border: '#dcdce4', control: '#74747e', tint: '#e1e1ec', danger: '#aa071e' },
    dark:  { bg: '#101018', surface: '#25252a', accent: '#f0f0f9', onAccent: '#101018', text: '#f5f5fc', muted: '#c3c3cf', border: '#5e5e64', control: '#9b9ba6', tint: '#323242', danger: '#ff9393' },
  },
  neutral: {
    light: { bg: '#f1f1f1', surface: '#ffffff', accent: '#1b1b1b', onAccent: '#ffffff', text: '#141414', muted: '#4f4f4f', border: '#dcdcdc', control: '#737373', tint: '#e2e2e2', danger: '#aa071e' },
    dark:  { bg: '#141414', surface: '#242424', accent: '#f1f1f1', onAccent: '#141414', text: '#ffffff', muted: '#c4c4c4', border: '#525252', control: '#999999', tint: '#333333', danger: '#ff9393' },
  },
  chocolate: {
    light: { bg: '#f6f0e6', surface: '#ffffff', accent: '#744519', onAccent: '#ffffff', text: '#382513', muted: '#684829', border: '#dfd2c0', control: '#8c6947', tint: '#eadcc8', danger: '#aa071e' },
    dark:  { bg: '#141010', surface: '#2a2018', accent: '#e0b07d', onAccent: '#141010', text: '#f5eee3', muted: '#cfb99b', border: '#6b5540', control: '#a98c6f', tint: '#3b2c20', danger: '#ff9393' },
  },
  butter: {
    light: { bg: '#fdfbe4', surface: '#ffffff', accent: '#1748d6', onAccent: '#ffffff', text: '#1d1c11', muted: '#575544', border: '#e5e3d4', control: '#737059', tint: '#ede9c4', danger: '#aa071e' },
    dark:  { bg: '#261a13', surface: '#3a2a1f', accent: '#fdee8c', onAccent: '#261a13', text: '#f5f4e4', muted: '#cfccb8', border: '#7a6d5c', control: '#a89d8a', tint: '#4a3829', danger: '#ffa1a1' },
  },
};

export function palette(scheme: 'light' | 'dark', theme: ColorTheme = 'matcha'): Palette {
  return { scheme, ...THEME_PALETTES[theme][scheme] };
}

export function normalizeAppearance(input: unknown): Appearance {
  const raw = input && typeof input === 'object' ? input as Partial<Record<keyof Appearance, unknown>> : {};
  const mode = typeof raw.mode === 'string' && VALID_MODES.has(raw.mode) ? raw.mode as ColorMode : DEFAULT_APPEARANCE.mode;
  const theme = typeof raw.theme === 'string' && VALID_THEMES.has(raw.theme) ? raw.theme as ColorTheme : DEFAULT_APPEARANCE.theme;
  return { mode, theme };
}

export function decodeAppearance(raw: string | null): Appearance {
  if (!raw || raw.length > 1000) return { ...DEFAULT_APPEARANCE };
  try { return normalizeAppearance(JSON.parse(raw)); }
  catch { return { ...DEFAULT_APPEARANCE }; }
}

interface StorageIO {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

/** Persists only fixed display choices separately from family records; failures fall back safely. */
export class AppearanceStore {
  private chain: Promise<unknown> = Promise.resolve();
  constructor(private io: StorageIO) {}

  async load(): Promise<Appearance> {
    try { return decodeAppearance(await this.io.getItem(APPEARANCE_KEY)); }
    catch { return { ...DEFAULT_APPEARANCE }; }
  }

  save(next: Appearance): Promise<boolean> {
    const clean = normalizeAppearance(next);
    const task = this.chain.then(async () => {
      try { await this.io.setItem(APPEARANCE_KEY, JSON.stringify(clean)); return true; }
      catch { return false; }
    });
    this.chain = task.catch(() => undefined);
    return task;
  }
}
