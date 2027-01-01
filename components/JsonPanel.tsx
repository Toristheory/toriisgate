"use client";

/**
 * JsonPanel — live typed_execution_dag ingestion.
 * Paste or upload a DAG JSON; validate; animate it.
 */

import { useRef, useState } from "react";
import type { TypedExecutionDag } from "@/lib/dag";
import { validateDag } from "@/lib/dag";

interface Props {
  dag: TypedExecutionDag;
  onApply: (dag: TypedExecutionDag) => void;
  onRestore: () => void;
}

export default function JsonPanel({ dag, onApply, onRestore }: Props) {
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<{ path: string; message: string }[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const apply = (raw: string) => {
    setNotice(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      setErrors([{ path: "$", message: `JSON parse error — ${(e as Error).message}` }]);
      return;
    }
    const result = validateDag(parsed);
    if (result.ok) {
      setErrors(null);
      onApply(result.dag);
      setNotice(
        `DAG loaded — ${result.dag.nodes.length} nodes · ${result.dag.edges.length} edges · ${result.dag.steps.length} steps. Simulation reset.`
      );
    } else {
      setErrors(result.errors);
    }
  };

  return (
    <div className="json-panel">
      <p className="json-hint">
        Ingest a live <code>typed_execution_dag</code> instead of the embedded snapshot: paste JSON or upload a .json
        file, then APPLY DAG. The canvas, log and inspector rebind to the imported substrate.
      </p>

      <textarea
        className="json-input"
        spellCheck={false}
        placeholder='{ "type": "typed_execution_dag", "version": "…", "substrate": "…", "nodes": [ … ], "edges": [ … ], "steps": [ … ] }'
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setErrors(null);
          setNotice(null);
        }}
      />

      <div className="json-actions">
        <button
          className="btn btn-primary btn-sm"
          onClick={() => apply(text)}
          disabled={text.trim().length === 0}
        >
          APPLY DAG
        </button>
        <button
          className="btn btn-sm"
          onClick={() => {
            setText(JSON.stringify(dag, null, 2));
            setErrors(null);
            setNotice("Current DAG exported to the editor — tweak it and APPLY DAG.");
          }}
        >
          EXPORT CURRENT
        </button>
        <button
          className="btn btn-sm"
          onClick={() => {
            onRestore();
            setText("");
            setErrors(null);
            setNotice("Embedded 2.0.0 substrate snapshot restored. Simulation reset.");
          }}
        >
          RESTORE SNAPSHOT
        </button>
        <button className="btn btn-sm" onClick={() => fileRef.current?.click()}>
          UPLOAD .JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const raw = await f.text();
            setText(raw);
            apply(raw);
            e.target.value = "";
          }}
        />
      </div>

      {errors && errors.length > 0 && (
        <div className="json-errors">
          <div className="json-errors-title">REJECTED — {errors.length} validation error{errors.length > 1 ? "s" : ""}</div>
          <ul>
            {errors.slice(0, 12).map((er, i) => (
              <li key={i}>
                <span className="err-path">{er.path}</span> — {er.message}
              </li>
            ))}
          </ul>
          {errors.length > 12 && <div className="err-more">…and {errors.length - 12} more</div>}
        </div>
      )}

      {notice && <div className="json-notice">{notice}</div>}

      <details className="json-schema">
        <summary>SCHEMA — minimal required shape</summary>
        <pre>{`{
  "type": "typed_execution_dag",
  "version": "1.0.0",
  "substrate": "2.0.0",
  "nodes": [{
    "id": "CP.T-ARC",        // unique
    "name": "Agent Archivist",
    "lane": "T | CORE | O",
    "glyph": "square | circle | triangle | network | diamond",
    "stage": 0,              // x column, 0..12
    "row": 0,                // -1 | 0 | 1 within lane
    "role": "…", "guardrail": "…", "check": "…"
  }],
  "edges": [{
    "id": "e-1",
    "from": "TRUST-IN",
    "to": "CN-SPLIT",        // or null for an exit port
    "kind": "flow | correct | learn",
    "artifact": "trusted_data_record",
    "exit_label": "…",       // required when to === null
    "exit_dy": -78, "via": "up", "tap": true  // optional
  }],
  "steps": [{
    "n": 1,                  // must equal position
    "id": "INGEST · TRUSTED",
    "title": "…",
    "activates": ["TRUST-IN"],
    "inputs": [],            // edge ids flowing in
    "outputs": ["e-1"],      // edge ids flowing out
    "pulses": [],            // secondary node pulses
    "extra_flows": [{ "edge": "e-1", "from": 0.55, "to": 0.95 }],
    "dur": 2400,             // ms at 1×
    "narration": "[TRUST-IN ACTIVATED] …"
  }]
}`}</pre>
      </details>
    </div>
  );
}
