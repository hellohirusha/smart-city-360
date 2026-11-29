import { Button } from "./ui/button";
import { useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { Runner } from "../api/types";
import { streamsApi } from "../api/streams";
export function StreamForm({ run }: { run: Runner }) {
  const requestVersion = useRef(0);
  const [output, setOutput] = useState<{
    layers: string[];
    inputBytes: number;
    outputBytes: number;
    outputBase64: string;
  } | null>(null);
  return (
    <form
      onChange={() => {
        requestVersion.current += 1;
        setOutput(null);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const version = ++requestVersion.current;
        setOutput(null);
        void run(async () => {
          const result = await streamsApi.transform({
            reading: String(d.get("reading")),
            compress: d.has("compress"),
            encrypt: d.has("encrypt"),
            authenticate: d.has("authenticate"),
            credential: String(d.get("credential")),
          });
          if (version === requestVersion.current) setOutput(result);
        }, "Stream transformed.");
      }}
    >
      <label>
        Meter reading
        <textarea
          name="reading"
          required
          maxLength={1000}
          defaultValue="meter-01: 24.8 kWh"
        />
      </label>
      <div className="checkboxes">
        <label>
          <input type="checkbox" name="compress" defaultChecked /> Compress
        </label>
        <label>
          <input type="checkbox" name="encrypt" defaultChecked /> Encrypt
        </label>
        <label>
          <input type="checkbox" name="authenticate" /> Authenticate
        </label>
      </div>
      <label>
        Demo credential
        <input name="credential" placeholder="demo-meter" />
      </label>
      <Button type="submit">
        <ShieldCheck size={16} /> Transform stream
      </Button>
      {output && (
        <div className="info-box">
          <b>
            {output.inputBytes} bytes → {output.outputBytes} bytes
          </b>
          <p>Layers: {output.layers.join(" → ") || "None"}</p>
          <code className="break">{output.outputBase64}</code>
        </div>
      )}
    </form>
  );
}
