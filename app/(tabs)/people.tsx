import { useSession } from "@/components/ctx";
import FilterBar from "@/components/people/filterBar";
import PersonCard from "@/components/people/personCard";
import PeopleTable from "@/components/people/peopleTable";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { NoData } from "@/components/ui/no-data";
import { ErrorState, LoadingState } from "@/components/ui/state-view";
import { PERSON_CATEGORIES } from "@/constants/person";
import { useResponsive } from "@/hooks/use-responsive";
import { personService } from "@/services/person.service";
import { Categories, Person } from "@/types/person.types";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Platform, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PeopleScreen() {
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useResponsive();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<keyof Categories | "is_inactive" | "is_male" | "not_sent_last_report">();
  const [people, setPeople] = useState<Person[]>([]);

  const fetchPeople = useCallback(async () => {
    if (!user?.congregation_id) return;
    setIsLoading(true);
    setHasError(false);
    try {
      const data = await personService.getPersonsByCongregationId(user.congregation_id);
      data.sort((a: Person, b: Person) => a.last_name.localeCompare(b.last_name));
      setPeople(data);
    } catch (error) {
      console.error("Error fetching people:", error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [user?.congregation_id]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchPeople();
    setIsRefreshing(false);
  }, [fetchPeople]);

  const filteredPeople = useMemo(() => {
    return people.filter((person) => {
      const fullName = `${person.first_name || ""} ${person.last_name || ""}`;
      const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase());
      if (!activeCategory) return matchesSearch;
      let matchesCategory = false;

      if (activeCategory === "is_inactive") {
        matchesCategory = person.is_active === false;
      } else if (activeCategory === "is_male") {
        matchesCategory = person.sex === "MALE";
      } else if (activeCategory === "is_female") {
        matchesCategory = person.sex === "FEMALE";
      } else if (activeCategory === "not_sent_last_report") {
        matchesCategory = person.already_sent_last_report === false && person.is_active === true;
      } else {
        matchesCategory = (person[activeCategory as keyof Person] as unknown) === true;
      }
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, activeCategory, people]);

  // La tabla necesita ancho suficiente para todas las columnas; en 1024-1279 usamos tarjetas de 2 columnas.
  const showTable = isLargeDesktop;
  const gridColumns = isTablet || (isDesktop && !showTable) ? 2 : 1;
  const flatListKey = `grid-${gridColumns}`;

  const handleClearFilters = () => {
    setSearchTerm("");
    setActiveCategory(undefined);
  };

  useFocusEffect(
    useCallback(() => {
      fetchPeople();
    }, [fetchPeople]),
  );

  const listEmpty = () => {
    if (isLoading && people.length === 0) return <LoadingState />;
    if (hasError && people.length === 0) {
      return (
        <ErrorState
          title="No se pudieron cargar las personas"
          description="Revisa tu conexión e inténtalo de nuevo."
          onRetry={fetchPeople}
        />
      );
    }
    return <NoData title="No se encontraron personas" handleClearFilters={handleClearFilters} />;
  };

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View
        className="z-50 bg-background-light/95 dark:bg-background-dark/95 border-b border-border-input-light dark:border-border-input-dark"
        style={Platform.OS === "web" ? { position: "sticky", top: 0 } : {}}
      >
        <View className="max-w-7xl mx-auto w-full px-4 lg:px-6 pt-3 pb-3 gap-3">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 min-w-0">
              <View className="flex-row items-center gap-2">
                <Text className="text-2xl lg:text-3xl font-bold tracking-tight text-text-main-light dark:text-text-main-dark">
                  Personas
                </Text>
                <View className="bg-primary/10 px-2.5 py-0.5 rounded-full">
                  <Text className="text-sm font-semibold text-primary">{filteredPeople.length}</Text>
                </View>
              </View>
              <Text numberOfLines={1} className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                Congregación {user?.congregation || ""}
              </Text>
            </View>

            {isDesktop && (
              <Button
                label="Añadir persona"
                size="md"
                icon={<Icon name="add" size={20} tone="inverse" decorative />}
                onPress={() => router.push("/people/new")}
              />
            )}
          </View>

          <View className={`${isDesktop ? "flex-row items-center gap-4" : "flex-col gap-3"} w-full`}>
            <View className="relative flex-1 flex-row items-center">
              <View className="absolute left-3 z-10">
                <Icon name="search" size={20} tone="muted" decorative />
              </View>
              <TextInput
                value={searchTerm}
                onChangeText={setSearchTerm}
                className={`flex-1 h-12 pl-10 ${searchTerm ? "pr-11" : "pr-4"} text-base rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark text-text-main-light dark:text-text-main-dark focus:border-primary`}
                placeholder="Buscar por nombre…"
                placeholderTextColor="#94a3b8"
                cursorColor="#2563eb"
                selectionColor="#2563eb"
                textAlignVertical="center"
                returnKeyType="search"
                autoCapitalize="words"
                autoCorrect={false}
                accessibilityLabel="Buscar personas por nombre"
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

            <View className={isDesktop ? "flex-1 min-w-0 overflow-hidden" : "w-full overflow-hidden"}>
              <FilterBar
                categories={{
                  ...PERSON_CATEGORIES,
                  is_inactive: "Inactivos",
                  not_sent_last_report: "Sin último informe",
                }}
                activeCategory={activeCategory!}
                onSelectCategory={(cat) =>
                  setActiveCategory(cat as keyof Categories | "is_inactive" | "is_male" | "not_sent_last_report")
                }
              />
            </View>
          </View>
        </View>
      </View>

      {/* Contenido */}
      <View className="flex-1 w-full max-w-7xl mx-auto">
        {showTable ? (
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32, flexGrow: 1 }}
            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={["#2563eb"]} tintColor="#2563eb" />
            }
          >
            {isLoading && people.length === 0 ? (
              <LoadingState />
            ) : hasError && people.length === 0 ? (
              <ErrorState
                title="No se pudieron cargar las personas"
                description="Revisa tu conexión e inténtalo de nuevo."
                onRetry={fetchPeople}
              />
            ) : filteredPeople.length === 0 ? (
              <NoData title="No se encontraron personas" handleClearFilters={handleClearFilters} />
            ) : (
              <PeopleTable people={filteredPeople} onDelete={fetchPeople} />
            )}
          </ScrollView>
        ) : (
          <FlatList
            key={flatListKey}
            data={filteredPeople}
            numColumns={gridColumns}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{
              padding: isMobile ? 12 : isDesktop ? 24 : 16,
              paddingBottom: isDesktop ? 40 : 120,
              flexGrow: 1,
            }}
            columnWrapperStyle={gridColumns > 1 ? { gap: 0 } : undefined}
            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} colors={["#2563eb"]} tintColor="#2563eb" />
            }
            renderItem={({ item }) => (
              <View style={{ flex: 1 / gridColumns, padding: 6 }}>
                <PersonCard
                  person={item}
                  onDelete={fetchPeople}
                  onPress={() => router.push(`/people/${item.id}/reports/new`)}
                />
              </View>
            )}
            ListEmptyComponent={listEmpty()}
          />
        )}
      </View>

      {/* FAB solo mobile/tablet */}
      {!isDesktop && (
        <TouchableOpacity
          className="absolute bottom-6 right-5 h-14 w-14 rounded-full bg-primary items-center justify-center"
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Añadir persona"
          style={{
            shadowColor: "#2563eb",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.28,
            shadowRadius: 12,
            elevation: 6,
          }}
          onPress={() => router.push("/people/new")}
        >
          <Icon name="person-add" size={26} tone="inverse" decorative />
        </TouchableOpacity>
      )}
    </View>
  );
}
