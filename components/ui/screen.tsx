import React from "react";
import { Pressable, Text, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "./icon";

export type PageWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "5xl" | "7xl";

const WIDTH_CLASS: Record<PageWidth, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "5xl": "max-w-5xl",
  "7xl": "max-w-7xl",
};

/** Contenedor de página con ancho máximo consistente y fondo de la app. */
export function ScreenContainer({
  children,
  width = "7xl",
  className = "",
  contentClassName = "",
  ...rest
}: ViewProps & { width?: PageWidth; className?: string; contentClassName?: string }) {
  return (
    <View className={`flex-1 bg-background-light dark:bg-background-dark ${className}`} {...rest}>
      <View className={`flex-1 w-full mx-auto ${WIDTH_CLASS[width]} ${contentClassName}`}>{children}</View>
    </View>
  );
}

/** Header de sección homogéneo: botón volver ≥44, título y acciones a la derecha. */
interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  showBorder?: boolean;
  className?: string;
  centerTitle?: boolean;
  style?: ViewProps["style"];
  /** Clase de ancho máximo para alinear el header con el contenido de la página. */
  widthClass?: string;
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  backLabel,
  left,
  right,
  showBorder = true,
  className = "",
  centerTitle = false,
  style,
  widthClass = "max-w-7xl",
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const leftNode =
    left ??
    (backLabel && onBack ? (
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        hitSlop={8}
        className="h-11 px-2 justify-center active:opacity-60"
      >
        <Text className="text-primary text-[17px] font-medium">{backLabel}</Text>
      </Pressable>
    ) : onBack ? (
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        hitSlop={8}
        className="w-11 h-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 active:opacity-70"
      >
        <Icon name="arrow-back" size={22} tone="secondary" decorative />
      </Pressable>
    ) : (
      <View className="w-11" />
    ));

  return (
    <View
      style={[{ paddingTop: insets.top }, style]}
      className={`bg-background-light/95 dark:bg-card-dark/95 ${showBorder ? "border-b border-border-input-light dark:border-border-input-dark" : ""} ${className}`}
    >
      <View className={`w-full ${widthClass} mx-auto px-4 min-h-[56px] py-2 flex-row items-center justify-between gap-3`}>
        <View className="flex-row items-center gap-3 flex-1 min-w-0">
          {leftNode}
          <View className={`flex-1 min-w-0 ${centerTitle ? "items-center" : ""}`}>
            <Text
              numberOfLines={1}
              className="text-[17px] font-bold text-text-main-light dark:text-text-main-dark"
            >
              {title}
            </Text>
            {subtitle ? (
              <Text numberOfLines={1} className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>
        {right ? <View className="flex-row items-center gap-2">{right}</View> : null}
      </View>
    </View>
  );
}
