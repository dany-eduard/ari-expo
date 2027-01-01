import { ShowAlert } from "@/components/alert";
import { useSession } from "@/components/ctx";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { AppHeader } from "@/components/ui/screen";
import { Loading } from "@/components/ui/loading";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { personService } from "@/services/person.service";
import { publisherReportService } from "@/services/publisher-report.service";
import { Person } from "@/types/person.types";
import { PublisherReport } from "@/types/publisher-report.types";
import { getInitialPeriod } from "@/utils/date.utils";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SelectionModal = ({
  visible,
  onClose,
  options,
  onSelect,
  title,
  currentValue,
}: {
  visible: boolean;
  onClose: () => void;
  options: { label: string; value: string }[];
  onSelect: (value: string) => void;
  title: string;
  currentValue: string;
}) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (visible) setQuery("");
  }, [visible]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(term));
  }, [options, query]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      {options.length > 5 && (
        <View className="px-4 pt-3 pb-1">
          <View className="flex-row items-center rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark px-3 h-11">
            <Icon name="search" size={20} tone="muted" decorative />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar…"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              autoCorrect={false}
              className="flex-1 ml-2 text-base text-text-main-light dark:text-text-main-dark py-0"
              accessibilityLabel={`Buscar ${title}`}
            />
            {query.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery("")}
                className="w-11 h-11 items-center justify-center -mr-2"
                accessibilityRole="button"
                accessibilityLabel="Limpiar búsqueda"
              >
                <Icon name="close" size={18} tone="muted" decorative />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.value)}
        keyboardShouldPersistTaps="handled"
        style={{ maxHeight: 360 }}
        ListEmptyComponent={
          <View className="py-10 items-center">
            <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Sin resultados</Text>
          </View>
        }
        renderItem={({ item }) => {
          const selected = String(item.value) === String(currentValue);
          return (
            <TouchableOpacity
              onPress={() => {
                onSelect(item.value);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              className={`min-h-[52px] px-5 py-3 flex-row items-center justify-between border-b border-slate-50 dark:border-slate-800 ${
                selected ? "bg-primary/5 dark:bg-primary/10" : "active:bg-slate-50 dark:active:bg-slate-800"
              }`}
            >
              <Text
                className={`flex-1 text-base ${
                  selected ? "text-primary font-semibold" : "text-text-main-light dark:text-text-main-dark"
                }`}
              >
                {item.label}
              </Text>
              {selected && <Icon name="check-circle" size={22} tone="primary" decorative />}
            </TouchableOpacity>
          );
        }}
      />
    </BottomSheet>
  );
};

const months = [
  { label: "Enero", value: "01" },
  { label: "Febrero", value: "02" },
  { label: "Marzo", value: "03" },
  { label: "Abril", value: "04" },
  { label: "Mayo", value: "05" },
  { label: "Junio", value: "06" },
  { label: "Julio", value: "07" },
  { label: "Agosto", value: "08" },
  { label: "Septiembre", value: "09" },
  { label: "Octubre", value: "10" },
  { label: "Noviembre", value: "11" },
  { label: "Diciembre", value: "12" },
];

const getYearOptions = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed (0 = January)
  const years = [currentYear - 1, currentYear];

  if (currentMonth >= 8) {
    // September onwards: service year extends into next calendar year
    years.push(currentYear + 1);
  }

  return years
    .sort((a, b) => a - b)
    .map((year) => ({
      label: year.toString(),
      value: year.toString(),
    }));
};

