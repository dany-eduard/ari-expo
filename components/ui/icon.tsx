import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { ComponentProps } from "react";
import { useThemeColors } from "@/hooks/use-theme-colors";

export type IconName = ComponentProps<typeof MaterialIcons>["name"];
export type IconTone =
  | "primary"
  | "main"
  | "secondary"
  | "muted"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "inverse";

interface IconProps {
  name: IconName;
  size?: number;
  tone?: IconTone;
  color?: string;
  className?: string;
  /** Texto para lectores de pantalla. Si se omite, el icono se considera decorativo. */
  accessibilityLabel?: string;
  decorative?: boolean;
}

const TONE_KEYS: Record<IconTone, keyof ReturnType<typeof useThemeColors>> = {
  primary: "primary",
  main: "text",
  secondary: "icon",
  muted: "iconMuted",
  success: "success",
  warning: "warning",
  danger: "danger",
  info: "info",
  inverse: "inverse",
};

/** Icono Material con color resuelto desde los tokens del tema (claro/oscuro). */
export function Icon({
  name,
  size = 20,
  tone = "secondary",
  color,
  className,
  accessibilityLabel,
  decorative = !accessibilityLabel,
}: IconProps) {
  const colors = useThemeColors();
  const resolved = color ?? (colors[TONE_KEYS[tone]] as string);

  return (
    <MaterialIcons
      name={name}
      size={size}
      color={resolved}
      className={className}
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : "image"}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={decorative ? "no-hide-descendants" : "yes"}
    />
  );
}

