import { ShowAlert } from "@/components/alert";
import PersonCard from "@/components/people/personCard";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { NoData } from "@/components/ui/no-data";
import { AppHeader } from "@/components/ui/screen";
import { LoadingState } from "@/components/ui/state-view";
import { useResponsive } from "@/hooks/use-responsive";
import { teamService } from "@/services/team.service";
import { Person } from "@/types/person.types";
import { Team } from "@/types/team.types";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { FlatList, Modal, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TeamDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { numColumns, isMobile } = useResponsive();
  const insets = useSafeAreaInsets();
  const [team, setTeam] = useState<Team | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const fetchTeam = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await teamService.getTeamById(id);
      data.total_people = data.people.length;
      data.total_active_people = data.people.filter((person: Person) => person.is_active).length;
      data.people.sort((a: Person, b: Person) => a.last_name.localeCompare(b.last_name));
      setTeam(data);
    } catch (error) {
      console.error("Error fetching team:", error);
      ShowAlert("Error", "No se pudo cargar la información del grupo");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      fetchTeam();
    }, [fetchTeam]),
  );

  const handleDeleteGroup = () => {
    ShowAlert("Confirmar", "¿Estás seguro de que deseas eliminar este grupo?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await teamService.deleteTeam(id);
            ShowAlert("Éxito", "Grupo eliminado correctamente");
            router.back();
          } catch {
            ShowAlert("Error", "No se pudo eliminar el grupo");
          }
        },
      },
    ]);
  };

  const TeamMenu = () => (
    <Modal transparent visible={menuVisible} animationType="fade" onRequestClose={() => setMenuVisible(false)}>
      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={() => setMenuVisible(false)}
        activeOpacity={1}
        accessibilityLabel="Cerrar menú"
      >
        <View
          style={{
            position: "absolute",
            top: (insets?.top || 0) + 54,
            right: 16,
            width: 210,
            borderRadius: 12,
            padding: 4,
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.12)",
            elevation: 5,
          }}
          className="bg-card-light dark:bg-card-dark border border-border-input-light dark:border-border-input-dark"
        >
          <TouchableOpacity
            onPress={() => {
              setMenuVisible(false);
              router.push(`/teams/edit/${id}`);
            }}
            accessibilityRole="button"
            className="min-h-[48px] p-3 border-b border-border-input-light dark:border-border-input-dark flex-row items-center gap-3 active:bg-slate-50 dark:active:bg-slate-800 rounded-t-lg"
          >
            <Icon name="edit" size={20} tone="secondary" decorative />
            <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Editar grupo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setMenuVisible(false);
              handleDeleteGroup();
            }}
            accessibilityRole="button"
            className="min-h-[48px] p-3 flex-row items-center gap-3 active:bg-red-50 dark:active:bg-red-900/20 rounded-b-lg"
          >
            <Icon name="delete" size={20} tone="danger" decorative />
            <Text className="text-red-600 dark:text-red-400 font-medium text-sm">Eliminar grupo</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  if (isLoading && !team) return <LoadingState />;

  if (!team)
    return (
      <View className="flex-1 bg-background-light dark:bg-background-dark">
        <AppHeader title="Detalle del grupo" onBack={() => router.back()} />
        <NoData title="No se encontró el grupo" icon="group-off" />
      </View>
    );

  const renderHeader = () => (
    <View className="px-4 lg:px-0 pt-4 pb-2">
      <View className="flex-row items-center gap-3 mb-5">
        <View className="w-16 h-16 rounded-full bg-primary/10 items-center justify-center">
          <Icon name="group" size={32} tone="primary" decorative />
        </View>
        <View className="flex-1 min-w-0">
          <Text className="text-2xl font-bold text-text-main-light dark:text-text-main-dark" numberOfLines={2}>
            {team.name}
          </Text>
          <Text className="text-text-secondary-light dark:text-text-secondary-dark font-medium">
            Congregación {team?.congregation?.name}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-3 mb-5">
        <Card className="flex-1 p-4">
          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-semibold mb-1">
            Miembros
          </Text>
          <Text
            className="text-2xl font-bold text-text-main-light dark:text-text-main-dark"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {team.total_people || 0}
          </Text>
        </Card>
        <View className="flex-1 p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl border border-green-100 dark:border-green-900/30">
          <Text className="text-green-700 dark:text-green-400 text-sm font-semibold mb-1">Activos</Text>
          <Text
            className="text-2xl font-bold text-green-800 dark:text-green-300"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {team.total_active_people || 0}
          </Text>
        </View>
      </View>

      {team.people.length > 0 && (
        <Text className="text-text-main-light dark:text-text-main-dark text-lg font-bold tracking-tight">
          Miembros del grupo
        </Text>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <AppHeader
        title={team.name}
        onBack={() => router.back()}
        right={
          <TouchableOpacity
            onPress={() => setMenuVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Más acciones del grupo"
            className="w-11 h-11 items-center justify-center rounded-full active:bg-slate-100 dark:active:bg-slate-800"
          >
            <Icon name="more-vert" size={24} tone="secondary" decorative />
          </TouchableOpacity>
        }
      />

      <TeamMenu />

      <View className="flex-1 w-full max-w-7xl mx-auto">
        <FlatList
          data={team.people}
          keyExtractor={(item) => item.id.toString()}
          key={`grid-${numColumns}`}
          numColumns={numColumns}
          ListHeaderComponent={renderHeader}
          renderItem={({ item }) => (
            <View
              style={{
                flex: isMobile ? undefined : 1 / numColumns,
                paddingHorizontal: isMobile ? 16 : 6,
                paddingBottom: 12,
              }}
            >
              <PersonCard person={item} onDelete={fetchTeam} onPress={() => router.push(`/people/${item.id}/reports/record`)} />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: isMobile ? 0 : 10 }}
          ListEmptyComponent={<NoData title="No hay personas en este grupo" icon="group-off" />}
          className="flex-1"
        />
      </View>
    </View>
  );
}
