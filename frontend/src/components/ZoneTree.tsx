import { Button } from "./ui/button";
import type { Zone } from "../api/types";
export function ZoneTree({
  zone,
  shutdown,
  restore,
  canShutdown,
}: {
  zone: Zone;
  shutdown: (name: string) => void;
  restore: (name: string) => void;
  canShutdown: boolean;
}) {
  const statusAvailable =
    typeof zone.poweredBuildings === "number" &&
    typeof zone.buildingCount === "number";
  return (
    <div className="zone">
      <div className="zone-row">
        <div>
          <b>{zone.name}</b>
          <small>
            {zone.type === "building" ? "Building" : "Group"} -{" "}
            {statusAvailable
              ? zone.type === "building"
                ? zone.poweredBuildings === 1
                  ? "Power on"
                  : "Power off"
                : `${zone.poweredBuildings} of ${zone.buildingCount} ${zone.buildingCount === 1 ? "building" : "buildings"} powered`
              : "Power status unavailable"}
          </small>
        </div>
        <span>{zone.usage.toFixed(1)} kW</span>
        {canShutdown && (
          <div className="zone-actions">
            <Button
              variant="outline"
              disabled={!statusAvailable || zone.poweredBuildings === 0}
              onClick={() => shutdown(zone.name)}
            >
              Shut down
            </Button>
            <Button
              variant="outline"
              disabled={
                !statusAvailable || zone.poweredBuildings === zone.buildingCount
              }
              onClick={() => restore(zone.name)}
            >
              Restore
            </Button>
          </div>
        )}
      </div>
      {zone.children?.map((child) => (
        <ZoneTree
          key={child.name}
          zone={child}
          shutdown={shutdown}
          restore={restore}
          canShutdown={canShutdown}
        />
      ))}
    </div>
  );
}