const formatDateReport = (month: number, year: number) => {
  const d = new Date(year, month - 1, 1);
  const formatted = d.toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const formatDateCreatedAt = (date: string) => {
  const d = new Date(date);
  return d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const years = getYearOptions();

export default function NewReportScreen() {
  const { user } = useSession();
  const { id, reportId, mode } = useLocalSearchParams<{
    id: string;
    reportId?: string;
    mode?: string;
  }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();

  const isEditMode = mode === "edit";
  const [modalType, setModalType] = useState<"publisher" | "month" | "year" | null>(null);
  const [publishers, setPublishers] = useState<{ label: string; value: string }[]>([]);
  const [reports, setReports] = useState<PublisherReport[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [isRegularPioneer, setIsRegularPioneer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingReports, setIsLoadingReports] = useState(false);

  const { month, year } = getInitialPeriod(20);

  const [formData, setFormData] = useState({
    publisherId: id!,
    month: month.toString().padStart(2, "0"),
    year: year.toString(),
    isAuxiliaryPioneer: false,
    participated: false,
    hours: "",
    bibleStudies: "",
    remarks: "",
  });

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const fetchPeople = useCallback(async () => {
    if (!user?.congregation_id) return;
    setIsLoading(true);
    try {
      const peopleData = await personService.getPersonsByCongregationId(user.congregation_id);
      peopleData.sort((a: Person, b: Person) => a.last_name.localeCompare(b.last_name));
      const publisherOptions = peopleData.map((person: Person) => ({
        label: person.first_name.trim() + " " + person.last_name.trim(),
        value: String(person.id),
      }));
      setPublishers(publisherOptions);
      setPeople(peopleData);
    } catch (error) {
      console.error("Error fetching people:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.congregation_id]);

  const fetchPublisherReports = useCallback(async () => {
    if (!user?.congregation_id || !id || Number(id) === 0) return;
    setIsLoadingReports(true);
    try {
      const data = await publisherReportService.getPublisherReportsByPersonId({
        person_id: id!,
        limit: 3,
        order: "desc",
      });
      setReports(data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoadingReports(false);
    }
  }, [user?.congregation_id, id]);

  const handleCreate = async () => {
    if (isSubmitting) return;
    try {
      setIsSubmitting(true);
      await publisherReportService.createPublisherReport({
        person_id: +formData.publisherId,
        year: +formData.year,
        month: +formData.month,
        participated: formData.participated || Boolean(formData.hours),
        hours: +formData.hours,
        bible_courses: +formData.bibleStudies,
        notes: formData.remarks,
        is_auxiliary_pioneer: formData.isAuxiliaryPioneer,
      });
      ShowAlert("Éxito", "Informe creado exitosamente");
      router.back();
    } catch (error: any) {
      console.error("Error creating report:", error);
      ShowAlert("Error", error?.message || "No se pudo crear el informe");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!reportId || isSubmitting) return;
    try {
      setIsSubmitting(true);
      await publisherReportService.updatePublisherReport(+reportId, {
        person_id: +formData.publisherId,
        year: +formData.year,
        month: +formData.month,
        participated: formData.participated || Boolean(formData.hours),
        hours: +formData.hours,
        bible_courses: +formData.bibleStudies,
        notes: formData.remarks,
        is_auxiliary_pioneer: formData.isAuxiliaryPioneer,
      });
      ShowAlert("Éxito", "Cambios guardados correctamente");
      router.back();
    } catch (error: any) {
      console.error("Error updating report:", error);
      ShowAlert("Error", error?.message || "No se pudo actualizar el informe");
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadExistingReport = async () => {
    if (!reportId || !isEditMode) return;
    try {
      setIsLoading(true);
      const report = await publisherReportService.getPublisherReportById(reportId);
      setFormData({
        publisherId: report.person_id?.toString() || id!,
        month: report.month?.toString().padStart(2, "0") || month.toString().padStart(2, "0"),
        year: report.year?.toString() || year.toString(),
        isAuxiliaryPioneer: report.is_auxiliary_pioneer || false,
        participated: report.participated || false,
        hours: report.hours?.toString() || "",
        bibleStudies: report.bible_courses?.toString() || "",
        remarks: report.notes || "",
      });
    } catch (error: any) {
      console.error("Error loading report:", error);
      ShowAlert("Error", error?.message || "No se pudo cargar el informe");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  useEffect(() => {
    if (isEditMode && reportId) {
      loadExistingReport();
    }
  }, [isEditMode, reportId]);

  useEffect(() => {
    fetchPublisherReports();
  }, [fetchPublisherReports]);

  const currentPublisher: Person | undefined = React.useMemo(() => {
    const publisher = people.find((p) => +p.id === +formData.publisherId);
    if (publisher?.is_regular_pioneer) setIsRegularPioneer(true);
    else setIsRegularPioneer(false);
    return publisher;
  }, [people, formData.publisherId, id]);

  const currentMonth = months.find((m) => m.value === formData.month)?.label;

  if (isLoading) return <Loading />;

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <SelectionModal
        visible={modalType === "publisher"}
        onClose={() => setModalType(null)}
        options={publishers}
        title="Publicador"
        currentValue={formData.publisherId}
        onSelect={(val) => {
          handleChange("publisherId", val);
          router.setParams({ id: val });
        }}
      />
      <SelectionModal
        visible={modalType === "month"}
        onClose={() => setModalType(null)}
        options={months}
        title="Mes"
        currentValue={formData.month}
        onSelect={(val) => handleChange("month", val)}
      />
      <SelectionModal
        visible={modalType === "year"}
        onClose={() => setModalType(null)}
        options={years}
        title="Año"
        currentValue={formData.year}
        onSelect={(val) => handleChange("year", val)}
      />

      <AppHeader
        widthClass="max-w-2xl"
        title={isEditMode ? "Editar informe" : "Informe mensual"}
        onBack={() => router.back()}
        backLabel="Cancelar"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full max-w-2xl mx-auto flex-col gap-5">
            {/* Periodo y publicador */}
            <View className="flex-col gap-2">
              <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider ml-1">
                Periodo y publicador
              </Text>

              <Card padded={false} className="overflow-hidden">
                <TouchableOpacity
                  onPress={() => !isEditMode && setModalType("publisher")}
                  activeOpacity={isEditMode ? 1 : 0.7}
                  disabled={isEditMode}
                  accessibilityRole="button"
                  accessibilityLabel="Seleccionar publicador"
                  accessibilityState={{ disabled: isEditMode }}
                  className={`relative flex-row items-center p-4 min-h-[64px] ${
                    isEditMode ? "opacity-60" : "active:bg-slate-50 dark:active:bg-slate-800/50"
                  }`}
                >
                  <Icon name="person" size={24} tone="muted" decorative />
                  <View className="flex-1 ml-3 min-w-0">
                    <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-0.5">
                      Publicador
                    </Text>
                    {currentPublisher?.first_name ? (
                      <Text numberOfLines={1} className="text-base font-medium text-text-main-light dark:text-text-main-dark">
                        {currentPublisher?.first_name?.trim() + " " + currentPublisher?.last_name?.trim()}
                      </Text>
                    ) : (
                      <Text className="text-base font-medium text-text-secondary-light/60 dark:text-text-secondary-dark/60">
                        Selecciona a un publicador
                      </Text>
                    )}
                  </View>
                  {!isEditMode && <Icon name="expand-more" size={24} tone="muted" decorative />}
                </TouchableOpacity>

                <View className="flex-row border-t border-border-input-light dark:border-border-input-dark">
                  <TouchableOpacity
                    onPress={() => !isEditMode && setModalType("month")}
                    activeOpacity={isEditMode ? 1 : 0.7}
                    disabled={isEditMode}
                    accessibilityRole="button"
                    accessibilityLabel="Seleccionar mes"
                    accessibilityState={{ disabled: isEditMode }}
                    className={`flex-1 flex-row items-center p-4 min-h-[64px] border-r border-border-input-light dark:border-border-input-dark ${
                      isEditMode ? "opacity-60" : "active:bg-slate-50 dark:active:bg-slate-800/50"
                    }`}
                  >
                    <Icon name="calendar-today" size={24} tone="muted" decorative />
                    <View className="flex-1 ml-3">
                      <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-0.5">Mes</Text>
                      <Text className="text-base font-medium text-text-main-light dark:text-text-main-dark">
                        {currentMonth}
                      </Text>
                    </View>
                    {!isEditMode && <Icon name="expand-more" size={22} tone="muted" decorative />}
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => !isEditMode && setModalType("year")}
                    activeOpacity={isEditMode ? 1 : 0.7}
                    disabled={isEditMode}
                    accessibilityRole="button"
                    accessibilityLabel="Seleccionar año"
                    accessibilityState={{ disabled: isEditMode }}
                    className={`w-[38%] flex-row items-center p-4 min-h-[64px] ${
                      isEditMode ? "opacity-60" : "active:bg-slate-50 dark:active:bg-slate-800/50"
                    }`}
                  >
                    <View className="flex-1">
                      <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-0.5">Año</Text>
                      <Text className="text-base font-medium text-text-main-light dark:text-text-main-dark">
                        {formData.year}
                      </Text>
                    </View>
                    {!isEditMode && <Icon name="expand-more" size={22} tone="muted" decorative />}
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => handleChange("isAuxiliaryPioneer", !formData.isAuxiliaryPioneer)}
                  activeOpacity={0.7}
                  disabled={isRegularPioneer}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isRegularPioneer ? true : formData.isAuxiliaryPioneer, disabled: isRegularPioneer }}
                  className="relative flex-row items-center justify-between p-4 min-h-[64px] border-t border-border-input-light dark:border-border-input-dark"
                >
                  <View className="flex-row items-center">
                    <Icon
                      name="workspace-premium"
                      size={24}
                      tone={isRegularPioneer ? "primary" : "muted"}
                      decorative
                    />
                    <View className="flex-col ml-3">
                      <Text className="text-sm font-medium text-text-main-light dark:text-text-main-dark">
                        {isRegularPioneer ? "Precursor Regular" : "Precursor Auxiliar"}
                      </Text>
                      {!isRegularPioneer && (
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                          Marcar si aplica este mes
                        </Text>
                      )}
                    </View>
                  </View>
                  {!isRegularPioneer && (
                    <View
                      className={`w-6 h-6 rounded-md border items-center justify-center ${
                        formData.isAuxiliaryPioneer
                          ? "bg-primary border-primary"
                          : "border-border-input-light dark:border-border-input-dark"
                      }`}
                    >
                      {formData.isAuxiliaryPioneer && <Icon name="check" size={16} color="#ffffff" decorative />}
                    </View>
                  )}
                </TouchableOpacity>
              </Card>
            </View>

            {/* Actividad del mes */}
            <View className="flex-col gap-2">
              <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider ml-1">
                Actividad del mes
              </Text>

              <Card padded={false} className="overflow-hidden">
                {isRegularPioneer || formData.isAuxiliaryPioneer ? (
                  <View className="flex-row items-center justify-between p-4 min-h-[76px]">
                    <View className="flex-row items-center gap-3 flex-1 pr-3">
                      <View className="w-11 h-11 rounded-full bg-primary/10 items-center justify-center">
                        <Icon name="schedule" size={24} tone="primary" decorative />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-text-main-light dark:text-text-main-dark">
                          Horas en el ministerio
                        </Text>
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                          Horas predicadas este mes
                        </Text>
                      </View>
                    </View>
                    <TextInput
                      className="w-24 h-12 rounded-lg bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark text-right font-bold text-lg text-text-main-light dark:text-text-main-dark px-3"
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#94a3b880"
                      value={formData.hours?.toString()}
                      onChangeText={(val) => handleChange("hours", val)}
                      accessibilityLabel="Horas en el ministerio"
                    />
                  </View>
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleChange("participated", !formData.participated)}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: formData.participated }}
                    className="flex-row items-center justify-between p-4 min-h-[76px] active:bg-slate-50 dark:active:bg-slate-800/50"
                  >
                    <View className="flex-row items-center gap-3 flex-1 pr-3">
                      <View className="w-11 h-11 rounded-full bg-primary/10 items-center justify-center">
                        <Icon name="volunteer-activism" size={24} tone="primary" decorative />
                      </View>
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-text-main-light dark:text-text-main-dark">
                          Participó en el ministerio
                        </Text>
                        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                          ¿Predicó durante este mes?
                        </Text>
                      </View>
                    </View>
                    <Switch
                      trackColor={{
                        false: colors.isDark ? "#334155" : "#e2e8f0",
                        true: "#2563eb",
                      }}
                      thumbColor="#ffffff"
                      ios_backgroundColor={colors.isDark ? "#334155" : "#e2e8f0"}
                      onValueChange={(val) => handleChange("participated", val)}
                      value={formData.participated}
                    />
                  </TouchableOpacity>
                )}

                <View className="flex-row items-center justify-between p-4 min-h-[76px] border-t border-border-input-light dark:border-border-input-dark">
                  <View className="flex-row items-center gap-3 flex-1 pr-3">
                    <View className="w-11 h-11 rounded-full bg-primary/10 items-center justify-center">
                      <Icon name="menu-book" size={24} tone="primary" decorative />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-text-main-light dark:text-text-main-dark">
                        Cursos bíblicos
                      </Text>
                      <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        Número de cursos de la Biblia
                      </Text>
                    </View>
                  </View>
                  <TextInput
                    className="w-24 h-12 rounded-lg bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark text-right font-bold text-lg text-text-main-light dark:text-text-main-dark px-3"
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#94a3b880"
                    value={formData.bibleStudies}
                    onChangeText={(val) => handleChange("bibleStudies", val)}
                    accessibilityLabel="Cursos bíblicos"
                  />
                </View>
              </Card>
            </View>

            {/* Observaciones */}
            <View className="flex-col gap-2">
              <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider ml-1">
                Observaciones (opcional)
              </Text>
              <View className="bg-card-light dark:bg-card-dark rounded-xl border border-border-input-light dark:border-border-input-dark p-2">
                <TextInput
                  className="w-full min-h-24 text-base text-text-main-light dark:text-text-main-dark p-2"
                  multiline
                  placeholder="Participación en construcción, número de horas aprobadas del salón de asamblea, estuvo enfermo, etc…"
                  placeholderTextColor="#94a3b8"
                  textAlignVertical="top"
                  value={formData.remarks}
                  onChangeText={(val) => handleChange("remarks", val)}
                  style={{ textAlignVertical: "top" }}
                  accessibilityLabel="Observaciones del informe"
                />
              </View>
            </View>

            {/* Historial */}
            <View className="pt-1">
              <View className="flex-row items-center justify-between mb-3 px-1">
                <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                  Historial de meses anteriores
                </Text>
                <TouchableOpacity
                  onPress={() => router.push(`/people/${id}/reports/record`)}
                  accessibilityRole="button"
                  className="min-h-[44px] justify-center px-1"
                >
                  <Text className="text-xs font-semibold text-primary">Ver todo</Text>
                </TouchableOpacity>
              </View>

              {isLoadingReports ? (
                <ActivityIndicator size="large" color="#2563eb" />
              ) : reports.length > 0 ? (
                <View className="gap-3">
                  {reports.map((report) => (
                    <View
                      key={report.id}
                      className="flex-row items-center justify-between p-3 bg-card-light dark:bg-card-dark rounded-xl border border-border-input-light dark:border-border-input-dark"
                    >
                      <View className="flex-row items-center gap-3 flex-1 pr-2 min-w-0">
                        <View
                          className={`w-10 h-10 rounded-full ${
                            report.participated ? "bg-green-100 dark:bg-green-900/30" : "bg-orange-100 dark:bg-orange-900/30"
                          } items-center justify-center`}
                        >
                          <Icon
                            name={report.participated ? "check" : "warning"}
                            size={20}
                            tone={report.participated ? "success" : "danger"}
                            decorative
                          />
                        </View>
                        <View className="flex-1 min-w-0">
                          <Text numberOfLines={1} className="text-sm font-semibold text-text-main-light dark:text-text-main-dark">
                            {formatDateReport(report.month, report.year!)}
                          </Text>
                          <Text numberOfLines={1} className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                            Enviado el {formatDateCreatedAt(report.createdAt!)}
                          </Text>
                        </View>
                      </View>
                      <View className="items-end">
                        {report.participated ? (
                          <Text className="text-sm font-bold text-text-main-light dark:text-text-main-dark">
                            {currentPublisher?.is_regular_pioneer || report.is_auxiliary_pioneer
                              ? `${report.hours}h`
                              : "Participó"}
                          </Text>
                        ) : (
                          <Text className="text-sm font-bold text-orange-600 dark:text-orange-400">No participó</Text>
                        )}
                        {(currentPublisher?.is_regular_pioneer || report.is_auxiliary_pioneer) && (
                          <Text className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark font-medium uppercase">
                            Participó
                          </Text>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View className="flex-row items-center justify-center p-4 bg-card-light dark:bg-card-dark rounded-xl border border-border-input-light dark:border-border-input-dark">
                  <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
                    No hay informes anteriores
                  </Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Footer fijo, dentro del KeyboardAvoidingView para quedar sobre el teclado */}
        <View
          className="bg-background-light/95 dark:bg-background-dark/95 border-t border-border-input-light dark:border-border-input-dark px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <View className="w-full max-w-2xl mx-auto">
            <Button
              label={isEditMode ? "Guardar cambios" : "Enviar informe mensual"}
              size="lg"
              fullWidth
              loading={isSubmitting}
              disabled={isSubmitting}
              icon={<Icon name={isEditMode ? "save" : "send"} size={22} tone="inverse" decorative />}
              onPress={() => (isEditMode ? handleUpdate() : handleCreate())}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
