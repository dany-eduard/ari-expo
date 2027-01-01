import { ShowAlert } from "@/components/alert";
import { useSession } from "@/components/ctx";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import InputField from "@/components/ui/inputField";
import SelectField from "@/components/ui/selectField";
import { congregationService } from "@/services/congregation.service";
import { LoginFormData, LoginFormProps } from "@/types/auth.types";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";

const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState<LoginFormData>({
    congregation: "",
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [congregations, setCongregations] = useState<{ label: string; value: string }[]>([]);

  const fetchCongregations = useCallback(async () => {
    try {
      const response = await congregationService.getCongregations({ limit: 1000 });
      if (!response || response.data.length === 0) return;
      setCongregations(
        response.data.map((congregation: any) => ({
          label: `${congregation.name} ${congregation?.code || ""}`.trim(),
          value: congregation.id,
        })),
      );
    } catch (error) {
      console.error("Error fetching congregations:", error);
      ShowAlert("Error", "Ocurrió un error al cargar las congregaciones");
    }
  }, []);

  const handleSubmit = async () => {
    if (isLoading) return;
    if (!formData.email || !formData.password || !formData.congregation) {
      ShowAlert("Error", "Por favor completa todos los campos");
      return;
    }

    setIsLoading(true);
    try {
      await onLogin(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCongregations();
  }, [fetchCongregations]);

  return (
    <View className="flex flex-col gap-5 mt-4">
      <SelectField
        label="Congregación"
        placeholder="Busca y selecciona tu congregación"
        value={formData.congregation}
        onChange={(val) => setFormData({ ...formData, congregation: val })}
        options={congregations}
        searchable
        searchPlaceholder="Buscar congregación por nombre o código…"
        emptyMessage="No se encontraron congregaciones"
      />

      <InputField
        label="Correo electrónico"
        type="email"
        placeholder="ejemplo@email.com"
        value={formData.email}
        onChange={(val) => setFormData({ ...formData, email: val })}
        icon="mail"
        returnKeyType="next"
        textContentType="emailAddress"
        autoComplete="email"
      />

      <View className="flex flex-col gap-1">
        <InputField
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(val) => setFormData({ ...formData, password: val })}
          showToggle
          returnKeyType="done"
          textContentType="password"
          autoComplete="password"
          onSubmitEditing={handleSubmit}
        />
        <View className="flex flex-row justify-end">
          <TouchableOpacity
            activeOpacity={0.7}
            accessibilityRole="button"
            onPress={() => ShowAlert("Contacta con el administrador", "Si olvidaste tu contraseña, contacta con el administrador")}
            className="min-h-[44px] justify-center px-1"
          >
            <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
              ¿Olvidaste tu contraseña?
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Button
        label="Iniciar Sesión"
        size="lg"
        fullWidth
        loading={isLoading}
        disabled={isLoading}
        onPress={handleSubmit}
        className="mt-2"
      />
    </View>
  );
};

const SignInScreen: React.FC = () => {
  const { signIn } = useSession();

  const handleLogin = async (data: LoginFormData) => {
    try {
      await signIn(data);
      router.replace("/");
    } catch (error: any) {
      const messageError = typeof error === "string" ? error : error?.message || "Ocurrió un error inesperado";
      ShowAlert("Error de inicio de sesión", messageError);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background-light dark:bg-background-dark"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="bg-background-light dark:bg-background-dark"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <View className="relative flex flex-1 w-full flex-col overflow-hidden items-center justify-center p-4 py-10">
          <View className="absolute top-0 left-0 right-0 h-64 bg-primary/5 pointer-events-none" />

          <View className="w-full max-w-[400px] flex flex-col gap-6 z-10">
            <View className="flex flex-col items-center gap-2">
              <View className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-2">
                <Icon name="token" size={28} tone="primary" decorative />
              </View>
              <Text className="text-primary text-sm font-bold tracking-wide uppercase">Informe de Servicio</Text>
              <Text className="text-text-main-light dark:text-text-main-dark text-3xl font-bold tracking-tight text-center">
                Bienvenido
              </Text>
              <Text className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal text-center max-w-xs">
                Inicia sesión para registrar la actividad mensual
              </Text>
            </View>

            <LoginForm onLogin={handleLogin} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignInScreen;
