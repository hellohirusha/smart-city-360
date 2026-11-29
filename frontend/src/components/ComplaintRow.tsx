import { MessageSquareWarning } from "lucide-react";
import type { Complaint } from "../api/types";
export function ComplaintRow({ complaint: c }: { complaint: Complaint }) {
  return (
    <div className="list-row">
      <div className="issue-icon">
        <MessageSquareWarning size={16} />
      </div>
      <div className="row-main">
        <b>{c.title}</b>
        <small>
          {c.location} · {c.assignedTo}
        </small>
      </div>
      <span className={"tag " + (c.severity === "HIGH" ? "high" : "")}>
        {c.status === "RESOLVED" ? "Resolved" : c.severity.toLowerCase()}
      </span>
    </div>
  );
}
