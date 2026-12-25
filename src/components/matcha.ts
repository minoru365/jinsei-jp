import { matchaTheme } from '@astryxdesign/react-native/theme';
import { palette, THEME_PALETTES, type ColorTheme, type Palette } from '../utils/appearance';

// Matcha defines the shared dimensions and round button geometry across all color themes.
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

export { matchaTheme, palette, THEME_PALETTES };
export type { ColorTheme, Palette };
