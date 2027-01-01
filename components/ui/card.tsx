import React from "react";
import { Platform, View, type ViewProps } from "react-native";

/** Estrategia de profundidad única: borde sutil + sombra suave. */
export const cardShadow = Platform.select({
  ios: { boxShadow: "0px 2px 10px rgba(15, 23, 42, 0.05)" },
  android: { elevation: 2 },
  web: { boxShadow: "0 2px 10px rgba(15, 23, 42, 0.05)" },
  default: { boxShadow: "0px 2px 10px rgba(15, 23, 42, 0.05)" },
});

export const cardBaseClass =
  "bg-card-light dark:bg-card-dark rounded-2xl border border-border-input-light dark:border-border-input-dark";

interface CardProps extends ViewProps {
  className?: string;
  padded?: boolean;
  flat?: boolean;
}

export function Card({ className = "", padded = true, flat = false, style, children, ...rest }: CardProps) {
  return (
    <View
      className={`${cardBaseClass} ${padded ? "p-4" : ""} ${className}`}
      style={[!flat ? cardShadow : undefined, style]}
      {...rest}
    >
      {children}
    </View>
  );
}

