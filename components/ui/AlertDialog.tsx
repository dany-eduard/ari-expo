import React, { useEffect, useRef } from "react";
import { Animated, Easing, Modal, Platform, Pressable, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";

export interface AlertButton {
  text?: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
}

interface AlertDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  onDismiss: () => void;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({ visible, title, message, buttons = [], onDismiss }) => {
  const colors = useThemeColors();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);

      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 160,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 160,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.96,
          duration: 120,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 120,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  useEffect(() => {
    if (!visible || Platform.OS !== "web") return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [visible, onDismiss]);

  const displayButtons = buttons.length > 0 ? buttons : [{ text: "OK", style: "default", onPress: onDismiss }];

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onDismiss} statusBarTranslucent>
      <View className="absolute inset-0 items-center justify-center px-4 bg-black/50">
        <Pressable className="absolute inset-0" onPress={onDismiss} accessibilityLabel="Cerrar" accessibilityRole="button" />

        <Animated.View
          accessibilityViewIsModal
          style={{
            width: "100%",
            maxWidth: 384,
            borderRadius: 16,
            overflow: "hidden",
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
            boxShadow: "0px 10px 24px rgba(0, 0, 0, 0.18)",
            elevation: 10,
          }}
        >
          <View className="p-6 items-center">
            <Text className="text-xl font-bold text-text-main-light dark:text-text-main-dark text-center mb-2">
              {title}
            </Text>
            {message && (
              <Text className="text-base text-text-secondary-light dark:text-text-secondary-dark text-center leading-6">
                {message}
              </Text>
            )}
          </View>

          <View className={`border-t border-border-input-light dark:border-border-input-dark ${displayButtons.length > 2 ? "flex-col" : "flex-row"}`}>
            {displayButtons.map((btn, index) => {
              const isDestructive = btn.style === "destructive";
              const isCancel = btn.style === "cancel";

              return (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  onPress={() => {
                    if (btn.onPress) btn.onPress();
                    onDismiss();
                  }}
                  style={{ minHeight: 48 }}
                  className={`flex-1 p-4 items-center justify-center border-l border-border-input-light dark:border-border-input-dark first:border-l-0 active:bg-surface-input-light dark:active:bg-slate-800 ${
                    displayButtons.length > 2 ? "border-l-0 border-b last:border-b-0" : ""
                  }`}
                >
                  <Text
                    className={`text-base font-semibold ${
                      isDestructive
                        ? "text-red-600 dark:text-red-400"
                        : isCancel
                          ? "text-text-secondary-light dark:text-text-secondary-dark"
                          : "text-primary"
                    }`}
                  >
                    {btn.text || "OK"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};
