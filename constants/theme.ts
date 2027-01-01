/**
 * Colores de la app. Fuente única: theme/tokens.json (también consumido por Tailwind).
 * Se mantiene la identidad visual actual: azul primario + superficies neutras.
 */

import { Platform } from "react-native";
import tokens from "@/theme/tokens.json";

const tintColorLight = tokens.colors.primary;
const tintColorDark = tokens.colors.tabActiveDark;

export const Colors = {
  light: {
    text: tokens.colors.textMainLight,
    background: tokens.colors.backgroundLight,
    card: tokens.colors.cardLight,
    tint: tintColorLight,
    icon: tokens.colors.textSecondaryLight,
    tabIconDefault: tokens.colors.textSecondaryLight,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: tokens.colors.textMainDark,
    background: tokens.colors.backgroundDark,
    card: tokens.colors.cardDark,
    tint: tintColorDark,
    icon: tokens.colors.textSecondaryDark,
    tabIconDefault: tokens.colors.textSecondaryDark,
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
