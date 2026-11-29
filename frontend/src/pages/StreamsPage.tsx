import type { Runner } from "../api/types";
import { Card } from "../components/Card";
import { StreamForm } from "../components/StreamForm";
export function StreamsPage({ run }: { run: Runner }) {
  return (
    <Card
      title="Stream protection"
      subtitle="Apply layers to a sample meter reading"
    >
      <StreamForm run={run} />
      <p className="hint">
        The authentication credential for this demonstration is{" "}
        <code>demo-meter</code>. Encryption uses a temporary key per request, so
        the output is for inspecting transformations only.
      </p>
    </Card>
  );
}
