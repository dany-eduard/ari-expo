import { useSession } from "@/components/ctx";
import { Button } from "@/components/ui/button";
import CheckboxField from "@/components/ui/checkboxField";
import DateField from "@/components/ui/dateField";
import { Icon } from "@/components/ui/icon";
import InputField from "@/components/ui/inputField";
import SelectField from "@/components/ui/selectField";
import { AppHeader } from "@/components/ui/screen";
import { teamService } from "@/services/team.service";
import { Person } from "@/types/person.types";
import { Team } from "@/types/team.types";
import { useRouter } from "expo-router";
import { useResponsive } from "@/hooks/use-responsive";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface PersonFormProps {
  isViewing?: boolean;
  initialData?: Partial<Person>;
  onSubmit: (data: Partial<Person>) => Promise<void>;
  isLoading?: boolean;
  submitLabel?: string;
}

export default function PersonForm({
  isViewing = false,
  initialData,
  onSubmit,
  isLoading,
  submitLabel = "Guardar persona",
}: PersonFormProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const { isDesktop } = useResponsive();

  const [formData, setFormData] = useState<Partial<Person>>({
    first_name: initialData?.first_name || "",
    last_name: initialData?.last_name || "",
    sex: initialData?.sex || undefined,
    number_phone: initialData?.number_phone || undefined,
    birth_date: initialData?.birth_date || undefined,
    baptism_date: initialData?.baptism_date || undefined,
    is_elder: initialData?.is_elder || false,
    is_ministerial_servant: initialData?.is_ministerial_servant || false,
    is_regular_pioneer: initialData?.is_regular_pioneer || false,
    is_special_pioneer: initialData?.is_special_pioneer || false,
    is_field_missionary: initialData?.is_field_missionary || false,
    is_other_sheep: initialData?.is_other_sheep || false,
    is_anointed: initialData?.is_anointed || false,
    team_id: initialData?.team_id || undefined,
    is_active: initialData?.is_active ?? true,
  });

  const [teams, setTeams] = useState<Team[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(false);

  const fetchTeams = useCallback(async () => {
    if (!user?.congregation_id) return;
    setLoadingTeams(true);
    try {
      const data = await teamService.getTeamsByCongregationId(user.congregation_id);
      setTeams(data);
    } catch (error) {
      console.error("Error fetching teams:", error);
    } finally {
      setLoadingTeams(false);
    }
  }, [user?.congregation_id]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleChange = (field: keyof Person, value: any) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // Mutual exclusion logic
      if (value === true) {
        // Group 1: Elder or Ministerial Servant
        if (field === "is_elder") newData.is_ministerial_servant = false;
        if (field === "is_ministerial_servant") newData.is_elder = false;

        // Group 2: Pioneers/Missionary
        if (field === "is_regular_pioneer") {
          newData.is_special_pioneer = false;
          newData.is_field_missionary = false;
        }
        if (field === "is_special_pioneer") {
          newData.is_regular_pioneer = false;
          newData.is_field_missionary = false;
        }
        if (field === "is_field_missionary") {
          newData.is_regular_pioneer = false;
          newData.is_special_pioneer = false;
        }

        // Group 3: Other Sheep or Anointed
        if (field === "is_other_sheep") newData.is_anointed = false;
        if (field === "is_anointed") newData.is_other_sheep = false;
      }

      return newData;
    });
  };

  const handleSubmit = () => {
    onSubmit(formData);
  };

  const sexOptions = [
    { label: "Masculino", value: "MALE" },
    { label: "Femenino", value: "FEMALE" },
  ];

  const teamOptions = [
    { label: "Sin asignar", value: "" },
    ...teams.map((team) => ({
      label: team.name,
      value: team.id.toString(),
    })),
  ];

  const isFormValid = () => {
    return formData.first_name && formData.last_name && formData.sex && formData.birth_date && formData.team_id;
  };

  const initials =
    formData.first_name || formData.last_name
      ? `${formData.first_name?.charAt(0).toUpperCase() || ""}${formData.last_name?.charAt(0).toUpperCase() || ""}`
      : "NA";

  const sectionCard =
    "gap-4 rounded-2xl border border-border-input-light dark:border-border-input-dark bg-card-light dark:bg-card-dark p-4";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background-light dark:bg-background-dark"
    >
      <AppHeader
        widthClass="max-w-3xl"
        title={initialData?.id ? (isViewing ? "Detalles de la persona" : "Editar persona") : "Nueva persona"}
        left={
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            hitSlop={8}
            className="w-11 h-11 items-center justify-center rounded-full active:bg-slate-100 dark:active:bg-slate-800"
          >
            <Icon name="close" size={24} tone="main" decorative />
          </Pressable>
        }
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: isViewing ? 40 : 130 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-3xl mx-auto w-full">
          <View className="p-6 items-center">
            <View
              className={`h-28 w-28 rounded-full border-4 border-slate-100 dark:border-slate-800 items-center justify-center overflow-hidden ${
                formData.sex === "MALE" ? "bg-blue-400" : formData.sex === "FEMALE" ? "bg-pink-400" : "bg-slate-400"
              }`}
            >
              <Text className="text-white text-5xl font-bold tracking-tighter">{initials}</Text>
            </View>
          </View>

          <View className={isDesktop ? "px-4 flex-row gap-5 items-start" : "px-4 gap-5"}>
            <View className="flex-1 gap-5 min-w-0">
              <View className={sectionCard}>
                <Text className="text-primary text-xs font-bold uppercase tracking-wider">
                  Información personal
                </Text>
                <InputField
                  label="Nombre *"
                  placeholder="Ej. Juan"
                  value={formData.first_name || ""}
                  onChange={(val) => handleChange("first_name", val)}
                  icon="person"
                  disabled={isViewing}
                  autoCapitalize="words"
                  autoComplete="name-given"
                  textContentType="givenName"
                  returnKeyType="next"
                />
                <InputField
                  label="Apellidos *"
                  placeholder="Ej. Pérez"
                  value={formData.last_name || ""}
                  onChange={(val) => handleChange("last_name", val)}
                  disabled={isViewing}
                  autoCapitalize="words"
                  autoComplete="name-family"
                  textContentType="familyName"
                  returnKeyType="next"
                />
                <SelectField
                  label="Sexo *"
                  placeholder="Seleccionar sexo"
                  value={formData.sex === "MALE" ? "MALE" : formData.sex === "FEMALE" ? "FEMALE" : ""}
                  onChange={(val) => handleChange("sex", val)}
                  options={sexOptions}
                  disabled={isViewing}
                />
                <InputField
                  label="Número de teléfono"
                  type="phone"
                  placeholder="Ej. 555 123 4567"
                  value={formData.number_phone || ""}
                  onChange={(val) => handleChange("number_phone", val)}
                  icon="phone"
                  disabled={isViewing}
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  returnKeyType="next"
                />
              </View>

              <View className={sectionCard}>
                <Text className="text-primary text-xs font-bold uppercase tracking-wider">
                  Fechas importantes
                </Text>
                <DateField
                  label="Fecha de nacimiento *"
                  placeholder="Seleccionar fecha"
                  value={formData.birth_date ? formData.birth_date.toString() : ""}
                  onChange={(val) => handleChange("birth_date", val)}
                  icon="calendar-today"
                  disabled={isViewing}
                />
                <DateField
                  label="Fecha de bautismo"
                  placeholder="Seleccionar fecha"
                  value={formData.baptism_date ? formData.baptism_date.toString() : ""}
                  onChange={(val) => handleChange("baptism_date", val)}
                  icon="opacity"
                  disabled={isViewing}
                />
              </View>
            </View>

            <View className="flex-1 gap-5 min-w-0">
              <View className={sectionCard}>
                <Text className="text-primary text-xs font-bold uppercase tracking-wider">
                  Privilegios y condición
                </Text>

                <View className="gap-2">
                  <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">
                    Privilegio de servicio
                  </Text>
                  <View className={isDesktop ? "flex-row gap-2" : "gap-2"}>
                    <View className="flex-1">
                      <CheckboxField
                        label="Anciano"
                        value={!!formData.is_elder}
                        onChange={(val) => handleChange("is_elder", val)}
                        disabled={isViewing}
                      />
                    </View>
                    <View className="flex-1">
                      <CheckboxField
                        label="Siervo Ministerial"
                        value={!!formData.is_ministerial_servant}
                        onChange={(val) => handleChange("is_ministerial_servant", val)}
                        disabled={isViewing}
                      />
                    </View>
                  </View>
                </View>

                <View className="gap-2">
                  <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">
                    Precursor o misionero
                  </Text>
                  <View className={isDesktop ? "flex-row flex-wrap gap-2" : "gap-2"}>
                    <View className={isDesktop ? "flex-1 min-w-[150px]" : ""}>
                      <CheckboxField
                        label="Precursor Regular"
                        value={!!formData.is_regular_pioneer}
                        onChange={(val) => handleChange("is_regular_pioneer", val)}
                        disabled={isViewing}
                      />
                    </View>
                    <View className={isDesktop ? "flex-1 min-w-[150px]" : ""}>
                      <CheckboxField
                        label="Precursor Especial"
                        value={!!formData.is_special_pioneer}
                        onChange={(val) => handleChange("is_special_pioneer", val)}
                        disabled={isViewing}
                      />
                    </View>
                    <View className={isDesktop ? "flex-1 min-w-[150px]" : ""}>
                      <CheckboxField
                        label="Misionero"
                        value={!!formData.is_field_missionary}
                        onChange={(val) => handleChange("is_field_missionary", val)}
                        disabled={isViewing}
                      />
                    </View>
                  </View>
                </View>

                <View className="gap-2">
                  <Text className="text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">
                    Condición espiritual *
                  </Text>
                  <View className={isDesktop ? "flex-row gap-2" : "gap-2"}>
                    <View className="flex-1">
                      <CheckboxField
                        label="Otras Ovejas"
                        value={!!formData.is_other_sheep}
                        onChange={(val) => handleChange("is_other_sheep", val)}
                        disabled={isViewing}
                      />
                    </View>
                    <View className="flex-1">
                      <CheckboxField
                        label="Ungido"
                        value={!!formData.is_anointed}
                        onChange={(val) => handleChange("is_anointed", val)}
                        disabled={isViewing}
                      />
                    </View>
                  </View>
                </View>

                <CheckboxField
                  label="Activo"
                  value={!!formData.is_active}
                  onChange={(val) => handleChange("is_active", val)}
                  disabled={isViewing}
                />
              </View>

              <View className={sectionCard}>
                <Text className="text-primary text-xs font-bold uppercase tracking-wider">Asignación</Text>
                {loadingTeams ? (
                  <View className="h-14 items-center justify-center">
                    <ActivityIndicator color="#2563eb" />
                  </View>
                ) : (
                  <SelectField
                    label="Grupo de Servicio *"
                    placeholder="Seleccionar grupo"
                    value={formData.team_id?.toString() || ""}
                    onChange={(val) => handleChange("team_id", val ? parseInt(val) : undefined)}
                    options={teamOptions}
                    disabled={isViewing}
                  />
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {!isViewing && (
        <View
          className="bg-background-light/95 dark:bg-background-dark/95 border-t border-border-input-light dark:border-border-input-dark px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <View className="max-w-3xl mx-auto w-full gap-1.5">
            {!isFormValid() && (
              <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark text-center">
                Completa los campos obligatorios (*) para guardar.
              </Text>
            )}
            <Button
              label={submitLabel}
              size="lg"
              fullWidth
              loading={!!isLoading}
              disabled={!!isLoading || !isFormValid()}
              icon={<Icon name="save" size={20} tone="inverse" decorative />}
              onPress={handleSubmit}
            />
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
