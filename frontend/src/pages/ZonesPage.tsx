import type { Zone, Runner } from "../api/types";
import { zonesApi } from "../api/zones";
import { Card } from "../components/Card";
import { Empty } from "../components/Empty";
import { ZoneTree } from "../components/ZoneTree";
export function ZonesPage({
  zones,
  run,
  canShutdown,
}: {
  zones?: Zone;
  run: Runner;
  canShutdown: boolean;
}) {
  return (
    <Card
      title="City hierarchy"
      subtitle="Usage aggregates from each building. Shutdown affects every building below the selected zone."
    >
      {zones &&
        (typeof zones.poweredBuildings !== "number" ||
          typeof zones.buildingCount !== "number") && (
          <div className="alert error" role="alert">
            Power controls are unavailable. Restart the backend to load the
            latest version.
          </div>
        )}
      {zones ? (
        <ZoneTree
          canShutdown={canShutdown}
          zone={zones}
          shutdown={(name) => {
            if (window.confirm("Shut down simulated power in " + name + "?"))
              void run(
                () => zonesApi.shutdown(name),
                "Simulated power shut down.",
                ["zones"],
              );
          }}
          restore={(name) => {
            if (window.confirm("Restore simulated power in " + name + "?"))
              void run(
                () => zonesApi.restore(name),
                "Simulated power restored.",
                ["zones"],
              );
          }}
        />
      ) : (
        <Empty text="Loading zones..." />
      )}
      <p className="hint">
        Zone state is simulated and resets when the backend restarts.
      </p>
    </Card>
  );
}
