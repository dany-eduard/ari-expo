export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectFieldProps {
  label: string;
  value: string | string[];
  placeholder?: string;
  onChange: (value: any) => void;
  options: SelectOption[];
  disabled?: boolean;
  multiple?: boolean;
  /** Habilita el buscador dentro de la lista (útil para listas largas como congregaciones). */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
}
