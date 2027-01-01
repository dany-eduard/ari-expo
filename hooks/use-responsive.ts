import { useWindowDimensions } from "react-native";

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

/**
 * Breakpoints compartidos para mobile / tablet / desktop.
 * Reemplaza comprobaciones ad-hoc de `width < 360/560/640`.
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isMobile = width < BREAKPOINTS.sm;
  const isTablet = width >= BREAKPOINTS.sm && width < BREAKPOINTS.lg;
  const isDesktop = width >= BREAKPOINTS.lg;
  const isLargeDesktop = width >= BREAKPOINTS.xl;
  const numColumns = isDesktop ? 3 : width >= BREAKPOINTS.sm ? 2 : 1;

  return { width, height, isMobile, isTablet, isDesktop, isLargeDesktop, numColumns };
}
