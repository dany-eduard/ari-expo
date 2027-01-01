import { useSession } from "@/components/ctx";
import { Icon, type IconName } from "@/components/ui/icon";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const NAV_ITEMS: { href: string; label: string; icon: IconName; match: (pathname: string) => boolean }[] = [
  { href: "/", label: "Inicio", icon: "home", match: (p) => p === "/" || p === "/index" },
  { href: "/people", label: "Personas", icon: "person", match: (p) => p.startsWith("/people") },
  { href: "/teams", label: "Grupos", icon: "groups", match: (p) => p.startsWith("/teams") },
  { href: "/settings", label: "Ajustes", icon: "settings", match: (p) => p.startsWith("/settings") },
];

/** Navegación lateral para desktop (>= 1024): reemplaza la tab bar inferior en pantallas anchas. */
export function AppSidebar() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useSession();

  const initials = `${user?.first_name?.charAt(0) ?? ""}${user?.last_name?.charAt(0) ?? ""}`.toUpperCase() || "ARI";
  const roleLabel = user?.roles?.length ? user.roles.join(", ") : "Usuario";

  return (
    <View
      style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}
      className="w-60 bg-card-light dark:bg-card-dark border-r border-border-input-light dark:border-border-input-dark px-3"
    >
      <View className="flex-row items-center gap-2.5 px-2 pb-4">
        <View className="w-9 h-9 rounded-xl bg-primary items-center justify-center">
          <Text className="text-white font-bold text-lg">A</Text>
        </View>
        <View>
          <Text className="text-lg font-bold text-text-main-light dark:text-text-main-dark leading-tight">ARI</Text>
          <Text className="text-[10px] uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark">
            Gestión de congregación
          </Text>
        </View>
      </View>

      <View className="bg-background-light dark:bg-background-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-3 py-2 mb-4">
        <Text className="text-[10px] uppercase tracking-wider text-text-muted-light dark:text-text-muted-dark">
          Congregación
        </Text>
        <Text numberOfLines={1} className="text-sm font-medium text-text-main-light dark:text-text-main-dark mt-0.5">
          {user?.congregation || "—"}
        </Text>
      </View>

      <Text className="text-[10px] font-bold uppercase tracking-widest text-text-muted-light dark:text-text-muted-dark px-2 mb-2">
        Espacio de trabajo
      </Text>

      <View className="gap-1">
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          return (
            <Pressable
              key={item.href}
              onPress={() => router.replace(item.href as any)}
              accessibilityRole="link"
              accessibilityState={{ selected: active }}
              className={`flex-row items-center gap-2.5 h-11 px-3 rounded-xl ${
                active
                  ? "bg-primary/10"
                  : "active:bg-slate-100 dark:active:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon name={item.icon} size={21} tone={active ? "primary" : "secondary"} decorative />
              <Text
                className={`text-sm ${
                  active
                    ? "text-primary font-semibold"
                    : "text-text-secondary-light dark:text-text-secondary-dark font-medium"
                }`}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="flex-1" />

      <View className="border-t border-border-input-light dark:border-border-input-dark pt-3 flex-row items-center gap-2.5 px-1">
        <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center">
          <Text className="text-xs font-bold text-primary">{initials}</Text>
        </View>
        <View className="flex-1 min-w-0">
          <Text numberOfLines={1} className="text-sm font-medium text-text-main-light dark:text-text-main-dark">
            {user?.first_name ? `${user.first_name} ${user.last_name ?? ""}`.trim() : "Usuario"}
          </Text>
          <Text numberOfLines={1} className="text-[11px] text-text-muted-light dark:text-text-muted-dark capitalize">
            {roleLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

