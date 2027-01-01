import React from "react";
import { Text, View } from "react-native";
import { useResponsive } from "@/hooks/use-responsive";

export type ServiceMonthState = "done" | "current" | "future" | "missing" | "past" | "neutral";

export interface ServiceMonth {
  key: string | number;
  shortLabel: string;
  /** Etiqueta corta para celdas móviles (ej. "Se", "Oc"). */
  compactLabel?: string;
  caption?: string;
  state: ServiceMonthState;
  accessibilityLabel?: string;
}

interface ServiceYearStripProps {
  months: ServiceMonth[];
  tone?: "onPrimary" | "default";
  title?: string;
  className?: string;
}

const STATE_LABEL: Record<ServiceMonthState, string> = {
  done: "registrado",
  current: "en curso",
  future: "pendiente",
  missing: "sin informe",
  past: "sin datos",
  neutral: "sin datos",
};

const PRIMARY_STYLES: Record<ServiceMonthState, string> = {
  done: "bg-white/20 border-white/20",
  current: "bg-white border-white",
  future: "bg-white/10 border-white/25",
  missing: "bg-red-50 border-red-100",
  past: "bg-white/10 border-white/15",
  neutral: "bg-white/10 border-white/15",
};

const PRIMARY_TEXT: Record<ServiceMonthState, string> = {
  done: "text-white",
  current: "text-primary",
  future: "text-blue-100",
  missing: "text-red-600",
  past: "text-blue-100",
  neutral: "text-blue-100",
};

const DEFAULT_STYLES: Record<ServiceMonthState, string> = {
  done: "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800",
  current: "bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700",
  future: "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700",
  missing: "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900",
  past: "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700",
  neutral: "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700",
};

const DEFAULT_TEXT: Record<ServiceMonthState, string> = {
  done: "text-blue-700 dark:text-blue-300",
  current: "text-amber-700 dark:text-amber-300",
  future: "text-slate-400 dark:text-slate-500",
  missing: "text-red-600 dark:text-red-300",
  past: "text-slate-400 dark:text-slate-500",
  neutral: "text-slate-400 dark:text-slate-500",
};

const DOT_STYLES: Record<ServiceMonthState, string> = {
  done: "bg-primary",
  current: "bg-amber-500",
  future: "bg-slate-300 dark:bg-slate-600",
  missing: "bg-red-500",
  past: "bg-slate-300 dark:bg-slate-600",
  neutral: "bg-slate-300 dark:bg-slate-600",
};

const DOT_ON_PRIMARY: Record<ServiceMonthState, string> = {
  done: "bg-white",
  current: "bg-amber-500",
  future: "bg-white/40",
  missing: "bg-red-500",
  past: "bg-white/40",
  neutral: "bg-white/40",
};

/**
 * Tira visual de los 12 meses del año de servicio (Sep → Ago).
 * Solo presentación: recibe los estados ya derivados por cada pantalla.
 */
export function ServiceYearStrip({ months, tone = "default", title, className = "" }: ServiceYearStripProps) {
  const { isMobile } = useResponsive();
  const onPrimary = tone === "onPrimary";

  return (
    <View className={className}>
      {title ? (
        <Text
          className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
            onPrimary ? "text-blue-100" : "text-text-secondary-light dark:text-text-secondary-dark"
          }`}
        >
          {title}
        </Text>
      ) : null}
      <View className="flex-row gap-1">
        {months.map((month) => {
          const state = month.state;
          const cellStyle = onPrimary ? PRIMARY_STYLES[state] : DEFAULT_STYLES[state];
          const textStyle = onPrimary ? PRIMARY_TEXT[state] : DEFAULT_TEXT[state];
          const dotStyle = onPrimary ? DOT_ON_PRIMARY[state] : DOT_STYLES[state];

          return (
            <View
              key={month.key}
              accessible
              accessibilityLabel={`${month.shortLabel}: ${month.accessibilityLabel ?? STATE_LABEL[state]}${
                month.caption ? `, ${month.caption}` : ""
              }`}
              className={`flex-1 min-w-0 rounded-lg border items-center justify-center py-1.5 ${cellStyle}`}
            >
              <Text className={`text-[10px] font-semibold leading-tight ${textStyle}`} numberOfLines={1}>
                {isMobile && month.compactLabel ? month.compactLabel : month.shortLabel}
              </Text>
              {!isMobile && month.caption ? (
                <Text className={`text-[8px] leading-tight ${textStyle} opacity-80`} numberOfLines={1}>
                  {month.caption}
                </Text>
              ) : (
                <View className={`w-1.5 h-1.5 rounded-full mt-0.5 ${dotStyle}`} />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

