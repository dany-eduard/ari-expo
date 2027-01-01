import { LoadingState } from "./state-view";

export function Loading({ label }: { label?: string }) {
  return <LoadingState label={label} />;
}
