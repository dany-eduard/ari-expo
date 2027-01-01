import { ShowAlert } from "@/components/alert";
import { DeleteConfirmationModal } from "@/components/people/personCard";
import { Badge, getPersonBadges } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useHasPermission } from "@/hooks/useHasPermission";
import { personService } from "@/services/person.service";
import { Person } from "@/types/person.types";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";

interface PeopleTableProps {
  people: Person[];
  onDelete?: () => void;
}

/** Vista de tabla para desktop (>= 1024). Usa solo campos existentes de Person. */
export default function PeopleTable({ people, onDelete }: PeopleTableProps) {
  const canDelete = useHasPermission("PERSON_DELETE");
  const [personToDelete, setPersonToDelete] = useState<Person | null>(null);

  const confirmDelete = async () => {
    if (!personToDelete) return;
    const target = personToDelete;
    setPersonToDelete(null);
    try {
      await personService.deletePerson(target.id);
      ShowAlert("Éxito", "La persona ha sido eliminada correctamente.");
      onDelete?.();
    } catch (error) {
      console.error("Error deleting person:", error);
      ShowAlert("Error", "No se pudo eliminar a la persona.");
    }
  };

  const fullName = personToDelete
    ? `${personToDelete.first_name.trim()} ${personToDelete.last_name.trim()}`
    : "";

  const actionClass =
    "w-11 h-11 rounded-lg items-center justify-center bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark active:bg-slate-100 dark:active:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700";

  return (
    <View>
      <DeleteConfirmationModal
        visible={!!personToDelete}
        onClose={() => setPersonToDelete(null)}
        onConfirm={confirmDelete}
        personName={fullName}
      />

      <View className="rounded-2xl border border-border-input-light dark:border-border-input-dark bg-card-light dark:bg-card-dark overflow-hidden">
        {/* Encabezado */}
        <View className="flex-row items-center px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-border-input-light dark:border-border-input-dark">
          <Text className="flex-[2.2] text-xs font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">
            Nombre
          </Text>
          <Text style={{ width: 120 }} className="text-xs font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">
            Contacto
          </Text>
          <Text className="flex-[2] text-xs font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">
            Privilegios
          </Text>
          <Text style={{ width: 110 }} className="text-xs font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">
            Estado
          </Text>
          <Text style={{ width: 288 }} className="text-right text-xs font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">
            Acciones
          </Text>
        </View>

        {people.map((person) => {
          const name = `${person.first_name.trim()} ${person.last_name.trim()}`;
          const badges = getPersonBadges(person);
          return (
            <View
              key={person.id}
              className="flex-row items-center px-4 py-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0 hover:bg-surface-input-light dark:hover:bg-slate-800/40"
            >
              <Pressable
                onPress={() => router.push(`/people/${person.id}/reports/new`)}
                accessibilityRole="button"
                accessibilityLabel={`Registrar informe de ${name}`}
                className="flex-[2.2] flex-row items-center gap-3 pr-3 min-w-0"
              >
                <View className="h-9 w-9 rounded-full border border-border-input-light dark:border-border-input-dark bg-surface-input-light dark:bg-surface-input-dark items-center justify-center">
                  <Text className="text-xs font-bold text-text-main-light dark:text-text-main-dark">
                    {person.first_name?.charAt(0).toUpperCase() + person.last_name?.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1 min-w-0">
                  <Text numberOfLines={1} className="text-sm font-semibold text-text-main-light dark:text-text-main-dark">
                    {name}
                  </Text>
                  {!person.already_sent_last_report ? (
                    <Text className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">Sin último informe</Text>
                  ) : null}
                </View>
              </Pressable>

              <Text
                style={{ width: 120 }}
                className="text-sm text-text-secondary-light dark:text-text-secondary-dark"
                numberOfLines={1}
              >
                {person.number_phone || "—"}
              </Text>

              <View className="flex-[2] flex-row flex-wrap gap-1 pr-3">
                {badges.length > 0 ? (
                  badges.map((badge) => <Badge key={badge.key} label={badge.label} tone={badge.tone} />)
                ) : (
                  <Badge label="Publicador" tone="slate" />
                )}
              </View>

              <View style={{ width: 110 }} className="flex-row items-center gap-1 flex-wrap">
                <Badge label={person.is_active ? "Activo" : "Inactivo"} tone={person.is_active ? "green" : "red"} />
              </View>

              <View style={{ width: 288 }} className="flex-row items-center justify-end gap-1.5">
                <Pressable
                  onPress={() => router.push(`/people/${person.id}/reports/record`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver registro de ${name}`}
                  hitSlop={4}
                  className={actionClass}
                >
                  <Icon name="history" size={18} tone="secondary" decorative />
                </Pressable>
                <Pressable
                  onPress={() => router.push(`/people/${person.id}?view=true`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver detalles de ${name}`}
                  hitSlop={4}
                  className={actionClass}
                >
                  <Icon name="visibility" size={18} tone="secondary" decorative />
                </Pressable>
                <Pressable
                  onPress={() => router.push(`/people/${person.id}?edit=true`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Editar a ${name}`}
                  hitSlop={4}
                  className={actionClass}
                >
                  <Icon name="edit" size={18} tone="secondary" decorative />
                </Pressable>
                {canDelete && (
                  <Pressable
                    onPress={() => setPersonToDelete(person)}
                    accessibilityRole="button"
                    accessibilityLabel={`Eliminar a ${name}`}
                    hitSlop={4}
                    className={actionClass}
                  >
                    <Icon name="delete-outline" size={18} tone="danger" decorative />
                  </Pressable>
                )}
                <Button
                  label="Informe"
                  size="sm"
                  className="px-3"
                  onPress={() => router.push(`/people/${person.id}/reports/new`)}
                />
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
