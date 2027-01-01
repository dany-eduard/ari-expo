import { ShowAlert } from "@/components/alert";
import { useSession } from "@/components/ctx";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import InputField from "@/components/ui/inputField";
import SelectField from "@/components/ui/selectField";
import { ServerStatusBanner } from "@/components/ui/server-status-banner";
import { congregationService } from "@/services/congregation.service";
import {
  checkServerHealth,
  getConnectionErrorMessage,
  getLoginErrorMessage,
  isRetryableConnectionError,
  isWakeRetryCancelledError,
  runServerWakeRetry,
  WakeRetryController,
} from "@/services/server-connection";
import { LoginFormData, LoginFormProps } from "@/types/auth.types";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";

type ConnectionStatus =
  | { kind: "ready" }
  | { kind: "connecting" }
  | { kind: "retrying"; secondsLeft: number; retryNumber: number; maxRetries: number }
  | { kind: "error"; title: string; description?: string };

const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState<LoginFormData>({
    congregation: "",
    email: "",
    password: "",
  });

  const [congregations, setCongregations] = useState<{ label: string; value: string }[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({ kind: "connecting" });
  const [loginStatus, setLoginStatus] = useState<ConnectionStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialControllerRef = useRef<WakeRetryController | null>(null);
  const loginControllerRef = useRef<WakeRetryController | null>(null);
  const mountedRef = useRef(true);

  const isInitialReady = connectionStatus.kind === "ready";

  const loadInitialData = useCallback(async () => {
    initialControllerRef.current?.cancel();
    const controller = new WakeRetryController();
    initialControllerRef.current = controller;
    setConnectionStatus({ kind: "connecting" });

    try {
      const response = await runServerWakeRetry(
        async (_attempt, timeoutMs) => {
          await checkServerHealth(timeoutMs);
          return congregationService.getCongregations({ limit: 1000 });
        },
        {
          controller,
          onAttempt: () => {
            if (mountedRef.current) setConnectionStatus({ kind: "connecting" });
          },
          onRetryCountdown: (secondsLeft, retryNumber, maxRetries) => {
            if (mountedRef.current) {
              setConnectionStatus({ kind: "retrying", secondsLeft, retryNumber, maxRetries });
            }
          },
        },
      );

      if (!mountedRef.current || controller.isCancelled) return;

      if (response && response.data.length > 0) {
        setCongregations(
          response.data.map((congregation: any) => ({
            label: `${congregation.name} ${congregation?.code || ""}`.trim(),
            value: congregation.id,
          })),
        );
      }
      setConnectionStatus({ kind: "ready" });
    } catch (error) {
      if (!mountedRef.current) return;
      if (isWakeRetryCancelledError(error)) {
        setConnectionStatus({
          kind: "error",
          title: "Conexión cancelada",
          description: "Puedes reintentar cuando quieras.",
        });
        return;
      }
      setConnectionStatus({
        kind: "error",
        title: "No pudimos conectar con el servidor",
        description: getConnectionErrorMessage(error),
      });
    } finally {
      if (initialControllerRef.current === controller) {
        initialControllerRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      initialControllerRef.current?.cancel();
      loginControllerRef.current?.cancel();
      initialControllerRef.current = null;
      loginControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleSubmit = async () => {
    if (isSubmitting || !isInitialReady) return;
    if (!formData.email || !formData.password || !formData.congregation) {
      ShowAlert("Error", "Por favor completa todos los campos");
      return;
    }

    const controller = new WakeRetryController();
    loginControllerRef.current = controller;
    setIsSubmitting(true);
    setLoginStatus({ kind: "connecting" });

    try {
      await runServerWakeRetry(
        async () => {
          await onLogin(formData);
        },
        {
          controller,
          onAttempt: () => {
            if (mountedRef.current) setLoginStatus({ kind: "connecting" });
          },
          onRetryCountdown: (secondsLeft, retryNumber, maxRetries) => {
            if (mountedRef.current) {
              setLoginStatus({ kind: "retrying", secondsLeft, retryNumber, maxRetries });
            }
          },
        },
      );
      if (mountedRef.current) setLoginStatus(null);
    } catch (error) {
      if (!mountedRef.current) return;
      if (isWakeRetryCancelledError(error)) {
        setLoginStatus(null);
      } else if (isRetryableConnectionError(error)) {
        setLoginStatus(null);
        ShowAlert(
          "No pudimos conectar con el servidor",
          "El servidor puede tardar hasta un minuto en activarse. Revisa tu conexión e inténtalo de nuevo.",
          [
            { text: "Cerrar", style: "cancel" },
            {
              text: "Reintentar",
              onPress: () => {
                handleSubmit();
              },
            },
          ],
        );
      } else {
        setLoginStatus(null);
        ShowAlert("Error de inicio de sesión", getLoginErrorMessage(error));
      }
    } finally {
      if (mountedRef.current) setIsSubmitting(false);
      if (loginControllerRef.current === controller) {
        loginControllerRef.current = null;
      }
    }
  };

  const activeController = () =>
    loginStatus ? loginControllerRef.current : initialControllerRef.current;

  const handleRetryNow = () => {
    activeController()?.retryNow();
  };

  const handleCancelRetry = () => {
    activeController()?.cancel();
  };

  const bannerStatus: ConnectionStatus | null =
    loginStatus ?? (connectionStatus.kind === "ready" ? null : connectionStatus);

  const renderStatusBanner = () => {
    if (!bannerStatus) return null;

    if (bannerStatus.kind === "connecting") {
      return (
        <ServerStatusBanner
          state="connecting"
          title="Conectando con el servidor…"
          description="Si el servicio estaba inactivo, puede tardar unos segundos en despertar."
        />
      );
    }

    if (bannerStatus.kind === "retrying") {
      return (
        <ServerStatusBanner
          state="retrying"
          title="El servidor está iniciando"
          description="Estamos intentando conectar de nuevo automáticamente."
          secondsLeft={bannerStatus.secondsLeft}
          retryNumber={bannerStatus.retryNumber}
          maxRetries={bannerStatus.maxRetries}
          onRetryNow={handleRetryNow}
          onCancel={handleCancelRetry}
        />
      );
    }

    if (bannerStatus.kind === "error") {
      return (
        <ServerStatusBanner
          state="error"
          title={bannerStatus.title}
          description={bannerStatus.description}
          onRetry={loginStatus ? undefined : loadInitialData}
        />
      );
    }

    return null;
  };

  return (
    <View className="flex flex-col gap-5 mt-4">
      {renderStatusBanner()}

      <SelectField
        label="Congregación"
        placeholder={
          isInitialReady
            ? "Busca y selecciona tu congregación"
            : connectionStatus.kind === "error"
              ? "No se pudieron cargar las congregaciones"
              : "Cargando congregaciones…"
        }
        value={formData.congregation}
        onChange={(val) => setFormData({ ...formData, congregation: val })}
        options={congregations}
        searchable
        searchPlaceholder="Buscar congregación por nombre o código…"
        emptyMessage={
          connectionStatus.kind === "error"
            ? "Reintenta la conexión para cargar las congregaciones"
            : "No se encontraron congregaciones"
        }
        disabled={!isInitialReady || isSubmitting}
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
        disabled={isSubmitting}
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
          disabled={isSubmitting}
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
        loading={isSubmitting}
        disabled={isSubmitting || !isInitialReady}
        onPress={handleSubmit}
        className="mt-2"
      />
    </View>
  );
};

const SignInScreen: React.FC = () => {
  const { signIn } = useSession();

  const handleLogin = async (data: LoginFormData) => {
    await signIn(data);
    router.replace("/");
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
