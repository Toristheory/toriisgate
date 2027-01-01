"use client";

/**
 * NarrationLog — streams [ID ACTIVATED] lines as the simulation runs.
 * The substrate's mandatory narration contract, rendered live.
 */

import { useEffect, useRef } from "react";
import type { TypedExecutionDag } from "@/lib/dag";

interface Props {
  dag: TypedExecutionDag;
  currentStep: number; // 0 = pre-run
  complete: boolean;
}

export default function NarrationLog({ dag, currentStep, complete }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [currentStep, complete]);

  const lines = dag.steps.slice(0, currentStep);

  return (
    <div className="log" ref={scrollRef}>
      <div className="log-line log-sys">// TORIIS GATE · cadence pulse armed — {dag.steps.length} steps registered</div>
      {lines.map((step) => {
        const isCurrent = step.n === currentStep && !complete;
        return (
          <div key={step.n} className={`log-line ${isCurrent ? "log-current" : ""}`}>
            <div className="log-head">
              <span className="log-n">{String(step.n).padStart(2, "0")}</span>
              <span className="log-step-id">{step.id}</span>
            </div>
            <div className="log-text">{step.narration}</div>
          </div>
        );
      })}
      {currentStep === 0 && <div className="log-line log-sys">// awaiting first activation — press RUN</div>}
      {complete && <div className="log-line log-sys">// run complete — substrate at rest · press REPLAY to rerun</div>}
    </div>
  );
}
