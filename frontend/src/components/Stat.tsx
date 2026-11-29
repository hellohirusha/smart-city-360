import type { ReactNode } from "react";
export function Stat({
  icon,
  label,
  value,
  detail,
  onAction,
  actionLabel,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  onAction?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span>{label}</span>
        {onAction ? (
          <button
            type="button"
            className="stat-icon stat-action"
            onClick={onAction}
            aria-label={actionLabel}
          >
            {icon}
          </button>
        ) : (
          <div className="stat-icon">{icon}</div>
        )}
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
