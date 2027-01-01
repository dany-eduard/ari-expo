import React from "react";
import { Text, View } from "react-native";
import type { Person } from "@/types/person.types";

export type BadgeTone = "blue" | "green" | "orange" | "rose" | "slate" | "amber" | "red" | "primary";

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: "bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800",
  green: "bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800",
  orange: "bg-orange-100 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800",
  rose: "bg-rose-100 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800",
  slate: "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
  amber: "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800",
  red: "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800",
  primary: "bg-primary/10 border-primary/20",
};

const TEXT_CLASSES: Record<BadgeTone, string> = {
  blue: "text-blue-700 dark:text-blue-300",
  green: "text-green-700 dark:text-green-300",
  orange: "text-orange-700 dark:text-orange-300",
  rose: "text-rose-700 dark:text-rose-300",
  slate: "text-slate-600 dark:text-slate-300",
  amber: "text-amber-700 dark:text-amber-300",
  red: "text-red-600 dark:text-red-300",
  primary: "text-primary",
};

export function Badge({ label, tone = "slate", className = "" }: { label: string; tone?: BadgeTone; className?: string }) {
  return (
    <View className={`px-2 py-0.5 rounded-full border ${TONE_CLASSES[tone]} ${className}`}>
      <Text numberOfLines={1} className={`text-[11px] font-semibold ${TEXT_CLASSES[tone]}`}>
        {label}
      </Text>
    </View>
  );
}

export interface PersonBadge {
  label: string;
  tone: BadgeTone;
  key: string;
}

/** Mapa visual compartido de privilegios. Solo presentación; no altera los flags del modelo. */
export function getPersonBadges(person: Partial<Person>): PersonBadge[] {
  const badges: PersonBadge[] = [];
  if (person.is_regular_pioneer) badges.push({ key: "regular_pioneer", label: "Precursor Regular", tone: "green" });
  if (person.is_special_pioneer) badges.push({ key: "special_pioneer", label: "Precursor Especial", tone: "rose" });
  if (person.is_field_missionary) badges.push({ key: "missionary", label: "Misionero", tone: "rose" });
  if (person.is_elder) badges.push({ key: "elder", label: "Anciano", tone: "blue" });
  if (person.is_ministerial_servant) badges.push({ key: "ministerial", label: "Siervo ministerial", tone: "orange" });
  return badges;
}

