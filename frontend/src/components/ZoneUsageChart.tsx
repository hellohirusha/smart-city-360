import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Zone } from "../api/types";
export function ZoneUsageChart({ zones }: { zones: Zone[] }) {
  if (!zones.length) return null;
  return (
    <div
      className="zone-chart"
      role="img"
      aria-label={
        "District energy usage: " +
        zones
          .map((zone) => `${zone.name} ${zone.usage.toFixed(1)} kilowatts`)
          .join(", ")
      }
    >
      <ResponsiveContainer width="100%" height={150}>
        <BarChart
          data={zones}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 0, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "var(--text-muted)" }}
            unit=" kW"
          />
          <YAxis
            type="category"
            dataKey="name"
            width={70}
            tick={{ fontSize: 11, fill: "var(--text-muted)" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--surface-card)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
            formatter={(value) => [`${Number(value).toFixed(1)} kW`, "Usage"]}
          />
          <Bar
            dataKey="usage"
            fill="var(--chart-bar)"
            radius={[0, 4, 4, 0]}
            maxBarSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
