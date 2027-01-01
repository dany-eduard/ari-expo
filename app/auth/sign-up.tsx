import { ShowAlert } from "@/components/alert";
import { useSession } from "@/components/ctx";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import InputField from "@/components/ui/inputField";
import SelectField from "@/components/ui/selectField";
import { authService } from "@/services/auth.service";
import { congregationService } from "@/services/congregation.service";
import { rolesService } from "@/services/roles.service";
import { Redirect, router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

export default function SignUpScreen() {
  const { user, isLoading: isSessionLoading } = useSession();
  const [congregations, setCongregations] = useState<{ label: string; value: string }[]>([]);
  const [roles, setRoles] = useState<{ label: string; value: string }[]>([]);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    congregation_id: "",
    roles: [] as string[],
  });
  const [isLoading, setIsLoading] = useState(false);

  const isAuthorized = user?.roles?.includes("admin") || user?.roles?.includes("secretario");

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

  const fetchRoles = useCallback(async () => {
    try {
      const response = await rolesService.getRoles();
      if (!response || response.length === 0) return;
      // Secretary can assign all roles except admin
      const filteredRoles = user?.roles?.includes("admin") ? response : response.filter((r: any) => r.name !== "admin");
      setRoles(filteredRoles.map((role: any) => ({ label: role.description, value: role.name })));
    } catch (error) {
      console.error("Error fetching roles:", error);
      ShowAlert("Error", "Ocurrió un error al cargar los roles");
    }
  }, [user?.roles]);

  useEffect(() => {
    if (isAuthorized) {
      fetchCongregations();
      fetchRoles();
    }
  }, [isAuthorized, fetchCongregations, fetchRoles]);

  const validatePassword = (password: string) => {
    const requirements = [
      { regex: /.{8,}/, message: "Mínimo 8 caracteres" },
      { regex: /[A-Z]/, message: "Al menos una mayúscula" },
      { regex: /[a-z]/, message: "Al menos una minúscula" },
      { regex: /[0-9]/, message: "Al menos un número" },
      { regex: /[!@#$%^&*(),.?":{}|<>]/, message: "Al menos un carácter especial" },
    ];

    const failed = requirements.filter((req) => !req.regex.test(password));
    return {
      isValid: failed.length === 0,
      errors: failed.map((f) => f.message),
    };
  };

  const handleSignUp = async () => {
    if (
      !formData.first_name ||
      !formData.last_name ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.congregation_id ||
      formData.roles.length === 0
    ) {
      ShowAlert("Error", "Por favor completa todos los campos obligatorios, incluyendo al menos un rol.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      ShowAlert("Error", "Las contraseñas no coinciden");
      return;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      ShowAlert("Contraseña poco segura", "Tu contraseña debe cumplir con:\n\n• " + passwordValidation.errors.join("\n• "));
      return;
    }

    setIsLoading(true);
    try {
      await authService.register({
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        congregation_id: formData.congregation_id,
        roles: formData.roles,
      });
      ShowAlert("Éxito", "Usuario creado correctamente", [{ text: "OK", onPress: () => router.replace("/") }]);
    } catch (error: any) {
      ShowAlert("Error", error?.message || "Ocurrió un error al crear la cuenta");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSessionLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background-light dark:bg-background-dark">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!isAuthorized) {
    return <Redirect href="/" />;
  }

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
        <View className="relative flex flex-1 w-full flex-col overflow-hidden items-center justify-center p-4">
          <View className="absolute top-0 left-0 right-0 h-64 bg-primary/5 pointer-events-none" />

          <View className="w-full max-w-[440px] flex flex-col gap-6 z-10 py-10">
            <View className="flex flex-col items-center gap-2">
              <View className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-2">
                <Icon name="person-add" size={28} tone="primary" decorative />
              </View>
              <Text className="text-primary text-sm font-bold tracking-wide uppercase">Informe de Servicio</Text>
              <Text className="text-text-main-light dark:text-text-main-dark text-3xl font-bold tracking-tight text-center">
                Registrar Usuario
              </Text>
              <Text className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal text-center max-w-xs">
                Crea una cuenta para empezar a gestionar los registros en tu congregación
              </Text>
            </View>

            <View className="flex flex-col gap-4">
              <InputField
                label="Nombres"
                placeholder="Juan"
                value={formData.first_name}
                onChange={(val) => setFormData({ ...formData, first_name: val })}
                icon="person"
                autoCapitalize="words"
                autoComplete="name-given"
                textContentType="givenName"
                returnKeyType="next"
              />

              <InputField
                label="Apellidos"
                placeholder="Pérez"
                value={formData.last_name}
                onChange={(val) => setFormData({ ...formData, last_name: val })}
                icon="person"
                autoCapitalize="words"
                autoComplete="name-family"
                textContentType="familyName"
                returnKeyType="next"
              />

              <InputField
                label="Correo electrónico"
                type="email"
                placeholder="ejemplo@email.com"
                value={formData.email}
                onChange={(val) => setFormData({ ...formData, email: val })}
                icon="mail"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
              />

              <SelectField
                label="Congregación"
                placeholder="Selecciona una congregación"
                value={formData.congregation_id}
                onChange={(val) => setFormData({ ...formData, congregation_id: val })}
                options={congregations}
                searchable
                searchPlaceholder="Buscar congregación por nombre o código…"
              />

              <SelectField
                label="Roles a asignar"
                placeholder="Selecciona uno o más roles"
                value={formData.roles}
                multiple
                onChange={(val) => setFormData({ ...formData, roles: val })}
                options={roles}
              />

              <InputField
                label="Contraseña"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(val) => setFormData({ ...formData, password: val })}
                showToggle
                helperText="Mínimo 8 caracteres, con mayúscula, minúscula, número y carácter especial."
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
              />

              <InputField
                label="Confirmar contraseña"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(val) => setFormData({ ...formData, confirmPassword: val })}
                showToggle
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSignUp}
              />

              <Button
                label="Crear Usuario"
                size="lg"
                fullWidth
                loading={isLoading}
                disabled={isLoading}
                onPress={handleSignUp}
                className="mt-4"
              />
            </View>

            <View className="flex flex-row items-center justify-center gap-1 mt-2">
              <Button label="Volver a ajustes" variant="ghost" size="sm" onPress={() => router.back()} />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
