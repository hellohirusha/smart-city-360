import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
export function Card({
  title,
  subtitle,
  action,
  onAction,
  children,
}: {
  title: string;
  subtitle: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {action && (
          <button className="text-button" onClick={onAction}>
            {action} <ChevronRight size={14} />
          </button>
        )}
      </div>
      <div className="card-body">{children}</div>
    </section>
  );
}
