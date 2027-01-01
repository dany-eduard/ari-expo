import React from "react";
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from "react-native";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "soft";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
  textClassName?: string;
  accessibilityLabel?: string;
  children?: React.ReactNode;
}

const containerByVariant: Record<ButtonVariant, string> = {
  primary: "bg-primary active:bg-primary-hover hover:bg-primary-hover",
  secondary:
    "bg-card-light dark:bg-card-dark border border-border-input-light dark:border-border-input-dark active:bg-surface-input-light dark:active:bg-slate-800 hover:bg-surface-input-light dark:hover:bg-slate-800",
  ghost: "bg-transparent active:bg-slate-100 dark:active:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800",
  danger: "bg-red-600 active:bg-red-700 hover:bg-red-700",
  soft: "bg-primary/10 active:bg-primary/15 hover:bg-primary/15",
};

const containerBySize: Record<ButtonSize, string> = {
  sm: "h-11 min-w-[44px] px-3 gap-1.5 rounded-xl",
  md: "h-11 min-w-[44px] px-4 gap-2 rounded-xl",
  lg: "h-12 min-w-[48px] px-5 gap-2 rounded-xl",
  icon: "h-11 w-11 rounded-full",
};

const textByVariant: Record<ButtonVariant, string> = {
  primary: "text-white",
  secondary: "text-text-main-light dark:text-text-main-dark",
  ghost: "text-text-secondary-light dark:text-text-secondary-dark",
  danger: "text-white",
  soft: "text-primary",
};

const textBySize: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
  icon: "text-sm",
};

/** Botón base con área táctil mínima de 44px, estados de carga y variantes de la paleta actual. */
export const Button = React.forwardRef<View, ButtonProps>(function Button(
  {
    label,
    variant = "primary",
    size = "md",
    loading = false,
    icon,
    iconRight,
    fullWidth = false,
    className = "",
    textClassName = "",
    accessibilityLabel,
    disabled,
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (typeof label === "string" ? label : undefined)}
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      className={`flex-row items-center justify-center ${containerBySize[size]} ${containerByVariant[variant]} ${
        fullWidth ? "w-full" : ""
      } ${isDisabled ? "opacity-50" : ""} ${className}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === "primary" || variant === "danger" ? "#ffffff" : "#2563eb"} />
      ) : (
        <>
          {icon}
          {label ? (
            <Text
              numberOfLines={1}
              className={`font-semibold ${textBySize[size]} ${textByVariant[variant]} ${textClassName}`}
            >
              {label}
            </Text>
          ) : null}
          {children}
          {iconRight}
        </>
      )}
    </Pressable>
  );
});

