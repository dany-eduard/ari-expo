import { useSession } from "@/components/ctx";
import TeamCard from "@/components/teams/teamCard";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { NoData } from "@/components/ui/no-data";
import { ErrorState, LoadingState } from "@/components/ui/state-view";
import { useResponsive } from "@/hooks/use-responsive";
import { teamService } from "@/services/team.service";
import { Person } from "@/types/person.types";
import { Team } from "@/types/team.types";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Platform, RefreshControl, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TeamsScreen() {
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isMobile, isDesktop, numColumns } = useResponsive();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [teams, setTeams] = useState<Team[]>([]);

  const fetchTeams = useCallback(async () => {
    if (!user?.congregation_id) return;
    setIsLoading(true);
    setHasError(false);
    try {
      const data = await teamService.getTeamsByCongregationId(user.congregation_id);
      for (const team of data) {
        team.total_people = team.people.length;
        team.total_active_people = team.people.filter((person: Person) => person.is_active).length;
        delete team.people;
      }
      setTeams(data);
    } catch (error) {
      console.error("Error fetching teams:", error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.congregation_id]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchTeams();
    setIsRefreshing(false);
  }, [fetchTeams]);

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      return team.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [searchTerm, teams]);

  const handleClearFilters = () => {
    setSearchTerm("");
  };

  useFocusEffect(
    useCallback(() => {
      fetchTeams();
    }, [fetchTeams]),
  );

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark" style={{ paddingTop: insets.top }}>
      <View
        className="z-50 bg-background-light/95 dark:bg-background-dark/95 border-b border-border-input-light dark:border-border-input-dark"
        style={Platform.OS === "web" ? { position: "sticky", top: 0 } : {}}
      >
        <View className="max-w-7xl mx-auto w-full px-4 lg:px-6 pt-3 pb-3 gap-3">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 min-w-0">
              <Text className="text-2xl lg:text-3xl font-bold tracking-tight text-text-main-light dark:text-text-main-dark">
                Grupos
              </Text>
              <Text numberOfLines={1} className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                Congregación {user?.congregation || ""}
              </Text>
            </View>
            {isDesktop && (
              <Button
                label="Nuevo grupo"
                size="md"
                icon={<Icon name="add" size={20} tone="inverse" decorative />}
                onPress={() => router.push("/teams/new")}
              />
            )}
          </View>

          <View className="relative flex-1 flex-row items-center">
            <View className="absolute left-3 z-10">
              <Icon name="search" size={20} tone="muted" decorative />
            </View>
            <TextInput
              value={searchTerm}
              onChangeText={setSearchTerm}
              className={`flex-1 h-12 pl-10 ${searchTerm ? "pr-11" : "pr-4"} text-base rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark text-text-main-light dark:text-text-main-dark focus:border-primary`}
              placeholder="Buscar grupo…"
              placeholderTextColor="#94a3b8"
              cursorColor="#2563eb"
              selectionColor="#2563eb"
              textAlignVertical="center"
              returnKeyType="search"
              autoCorrect={false}
              accessibilityLabel="Buscar grupos"
            />
            {searchTerm.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchTerm("")}
                className="absolute right-0 top-0 h-12 w-11 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Limpiar búsqueda"
                hitSlop={4}
              >
                <Icon name="close" size={20} tone="muted" decorative />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <View className="flex-1 w-full max-w-7xl mx-auto">
        <FlatList
          key={`grid-${numColumns}`}
          data={filteredTeams}
          numColumns={numColumns}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{
            padding: isDesktop ? 24 : isMobile ? 12 : 16,
            paddingBottom: isDesktop ? 40 : 120,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={["#2563eb"]} tintColor="#2563eb" />
          }
          renderItem={({ item }) => (
            <View style={{ flex: 1 / numColumns, padding: 6 }}>
              <TeamCard team={item} onPress={() => router.push(`/teams/${item.id}`)} />
            </View>
          )}
          ListEmptyComponent={
            isLoading && teams.length === 0 ? (
              <LoadingState />
            ) : hasError && teams.length === 0 ? (
              <ErrorState
                title="No se pudieron cargar los grupos"
                description="Revisa tu conexión e inténtalo de nuevo."
                onRetry={fetchTeams}
              />
            ) : (
              <NoData title="No se encontraron grupos" handleClearFilters={handleClearFilters} />
            )
          }
        />
      </View>

      {!isDesktop && (
        <TouchableOpacity
          className="absolute bottom-6 right-5 h-14 w-14 rounded-full bg-primary items-center justify-center"
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Nuevo grupo"
          style={{
            shadowColor: "#2563eb",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.28,
            shadowRadius: 12,
            elevation: 6,
          }}
          onPress={() => router.push("/teams/new")}
        >
          <Icon name="add" size={28} tone="inverse" decorative />
        </TouchableOpacity>
      )}
    </View>
  );
}
