import type { KeyboardTypeOptions, ReturnKeyTypeOptions } from "react-native";

export interface InputFieldProps {
  label: string;
  type?: "text" | "password" | "email" | "number" | "phone";
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  icon?: string;
  iconPosition?: "left" | "right";
  showToggle?: boolean;
  disabled?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoComplete?: string;
  textContentType?: "none" | "name" | "givenName" | "familyName" | "emailAddress" | "telephoneNumber" | "password" | "newPassword";
  returnKeyType?: ReturnKeyTypeOptions;
  keyboardType?: KeyboardTypeOptions;
  onSubmitEditing?: () => void;
  error?: string;
  helperText?: string;
  maxLength?: number;
  accessibilityLabel?: string;
}
