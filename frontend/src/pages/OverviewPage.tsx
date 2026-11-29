import { lazy, Suspense } from "react";
const ZoneUsageChart = lazy(() =>
  import("../components/ZoneUsageChart").then((module) => ({
    default: module.ZoneUsageChart,
  })),
);
import { Building2, Lightbulb, MessageSquareWarning, Zap } from "lucide-react";
import type { Zone, Complaint, Policy, LightData } from "../api/types";
import { Card } from "../components/Card";
import { Stat } from "../components/Stat";
import { Empty } from "../components/Empty";
import { ComplaintRow } from "../components/ComplaintRow";
import { LightGrid, LightSymbol } from "../components/LightGrid";
export function OverviewPage({
  zones,
  complaints,
  policies,
  lights,
  setPage,
}: {
  zones?: Zone;
  complaints?: Complaint[];
  policies?: Policy[];
  lights?: LightData;
  setPage: (value: string) => void;
}) {
  const open = complaints?.filter((c) => c.status === "OPEN") || [];
  const items = lights?.items || [];
  return (
    <>
      <div className="stats">
        <Stat
          icon={<Zap />}
          label="Energy usage"
          value={zones ? zones.usage.toFixed(1) + " kW" : "--"}
          detail="Simulated zone usage"
        />
        <Stat
          icon={<Building2 />}
          label="Smart zones"
          value="2"
          detail="Districts in demo city"
        />
        <Stat
          icon={<MessageSquareWarning />}
          label="Open complaints"
          onAction={() => setPage("Complaints")}
          actionLabel="Open complaints page"
          value={complaints ? String(open.length) : "--"}
          detail="Latest 100 complaints"
        />
        <Stat
          icon={<Lightbulb />}
          label="Streetlights"
          value={lights ? String(items.length) : "--"}
          detail="Simulated fleet"
        />
      </div>
      <div className="section-title">
        <div>
          <h2>Operations overview</h2>
          <p>Monitor activity across your city services</p>
        </div>
        <span className="live">
          <span className="dot" /> LIVE WORKSPACE
        </span>
      </div>
      <div className="dashboard-grid">
        <Card
          title="Zone energy"
          subtitle="Current usage across districts"
          action="Explore zones"
          onAction={() => setPage("Smart zones")}
        >
          <div className="usage-number">
            {zones?.usage.toFixed(1) ?? "--"} <span>kW</span>
          </div>
          <p className="muted">Total simulated power demand</p>
          <Suspense
            fallback={<div className="zone-chart" aria-label="Loading chart" />}
          >
            <ZoneUsageChart zones={zones?.children ?? []} />
          </Suspense>
        </Card>
        <Card
          title="Resident complaints"
          subtitle="Recent issues and their response teams"
          action="View all"
          onAction={() => setPage("Complaints")}
        >
          {open.length ? (
            open
              .slice(0, 3)
              .map((c) => <ComplaintRow key={c.id} complaint={c} />)
          ) : (
            <Empty text="No open complaints yet." />
          )}
        </Card>
        <Card
          title="Streetlight network"
          subtitle="Galle Road corridor"
          action="View fleet"
          onAction={() => setPage("Streetlights")}
        >
          <LightGrid items={items} />
          <div className="legend">
            <span>
              <LightSymbol status="ON" /> On
            </span>
            <span>
              <LightSymbol status="DIMMED" /> Dimmed
            </span>
            <span>
              <LightSymbol status="OFF" /> Off
            </span>
            <span>
              <LightSymbol status="FAULT" /> Fault
            </span>
          </div>
        </Card>
        <Card
          title="City policies"
          subtitle="Rules ready for evaluation"
          action="View rules"
          onAction={() => setPage("City policies")}
        >
          {policies?.slice(0, 3).map((p) => (
            <div className="list-row" key={p.id}>
              <div>
                <b>{p.name}</b>
                <code>{p.expression}</code>
              </div>
              <span className="tag">Available</span>
            </div>
          ))}
          {policies?.length === 0 && <Empty text="No policies created yet." />}
        </Card>
      </div>
      <footer>SmartCity360 workspace</footer>
    </>
  );
}
