import { ShowAlert } from "@/components/alert";
import { useSession } from "@/components/ctx";
import SyncResultModal from "@/components/SyncResultModal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icon";
import { APP_VERSION } from "@/constants/config";
import { personService } from "@/services/person.service";
import { reportService, ZipProgress } from "@/services/report.service";
import { currentYear, getInitialPeriod, getServiceYear } from "@/utils/date.utils";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const { month, year } = getInitialPeriod();
  const serviceYear = getServiceYear(month, year);
  const { user, signOut } = useSession();
  const insets = useSafeAreaInsets();

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<ZipProgress | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    to_activate: { id: number; name: string }[];
    to_deactivate: { id: number; name: string }[];
  }>({ to_activate: [], to_deactivate: [] });

  const isAdmin = useCallback(() => user?.roles?.includes("admin"), [user]);
  const isSecretary = useCallback(() => user?.roles?.includes("secretario"), [user]);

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

  const handleSyncPeopleStatus = async () => {
    if (!user?.congregation_id) return;
    setIsSyncing(true);

    try {
      const response = await personService.syncPeopleStatus(user.congregation_id);
      setSyncResult({
        to_activate: response?.to_activate || [],
        to_deactivate: response?.to_deactivate || [],
      });
      setShowSyncModal(true);
    } catch (error) {
      console.error("Error syncing people status:", error);
      ShowAlert("Error", "No se pudo sincronizar el estado de los publicadores.");
    } finally {
      setIsSyncing(false);
    }
  };

  const confirmSignOut = () => {
    ShowAlert("Cerrar sesión", "¿Seguro que deseas cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        style: "destructive",
        onPress: signOut,
      },
    ]);
  };

  const rowClass =
    "w-full flex-row items-center justify-between px-4 py-4 min-h-[60px] active:bg-slate-50 dark:active:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50";

  const iconTile = (name: IconName) => (
    <View className="w-10 h-10 rounded-xl bg-primary/10 items-center justify-center">
      <Icon name={name} size={22} tone="primary" decorative />
    </View>
  );

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark" style={{ paddingTop: insets.top }}>
      <View className="bg-background-light/95 dark:bg-background-dark/95 border-b border-border-input-light dark:border-border-input-dark">
        <View className="max-w-2xl mx-auto w-full px-4 lg:px-6 py-3">
          <Text className="text-2xl lg:text-3xl font-bold tracking-tight text-text-main-light dark:text-text-main-dark">
            Ajustes
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}>
        <View className="max-w-2xl mx-auto w-full px-4 lg:px-6 py-5 flex-1 gap-6">
          {/* Informes y análisis */}
          <View className="gap-2">
            <Text className="px-1 text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
              Informes y análisis
            </Text>
            <Card padded={false} className="overflow-hidden">
              {isDownloading && downloadProgress ? (
                <View className="w-full p-4 bg-slate-50 dark:bg-slate-800/50">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm font-semibold text-text-main-light dark:text-text-main-dark">
                      Descargando registros…
                    </Text>
                    <Text className="text-sm font-bold text-primary">{downloadProgress.percent}%</Text>
                  </View>
                  <View className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <View className="h-full bg-primary rounded-full" style={{ width: `${downloadProgress.percent}%` }} />
                  </View>
                  <Text numberOfLines={1} className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                    {downloadProgress.currentFile}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleDownloadReport}
                  disabled={isDownloading}
                  accessibilityRole="button"
                  className={`${rowClass} border-b border-border-input-light dark:border-border-input-dark`}
                >
                  <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                    {iconTile("download")}
                    <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark flex-1">
                      Descargar tarjetas de publicadores ({serviceYear})
                    </Text>
                    {isDownloading && <ActivityIndicator size="small" color="#2563eb" />}
                  </View>
                  <Icon name="chevron-right" size={20} tone="muted" decorative />
                </TouchableOpacity>
              )}

              {/* Deshabilitado: funcionalidad aún no disponible */}
              <View className="w-full flex-row items-center justify-between px-4 py-4 min-h-[60px] border-b border-border-input-light dark:border-border-input-dark opacity-70">
                <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                  {iconTile("bar-chart")}
                  <View className="flex-1">
                    <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark">
                      Análisis por año de servicio
                    </Text>
                  </View>
                </View>
                <Badge label="Próximamente" tone="slate" />
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push("/settings/monthly-summary")}
                accessibilityRole="button"
                className={`${rowClass} border-b border-border-input-light dark:border-border-input-dark`}
              >
                <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                  {iconTile("description")}
                  <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark flex-1">
                    Resumen mensual
                  </Text>
                </View>
                <Icon name="chevron-right" size={20} tone="muted" decorative />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push("/settings/regular-pioneers-activity")}
                accessibilityRole="button"
                className={`${rowClass} border-b border-border-input-light dark:border-border-input-dark`}
              >
                <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                  {iconTile("leaderboard")}
                  <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark flex-1">
                    Análisis de actividad de Precursores Regulares
                  </Text>
                </View>
                <Icon name="chevron-right" size={20} tone="muted" decorative />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleSyncPeopleStatus}
                disabled={isSyncing}
                accessibilityRole="button"
                className={rowClass}
              >
                <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                  {iconTile("sync")}
                  <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark flex-1">
                    Sincronizar estado de publicadores
                  </Text>
                  {isSyncing && <ActivityIndicator size="small" color="#2563eb" />}
                </View>
                <Icon name="chevron-right" size={20} tone="muted" decorative />
              </TouchableOpacity>
            </Card>
          </View>

          {/* Configuración */}
          {(isAdmin() || isSecretary()) && (
            <View className="gap-2">
              <Text className="px-1 text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                Configuración de app
              </Text>
              <Card padded={false} className="overflow-hidden">
                {user?.roles?.includes("admin") && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => router.push("/settings/congregations")}
                    accessibilityRole="button"
                    className={`${rowClass} border-b border-border-input-light dark:border-border-input-dark`}
                  >
                    <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                      {iconTile("group-work")}
                      <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark flex-1">
                        Administrar congregaciones
                      </Text>
                    </View>
                    <Icon name="chevron-right" size={20} tone="muted" decorative />
                  </TouchableOpacity>
                )}
                {(isAdmin() || isSecretary()) && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => router.push("/auth/sign-up")}
                    accessibilityRole="button"
                    className={rowClass}
                  >
                    <View className="flex-row items-center gap-3 flex-1 min-w-0 pr-2">
                      {iconTile("person-add")}
                      <Text className="font-semibold text-[15px] text-text-main-light dark:text-text-main-dark flex-1">
                        Registrar usuario
                      </Text>
                    </View>
                    <Icon name="chevron-right" size={20} tone="muted" decorative />
                  </TouchableOpacity>
                )}
              </Card>
            </View>
          )}

          <View className="mt-auto gap-6 pt-2">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={confirmSignOut}
              accessibilityRole="button"
              className="w-full flex-row items-center justify-center gap-2 h-12 bg-card-light dark:bg-card-dark rounded-xl border border-red-100 dark:border-red-900/30 active:bg-red-50 dark:active:bg-red-900/10"
            >
              <Icon name="logout" size={20} tone="danger" decorative />
              <Text className="text-red-600 dark:text-red-400 font-semibold">Cerrar sesión</Text>
            </TouchableOpacity>

            <View className="items-center py-1 gap-1">
              <Text className="text-text-muted-light dark:text-text-muted-dark text-xs font-medium">
                ARI v{APP_VERSION}
              </Text>
              <Text className="text-text-muted-light/80 dark:text-text-muted-dark/80 text-[10px] uppercase tracking-widest">
                © {currentYear} ARI Mobile App
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <SyncResultModal
        visible={showSyncModal}
        onClose={() => setShowSyncModal(false)}
        toActivate={syncResult.to_activate}
        toDeactivate={syncResult.to_deactivate}
      />
    </View>
  );
}
