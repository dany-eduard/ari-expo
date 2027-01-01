import { Icon } from "@/components/ui/icon";
import { dateToISOString, formatUTCToLocaleString, getUTCDateObject } from "@/utils/date.utils";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { BottomSheet } from "../bottom-sheet";

interface DateFieldProps {
  label: string;
  value: string; // Format: YYYY-MM-DD
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: string;
  disabled?: boolean;
}

const months = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const ITEM_HEIGHT = 44;

const DateField: React.FC<DateFieldProps> = ({ label, value, onChange, placeholder, icon, disabled }) => {
  const [modalVisible, setModalVisible] = useState(false);

  const {
    day: initialDay,
    month: initialMonth,
    year: initialYear,
  } = value ? getUTCDateObject(value) : { day: new Date().getDate(), month: new Date().getMonth(), year: new Date().getFullYear() };

  const [tempDay, setTempDay] = useState(initialDay);
  const [tempMonth, setTempMonth] = useState(initialMonth);
  const [tempYear, setTempYear] = useState(initialYear);

  const dayScrollRef = useRef<ScrollView>(null);
  const monthScrollRef = useRef<ScrollView>(null);
  const yearScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (value) {
      const { day, month, year } = getUTCDateObject(value);
      setTempDay(day);
      setTempMonth(month);
      setTempYear(year);
    }
  }, [value]);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const range = [];
    for (let i = currentYear; i >= currentYear - 100; i--) {
      range.push(i);
    }
    return range;
  }, []);

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const days = useMemo(() => {
    const totalDays = getDaysInMonth(tempMonth, tempYear);
    const range = [];
    for (let i = 1; i <= totalDays; i++) {
      range.push(i);
    }
    return range;
  }, [tempMonth, tempYear]);

  // Al abrir, centra las columnas en la fecha seleccionada.
  useEffect(() => {
    if (!modalVisible) return;
    const timer = setTimeout(() => {
      dayScrollRef.current?.scrollTo({ y: Math.max(0, (tempDay - 1) * ITEM_HEIGHT), animated: false });
      monthScrollRef.current?.scrollTo({ y: Math.max(0, tempMonth * ITEM_HEIGHT), animated: false });
      const yearIndex = years.indexOf(tempYear);
      yearScrollRef.current?.scrollTo({ y: Math.max(0, (yearIndex >= 0 ? yearIndex : 0) * ITEM_HEIGHT), animated: false });
    }, 60);
    return () => clearTimeout(timer);
    // Solo al abrir el sheet; la selección se maneja con los toques.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalVisible]);

  const handleClose = () => {
    if (value) {
      const { day, month, year } = getUTCDateObject(value);
      setTempDay(day);
      setTempMonth(month);
      setTempYear(year);
    }
    setModalVisible(false);
  };

  const handleConfirm = () => {
    const maxDays = getDaysInMonth(tempMonth, tempYear);
    const finalDay = Math.min(tempDay, maxDays);
    const formattedDate = dateToISOString(tempYear, tempMonth, finalDay);
    onChange(formattedDate);
    setModalVisible(false);
  };

  const handleToday = () => {
    const now = new Date();
    setTempDay(now.getDate());
    setTempMonth(now.getMonth());
    setTempYear(now.getFullYear());
  };

  const displayDate = value ? formatUTCToLocaleString(value) : placeholder || "Seleccionar fecha";

  const renderColumn = (
    title: string,
    items: { key: string | number; label: string; selected: boolean; onPress: () => void }[],
    ref: React.RefObject<ScrollView | null>,
  ) => (
    <View className="flex-1 border-r border-border-input-light dark:border-border-input-dark last:border-r-0">
      <Text className="text-center text-xs font-bold text-slate-400 py-2">{title}</Text>
      <ScrollView ref={ref} showsVerticalScrollIndicator={false} style={{ height: ITEM_HEIGHT * 5 }}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.key}
            onPress={item.onPress}
            accessibilityRole="button"
            accessibilityState={{ selected: item.selected }}
            style={{ height: ITEM_HEIGHT }}
            className={`items-center justify-center ${item.selected ? "bg-primary/10" : ""}`}
          >
            <Text
              className={`text-base ${
                item.selected ? "text-primary font-bold" : "text-text-main-light dark:text-text-main-dark"
              }`}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View className="flex flex-col gap-2">
      <Text className="text-text-main-light dark:text-text-main-dark text-sm font-medium ml-1">{label}</Text>

      <TouchableOpacity
        onPress={() => setModalVisible(true)}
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
            value ? "text-text-main-light dark:text-text-main-dark" : "text-text-secondary-light/60 dark:text-text-secondary-dark/60"
          }`}
        >
          {displayDate}
        </Text>
        <View className="absolute right-3 top-0 h-full justify-center pointer-events-none">
          <Icon name={(icon as any) || "calendar-today"} size={20} tone="muted" decorative />
        </View>
      </TouchableOpacity>

      <BottomSheet visible={modalVisible} onClose={handleClose} title={label}>
        <View className="flex-row border-b border-border-input-light dark:border-border-input-dark">
          {renderColumn(
            "Día",
            days.map((d) => ({
              key: d,
              label: String(d),
              selected: tempDay === d,
              onPress: () => setTempDay(d),
            })),
            dayScrollRef,
          )}
          {renderColumn(
            "Mes",
            months.map((m, index) => ({
              key: m,
              label: m,
              selected: tempMonth === index,
              onPress: () => setTempMonth(index),
            })),
            monthScrollRef,
          )}
          {renderColumn(
            "Año",
            years.map((y) => ({
              key: y,
              label: String(y),
              selected: tempYear === y,
              onPress: () => setTempYear(y),
            })),
            yearScrollRef,
          )}
        </View>

        <View className="p-4 gap-2 border-t border-border-input-light dark:border-border-input-dark">
          <TouchableOpacity
            onPress={handleConfirm}
            accessibilityRole="button"
            className="items-center justify-center h-12 rounded-xl bg-primary active:bg-primary-hover"
            activeOpacity={0.8}
          >
            <Text className="text-white font-semibold text-base">Confirmar</Text>
          </TouchableOpacity>
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={handleToday}
              accessibilityRole="button"
              className="flex-1 items-center justify-center h-11 rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark"
            >
              <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Hoy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleClose}
              accessibilityRole="button"
              className="flex-1 items-center justify-center h-11 rounded-xl bg-surface-input-light dark:bg-surface-input-dark border border-border-input-light dark:border-border-input-dark"
            >
              <Text className="text-text-main-light dark:text-text-main-dark font-medium text-sm">Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </BottomSheet>
    </View>
  );
};

export default DateField;
