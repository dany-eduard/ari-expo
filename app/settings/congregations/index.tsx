import { ShowAlert } from "@/components/alert";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { AppHeader } from "@/components/ui/screen";
import { ErrorState, LoadingState } from "@/components/ui/state-view";
import { useResponsive } from "@/hooks/use-responsive";
import { congregationService } from "@/services/congregation.service";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function CongregationsScreen() {
  const { isDesktop } = useResponsive();
  const [search, setSearch] = useState("");
  const [congregations, setCongregations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Edit State
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Create State
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createCode, setCreateCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const fetchCongregations = useCallback(
    async (pageNum = 1, shouldRefresh = false) => {
      try {
        setHasError(false);
        if (pageNum === 1 && !shouldRefresh) setIsLoading(true);
        const response = await congregationService.getCongregations({
          page: pageNum,
          limit: 15,
          search: search.trim() || undefined,
          includeCount: true,
        });

        if (pageNum === 1) {
          setCongregations(response.data);
        } else {
          setCongregations((prev) => [...prev, ...response.data]);
        }
        setTotal(response.meta.total);
        setPage(pageNum);
      } catch (error) {
        console.error("Error fetching congregations:", error);
        if (pageNum === 1) setHasError(true);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCongregations(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchCongregations]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCongregations(1, true);
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && congregations.length < total) {
      setIsLoadingMore(true);
      fetchCongregations(page + 1);
    }
  };

  const handleDelete = async (item: any) => {
    if (item._count.people > 0) {
      ShowAlert("No se puede eliminar", "Esta congregación tiene publicadores asociados.");
      return;
    }

    ShowAlert("Eliminar congregación", `¿Estás seguro de que deseas eliminar la congregación "${item.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await congregationService.deleteCongregation(item.id);
            fetchCongregations(1, true);
          } catch (error: any) {
            ShowAlert("Error", error.message);
          }
        },
      },
    ]);
  };

  const handleUpdate = async () => {
    if (!editingItem || !newName.trim()) return;
    setIsUpdating(true);
    try {
      await congregationService.updateCongregation(editingItem.id, {
        name: newName.trim(),
        code: newCode.trim() || undefined,
      });
      setEditingItem(null);
      fetchCongregations(1, true);
    } catch (error: any) {
      ShowAlert("Error", error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreate = async () => {
    if (!createName.trim() || !createCode.trim()) {
      ShowAlert("Error", "El nombre y el código son obligatorios.");
      return;
    }
    setIsCreating(true);
    try {
      await congregationService.createCongregation({
        name: createName.trim(),
        code: createCode.trim(),
      });
      setIsCreateModalVisible(false);
      setCreateName("");
      setCreateCode("");
      fetchCongregations(1, true);
    } catch (error: any) {
      ShowAlert("Error", error.message);
    } finally {
      setIsCreating(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <Card padded={false} className="mx-4 mb-3 p-4">
      <View className="flex-row justify-between items-start gap-2">
        <View className="flex-1 min-w-0">
          <Text className="text-base font-bold text-text-main-light dark:text-text-main-dark" numberOfLines={1}>
            {item.name}
          </Text>
          <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
            Código: {item.code || "N/A"}
          </Text>
        </View>
        <View className="flex-row gap-1.5">
          <TouchableOpacity
            onPress={() => {
              setEditingItem(item);
              setNewName(item.name);
              setNewCode(item.code || "");
            }}
            accessibilityRole="button"
            accessibilityLabel={`Editar congregación ${item.name}`}
            className="w-11 h-11 items-center justify-center rounded-full bg-primary/10 active:bg-primary/15"
          >
            <Icon name="edit" size={19} tone="primary" decorative />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            accessibilityRole="button"
            accessibilityLabel={`Eliminar congregación ${item.name}`}
            className="w-11 h-11 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/30 active:bg-red-100 dark:active:bg-red-900/50"
          >
            <Icon name="delete" size={19} tone="danger" decorative />
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-row items-center gap-4 mt-3">
        <View className="flex-row items-center gap-1.5">
          <Icon name="group" size={16} tone="muted" decorative />
          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            {item._count.people} publicadores
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Icon name="calendar-today" size={14} tone="muted" decorative />
          <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <AppHeader
        widthClass="max-w-4xl"
        title="Congregaciones"
        onBack={() => router.back()}
        right={
          isDesktop ? (
            <Button
              label="Nueva congregación"
              size="sm"
              icon={<Icon name="add" size={20} tone="inverse" decorative />}
              onPress={() => {
                setCreateName("");
                setCreateCode("");
                setIsCreateModalVisible(true);
              }}
            />
          ) : undefined
        }
      />

      <View className="w-full max-w-4xl mx-auto px-4 pt-3 pb-1">
        <View className="flex-row items-center bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-3 h-12">
          <Icon name="search" size={20} tone="muted" decorative />
          <TextInput
            className="flex-1 ml-2 text-text-main-light dark:text-text-main-dark text-base py-0"
            placeholder="Buscar por nombre o código…"
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Buscar congregaciones por nombre o código"
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearch("")}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
              className="w-11 h-11 items-center justify-center -mr-2"
            >
              <Icon name="close" size={20} tone="muted" decorative />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View className="flex-1 w-full max-w-4xl mx-auto">
        <FlatList
          data={congregations}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: isDesktop ? 40 : 110, flexGrow: 1 }}
          onRefresh={handleRefresh}
          refreshing={isRefreshing}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isLoadingMore ? <ActivityIndicator size="small" color="#2563eb" className="py-4" /> : null
          }
          ListEmptyComponent={
            isLoading ? (
              <LoadingState />
            ) : hasError ? (
              <ErrorState
                title="No se pudieron cargar las congregaciones"
                description="Revisa tu conexión e inténtalo de nuevo."
                onRetry={() => fetchCongregations(1)}
              />
            ) : (
              <View className="py-20 items-center px-4">
                <View className="bg-surface-input-light dark:bg-surface-input-dark p-5 rounded-full mb-3">
                  <Icon name="info-outline" size={42} tone="muted" decorative />
                </View>
                <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center">
                  No se encontraron congregaciones
                </Text>
              </View>
            )
          }
        />
      </View>

      {/* Edit Modal */}
      <BottomSheet visible={!!editingItem} onClose={() => setEditingItem(null)} title="Editar congregación">
        <View className="p-5 gap-4">
          <View>
            <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5 ml-1">
              Nombre
            </Text>
            <TextInput
              className="bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-4 h-12 text-text-main-light dark:text-text-main-dark"
              value={newName}
              onChangeText={setNewName}
              autoFocus
              accessibilityLabel="Nombre de la congregación"
            />
          </View>
          <View>
            <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5 ml-1">
              Código
            </Text>
            <TextInput
              className="bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-4 h-12 text-text-main-light dark:text-text-main-dark"
              value={newCode}
              onChangeText={setNewCode}
              placeholder="Ej: ABC-123"
              placeholderTextColor="#94a3b8"
              autoCapitalize="characters"
              accessibilityLabel="Código de la congregación"
            />
          </View>
          <View className="flex-row gap-3 mt-1">
            <Button label="Cancelar" variant="secondary" className="flex-1" onPress={() => setEditingItem(null)} />
            <Button
              label="Guardar"
              className="flex-1"
              onPress={handleUpdate}
              loading={isUpdating}
              disabled={isUpdating || !newName.trim()}
            />
          </View>
        </View>
      </BottomSheet>

      {/* Create Modal */}
      <BottomSheet
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        title="Nueva congregación"
      >
        <View className="p-5 gap-4">
          <View>
            <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5 ml-1">
              Nombre
            </Text>
            <TextInput
              className="bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-4 h-12 text-text-main-light dark:text-text-main-dark"
              value={createName}
              onChangeText={setCreateName}
              placeholder="Nombre de la congregación"
              placeholderTextColor="#94a3b8"
              autoFocus
              accessibilityLabel="Nombre de la nueva congregación"
            />
          </View>
          <View>
            <Text className="text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1.5 ml-1">
              Código
            </Text>
            <TextInput
              className="bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-4 h-12 text-text-main-light dark:text-text-main-dark"
              value={createCode}
              onChangeText={setCreateCode}
              placeholder="Ej: ABC-123"
              placeholderTextColor="#94a3b8"
              autoCapitalize="characters"
              accessibilityLabel="Código de la nueva congregación"
            />
          </View>
          <View className="flex-row gap-3 mt-1">
            <Button
              label="Cancelar"
              variant="secondary"
              className="flex-1"
              onPress={() => setIsCreateModalVisible(false)}
            />
            <Button
              label="Crear"
              className="flex-1"
              onPress={handleCreate}
              loading={isCreating}
              disabled={isCreating || !createName.trim() || !createCode.trim()}
            />
          </View>
        </View>
      </BottomSheet>

      {!isDesktop && !editingItem && !isCreateModalVisible && (
        <TouchableOpacity
          onPress={() => {
            setCreateName("");
            setCreateCode("");
            setIsCreateModalVisible(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Nueva congregación"
          className="absolute bottom-6 right-5 w-14 h-14 bg-primary rounded-full items-center justify-center"
          style={{
            shadowColor: "#2563eb",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.28,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <Icon name="add" size={30} tone="inverse" decorative />
        </TouchableOpacity>
      )}
    </View>
  );
}
