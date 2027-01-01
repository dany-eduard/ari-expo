import { useColorScheme } from "@/hooks/use-color-scheme";
import tokens from "@/theme/tokens.json";

export type ThemeScheme = "light" | "dark";

export function getThemeColors(scheme: ThemeScheme) {
  const dark = scheme === "dark";
  return {
    scheme,
    isDark: dark,
    primary: tokens.colors.primary,
    primaryHover: tokens.colors.primaryHover,
    primarySoft: tokens.colors.primarySoft,
    background: dark ? tokens.colors.backgroundDark : tokens.colors.backgroundLight,
    card: dark ? tokens.colors.cardDark : tokens.colors.cardLight,
    input: dark ? tokens.colors.surfaceInputDark : tokens.colors.surfaceInputLight,
    border: dark ? tokens.colors.borderInputDark : tokens.colors.borderInputLight,
    text: dark ? tokens.colors.textMainDark : tokens.colors.textMainLight,
    textSecondary: dark ? tokens.colors.textSecondaryDark : tokens.colors.textSecondaryLight,
    textMuted: dark ? tokens.colors.textMutedDark : tokens.colors.textMutedLight,
    icon: dark ? tokens.colors.textSecondaryDark : tokens.colors.textSecondaryLight,
    iconMuted: dark ? tokens.colors.textMutedDark : tokens.colors.textMutedLight,
    success: tokens.colors.success,
    warning: tokens.colors.warning,
    danger: tokens.colors.danger,
    info: tokens.colors.info,
    inverse: "#ffffff",
    tabActive: dark ? tokens.colors.tabActiveDark : tokens.colors.primary,
  };
}

/** Colores semánticos resueltos para el esquema activo (útil para iconos y estilos JS). */
export function useThemeColors() {
  const scheme = (useColorScheme() ?? "light") as ThemeScheme;
  return getThemeColors(scheme);
}

export type ThemeColors = ReturnType<typeof getThemeColors>;
