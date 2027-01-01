import { Icon } from "@/components/ui/icon";
import React, { useMemo, useState } from "react";
import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";
import { BottomSheet } from "../bottom-sheet";
import { SelectFieldProps } from "./types";

/**
 * Select reutilizable (Android, iOS, Web). Presentación responsive vía BottomSheet:
 * hoja inferior en mobile, diálogo centrado en desktop.
 */
const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  placeholder,
  onChange,
  options,
  disabled,
  multiple,
  searchable = false,
  searchPlaceholder = "Buscar…",
  emptyMessage = "Sin resultados",
}) => {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");
  const [tempValues, setTempValues] = useState<string[]>([]);

  const selectedValues = useMemo<string[]>(() => {
    if (multiple) return Array.isArray(value) ? value : [];
    return typeof value === "string" && value ? [value] : [];
  }, [multiple, value]);

  const open = () => {
    if (disabled) return;
    setQuery("");
    if (multiple) setTempValues(Array.isArray(value) ? [...value] : []);
    setVisible(true);
  };

  const close = () => {
    setVisible(false);
    setQuery("");
  };

  const handleCancel = () => {
    // En modo múltiple se descartan los cambios no confirmados.
    if (multiple) setTempValues(Array.isArray(value) ? [...value] : []);
    close();
  };

  const handleConfirmMultiple = () => {
    onChange(tempValues);
    close();
  };

  const handleSelect = (val: string) => {
    if (multiple) {
      setTempValues((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
    } else {
      onChange(val);
      close();
    }
  };

  const isSelected = (val: string) => (multiple ? tempValues.includes(val) : value === val);

  const filteredOptions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(term));
  }, [options, query]);

  const getDisplayText = () => {
    if (multiple) {
      const selectedLabels = options.filter((opt) => selectedValues.includes(opt.value)).map((opt) => opt.label);
      return selectedLabels.length > 0 ? selectedLabels.join(", ") : placeholder || "Selecciona opciones";
    }
    const selectedOption = options.find((opt) => opt.value === value);
    return selectedOption ? selectedOption.label : placeholder || "Selecciona una opción";
  };

  const hasSelection = multiple ? selectedValues.length > 0 : !!value;

  return (
    <View className="flex flex-col gap-2">
      <Text className="text-text-main-light dark:text-text-main-dark text-sm font-medium ml-1">{label}</Text>

      <TouchableOpacity
        onPress={open}
        activeOpacity={0.7}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
        className={`w-full rounded-xl border border-border-input-light dark:border-border-input-dark bg-surface-input-light dark:bg-surface-input-dark h-14 pl-4 pr-12 flex-row items-center shadow-sm ${
          disabled ? "opacity-60" : ""
        }`}
      >
        <Text
          numberOfLines={1}
          className={`flex-1 text-base ${
            hasSelection
              ? "text-text-main-light dark:text-text-main-dark"
              : "text-text-secondary-light/60 dark:text-text-secondary-dark/60"
          }`}
        >
          {getDisplayText()}
        </Text>
        <View className="absolute right-3 top-0 h-full justify-center pointer-events-none">
          <Icon name="expand-more" size={22} tone="muted" decorative />
        </View>
      </TouchableOpacity>

      <BottomSheet visible={visible} onClose={handleCancel} title={label}>
        {searchable && (
          <View className="px-4 pt-3 pb-2">
            <View className="flex-row items-center rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark px-3 h-11">
              <Icon name="search" size={20} tone="muted" decorative />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={searchPlaceholder}
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                autoCorrect={false}
                className="flex-1 ml-2 text-base text-text-main-light dark:text-text-main-dark py-0"
                accessibilityLabel={searchPlaceholder}
              />
              {query.length > 0 && (
                <TouchableOpacity
                  onPress={() => setQuery("")}
                  accessibilityRole="button"
                  accessibilityLabel="Limpiar búsqueda"
                  hitSlop={8}
                  className="w-11 h-11 items-center justify-center -mr-2"
                >
                  <Icon name="close" size={18} tone="muted" decorative />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        <FlatList
          data={filteredOptions}
          keyExtractor={(item) => item.value}
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: 340 }}
          ListEmptyComponent={
            <View className="py-10 items-center">
              <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark">{emptyMessage}</Text>
            </View>
          }
          renderItem={({ item }) => {
            const selected = isSelected(item.value);
            return (
              <TouchableOpacity
                onPress={() => handleSelect(item.value)}
                accessibilityRole={multiple ? "checkbox" : "button"}
                accessibilityState={multiple ? { checked: selected } : { selected }}
                className={`min-h-[52px] px-5 py-3 flex-row items-center justify-between border-b border-slate-50 dark:border-slate-800 ${
                  selected ? "bg-primary/5 dark:bg-primary/10" : "active:bg-slate-50 dark:active:bg-slate-800"
                }`}
              >
                <Text
                  className={`flex-1 text-base ${
                    selected ? "text-primary font-semibold" : "text-text-main-light dark:text-text-main-dark"
                  }`}
                >
                  {item.label}
                </Text>
                {selected && <Icon name="check-circle" size={22} tone="primary" decorative />}
              </TouchableOpacity>
            );
          }}
        />

        {multiple && (
          <View className="p-4 gap-2 border-t border-border-input-light dark:border-border-input-dark">
            <TouchableOpacity
              onPress={handleConfirmMultiple}
              activeOpacity={0.8}
              accessibilityRole="button"
              className="w-full items-center justify-center h-12 rounded-xl bg-primary active:bg-primary-hover"
            >
              <Text className="text-white font-semibold text-base">Confirmar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleCancel}
              activeOpacity={0.8}
              accessibilityRole="button"
              className="w-full items-center justify-center h-12 rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark"
            >
              <Text className="text-text-main-light dark:text-text-main-dark font-semibold text-base">Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}
      </BottomSheet>
    </View>
  );
};

export default SelectField;
