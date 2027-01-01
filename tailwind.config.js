const tokens = require("./theme/tokens.json");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: tokens.colors.primary,
        "primary-hover": tokens.colors.primaryHover,
        "primary-soft": tokens.colors.primarySoft,
        success: tokens.colors.success,
        warning: tokens.colors.warning,
        danger: tokens.colors.danger,
        info: tokens.colors.info,
        "background-light": tokens.colors.backgroundLight,
        "background-dark": tokens.colors.backgroundDark,
        "card-light": tokens.colors.cardLight,
        "card-dark": tokens.colors.cardDark,
        "surface-input-light": tokens.colors.surfaceInputLight,
        "surface-input-dark": tokens.colors.surfaceInputDark,
        "border-input-light": tokens.colors.borderInputLight,
        "border-input-dark": tokens.colors.borderInputDark,
        "text-main-light": tokens.colors.textMainLight,
        "text-main-dark": tokens.colors.textMainDark,
        "text-secondary-light": tokens.colors.textSecondaryLight,
        "text-secondary-dark": tokens.colors.textSecondaryDark,
        "text-muted-light": tokens.colors.textMutedLight,
        "text-muted-dark": tokens.colors.textMutedDark,
        // Alias legacy para pantallas aún no migradas
        "background-page": tokens.colors.backgroundLight,
        card: tokens.colors.cardLight,
        "surface-input": tokens.colors.surfaceInputLight,
        "border-input": tokens.colors.borderInputLight,
        "text-main": tokens.colors.textMainLight,
        "text-secondary": tokens.colors.textSecondaryLight,
      },
      borderRadius: {
        DEFAULT: tokens.radius.sm,
        lg: tokens.radius.md,
        xl: tokens.radius.lg,
        "2xl": tokens.radius.xl,
        "3xl": tokens.radius["2xl"],
        full: tokens.radius.full,
      },
    },
  },
  plugins: [],
};
