import { Person } from "@/types/person.types";
import { Link, usePathname } from "expo-router";
import React, { useState } from "react";
import { Modal, Pressable, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from "react-native";

import { ShowAlert } from "@/components/alert";
import { Badge, getPersonBadges } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { cardShadow } from "@/components/ui/card";
import { useHasPermission } from "@/hooks/useHasPermission";
import { personService } from "@/services/person.service";

interface PersonCardProps {
  person: Person;
  onPress?: () => void;
  onDelete?: () => void;
}

export const DeleteConfirmationModal = ({
  visible,
  onClose,
  onConfirm,
  personName,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  personName: string;
}) => {
  const [inputValue, setInputValue] = useState("");
  const isValid = inputValue.trim().toLowerCase() === personName.trim().toLowerCase();

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 bg-black/50 items-center justify-center p-4" onPress={onClose}>
        <Pressable
          className="w-full max-w-sm bg-card-light dark:bg-card-dark rounded-2xl p-6 border border-border-input-light dark:border-border-input-dark"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="items-center mb-4">
            <View className="bg-red-50 dark:bg-red-900/20 p-3 rounded-full mb-3">
              <Icon name="delete-forever" size={32} tone="danger" decorative />
            </View>
            <Text className="text-xl font-bold text-text-main-light dark:text-text-main-dark text-center">
              Confirmar eliminación
            </Text>
          </View>

          <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center mb-6">
            Para confirmar, escribe el nombre completo de la persona:{"\n"}
            <Text className="font-bold text-text-main-light dark:text-text-main-dark">{personName}</Text>
          </Text>

          <TextInput
            className="w-full bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark rounded-xl px-4 h-12 text-text-main-light dark:text-text-main-dark mb-6"
            placeholder="Escribe el nombre aquí"
            placeholderTextColor="#94a3b8"
            value={inputValue}
            onChangeText={setInputValue}
            autoFocus
            accessibilityLabel="Escribe el nombre completo para confirmar"
          />

          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 h-12 rounded-xl items-center justify-center bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark"
              onPress={onClose}
              accessibilityRole="button"
            >
              <Text className="text-text-main-light dark:text-text-main-dark font-semibold">Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 h-12 rounded-xl items-center justify-center ${
                isValid ? "bg-red-600" : "bg-red-200 dark:bg-red-900/40"
              }`}
              onPress={onConfirm}
              disabled={!isValid}
              accessibilityRole="button"
              accessibilityState={{ disabled: !isValid }}
            >
              <Text className="text-white font-semibold text-center">Eliminar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const MenuOptions = ({
  person,
  visible,
  onClose,
  position,
  onDelete,
}: {
  person: Person;
  visible: boolean;
  onClose: () => void;
  position: { top: number; right: number };
  onDelete?: () => void;
}) => {
  const pathname = usePathname();
  const canDelete = useHasPermission("PERSON_DELETE");
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const itsOnTeamsScreen = pathname.includes("teams");
  const itsOnPeopleScreen = pathname.includes("people");

  const fullName = `${person.first_name.trim()} ${person.last_name.trim()}`;

  const handleDeleteConfirm = async () => {
    setDeleteModalVisible(false);
    try {
      await personService.deletePerson(person.id);
      ShowAlert("Éxito", "La persona ha sido eliminada correctamente.");
      if (onDelete) onDelete();
    } catch (error) {
      console.error("Error deleting person:", error);
      ShowAlert("Error", "No se pudo eliminar a la persona.");
    }
  };

  const itemClass =
    "min-h-[44px] p-3 flex-row items-center gap-3 rounded-lg active:bg-slate-50 dark:active:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800";

  return (
    <>
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={handleDeleteConfirm}
        personName={fullName}
      />
      <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
        <Pressable style={{ flex: 1, backgroundColor: "transparent" }} onPress={onClose}>
          <View
            style={[
              {
                position: "absolute",
                top: position.top,
                right: position.right,
                width: 200,
                borderRadius: 12,
                padding: 4,
              },
              cardShadow,
            ]}
            className="bg-card-light dark:bg-card-dark border border-border-input-light dark:border-border-input-dark"
          >
            {itsOnPeopleScreen && (
              <Link href={`/people/${person.id}/reports/record`} asChild>
                <TouchableOpacity className={itemClass} onPress={onClose} accessibilityRole="button">
                  <Icon name="history" size={20} tone="secondary" decorative />
                  <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Ver registro</Text>
                </TouchableOpacity>
              </Link>
            )}
            {itsOnTeamsScreen && (
              <Link href={`/people/${person.id}/reports/new`} asChild>
                <TouchableOpacity className={itemClass} onPress={onClose} accessibilityRole="button">
                  <Icon name="post-add" size={20} tone="secondary" decorative />
                  <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Agregar registro</Text>
                </TouchableOpacity>
              </Link>
            )}
            <Link href={`/people/${person.id}?view=true`} asChild>
              <TouchableOpacity className={itemClass} onPress={onClose} accessibilityRole="button">
                <Icon name="visibility" size={20} tone="secondary" decorative />
                <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Ver detalles</Text>
              </TouchableOpacity>
            </Link>
            <Link href={`/people/${person.id}?edit=true`} asChild>
              <TouchableOpacity className={itemClass} onPress={onClose} accessibilityRole="button">
                <Icon name="edit" size={20} tone="secondary" decorative />
                <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Editar</Text>
              </TouchableOpacity>
            </Link>
            {canDelete && (
              <TouchableOpacity
                className="min-h-[44px] p-3 flex-row items-center gap-3 rounded-lg active:bg-red-50 dark:active:bg-red-900/20 hover:bg-red-50 dark:hover:bg-red-900/20"
                accessibilityRole="button"
                onPress={() => {
                  onClose();
                  setDeleteModalVisible(true);
                }}
              >
                <Icon name="delete-outline" size={20} tone="danger" decorative />
                <Text className="text-red-600 dark:text-red-400 font-medium text-sm">Eliminar</Text>
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const PersonCard: React.FC<PersonCardProps> = ({ person, onPress, onDelete }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
  const buttonRef = React.useRef<View>(null);
  const { height } = useWindowDimensions();

  const badges = getPersonBadges(person);

  const handleOpenMenu = () => {
    buttonRef.current?.measure((x, y, width, heightMeasure, pageX, pageY) => {
      const estimatedMenuHeight = 232;
      const opensUp = pageY + estimatedMenuHeight > height - 16;
      setMenuPosition({
        top: opensUp ? Math.max(16, pageY - estimatedMenuHeight + heightMeasure) : pageY + heightMeasure - 40,
        right: 16,
      });
      setMenuVisible(true);
    });
  };

  const fullName = `${person.first_name.trim()} ${person.last_name.trim()}`;

  return (
    <>
      <MenuOptions
        person={person}
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        position={menuPosition}
        onDelete={onDelete}
      />
      <View
        className="flex flex-row items-center gap-2 bg-card-light dark:bg-card-dark p-3 rounded-2xl border border-border-input-light dark:border-border-input-dark"
        style={cardShadow}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${fullName}, ${person.is_active ? "activo" : "inactivo"}${
            !person.already_sent_last_report ? ", sin último informe enviado" : ""
          }`}
          className="flex-1 min-w-0 flex-row items-center gap-3 px-1 py-1 rounded-xl active:bg-surface-input-light dark:active:bg-slate-800/50 hover:bg-surface-input-light dark:hover:bg-slate-800/50"
        >
          <View className="relative">
            <View className="flex items-center justify-center h-12 w-12 rounded-full border border-border-input-light dark:border-border-input-dark bg-surface-input-light dark:bg-surface-input-dark">
              <Text className="text-text-main-light dark:text-text-main-dark font-bold text-base">
                {person.first_name?.charAt(0).toUpperCase() + person.last_name?.charAt(0).toUpperCase()}
              </Text>
            </View>

            {!person.already_sent_last_report && (
              <View
                accessible
                accessibilityLabel="Sin último informe enviado"
                className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-amber-500 border-2 border-card-light dark:border-card-dark"
              />
            )}
          </View>

          <View className="flex-1 min-w-0">
            <Text
              className="text-text-main-light dark:text-text-main-dark text-base font-bold"
              numberOfLines={1}
            >
              {fullName}
            </Text>

            <View className="flex-row flex-wrap items-center gap-1.5 mt-1">
              {badges.map((badge) => (
                <Badge key={badge.key} label={badge.label} tone={badge.tone} />
              ))}
              <Badge label={person.is_active ? "Activo" : "Inactivo"} tone={person.is_active ? "green" : "red"} />
            </View>
          </View>
        </TouchableOpacity>

        <View ref={buttonRef}>
          <TouchableOpacity
            onPress={handleOpenMenu}
            accessibilityRole="button"
            accessibilityLabel={`Más acciones para ${fullName}`}
            hitSlop={4}
            className="w-11 h-11 items-center justify-center rounded-full bg-surface-input-light dark:bg-surface-input-dark active:bg-slate-100 dark:active:bg-slate-700"
            activeOpacity={0.6}
          >
            <Icon name="more-vert" size={22} tone="secondary" decorative />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

export default PersonCard;
