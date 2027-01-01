import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import InputField from "@/components/ui/inputField";
import { AppHeader } from "@/components/ui/screen";
import { Team } from "@/types/team.types";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface TeamFormProps {
  initialData?: Partial<Team>;
  onSubmit: (data: Partial<Team>) => Promise<void>;
  isLoading?: boolean;
  submitLabel?: string;
}

export default function TeamForm({ initialData, onSubmit, isLoading, submitLabel = "Guardar grupo" }: TeamFormProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("El nombre del grupo es obligatorio");
      return;
    }
    setError(null);
    try {
      await onSubmit({ name: name.trim() });
    } catch {
      setError("Ocurrió un error al procesar la solicitud");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background-light dark:bg-background-dark"
    >
      <AppHeader
        widthClass="max-w-xl"
        title={initialData?.id ? "Editar grupo" : "Nuevo grupo"}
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
        contentContainerStyle={{ paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-xl mx-auto w-full px-4 pt-6">
          <View className="flex-row justify-center mb-6 mt-2">
            <View className="h-20 w-20 rounded-full bg-primary/10 items-center justify-center border border-primary/20">
              <Icon name="group-add" size={38} tone="primary" decorative />
            </View>
          </View>

          <View className="mb-6 items-center md:items-start">
            <Text className="text-text-main-light dark:text-text-main-dark text-[26px] font-bold leading-tight tracking-tight mb-2 text-center md:text-left">
              {initialData?.id ? "Actualiza el nombre del grupo" : "Dale un nombre al nuevo grupo"}
            </Text>
            <Text className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal leading-relaxed text-center md:text-left">
              {initialData?.id
                ? "Este es el nombre visible para los miembros de la congregación."
                : "Crea un espacio para agrupar y organizar la información de las personas de la congregación."}
            </Text>
          </View>

          <View className="gap-2">
            <InputField
              label="Nombre del grupo"
              placeholder="Ej. Grupo de servicio 1"
              value={name}
              onChange={(text) => {
                setName(text);
                if (error) setError(null);
              }}
              icon="edit"
              iconPosition="left"
              autoCapitalize="sentences"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              error={error ?? undefined}
              helperText="Este nombre será visible para todos los miembros."
            />
          </View>
        </View>
      </ScrollView>

      <View
        className="bg-background-light/95 dark:bg-background-dark/95 border-t border-border-input-light dark:border-border-input-dark px-4 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="max-w-xl mx-auto w-full">
          <Button
            label={submitLabel}
            size="lg"
            fullWidth
            loading={!!isLoading}
            disabled={!!isLoading}
            icon={<Icon name="arrow-forward" size={20} tone="inverse" decorative />}
            onPress={handleSubmit}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
