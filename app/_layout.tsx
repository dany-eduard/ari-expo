import { navigationState } from "@/services/navigation.state";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, usePathname, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo } from "react";
import "react-native-reanimated";
import "../global.css";

import { SessionProvider, useSession } from "@/components/ctx";
import { AlertProvider } from "@/components/providers/AlertProvider";
import { getThemeColors, type ThemeScheme } from "@/hooks/use-theme-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useUpdateAlert } from "@/hooks/useUpdateAlert";

export const unstable_settings = {
  anchor: "(tabs)",
};

function RootLayoutNav() {
  useUpdateAlert();

  const colorScheme = useColorScheme();
  const { session, isLoading } = useSession();
  const segments = useSegments();
  const router = useRouter();
  const pathname = usePathname();
  // Update state synchronously during render so it's available to child components' effects immediately.
  // Parent useEffects run AFTER child useEffects, which caused the stale state issue.
  navigationState.setPath(pathname);

  useEffect(() => {
    if (isLoading) return;

    const inSignIn = segments[1] === "sign-in";
    const inSignUp = segments[1] === "sign-up";

    if (!session && !inSignIn && !inSignUp) {
      // Redirect to the sign-in page.
      router.replace("/auth/sign-in");
    } else if (session && inSignIn) {
      // Redirect away from the sign-in page.
      router.replace("/");
    }
  }, [session, isLoading, segments, router]);

  const navigationTheme = useMemo(() => {
    const scheme: ThemeScheme = colorScheme === "dark" ? "dark" : "light";
    const colors = getThemeColors(scheme);
    const base = scheme === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.card,
        text: colors.text,
        border: colors.border,
        notification: colors.primary,
      },
    };
  }, [colorScheme]);

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          animation: "slide_from_right",
          animationDuration: 220,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/sign-in" options={{ headerShown: false, animation: "fade", animationDuration: 200 }} />
        <Stack.Screen name="auth/sign-up" options={{ headerShown: false, animation: "fade", animationDuration: 200 }} />
        <Stack.Screen name="teams" options={{ headerShown: false }} />
        <Stack.Screen name="people" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <AlertProvider>
        <RootLayoutNav />
      </AlertProvider>
    </SessionProvider>
  );
}
