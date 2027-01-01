import { View } from "react-native";
import { useResponsive } from "@/hooks/use-responsive";
import { Skeleton, SkeletonCircle } from "./skeleton";

export function HomePageSkeleton() {
  const { isMobile, isDesktop } = useResponsive();

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border-input-light dark:border-border-input-dark">
        <View className="gap-1">
          <Skeleton width={72} height={24} borderRadius={4} />
          <Skeleton width={140} height={14} borderRadius={4} />
        </View>
        {isDesktop && (
          <View className="flex-row gap-2">
            <Skeleton width={150} height={44} borderRadius={12} />
            <Skeleton width={140} height={44} borderRadius={12} />
          </View>
        )}
      </View>

      <View className="w-full max-w-7xl mx-auto px-4 lg:px-6 pt-4 flex-1">
        {/* Perfil */}
        <View className="flex-row items-center gap-3 pb-4">
          <SkeletonCircle size={48} />
          <View className="flex-1 gap-2">
            <Skeleton width="45%" height={26} borderRadius={4} />
            <Skeleton width="35%" height={16} borderRadius={4} />
          </View>
        </View>

        <View style={{ flexDirection: isDesktop ? "row" : "column", gap: 20 }}>
          <View className="flex-1 gap-4">
            {/* Hero */}
            <View className="overflow-hidden rounded-2xl bg-primary p-5 gap-3">
              <Skeleton width="55%" height={12} borderRadius={4} />
              <Skeleton width="45%" height={38} borderRadius={6} />
              <Skeleton width="100%" height={10} borderRadius={5} />
              <Skeleton width="100%" height={44} borderRadius={10} />
              <View className="flex-row gap-1">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Skeleton key={i} width="7%" height={36} borderRadius={8} />
                ))}
              </View>
              {!isDesktop && <Skeleton width="100%" height={44} borderRadius={12} />}
            </View>

            {!isDesktop && (
              <View className="flex-row gap-3">
                <Skeleton width="48%" height={44} borderRadius={12} />
                <Skeleton width="48%" height={44} borderRadius={12} />
              </View>
            )}

            {/* Stats */}
            <View className="flex-row flex-wrap gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} width={isMobile ? "48%" : "23%"} height={72} borderRadius={16} />
              ))}
            </View>

            {/* Resumen predicación */}
            <Skeleton width={170} height={22} borderRadius={4} />
            <View style={{ flexDirection: isMobile ? "column" : "row", gap: 10 }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} width={isMobile ? "100%" : "31%"} height={120} borderRadius={16} />
              ))}
            </View>
          </View>

          {/* Actividad */}
          <View style={{ width: isDesktop ? 320 : "100%" }}>
            <Skeleton width="100%" height={260} borderRadius={16} />
          </View>
        </View>
      </View>
    </View>
  );
}
