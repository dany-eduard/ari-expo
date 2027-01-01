import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";

export function LoadingState({ label, compact = false }: { label?: string; compact?: boolean }) {
  return (
    <View className={`items-center justify-center ${compact ? "py-6" : "flex-1 py-20"}`}>
      <ActivityIndicator size={compact ? "small" : "large"} color="#2563eb" />
      {label ? (
        <Text className="mt-3 text-sm text-text-secondary-light dark:text-text-secondary-dark">{label}</Text>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  description,
  icon = "group-off",
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="items-center justify-center py-14 px-6">
      <View className="bg-surface-input-light dark:bg-surface-input-dark p-5 rounded-full mb-4">
        <Icon name={icon} size={42} tone="muted" decorative />
      </View>
      <Text className="text-base font-semibold text-center text-text-main-light dark:text-text-main-dark">{title}</Text>
      {description ? (
        <Text className="mt-1 text-sm text-center text-text-secondary-light dark:text-text-secondary-dark">
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} variant="ghost" size="sm" className="mt-3" onPress={onAction} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  title = "No se pudo cargar la información",
  description,
  onRetry,
  retryLabel = "Reintentar",
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <View className="items-center justify-center py-14 px-6">
      <View className="bg-red-50 dark:bg-red-900/20 p-5 rounded-full mb-4">
        <Icon name="error-outline" size={42} tone="danger" decorative />
      </View>
      <Text className="text-base font-semibold text-center text-text-main-light dark:text-text-main-dark">{title}</Text>
      {description ? (
        <Text className="mt-1 text-sm text-center text-text-secondary-light dark:text-text-secondary-dark">
          {description}
        </Text>
      ) : null}
      {onRetry ? <Button label={retryLabel} size="sm" className="mt-4" onPress={onRetry} /> : null}
    </View>
  );
}
