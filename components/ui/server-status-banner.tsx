import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "./button";
import { Icon } from "./icon";

export type ServerStatusState = "connecting" | "retrying" | "error";

interface ServerStatusBannerProps {
  state: ServerStatusState;
  title: string;
  description?: string;
  secondsLeft?: number;
  retryNumber?: number;
  maxRetries?: number;
  onRetryNow?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
}

const CONTAINER_CLASS: Record<ServerStatusState, string> = {
  connecting: "bg-primary/5 border-primary/20",
  retrying: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900",
  error: "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900",
};

const TITLE_CLASS: Record<ServerStatusState, string> = {
  connecting: "text-primary",
  retrying: "text-amber-800 dark:text-amber-300",
  error: "text-red-700 dark:text-red-300",
};

/** Estado no bloqueante para despertar/reintentar la conexión con el backend. */
export function ServerStatusBanner({
  state,
  title,
  description,
  secondsLeft,
  retryNumber,
  maxRetries,
  onRetryNow,
  onCancel,
  onRetry,
}: ServerStatusBannerProps) {
  const showCountdown =
    state === "retrying" && secondsLeft !== undefined && retryNumber !== undefined && maxRetries !== undefined;

  return (
    <View
      className={`rounded-2xl border p-4 gap-3 ${CONTAINER_CLASS[state]}`}
      accessibilityRole="alert"
    >
      <View className="flex-row items-start gap-3">
        {state === "connecting" ? (
          <View className="w-5 h-5 items-center justify-center mt-0.5">
            <ActivityIndicator size="small" color="#2563eb" />
          </View>
        ) : (
          <Icon
            name={state === "retrying" ? "schedule" : "error-outline"}
            size={20}
            tone={state === "retrying" ? "warning" : "danger"}
            decorative
          />
        )}
        <View className="flex-1 gap-1">
          <Text
            accessibilityLiveRegion="polite"
            className={`text-sm font-semibold ${TITLE_CLASS[state]}`}
          >
            {title}
          </Text>
          {description ? (
            <Text className="text-xs leading-5 text-text-secondary-light dark:text-text-secondary-dark">
              {description}
            </Text>
          ) : null}
          {showCountdown ? (
            <Text
              style={{ fontVariant: ["tabular-nums"] }}
              className="text-xs font-semibold text-amber-800 dark:text-amber-300"
            >
              Reintentando en {secondsLeft} s ({retryNumber}/{maxRetries})…
            </Text>
          ) : null}
        </View>
      </View>

      {(onRetryNow || onCancel || onRetry) && (
        <View className="flex-row flex-wrap gap-2">
          {state === "retrying" && onRetryNow ? (
            <Button
              label="Reintentar ahora"
              variant="secondary"
              size="sm"
              onPress={onRetryNow}
            />
          ) : null}
          {state === "retrying" && onCancel ? (
            <Button label="Cancelar" variant="ghost" size="sm" onPress={onCancel} />
          ) : null}
          {state === "error" && onRetry ? (
            <Button label="Reintentar" size="sm" onPress={onRetry} />
          ) : null}
        </View>
      )}
    </View>
  );
}

export default ServerStatusBanner;
