import { Button } from "../components/ui/button";
import type { Policy, Runner } from "../api/types";
import { policiesApi } from "../api/policies";
import { Card } from "../components/Card";
import { PolicyRow } from "../components/PolicyRow";
export function PoliciesPage({
  policies,
  run,
}: {
  policies?: Policy[];
  run: Runner;
}) {
  return (
    <div className="work-grid">
      <Card
        title="New policy"
        subtitle="Define a rule using comparisons joined by AND"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const d = new FormData(f);
            void run(
              async () => {
                await policiesApi.create({
                  name: String(d.get("name")),
                  expression: String(d.get("expression")),
                });
                f.reset();
              },
              "Policy created.",
              ["policies"],
            );
          }}
        >
          <label>
            Policy name
            <input
              name="name"
              required
              maxLength={120}
              placeholder="e.g. Night noise"
            />
          </label>
          <label>
            Rule expression
            <input
              name="expression"
              required
              maxLength={500}
              placeholder="noise > 45 AND hour >= 22"
            />
          </label>
          <p className="hint">
            Operators: &gt;, &gt;=, &lt;, &lt;=, ==. Numeric fields only. A
            match means the condition is true.
          </p>
          <Button type="submit">Create policy</Button>
        </form>
      </Card>
      <Card
        title="Policy evaluator"
        subtitle="Enter values as comma-separated field=value pairs"
      >
        {policies?.map((p) => (
          <PolicyRow key={p.id} policy={p} run={run} />
        ))}
      </Card>
    </div>
  );
}
