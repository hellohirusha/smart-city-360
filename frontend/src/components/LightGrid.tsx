import type { Light } from "../api/types";
import { Lightbulb, LightbulbOff } from "lucide-react";
export function LightSymbol({ status }: { status: string }) {
  const Icon = status === "OFF" ? LightbulbOff : Lightbulb;
  return (
    <span className={"light-symbol " + status.toLowerCase()} aria-hidden="true">
      <Icon size={20} />
      {(status === "FAULT" || status === "DIMMED") && (
        <span className="light-state-indicator">
          {status === "FAULT" ? "!" : "-"}
        </span>
      )}
    </span>
  );
}
export function LightGrid({
  items,
  selectedId,
  onSelect,
}: {
  items: Light[];
  selectedId?: number;
  onSelect?: (id: number) => void;
}) {
  return (
    <div className="light-grid">
      {items.map((light) => {
        const marker = <LightSymbol status={light.status} />;
        return onSelect ? (
          <button
            type="button"
            key={light.id}
            className={"light-marker " + light.status.toLowerCase()}
            title={light.location + ": " + light.status}
            aria-label={light.location + ": " + light.status}
            aria-pressed={selectedId === light.id}
            onClick={() => onSelect(light.id)}
          >
            {marker}
          </button>
        ) : (
          <span
            key={light.id}
            className={"light-marker " + light.status.toLowerCase()}
            title={light.location + ": " + light.status}
            aria-label={light.location + ": " + light.status}
            role="img"
          >
            {marker}
          </span>
        );
      })}
    </div>
  );
}
