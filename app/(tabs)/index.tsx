import { ShowAlert } from "@/components/alert";
import { useSession } from "@/components/ctx";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { HomePageSkeleton } from "@/components/ui/home-page-skeleton";
import { ServiceYearStrip,  type ServiceMonth, type ServiceMonthState } from "@/components/ui/service-year-strip";
import { ErrorState } from "@/components/ui/state-view";
import { useResponsive } from "@/hooks/use-responsive";
import { LogAction, logActionsService } from "@/services/log-actions.service";
import { reportService, ZipProgress } from "@/services/report.service";
import { ReportCongregationHome } from "@/types/report.types";
import { day, getInitialPeriod, getServiceYear, getServiceYearMonths } from "@/utils/date.utils";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SHORT_MONTHS = ["Sep", "Oct", "Nov", "Dic", "Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago"];
const COMPACT_MONTHS = ["Se", "Oc", "No", "Di", "En", "Fe", "Mr", "Ab", "My", "Jn", "Jl", "Ag"];

export default function HomeScreen() {
  const { month, year } = getInitialPeriod();
  const serviceYear = getServiceYear(month, year);
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const { isMobile, isDesktop } = useResponsive();
  const [homeData, setHomeData] = useState<ReportCongregationHome | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<ZipProgress | null>(null);
  const [logs, setLogs] = useState<LogAction[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  const fetchReportCongregationHome = useCallback(async () => {
    try {
      setHasError(false);
      setIsLoading(true);
      if (!user?.congregation_id) return;
      const response = await reportService.getReportCongregationHome({
        congregation_id: user.congregation_id,
        year,
        month,
      });
      setHomeData(response);
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.congregation_id, month, year]);

  const fetchLogs = useCallback(async () => {
    try {
      setIsLoadingLogs(true);
      if (!user?.congregation_id) return;
      const response = await logActionsService.findAll({ congregation_id: user.congregation_id, limit: 5 });
      setLogs(response.data);
    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setIsLoadingLogs(false);
    }
  }, [user?.congregation_id]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await Promise.allSettled([fetchReportCongregationHome(), fetchLogs()]);
    setIsRefreshing(false);
  }, [fetchReportCongregationHome, fetchLogs]);

  const getMonthName = (monthNumber: number) => {
    return new Date(year, monthNumber - 1, 1)
      .toLocaleString("es-ES", { month: "long" })
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  const getMonthNameWithYear = (monthNumber: number) => {
    return new Date(year, monthNumber - 1, 1)
      .toLocaleString("es-ES", { month: "long", year: "numeric" })
      .replace(/^\w/, (c) => c.toUpperCase());
  };

  const renderMessageGoal = () => {
    if (!homeData) return null;

    if (homeData.registered_reports === 0 && day >= 1 && day <= 20) {
      return (
        <Text className="text-white text-sm font-medium leading-5">
          No has registrado ningún informe este mes. ¡No lo dejes para después!
        </Text>
      );
    }

    if (homeData.registered_reports < homeData.expected_reports && day >= 21 && day <= 31) {
      return (
        <Text className="text-white text-sm font-medium leading-5">
          El mes de {getMonthName(month)} ha finalizado y no se han registrado todos los informes.
        </Text>
      );
    }

    if (homeData.registered_reports > 0 && homeData.registered_reports < homeData.expected_reports) {
      return (
        <Text className="text-white text-sm font-medium leading-5">
          Has registrado {homeData?.registered_reports} informes de {homeData?.expected_reports} del mes de{" "}
          {getMonthName(month)}. ¡Solo faltan {homeData?.expected_reports - homeData?.registered_reports} informes para
          tu meta!
        </Text>
      );
    }

    return (
      <Text className="text-white text-sm font-medium leading-5">
        ¡Qué bien! Todos los informes de {getMonthName(month)} han sido registrados.
      </Text>
    );
  };

  const getPercentage = () => {
    if (!homeData || !homeData.expected_reports) return 0;
    return Math.min(100, Math.max(0, (homeData.registered_reports / homeData.expected_reports) * 100));
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "ahora";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 172800) return "Ayer";
    return date.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  };

  const getLogActionDescription = (log: LogAction) => {
    const actionMap: Record<string, string> = {
      CREATE: "Agregó",
      UPDATE: "Actualizó",
      DELETE: "Eliminó",
    };

    if (log.entity === "PublisherReport") {
      if (log.action === "CREATE") {
        const monthName = new Date(2000, (log.after?.month || 1) - 1).toLocaleString("es-ES", { month: "long" });
        return `Registró el informe de ${monthName} de ${log.person_name || "alguien"}`;
      }
      return `${actionMap[log.action] || "Modificó"} un informe`;
    }

    let entityName = "";
    if (log.entity === "Team") {
      entityName = `el grupo "${log.after?.name || log.before?.name || "Sin nombre"}"`;
    } else if (log.entity === "Person") {
      const p = log.after || log.before;
      entityName = `a ${p ? `${p.first_name} ${p.last_name}` : "una persona"}`;
    }

    return `${actionMap[log.action] || "Realizó una acción"} ${entityName}`;
  };

  const getLogIcon = (entity: string, action: string) => {
    if (entity === "PublisherReport") return "description" as const;
    if (entity === "Team") return "groups" as const;
    if (entity === "Person") return action === "CREATE" ? ("person-add" as const) : ("person" as const);
    return "history" as const;
  };

  const handleDownloadReport = async () => {
    if (!user?.congregation_id) return;
    setIsDownloading(true);
    setDownloadProgress(null);

    try {
      await reportService.downloadCongregationPublishersServiceYearZip({
        congregation_id: user.congregation_id,
        service_year: serviceYear,
        onProgress: (progress) => {
          setDownloadProgress(progress);
        },
      });
    } catch (error) {
      console.error("Error downloading report:", error);
      ShowAlert("Error", "No se pudo descargar el archivo.");
    } finally {
      setIsDownloading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReportCongregationHome();
      fetchLogs();
    }, [fetchReportCongregationHome, fetchLogs]),
  );

  const missingReports = useMemo(() => {
    if (!homeData) return 0;
    if (typeof homeData.missing_reports === "number") return homeData.missing_reports;
    return Math.max(0, homeData.expected_reports - homeData.registered_reports);
  }, [homeData]);

  // Estados visuales derivados de los datos existentes (sin nuevas consultas ni reglas de negocio).
  const serviceMonths = useMemo<ServiceMonth[]>(() => {
    const ordered = getServiceYearMonths(serviceYear);
    const currentKey = year * 12 + month;
    return ordered.map(({ month: m, year: y }, index) => {
      const key = y * 12 + m;
      let state: ServiceMonthState = "past";
      if (key === currentKey) state = "current";
      else if (key > currentKey) state = "future";
      return {
        key: `${y}-${m}`,
        shortLabel: SHORT_MONTHS[index],
        compactLabel: COMPACT_MONTHS[index],
        state,
        caption:
          key === currentKey && homeData
            ? `${homeData.registered_reports}/${homeData.expected_reports}`
            : undefined,
        accessibilityLabel:
          key === currentKey
            ? `en curso, ${homeData?.registered_reports ?? 0} de ${homeData?.expected_reports ?? 0} informes`
            : state === "future"
              ? "mes futuro"
              : "mes anterior",
      };
    });
  }, [serviceYear, year, month, homeData]);

  const pendingLabel = missingReports > 0 ? `${missingReports} pendientes` : "Al día";

  if (isLoading && !homeData) {
    return <HomePageSkeleton />;
  }

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <View
        style={{ paddingTop: insets.top + (isMobile ? 6 : 10) }}
        className="bg-background-light dark:bg-background-dark border-b border-border-input-light dark:border-border-input-dark"
      >
        <View className="w-full max-w-7xl mx-auto px-4 lg:px-6 flex-row items-center justify-between py-2 gap-3">
          <View className="flex-1 min-w-0">
            <Text className="text-2xl font-bold tracking-tight text-text-main-light dark:text-text-main-dark">
              Inicio
            </Text>
            <Text numberOfLines={1} className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
              Congregación {user?.congregation || ""}
            </Text>
          </View>
          {isDesktop && (
            <View className="flex-row items-center gap-2">
              <Button
                label="Descargar tarjetas"
                variant="secondary"
                size="sm"
                icon={<Icon name="download" size={18} tone="secondary" decorative />}
                onPress={handleDownloadReport}
                disabled={isDownloading}
                loading={isDownloading && !downloadProgress}
              />
              <Button
                label="Registrar informe"
                size="sm"
                icon={<Icon name="post-add" size={18} tone="inverse" decorative />}
                onPress={() => router.push("/people/0/reports/new")}
              />
            </View>
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={["#2563eb"]} tintColor="#2563eb" />
        }
      >
        <View className="w-full max-w-7xl mx-auto px-4 lg:px-6 pt-4">
          {hasError && !homeData ? (
            <ErrorState
              title="No se pudo cargar el resumen de la congregación"
              description="Revisa tu conexión e inténtalo de nuevo."
              onRetry={fetchReportCongregationHome}
            />
          ) : (
            <>
              {/* Perfil */}
              <View className="flex-row items-center gap-3 pb-4">
                <View className="h-12 w-12 rounded-full border border-border-input-light dark:border-border-input-dark items-center justify-center bg-surface-input-light dark:bg-surface-input-dark">
                  <Icon name="person" size={28} tone="secondary" decorative />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-2xl font-bold tracking-tight text-text-main-light dark:text-text-main-dark">
                    Hola, {user?.first_name}
                  </Text>
                  <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                    {`${new Date().getDate()} de ${new Date()
                      .toLocaleString("es-ES", { month: "long" })
                      .replace(/^\w/, (c) => c.toUpperCase())}, ${new Date().getFullYear()}`}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: isDesktop ? "row" : "column", gap: 20 }}>
                <View className="flex-1 min-w-0 gap-4">
                  {/* Resumen del mes + tira del año de servicio */}
                  <View className="overflow-hidden rounded-2xl bg-primary p-5 lg:p-6 relative">
                    <View className="absolute top-0 right-0 -mr-8 -mt-8 w-36 h-36 bg-white/10 rounded-full" />
                    <View className="absolute bottom-0 left-0 -ml-12 -mb-12 w-52 h-52 bg-white/10 rounded-full" />

                    <View className="z-10 gap-4">
                      <View className="flex-row justify-between items-start gap-3">
                        <View className="flex-1 min-w-0">
                          <Text className="text-white/80 text-[11px] font-bold uppercase tracking-widest">
                            Resumen del mes de {getMonthNameWithYear(month)}
                          </Text>
                          <View className="flex-row items-baseline flex-wrap mt-1">
                            <Text className="text-white text-4xl font-bold">
                              {homeData?.registered_reports ?? 0} de {homeData?.expected_reports ?? 0}
                            </Text>
                            <Text className="text-blue-100 ml-2 text-base font-medium">informes</Text>
                          </View>
                        </View>
                        <View className="bg-white/20 px-3 py-1.5 rounded-full border border-white/20">
                          <Text className="text-white text-xs font-bold">{pendingLabel}</Text>
                        </View>
                      </View>

                      {renderMessageGoal()}

                      <View className="gap-1.5">
                        <View className="flex-row justify-between items-center">
                          <Text className="text-[11px] text-blue-100 font-bold uppercase tracking-wider">Progreso</Text>
                          <Text className="text-xs text-white font-bold">{getPercentage().toFixed(0)}%</Text>
                        </View>
                        <View className="h-2.5 w-full bg-white/25 rounded-full overflow-hidden">
                          <View className="h-full bg-white rounded-full" style={{ width: `${getPercentage()}%` }} />
                        </View>
                      </View>

                      <ServiceYearStrip
                        months={serviceMonths}
                        tone="onPrimary"
                        title={`Año de servicio · Sep ${serviceYear - 1} — Ago ${serviceYear}`}
                      />

                      {isDownloading ? (
                        <View className="w-full rounded-xl bg-white/15 border border-white/20 p-3 gap-2">
                          <View className="flex-row items-center justify-between gap-2">
                            <Text numberOfLines={1} className="flex-1 text-white text-xs font-medium">
                              {downloadProgress?.currentFile ?? "Preparando descarga…"}
                            </Text>
                            {downloadProgress ? (
                              <Text className="text-white text-xs font-bold">{downloadProgress.percent}%</Text>
                            ) : (
                              <ActivityIndicator size="small" color="#ffffff" />
                            )}
                          </View>
                          <View className="h-1.5 w-full bg-white/25 rounded-full overflow-hidden">
                            <View
                              className="h-full bg-white rounded-full"
                              style={{ width: `${downloadProgress?.percent ?? 0}%` }}
                            />
                          </View>
                        </View>
                      ) : isMobile ? (
                        <Button
                          label="Descargar tarjetas"
                          variant="secondary"
                          size="md"
                          fullWidth
                          icon={<Icon name="download" size={18} tone="secondary" decorative />}
                          onPress={handleDownloadReport}
                          disabled={isDownloading}
                        />
                      ) : null}
                    </View>
                  </View>

                  {/* Acciones rápidas mobile */}
                  {!isDesktop && (
                    <View className="flex-row gap-3">
                      <Button
                        label="Registrar informe"
                        size="md"
                        className="flex-1 px-3"
                        onPress={() => router.push("/people/0/reports/new")}
                      />
                      <Button
                        label="Nueva persona"
                        variant="secondary"
                        size="md"
                        className="flex-1 px-3"
                        onPress={() => router.push("/people/new")}
                      />
                    </View>
                  )}

                  {/* Stats */}
                  <View className="flex-row flex-wrap gap-2">
                    <Card padded={false} className={`p-3 ${isMobile ? "w-[48.5%]" : "flex-1"}`}>
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="p-2 bg-primary/10 rounded-lg">
                          <Icon name="groups" size={20} tone="primary" decorative />
                        </View>
                        <View className="items-end">
                          <Text className="text-xl font-bold text-text-main-light dark:text-text-main-dark">
                            {homeData?.total_teams ?? 0}
                          </Text>
                          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-[11px] font-medium">
                            Grupos
                          </Text>
                        </View>
                      </View>
                    </Card>
                    <Card padded={false} className={`p-3 ${isMobile ? "w-[48.5%]" : "flex-1"}`}>
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          <Icon name="people" size={20} tone="secondary" decorative />
                        </View>
                        <View className="items-end">
                          <Text className="text-xl font-bold text-text-main-light dark:text-text-main-dark">
                            {homeData?.total_people ?? 0}
                          </Text>
                          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-[11px] font-medium">
                            Personas
                          </Text>
                        </View>
                      </View>
                    </Card>
                    <Card padded={false} className={`p-3 ${isMobile ? "w-[48.5%]" : "flex-1"}`}>
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="p-2 bg-green-100 dark:bg-green-500/10 rounded-lg">
                          <Icon name="checklist" size={20} tone="success" decorative />
                        </View>
                        <View className="items-end">
                          <Text className="text-xl font-bold text-text-main-light dark:text-text-main-dark">
                            {homeData?.total_active_people ?? 0}
                          </Text>
                          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-[11px] font-medium">
                            Activos
                          </Text>
                        </View>
                      </View>
                    </Card>
                    <Card padded={false} className={`p-3 ${isMobile ? "w-[48.5%]" : "flex-1"}`}>
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
                          <Icon name="pending-actions" size={20} tone="warning" decorative />
                        </View>
                        <View className="items-end">
                          <Text className="text-xl font-bold text-amber-600 dark:text-amber-400">{missingReports}</Text>
                          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-[11px] font-medium">
                            Sin informe
                          </Text>
                        </View>
                      </View>
                    </Card>
                  </View>

                  {/* Resumen de predicación */}
                  <View className="gap-3 pt-1">
                    <Text className="text-lg font-bold text-text-main-light dark:text-text-main-dark">
                      Resumen de predicación
                    </Text>
                    <View style={{ flexDirection: isMobile ? "column" : "row", gap: 10 }}>
                      {[
                        {
                          key: "publishers",
                          label: "Publicadores",
                          tone: "primary" as const,
                          rows: [
                            { label: "Informes", value: homeData?.summary?.publishers?.reports ?? 0 },
                            { label: "Cursos bíblicos", value: homeData?.summary?.publishers?.bible_courses ?? 0 },
                          ],
                        },
                        {
                          key: "auxiliary",
                          label: "Auxiliares",
                          tone: "warning" as const,
                          rows: [
                            { label: "Informes", value: homeData?.summary?.auxiliary_pioneers?.reports ?? 0 },
                            { label: "Horas", value: homeData?.summary?.auxiliary_pioneers?.hours ?? 0 },
                            { label: "Cursos bíblicos", value: homeData?.summary?.auxiliary_pioneers?.bible_courses ?? 0 },
                          ],
                        },
                        {
                          key: "regular",
                          label: "Regulares",
                          tone: "success" as const,
                          rows: [
                            { label: "Informes", value: homeData?.summary?.regular_pioneers?.reports ?? 0 },
                            { label: "Horas", value: homeData?.summary?.regular_pioneers?.hours ?? 0 },
                            { label: "Cursos bíblicos", value: homeData?.summary?.regular_pioneers?.bible_courses ?? 0 },
                          ],
                        },
                      ].map((item) => (
                        <Card key={item.key} className="flex-1 p-4">
                          <View className="flex-row items-center gap-2 mb-2.5">
                            <Icon
                              name={item.key === "regular" ? "verified" : item.key === "auxiliary" ? "schedule" : "description"}
                              size={18}
                              tone={item.tone}
                              decorative
                            />
                            <Text className="text-sm font-bold text-text-main-light dark:text-text-main-dark">
                              {item.label}
                            </Text>
                          </View>
                          <View>
                            {item.rows.map((row) => (
                              <View
                                key={row.label}
                                className="flex-row justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800 first:border-t-0"
                              >
                                <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                                  {row.label}
                                </Text>
                                <Text
                                  style={{ fontVariant: ["tabular-nums"] }}
                                  className="text-sm font-bold text-text-main-light dark:text-text-main-dark"
                                >
                                  {row.value}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </Card>
                      ))}
                    </View>
                  </View>
                </View>

                {/* Actividad reciente */}
                <View style={isDesktop ? { width: 320 } : { width: "100%" }}>
                  <Card padded={false} className="overflow-hidden">
                    <View className="px-4 py-3 flex-row items-center justify-between">
                      <Text className="text-base font-bold text-text-main-light dark:text-text-main-dark">
                        Actividad reciente
                      </Text>
                      <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Últimos 5</Text>
                    </View>
                    {isLoadingLogs ? (
                      <View className="py-6 items-center">
                        <ActivityIndicator size="small" color="#2563eb" />
                      </View>
                    ) : logs.length === 0 ? (
                      <Text className="text-text-secondary-light dark:text-text-secondary-dark text-sm text-center py-6 px-4">
                        No hay actividad reciente
                      </Text>
                    ) : (
                      logs.map((log, index) => (
                        <View
                          key={log.id}
                          className={`flex-row items-center gap-3 px-4 py-3 border-t border-slate-100 dark:border-slate-800 ${
                            index === logs.length - 1 ? "" : ""
                          }`}
                        >
                          <View className="p-2 bg-primary/10 rounded-lg">
                            <Icon name={getLogIcon(log.entity, log.action)} size={18} tone="primary" decorative />
                          </View>
                          <View className="flex-1 min-w-0">
                            <Text
                              className="text-sm font-semibold text-text-main-light dark:text-text-main-dark"
                              numberOfLines={1}
                            >
                              {log.user.first_name} {log.user.last_name}
                            </Text>
                            <Text
                              className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5"
                              numberOfLines={2}
                            >
                              {getLogActionDescription(log)}
                            </Text>
                          </View>
                          <Text className="text-[11px] text-text-muted-light dark:text-text-muted-dark">
                            {getTimeAgo(log.createdAt)}
                          </Text>
                        </View>
                      ))
                    )}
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
