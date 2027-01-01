import { HapticTab } from "@/components/haptic-tab";
import { AppSidebar } from "@/components/ui/app-sidebar";
import { Icon } from "@/components/ui/icon";
import { useResponsive } from "@/hooks/use-responsive";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Slot, Tabs } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function TabLayout() {
  const colors = useThemeColors();
  const { isDesktop } = useResponsive();

  // Desktop: navegación lateral con las mismas rutas (sin cambiar la lógica de navegación).
  if (isDesktop) {
    return (
      <View className="flex-1 flex-row bg-background-light dark:bg-background-dark">
        <AppSidebar />
        <View className="flex-1 min-w-0">
          <Slot />
        </View>
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.icon,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          animation: "fade",
          tabBarAccessibilityLabel: "Inicio",
          tabBarIcon: ({ color }) => <Icon name="home" size={26} color={color} decorative />,
        }}
      />
      <Tabs.Screen
        name="teams"
        options={{
          title: "Grupos",
          animation: "fade",
          tabBarAccessibilityLabel: "Grupos",
          tabBarIcon: ({ color }) => <Icon name="groups" size={26} color={color} decorative />,
        }}
      />
      <Tabs.Screen
        name="people"
        options={{
          title: "Personas",
          animation: "fade",
          tabBarAccessibilityLabel: "Personas",
          tabBarIcon: ({ color }) => <Icon name="person" size={26} color={color} decorative />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Ajustes",
          animation: "fade",
          tabBarAccessibilityLabel: "Ajustes",
          tabBarIcon: ({ color }) => <Icon name="settings" size={26} color={color} decorative />,
        }}
      />
    </Tabs>
  );
}
