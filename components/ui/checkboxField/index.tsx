import { Icon } from "@/components/ui/icon";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface CheckboxFieldProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

const CheckboxField: React.FC<CheckboxFieldProps> = ({ label, value, onChange, disabled }) => {
  return (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      activeOpacity={0.7}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      accessibilityLabel={label}
      className={`w-full flex flex-row items-center justify-between px-3.5 min-h-[52px] rounded-xl bg-card-light dark:bg-card-dark border border-border-input-light dark:border-border-input-dark active:bg-surface-input-light dark:active:bg-slate-800 ${
        disabled ? "opacity-60" : ""
      }`}
    >
      <Text className="text-text-main-light dark:text-text-main-dark font-medium ml-0.5 flex-1 pr-2 text-sm">
        {label}
      </Text>
      <View
        className={`h-6 w-6 rounded-md border-2 items-center justify-center ${
          value
            ? "bg-primary border-primary"
            : "bg-surface-input-light dark:bg-surface-input-dark border-border-input-light dark:border-border-input-dark"
        }`}
      >
        {value && <Icon name="check" size={16} color="#ffffff" decorative />}
      </View>
    </TouchableOpacity>
  );
};

export default CheckboxField;
