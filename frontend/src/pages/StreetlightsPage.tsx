import { useState } from "react";
import type { LightCommand, LightData, Runner } from "../api/types";
import { streetlightsApi } from "../api/streetlights";
import { Card } from "../components/Card";
import { LightGrid, LightSymbol } from "../components/LightGrid";
import { Button } from "../components/ui/button";
export function StreetlightsPage({
  lights,
  run,
  canControl,
}: {
  lights?: LightData;
  run: Runner;
  canControl: boolean;
}) {
  const [selectedId, setSelectedId] = useState<number>();
  const [pending, setPending] = useState(false);
  const items = lights?.items || [];
  const selected = items.find((light) => light.id === selectedId);
  async function setStatus(status: LightCommand) {
    if (!selected) return;
    setPending(true);
    try {
      await run(
        () => streetlightsApi.setStatus(selected.id, status),
        `Simulated light updated.`,
        ["lights"],
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <Card
      title="Galle Road corridor"
      subtitle="Select a marker to inspect a simulated light"
    >
      <LightGrid
        items={items}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <div className="legend">
        <span>
          <LightSymbol status="ON" /> On:{" "}
          {items.filter((x) => x.status === "ON").length}
        </span>
        <span>
          <LightSymbol status="DIMMED" /> Dimmed:{" "}
          {items.filter((x) => x.status === "DIMMED").length}
        </span>
        <span>
          <LightSymbol status="OFF" /> Off:{" "}
          {items.filter((x) => x.status === "OFF").length}
        </span>
        <span>
          <LightSymbol status="FAULT" /> Fault:{" "}
          {items.filter((x) => x.status === "FAULT").length}
        </span>
      </div>
      <div className="light-controls" aria-live="polite">
        {selected ? (
          <>
            <div>
              <b>{selected.location}</b>
              <p>Status: {selected.status.toLowerCase()}</p>
            </div>
            {canControl && selected.status !== "FAULT" && (
              <div className="light-control-actions">
                {(["ON", "DIMMED", "OFF"] as const).map((status) => (
                  <Button
                    key={status}
                    variant="outline"
                    disabled={pending || selected.status === status}
                    onClick={() => void setStatus(status)}
                  >
                    {status === "ON"
                      ? "Turn on"
                      : status === "OFF"
                        ? "Turn off"
                        : "Dim"}
                  </Button>
                ))}
              </div>
            )}
            {selected.status === "FAULT" && (
              <p>Faulty lights cannot be controlled.</p>
            )}
            {!canControl && <p>Only administrators can change light status.</p>}
          </>
        ) : (
          <p>Select a light to view its status and available controls.</p>
        )}
      </div>
    </Card>
  );
}
