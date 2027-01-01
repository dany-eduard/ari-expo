import { EmptyState } from "./state-view";
import type { IconName } from "./icon";

export function NoData({
  title,
  handleClearFilters,
  icon = "group-off",
}: {
  title: string;
  handleClearFilters?: () => void;
  icon?: IconName;
}) {
  return (
    <EmptyState
      title={title}
      icon={icon}
      actionLabel={handleClearFilters ? "Limpiar búsqueda" : undefined}
      onAction={handleClearFilters}
    />
  );
}
