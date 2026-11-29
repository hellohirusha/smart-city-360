import { Button } from "./ui/button";
import { useRef, useState, type FormEvent } from "react";
import type { Policy, Runner } from "../api/types";
import { policiesApi } from "../api/policies";
export function PolicyRow({ policy, run }: { policy: Policy; run: Runner }) {
  const [values, setValues] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const requestVersion = useRef(0);
  function evaluate(e: FormEvent) {
    e.preventDefault();
    const version = ++requestVersion.current;
    setResult(null);
    void run(async () => {
      const parsed: Record<string, number> = {};
      for (const pair of values.split(",")) {
        const parts = pair.trim().split("=");
        const raw = parts[1]?.trim();
        if (
          parts.length !== 2 ||
          !parts[0].trim() ||
          !raw ||
          !Number.isFinite(Number(raw))
        )
          throw new Error("Use field=value pairs with numeric values.");
        parsed[parts[0].trim()] = Number(raw);
      }
      const r = await policiesApi.evaluate(policy.id, parsed);
      if (version === requestVersion.current) setResult(r.matched);
    }, "Policy evaluated.");
  }
  return (
    <form className="policy-row" onSubmit={evaluate}>
      <b>{policy.name}</b>
      <code>{policy.expression}</code>
      <div className="inline-form">
        <label className="sr-only" htmlFor={"values" + policy.id}>
          Values for {policy.name}
        </label>
        <input
          id={"values" + policy.id}
          value={values}
          onChange={(e) => {
            requestVersion.current += 1;
            setResult(null);
            setValues(e.target.value);
          }}
          placeholder="noise=52, hour=23"
          required
        />
        <Button type="submit" variant="outline">
          Evaluate
        </Button>
      </div>
      {result !== null && (
        <p className="result">
          {result ? "Condition matched" : "Condition did not match"}
        </p>
      )}
    </form>
  );
}
