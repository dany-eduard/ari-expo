import { ShowAlert } from "@/components/alert";
import { Badge, getPersonBadges } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { NoData } from "@/components/ui/no-data";
import { AppHeader } from "@/components/ui/screen";
import { ServiceYearStrip,  type ServiceMonth, type ServiceMonthState } from "@/components/ui/service-year-strip";
import { ErrorState, LoadingState } from "@/components/ui/state-view";
import { personService } from "@/services/person.service";
import { publisherReportService } from "@/services/publisher-report.service";
import { reportService } from "@/services/report.service";
import { Person } from "@/types/person.types";
import { PublisherReport } from "@/types/publisher-report.types";
import {
  currentMonth,
  getCurrentServiceYear,
  getInitialPeriod,
  getServiceYear,
  getServiceYearMonths,
  SERVICE_YEAR_MONTHS_ORDER,
} from "@/utils/date.utils";
import { Link, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const monthNames = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const shortMonthNames = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
const SHORT_SERVICE_MONTHS = ["Sep", "Oct", "Nov", "Dic", "Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago"];
const COMPACT_SERVICE_MONTHS = ["Se", "Oc", "No", "Di", "En", "Fe", "Mr", "Ab", "My", "Jn", "Jl", "Ag"];

const REPORT_DUE_DAY = 20;

// Active service year (the one currently running).
const CURRENT_SERVICE_YEAR = getCurrentServiceYear();

// Period whose report is currently due (a report can be entered until day 20 of the following month).
const { month: DUE_MONTH, year: DUE_YEAR } = getInitialPeriod(REPORT_DUE_DAY);
const DUE_PERIOD_KEY = DUE_YEAR * 12 + DUE_MONTH;

// Service year the due report belongs to. In September it is the previous service year (August report).
const INITIAL_SERVICE_YEAR = getServiceYear(DUE_MONTH, DUE_YEAR);

const canEditReport = (report: any): boolean => {
  const nowInner = new Date();
  const dayInner = nowInner.getDate();
  const monthInner = nowInner.getMonth() + 1;

  return (
    typeof report.id === "number" &&
    report.id > 0 &&
    report.id < Number.MAX_SAFE_INTEGER &&
    dayInner >= 1 &&
    dayInner <= 20 &&
    report.month === (monthInner === 1 ? 12 : monthInner - 1)
  );
};

export default function ReportHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [person, setPerson] = useState<Person | null>(null);
  const [reports, setReports] = useState<(PublisherReport & { isCurrent?: boolean; isFuture?: boolean })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isDownloadingCard, setIsDownloadingCard] = useState(false);
  const [selectedYear, setSelectedYear] = useState(INITIAL_SERVICE_YEAR);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setHasError(false);
    try {
      const [personData, reportsData] = await Promise.all([
        personService.getPersonById(id),
        publisherReportService.getPublisherReportsByPersonId({
          person_id: id,
          service_year: selectedYear,
        }),
      ]);
      setPerson(personData);

      if (reportsData.length === 0 && selectedYear < INITIAL_SERVICE_YEAR) {
        setReports([]);
        return;
      }

      const reportsByMonth = reportsData.reduce(
        (acc, report) => {
          acc[report.month] = report;
          return acc;
        },
        {} as Record<number, PublisherReport>,
      );

      const orderedReports = getServiceYearMonths(selectedYear).map(({ month, year, serviceYear }, index) => {
        const report = reportsByMonth[month];
        if (report) return report;

        const periodKey = year * 12 + month;

        return {
          id: -index - 1,
          service_year: serviceYear,
          year,
          month,
          hours: 0,
          bible_courses: 0,
          participated: false,
          person_id: +id,
          isCurrent: periodKey === DUE_PERIOD_KEY,
          isFuture: periodKey > DUE_PERIOD_KEY,
          is_auxiliary_pioneer: false,
          isVirtual: true,
        };
      });

      setReports(orderedReports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [id, selectedYear]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const handleDownloadCard = async () => {
    if (!person || isDownloadingCard) return;

    setIsDownloadingCard(true);
    try {
      const fileName = `${person.last_name} ${person.first_name} ${selectedYear}.pdf`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      await reportService.downloadPublisherServiceYearCard({
        person_id: id,
        service_year: selectedYear,
        fileName,
      });
    } catch (error: any) {
      ShowAlert("Error", error?.message || "No se pudo descargar la tarjeta de publicador.");
    } finally {
      setIsDownloadingCard(false);
    }
  };

  const realReports = reports.filter((r) => !r.isVirtual);
  const totalHours = realReports.reduce((sum, r) => sum + (r.hours || 0), 0);
  const averageHours = realReports.length > 0 ? (totalHours / realReports.length).toFixed(1) : "0.0";

  // Precursor progress calculation
  const isCurrentServiceYear = selectedYear === CURRENT_SERVICE_YEAR;
  const monthsPassed = SERVICE_YEAR_MONTHS_ORDER.indexOf(currentMonth);
  const idealHours = isCurrentServiceYear ? monthsPassed * 50 : 600;
  const progressPercentage = idealHours > 0 ? Math.round((totalHours / idealHours) * 100) : 0;

  if (isLoading) return <LoadingState />;

  if (!person) {
    return (
      <View className="flex-1 bg-background-light dark:bg-background-dark">
        <AppHeader title="Registro" onBack={() => router.back()} />
        {hasError ? (
          <ErrorState title="No se pudo cargar el registro" onRetry={fetchData} />
        ) : (
          <NoData icon="person-off" title="No se encontró la persona" />
        )}
      </View>
    );
  }

  const personBadges = getPersonBadges(person);

  const stripMonths: ServiceMonth[] = reports.map((report, index) => {
    let state: ServiceMonthState = "done";
    if (report.isFuture) state = "future";
    else if (report.isVirtual) state = report.isCurrent ? "current" : "missing";
    const monthLabel = monthNames[(report.month || 1) - 1];
    return {
      key: `${selectedYear}-${report.month ?? index}`,
      shortLabel: SHORT_SERVICE_MONTHS[index],
      compactLabel: COMPACT_SERVICE_MONTHS[index],
      state,
      accessibilityLabel:
        state === "done"
          ? `${monthLabel}: informe registrado`
          : state === "current"
            ? `${monthLabel}: pendiente`
            : state === "future"
              ? `${monthLabel}: mes futuro`
              : `${monthLabel}: sin informe`,
    };
  });

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark" style={{ paddingTop: insets.top }}>
      <AppHeader
        widthClass="max-w-3xl"
        title="Registro"
        showBorder={false}
        onBack={() => router.back()}
        right={
          <Pressable
            onPress={() => router.push(`/people/${id}?edit=true`)}
            accessibilityRole="button"
            accessibilityLabel="Editar persona"
            hitSlop={6}
            className="min-h-[44px] justify-center px-2"
          >
            <Text className="text-primary text-[15px] font-medium">Editar persona</Text>
          </Pressable>
        }
        style={{ paddingTop: 0 }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        <View className="w-full max-w-3xl mx-auto px-4 pt-2 gap-5">
          {/* Person Header */}
          <View className="flex-row items-center gap-3">
            <View
              className={`h-16 w-16 rounded-full items-center justify-center ${
                person.sex === "MALE" ? "bg-blue-400" : "bg-pink-400"
              }`}
            >
              <Text className="text-white font-bold text-2xl">
                {person.first_name?.charAt(0).toUpperCase() + person.last_name?.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1 min-w-0">
              <Text
                className="text-2xl font-bold text-text-main-light dark:text-text-main-dark leading-tight"
                numberOfLines={2}
              >
                {person.first_name} {person.last_name}
              </Text>
              <View className="flex-row flex-wrap gap-1.5 mt-1.5">
                {personBadges.length > 0 ? (
                  personBadges.map((badge) => <Badge key={badge.key} label={badge.label} tone={badge.tone} />)
                ) : (
                  <Badge label="Publicador" tone="slate" />
                )}
              </View>
            </View>
          </View>

          {/* Year Selector + tira del año de servicio */}
          <Card padded={false} className="overflow-hidden">
            <View className="p-3.5 flex-row items-center justify-between gap-2 flex-wrap">
              <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider ml-1">
                Año de servicio
              </Text>
              <View className="flex-row items-center gap-2">
                <View className="flex-row items-center gap-1 bg-surface-input-light dark:bg-surface-input-dark rounded-xl p-1 border border-border-input-light dark:border-border-input-dark">
                  <TouchableOpacity
                    onPress={() => setSelectedYear(selectedYear - 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Año de servicio anterior"
                    className="w-11 h-11 rounded-lg items-center justify-center bg-card-light dark:bg-card-dark active:opacity-70"
                  >
                    <Icon name="chevron-left" size={22} tone="secondary" decorative />
                  </TouchableOpacity>
                  <Text className="font-bold text-base min-w-[44px] text-center text-text-main-light dark:text-text-main-dark" style={{ fontVariant: ["tabular-nums"] }}>
                    {selectedYear}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setSelectedYear(selectedYear + 1)}
                    disabled={selectedYear >= CURRENT_SERVICE_YEAR}
                    accessibilityRole="button"
                    accessibilityLabel="Año de servicio siguiente"
                    accessibilityState={{ disabled: selectedYear >= CURRENT_SERVICE_YEAR }}
                    className={`w-11 h-11 rounded-lg items-center justify-center bg-card-light dark:bg-card-dark active:opacity-70 ${
                      selectedYear >= CURRENT_SERVICE_YEAR ? "opacity-40" : ""
                    }`}
                  >
                    <Icon
                      name="chevron-right"
                      size={22}
                      tone={selectedYear >= CURRENT_SERVICE_YEAR ? "muted" : "primary"}
                      decorative
                    />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={handleDownloadCard}
                  disabled={isDownloadingCard}
                  accessibilityRole="button"
                  accessibilityLabel="Descargar tarjeta de publicador"
                  className={`w-11 h-11 rounded-xl items-center justify-center bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark active:opacity-60 ${
                    isDownloadingCard ? "opacity-60" : ""
                  }`}
                >
                  {isDownloadingCard ? (
                    <ActivityIndicator size="small" color="#2563eb" />
                  ) : (
                    <Icon name="file-download" size={22} tone="primary" decorative />
                  )}
                </TouchableOpacity>
              </View>
            </View>
            {reports.length > 0 && (
              <View className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800">
                <Text className="text-[11px] font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider mb-2">
                  Sep {selectedYear - 1} — Ago {selectedYear}
                </Text>
                <ServiceYearStrip months={stripMonths} />
              </View>
            )}
          </Card>

          {/* Stats Grid */}
          {person.is_regular_pioneer && (
            <View className="flex-row gap-3">
              <Card className="flex-1 p-4 justify-between">
                <View className="flex-row justify-between items-start">
                  <Text className="text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                    Total horas
                  </Text>
                  <Icon name="schedule" size={20} tone="primary" decorative />
                </View>
                <View className="flex-row items-end justify-between mt-3">
                  <Text
                    className="text-2xl font-bold text-text-main-light dark:text-text-main-dark"
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {totalHours}
                  </Text>
                  <View className="items-end">
                    <Text
                      style={{ fontVariant: ["tabular-nums"] }}
                      className={`text-xs font-bold ${
                        progressPercentage >= 100
                          ? "text-green-600 dark:text-green-400"
                          : progressPercentage >= 93
                            ? "text-orange-500 dark:text-orange-400"
                            : "text-red-500 dark:text-red-400"
                      }`}
                    >
                      {progressPercentage}%
                    </Text>
                    <Text className="text-[11px] text-text-secondary-light dark:text-text-secondary-dark font-medium leading-tight">
                      Ideal: {idealHours}h
                    </Text>
                  </View>
                </View>
              </Card>
              <Card className="flex-1 p-4 justify-between">
                <View className="flex-row justify-between items-start">
                  <Text className="text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase">
                    Promedio
                  </Text>
                  <Icon
                    name={progressPercentage >= 100 ? "trending-up" : progressPercentage >= 93 ? "trending-flat" : "trending-down"}
                    size={20}
                    tone={progressPercentage >= 100 ? "success" : progressPercentage >= 93 ? "warning" : "danger"}
                    decorative
                  />
                </View>
                <Text
                  className="text-2xl font-bold text-text-main-light dark:text-text-main-dark mt-3"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {averageHours}
                </Text>
              </Card>
            </View>
          )}

          {/* Monthly Details */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between px-1">
              <Text className="text-lg font-bold text-text-main-light dark:text-text-main-dark">Detalle mensual</Text>
              <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                Sep {selectedYear - 1} - Ago {selectedYear}
              </Text>
            </View>

            {reports.map((report) => (
              <Card key={report.id} padded={false} className="overflow-hidden">
                {report.isFuture === true ? (
                  <View className="flex-row items-center justify-between p-4 bg-surface-input-light/50 dark:bg-surface-input-dark/20">
                    <View className="flex-row items-center gap-3">
                      <View className="w-10 h-10 rounded-full bg-surface-input-light dark:bg-surface-input-dark items-center justify-center">
                        <Text className="text-text-secondary-light/50 dark:text-text-secondary-dark/50 font-bold text-xs">
                          {shortMonthNames[(report.month || 1) - 1]}
                        </Text>
                      </View>
                      <Text className="font-semibold text-base text-text-secondary-light/60 dark:text-text-secondary-dark/60">
                        {monthNames[(report.month || 1) - 1]}
                      </Text>
                    </View>
                    <Icon name="lock-outline" size={22} tone="muted" decorative />
                  </View>
                ) : report.isCurrent === true ? (
                  <>
                    <View className="flex-row items-center justify-between p-4 border-b border-border-input-light dark:border-border-input-dark bg-surface-input-light/50 dark:bg-surface-input-dark/20">
                      <View className="flex-row items-center gap-3">
                        <View className="w-10 h-10 rounded-full bg-surface-input-light dark:bg-surface-input-dark items-center justify-center">
                          <Text className="text-text-secondary-light dark:text-text-secondary-dark font-bold text-xs">
                            {shortMonthNames[(report.month || 1) - 1]}
                          </Text>
                        </View>
                        <Text className="font-semibold text-base text-text-main-light dark:text-text-main-dark">
                          {monthNames[(report.month || 1) - 1]}
                        </Text>
                        <Badge label="Pendiente" tone="amber" />
                      </View>
                    </View>
                    <View className="p-4 items-center justify-center">
                      <Link href={`/people/${id}/reports/new`} asChild>
                        <TouchableOpacity
                          accessibilityRole="button"
                          className="flex-row items-center gap-2 bg-primary/10 px-4 min-h-[44px] rounded-full active:bg-primary/15"
                        >
                          <Icon name="add-circle-outline" size={18} tone="primary" decorative />
                          <Text className="text-sm font-semibold text-primary">Ingresar informe</Text>
                        </TouchableOpacity>
                      </Link>
                    </View>
                  </>
                ) : (
                  <>
                    <View className="flex-row items-center justify-between p-4 border-b border-border-input-light dark:border-border-input-dark bg-surface-input-light/50 dark:bg-surface-input-dark/20">
                      <View className="flex-row items-center gap-2 flex-1 min-w-0">
                        <View
                          className={`w-10 h-10 rounded-full ${
                            report.participated
                              ? "bg-blue-50 dark:bg-blue-900/30"
                              : "bg-surface-input-light dark:bg-surface-input-dark"
                          } items-center justify-center`}
                        >
                          <Text
                            className={`${
                              report.participated
                                ? "text-primary"
                                : "text-text-secondary-light/50 dark:text-text-secondary-dark/50"
                            } font-bold text-xs`}
                          >
                            {shortMonthNames[(report.month || 1) - 1]}
                          </Text>
                        </View>
                        <Text className="font-semibold text-base text-text-main-light dark:text-text-main-dark" numberOfLines={1}>
                          {monthNames[(report.month || 1) - 1]}
                        </Text>
                        {canEditReport(report) && (
                          <TouchableOpacity
                            onPress={() => router.push(`/people/${id}/reports/new?reportId=${report.id}&mode=edit`)}
                            accessibilityRole="button"
                            accessibilityLabel="Editar informe"
                            className="w-11 h-11 rounded-full items-center justify-center active:bg-slate-100 dark:active:bg-slate-800"
                          >
                            <Icon name="edit" size={18} tone="secondary" decorative />
                          </TouchableOpacity>
                        )}
                      </View>
                      {(report.is_auxiliary_pioneer || person.is_regular_pioneer) && (
                        <View className="items-end">
                          <Text
                            className="text-2xl font-bold text-primary"
                            style={{ fontVariant: ["tabular-nums"] }}
                          >
                            {report.hours || 0}
                          </Text>
                          <Text className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark uppercase font-semibold">
                            Horas
                          </Text>
                        </View>
                      )}
                    </View>

                    <View className="p-4 flex-row divide-x divide-border-input-light dark:divide-border-input-dark">
                      <View className="flex-1 items-center gap-1">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Ministerio</Text>
                        <Icon
                          name={report.participated ? "check-circle" : "cancel"}
                          size={20}
                          tone={report.participated ? "success" : "danger"}
                          decorative
                        />
                      </View>
                      <View className="flex-1 items-center gap-1">
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Cursos</Text>
                        <Text
                          className="font-bold text-lg text-text-main-light dark:text-text-main-dark"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {report.bible_courses || 0}
                        </Text>
                      </View>
                      {!person.is_regular_pioneer && (
                        <View className="flex-1 items-center gap-1">
                          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Auxiliar</Text>
                          <Icon
                            name="check-circle"
                            size={20}
                            tone={report.is_auxiliary_pioneer ? "primary" : "muted"}
                            decorative
                          />
                        </View>
                      )}
                    </View>

                    {report.notes ? (
                      <View className="px-4 py-3 bg-surface-input-light dark:bg-surface-input-dark border-t border-border-input-light dark:border-border-input-dark flex-row items-start gap-2">
                        <Icon name="sticky-note-2" size={16} tone="secondary" decorative />
                        <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark flex-1">
                          {report.notes}
                        </Text>
                      </View>
                    ) : null}
                  </>
                )}
              </Card>
            ))}

            {reports.length === 0 && (
              <View className="py-8 items-center justify-center">
                <NoData icon="description" title="No hay informes para este año" />
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
