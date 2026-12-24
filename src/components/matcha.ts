import { matchaTheme } from '@astryxdesign/react-native/theme';

// Matcha uses the same dimensions in both modes. Keep the approved larger
// Japanese body text and higher-contrast text and field colors.
export const { space, radius, font } = matchaTheme.light;
function heading({ size, leading }: typeof font.heading1) {
  return { fontSize: size, lineHeight: Math.round(size * leading) };
}
export const type = {
  heading1: heading(font.heading1),
  heading2: heading(font.heading2),
  heading3: heading(font.heading3),
  heading4: heading(font.heading4),
};

export function palette(scheme: 'light' | 'dark', color: typeof matchaTheme.light.color) {
  const dark = scheme === 'dark';
  return {
    scheme, bg: color.backgroundBody, surface: color.backgroundCard, accent: color.accent,
    border: dark ? color.borderEmphasized : color.border,
    onAccent: dark ? color.backgroundBody : color.backgroundCard,
    text: dark ? '#f5f6e9' : '#293115',
    muted: dark ? color.textPrimary : '#505e2a',
    control: dark ? '#9ba77f' : '#707e46',
    tint: dark ? '#313922' : '#e1e7ca',
    danger: dark ? '#ff9393' : '#aa071e',
  };
}
