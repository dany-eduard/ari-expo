import { Icon } from "@/components/ui/icon";
import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { InputFieldProps } from "./types";

/**
 * Input reutilizable (Android, iOS, Web) con soporte de teclado, autocompletado,
 * mensajes de error/ayuda y etiquetas accesibles.
 */
const InputField: React.FC<InputFieldProps> = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  icon,
  iconPosition = "right",
  showToggle,
  disabled = false,
  autoCapitalize,
  autoComplete,
  textContentType,
  returnKeyType,
  keyboardType,
  onSubmitEditing,
  error,
  helperText,
  maxLength,
  accessibilityLabel,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const getKeyboardType = () => {
    if (keyboardType) return keyboardType;
    switch (type) {
      case "email":
        return "email-address";
      case "number":
        return "numeric";
      case "phone":
        return "phone-pad";
      default:
        return "default";
    }
  };

  const getAutoCapitalize = () => {
    if (autoCapitalize) return autoCapitalize;
    if (type === "email" || type === "password") return "none";
    return "sentences";
  };

  const getAutoComplete = () => {
    if (autoComplete) return autoComplete;
    switch (type) {
      case "email":
        return "email";
      case "password":
        return "password";
      case "phone":
        return "tel";
      default:
        return "off";
    }
  };

  const hasLeftIcon = icon && iconPosition === "left" && !showToggle;
  const hasRightIcon = (icon && iconPosition === "right" && !showToggle) || showToggle;

  return (
    <View className="flex flex-col gap-1.5">
      <Text className="text-text-main-light dark:text-text-main-dark text-sm font-medium ml-1">{label}</Text>
      <View className="relative w-full">
        {hasLeftIcon && (
          <View className="absolute left-4 top-0 h-14 justify-center z-10 pointer-events-none">
            <Icon name={icon as any} size={20} tone="muted" decorative />
          </View>
        )}

        <TextInput
          className={`w-full rounded-xl border ${
            error
              ? "border-red-400 dark:border-red-500"
              : "border-border-input-light dark:border-border-input-dark"
          } bg-surface-input-light dark:bg-surface-input-dark h-14 ${
            hasLeftIcon ? "pl-12" : "pl-4"
          } ${hasRightIcon ? "pr-12" : "pr-4"} text-base text-text-main-light dark:text-text-main-dark focus:border-primary ${
            disabled ? "opacity-60" : ""
          }`}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          value={value}
          onChangeText={onChange}
          secureTextEntry={showToggle ? !isVisible : type === "password"}
          keyboardType={getKeyboardType()}
          autoCapitalize={getAutoCapitalize()}
          autoCorrect={false}
          autoComplete={getAutoComplete() as any}
          textContentType={textContentType as any}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          maxLength={maxLength}
          cursorColor="#2563eb"
          selectionColor="#2563eb"
          editable={!disabled}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityState={{ disabled }}
          accessibilityHint={error || helperText}
        />

        {icon && iconPosition === "right" && !showToggle && (
          <View className="absolute right-4 top-0 h-14 justify-center z-10 pointer-events-none">
            <Icon name={icon as any} size={20} tone="muted" decorative />
          </View>
        )}

        {showToggle && (
          <TouchableOpacity
            onPress={() => setIsVisible(!isVisible)}
            className="absolute right-0 top-0 h-14 w-12 items-center justify-center"
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            hitSlop={4}
          >
            <Icon name={isVisible ? "visibility-off" : "visibility"} size={20} tone="muted" decorative />
          </TouchableOpacity>
        )}
      </View>
      {error ? (
        <Text className="text-xs text-red-600 dark:text-red-400 ml-1" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text className="text-xs text-text-secondary-light dark:text-text-secondary-dark ml-1">{helperText}</Text>
      ) : null}
    </View>
  );
};

export default InputField;
