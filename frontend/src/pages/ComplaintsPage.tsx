import { Button } from "../components/ui/button";
import type { Complaint, Runner } from "../api/types";
import { complaintsApi } from "../api/complaints";
import { Card } from "../components/Card";
import { Empty } from "../components/Empty";
import { ComplaintRow } from "../components/ComplaintRow";
export function ComplaintsPage({
  complaints,
  run,
}: {
  complaints?: Complaint[];
  run: Runner;
}) {
  return (
    <div className="work-grid">
      <Card
        title="Submit a complaint"
        subtitle="Severity determines the escalation path"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const data = new FormData(f);
            void run(
              async () => {
                await complaintsApi.create({
                  title: String(data.get("title")),
                  location: String(data.get("location")),
                  severity: String(data.get("severity")),
                });
                f.reset();
              },
              "Complaint submitted and assigned.",
              ["complaints"],
            );
          }}
        >
          <label>
            Issue title
            <input
              name="title"
              required
              maxLength={160}
              placeholder="e.g. Streetlight outage"
            />
          </label>
          <label>
            Location
            <input
              name="location"
              required
              maxLength={100}
              placeholder="e.g. Main Street"
            />
          </label>
          <label>
            Severity
            <select name="severity">
              <option value="LOW">Low - local staff</option>
              <option value="MEDIUM">Medium - supervisor</option>
              <option value="HIGH">High - city manager</option>
            </select>
          </label>
          <Button type="submit">Submit complaint</Button>
        </form>
      </Card>
      <Card
        title="Recent complaints"
        subtitle="The most recent 100 submissions"
      >
        {complaints?.length ? (
          complaints.map((c) => (
            <div key={c.id} className="complaint-detail">
              <ComplaintRow complaint={c} />
              <p>Escalation: {c.trace}</p>
              {c.status === "OPEN" && (
                <button
                  className="text-button"
                  onClick={() =>
                    void run(
                      () => complaintsApi.resolve(c.id),
                      "Complaint resolved.",
                      ["complaints"],
                    )
                  }
                >
                  Mark resolved
                </button>
              )}
            </div>
          ))
        ) : (
          <Empty text="No complaints submitted yet." />
        )}
      </Card>
    </div>
  );
}
