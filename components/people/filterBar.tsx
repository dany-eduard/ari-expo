import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface FilterBarProps {
  categories: Record<string, string>;
  activeCategory: string | undefined;
  onSelectCategory: (category: string | undefined) => void;
}

/**
 * Barra de filtros por categoría (horizontal scroll en todos los tamaños).
 */
const FilterBar: React.FC<FilterBarProps> = ({ categories, activeCategory, onSelectCategory }) => {
  const allCategories = {
    Todos: "Todos",
    ...categories,
  };

  return (
    <View className="w-full">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 0,
          gap: 8,
          flexDirection: "row",
          alignItems: "center",
        }}
        className="flex-grow-0"
      >
        {Object.entries(allCategories).map(([key, value]) => {
          const isActive = activeCategory === key || (key === "Todos" && !activeCategory);
          return (
            <TouchableOpacity
              key={key}
              onPress={() => onSelectCategory(key === "Todos" ? undefined : key)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              className={`flex-row items-center justify-center px-4 min-h-[44px] rounded-xl border ${
                isActive
                  ? "bg-primary border-primary"
                  : "bg-card-light dark:bg-card-dark border-border-input-light dark:border-border-input-dark active:bg-surface-input-light dark:active:bg-slate-800"
              }`}
            >
              <Text
                className={`text-sm font-semibold whitespace-nowrap ${
                  isActive ? "text-white" : "text-text-secondary-light dark:text-text-secondary-dark"
                }`}
              >
                {value}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default FilterBar;
