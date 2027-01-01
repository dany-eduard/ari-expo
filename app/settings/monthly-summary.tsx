import { useSession } from "@/components/ctx";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { AppHeader } from "@/components/ui/screen";
import { ErrorState, LoadingState } from "@/components/ui/state-view";
import { useResponsive } from "@/hooks/use-responsive";
import { reportService } from "@/services/report.service";
import { ReportCongregationHome } from "@/types/report.types";
import { getInitialPeriod } from "@/utils/date.utils";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

const MONTHS = [
  { label: "Enero", value: 1 },
  { label: "Febrero", value: 2 },
  { label: "Marzo", value: 3 },
  { label: "Abril", value: 4 },
  { label: "Mayo", value: 5 },
  { label: "Junio", value: 6 },
  { label: "Julio", value: 7 },
  { label: "Agosto", value: 8 },
  { label: "Septiembre", value: 9 },
  { label: "Octubre", value: 10 },
  { label: "Noviembre", value: 11 },
  { label: "Diciembre", value: 12 },
];

export default function MonthlySummaryScreen() {
  const { user } = useSession();
  const { isMobile } = useResponsive();

  const initialPeriod = getInitialPeriod();
  const [selectedMonth, setSelectedMonth] = useState(initialPeriod.month - 1);
  const [selectedYear, setSelectedYear] = useState(initialPeriod.year);
  const [homeData, setHomeData] = useState<ReportCongregationHome | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const years = Array.from({ length: 2 }, (_, i) => new Date().getFullYear() - 1 + i);

  const fetchSummary = useCallback(async () => {
    if (!user?.congregation_id) return;
    try {
      setIsLoading(true);
      setHasError(false);
      const data = await reportService.getReportCongregationHome({
        congregation_id: user.congregation_id,
        year: selectedYear,
        month: selectedMonth,
      });
      setHomeData(data);
    } catch (error) {
      console.error("Error fetching monthly summary:", error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.congregation_id, selectedMonth, selectedYear]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const getPercentage = () => {
    if (!homeData || homeData.expected_reports === 0) return 0;
    return Math.min(100, Math.max(0, (homeData.registered_reports / homeData.expected_reports) * 100));
  };

  const getMonthName = (month: number) => {
    return MONTHS.find((m) => m.value === month)?.label || "";
  };

  const filterChipClass = (active: boolean) =>
    `min-h-[44px] px-4 rounded-xl border items-center justify-center ${
      active
        ? "bg-primary border-primary"
        : "bg-card-light dark:bg-card-dark border-border-input-light dark:border-border-input-dark active:bg-surface-input-light dark:active:bg-slate-800"
    }`;

  const renderMonthChips = () =>
    MONTHS.map((m) => {
      const active = selectedMonth === m.value;
      return (
        <TouchableOpacity
          key={m.value}
          onPress={() => setSelectedMonth(m.value)}
          accessibilityRole="button"
          accessibilityState={{ selected: active }}
          className={filterChipClass(active)}
        >
          <Text
            className={`text-sm font-semibold ${
              active ? "text-white" : "text-text-secondary-light dark:text-text-secondary-dark"
            }`}
          >
            {m.label}
          </Text>
        </TouchableOpacity>
      );
    });

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <AppHeader widthClass="max-w-3xl" title="Resumen mensual" onBack={() => router.back()} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-3xl mx-auto w-full px-4 pt-4 gap-5">
          {/* Filtros */}
          <Card className="p-4 gap-4">
            <View className="gap-2">
              <Text className="text-[11px] font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider ml-1">
                Mes
              </Text>
              {isMobile ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">{renderMonthChips()}</View>
                </ScrollView>
              ) : (
                <View className="flex-row flex-wrap gap-2">{renderMonthChips()}</View>
              )}
            </View>
            <View className="gap-2">
              <Text className="text-[11px] font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider ml-1">
                Año
              </Text>
              <View className="flex-row gap-2">
                {years.map((y) => {
                  const active = selectedYear === y;
                  return (
                    <TouchableOpacity
                      key={y}
                      onPress={() => setSelectedYear(y)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      className={`${filterChipClass(active)} flex-1`}
                    >
                      <Text
                        className={`text-sm font-semibold ${active ? "text-white" : "text-text-secondary-light dark:text-text-secondary-dark"}`}
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        {y}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </Card>

          {isLoading ? (
            <LoadingState />
          ) : hasError ? (
            <ErrorState
              title="No se pudo cargar el resumen mensual"
              description="Revisa tu conexión e inténtalo de nuevo."
              onRetry={fetchSummary}
            />
          ) : (
            <>
              {/* Hero */}
              <View className="overflow-hidden rounded-2xl bg-primary p-5 relative">
                <View className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full" />
                <View className="absolute bottom-0 left-0 -ml-12 -mb-12 w-48 h-48 bg-white/10 rounded-full" />
                <View className="z-10">
                  <Text className="text-blue-100 text-[11px] font-bold uppercase tracking-widest mb-1">
                    Resumen de {getMonthName(selectedMonth)} {selectedYear}
                  </Text>
                  <View className="flex-row items-baseline mb-3 flex-wrap">
                    <Text className="text-white text-4xl font-bold">
                      {homeData?.registered_reports ?? 0} de {homeData?.expected_reports ?? 0}
                    </Text>
                    <Text className="text-blue-100 ml-2 text-base font-medium">informes</Text>
                  </View>

                  <View className="gap-1.5">
                    <View className="flex-row justify-between items-center">
                      <Text className="text-[11px] text-blue-100 font-bold uppercase tracking-wider">
                        Progreso del registro
                      </Text>
                      <Text className="text-xs text-white font-bold">{getPercentage().toFixed(0)}%</Text>
                    </View>
                    <View className="h-2.5 w-full bg-white/25 rounded-full overflow-hidden">
                      <View className="h-full bg-white rounded-full" style={{ width: `${getPercentage()}%` }} />
                    </View>
                  </View>
                </View>
              </View>

              {/* Resumen de predicación */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-text-main-light dark:text-text-main-dark">
                  Resumen de predicación
                </Text>
                <View style={{ flexDirection: isMobile ? "column" : "row", gap: 10 }}>
                  <Card className="flex-1 p-4">
                    <View className="flex-row items-center gap-2 mb-2.5">
                      <View className="p-1.5 bg-primary/10 rounded-lg">
                        <Icon name="description" size={18} tone="primary" decorative />
                      </View>
                      <Text className="text-sm font-bold text-text-main-light dark:text-text-main-dark">
                        Publicadores
                      </Text>
                    </View>
                    <View className="gap-1">
                      <View className="flex-row justify-between items-center py-1">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Informes</Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.publishers?.reports || 0}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                          Cursos bíblicos
                        </Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.publishers?.bible_courses || 0}
                        </Text>
                      </View>
                    </View>
                  </Card>

                  <Card className="flex-1 p-4">
                    <View className="flex-row items-center gap-2 mb-2.5">
                      <View className="p-1.5 bg-amber-50 dark:bg-amber-900/30 rounded-lg">
                        <Icon name="schedule" size={18} tone="warning" decorative />
                      </View>
                      <Text className="text-sm font-bold text-text-main-light dark:text-text-main-dark">Auxiliares</Text>
                    </View>
                    <View className="gap-1">
                      <View className="flex-row justify-between items-center py-1">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Informes</Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.auxiliary_pioneers?.reports || 0}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Horas</Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.auxiliary_pioneers?.hours || 0}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                          Cursos bíblicos
                        </Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.auxiliary_pioneers?.bible_courses || 0}
                        </Text>
                      </View>
                    </View>
                  </Card>

                  <Card className="flex-1 p-4">
                    <View className="flex-row items-center gap-2 mb-2.5">
                      <View className="p-1.5 bg-green-100 dark:bg-green-900/30 rounded-lg">
                        <Icon name="verified" size={18} tone="success" decorative />
                      </View>
                      <Text className="text-sm font-bold text-text-main-light dark:text-text-main-dark">Regulares</Text>
                    </View>
                    <View className="gap-1">
                      <View className="flex-row justify-between items-center py-1">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Informes</Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.regular_pioneers?.reports || 0}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Horas</Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.regular_pioneers?.hours || 0}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                          Cursos bíblicos
                        </Text>
                        <Text
                          className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {homeData?.summary?.regular_pioneers?.bible_courses || 0}
                        </Text>
                      </View>
                    </View>
                  </Card>
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
