import React from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/use-responsive";
import { Icon } from "./icon";

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  headerRight?: React.ReactNode;
  showClose?: boolean;
}

/**
 * Contenedor modal responsive: bottom sheet en mobile, diálogo centrado en desktop/web.
 * Soporta cierre con Escape en web y respeta safe areas en mobile.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  className = "",
  contentClassName = "",
  headerRight,
  showClose = true,
}: BottomSheetProps) {
  const { isDesktop } = useResponsive();
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    if (!visible || Platform.OS !== "web") return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [visible, onClose]);

  return (
    <Modal visible={visible} transparent animationType={isDesktop ? "fade" : "slide"} onRequestClose={onClose} statusBarTranslucent>
      <View className={`flex-1 bg-black/50 ${isDesktop ? "items-center justify-center p-6" : "justify-end"}`}>
        <Pressable className="absolute inset-0" onPress={onClose} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <View
          accessibilityViewIsModal
          style={{ maxHeight: isDesktop ? "85%" : "90%" }}
          className={`w-full bg-background-light dark:bg-background-dark overflow-hidden ${
            isDesktop ? "max-w-lg rounded-2xl" : "rounded-t-3xl"
          } ${className}`}
        >
          {(title || showClose || headerRight) && (
            <View className="flex-row items-center justify-between px-5 py-3 border-b border-border-input-light dark:border-border-input-dark">
              <Text
                numberOfLines={1}
                className="flex-1 text-lg font-bold text-text-main-light dark:text-text-main-dark mr-2"
              >
                {title ?? ""}
              </Text>
              {headerRight}
              {showClose && (
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar"
                  hitSlop={8}
                  className="w-11 h-11 items-center justify-center rounded-full active:bg-slate-100 dark:active:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Icon name="close" size={22} tone="secondary" decorative />
                </Pressable>
              )}
            </View>
          )}
          <View
            className={`${contentClassName}`}
            style={!isDesktop ? { paddingBottom: Math.max(insets.bottom, 8) } : undefined}
          >
            {children}
          </View>
        </View>
      </View>
    </Modal>
  );
}

