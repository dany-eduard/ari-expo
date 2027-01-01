import { Team } from "@/types/team.types";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Icon } from "@/components/ui/icon";
import { cardShadow } from "@/components/ui/card";
import { useThemeColors } from "@/hooks/use-theme-colors";

interface TeamCardProps {
  team: Team;
  onPress?: () => void;
}

const bgColors = [
  "bg-blue-100 dark:bg-blue-900/30",
  "bg-indigo-100 dark:bg-indigo-900/30",
  "bg-emerald-100 dark:bg-emerald-900/30",
  "bg-orange-100 dark:bg-orange-900/30",
  "bg-rose-100 dark:bg-rose-900/30",
  "bg-fuchsia-100 dark:bg-fuchsia-900/30",
  "bg-cyan-100 dark:bg-cyan-900/30",
  "bg-amber-100 dark:bg-amber-900/30",
  "bg-slate-100 dark:bg-slate-800",
];
const iconColors = ["#2563eb", "#4f46e5", "#059669", "#ea580c", "#e11d48", "#c026d3", "#0891b2", "#d97706", "#64748b"];
const darkIconColors = ["#60a5fa", "#818cf8", "#34d399", "#fb923c", "#fb7185", "#e879f9", "#22d3ee", "#fbbf24", "#94a3b8"];

/** Tarjeta de grupo (solo presentación; no altera datos ni cálculos del modelo). */
const TeamCard: React.FC<TeamCardProps> = ({ team, onPress }) => {
  const colors = useThemeColors();
  const index = team.id % bgColors.length;
  const bgColor = bgColors[index];
  const actualIconColor = colors.isDark ? darkIconColors[index] : iconColors[index];
  const subText = `${team.total_people ?? 0} miembros • ${team.total_active_people ?? 0} activos`;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${team.name}, ${subText}`}
      className="flex flex-row items-center gap-3 bg-card-light dark:bg-card-dark p-4 rounded-2xl border border-border-input-light dark:border-border-input-dark active:bg-surface-input-light dark:active:bg-slate-800/50 hover:bg-surface-input-light dark:hover:bg-slate-800/50"
      style={cardShadow}
    >
      <View className={`w-12 h-12 rounded-full items-center justify-center ${bgColor}`}>
        <Icon name="group" size={24} color={actualIconColor} decorative />
      </View>

      <View className="flex-1 min-w-0">
        <Text className="text-[16px] font-semibold text-text-main-light dark:text-text-main-dark" numberOfLines={1}>
          {team.name}
        </Text>
        <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5" numberOfLines={1}>
          {subText}
        </Text>
      </View>

      <Icon name="chevron-right" size={24} tone="muted" decorative />
    </TouchableOpacity>
  );
};

export default TeamCard;
