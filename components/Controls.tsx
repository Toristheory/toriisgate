"use client";

/**
 * Controls — run / pause / reset / step / speed / scrubber.
 */

import type { TypedExecutionDag } from "@/lib/dag";

interface Props {
  dag: TypedExecutionDag;
  t: number;
  playing: boolean;
  speed: number;
  onToggle: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onSpeed: (s: number) => void;
  onScrub: (t: number) => void;
}

const SPEEDS = [0.5, 1, 2];

export default function Controls({
  dag,
  t,
  playing,
  speed,
  onToggle,
  onReset,
  onStepForward,
  onStepBack,
  onSpeed,
  onScrub,
}: Props) {
  const N = dag.steps.length;
  const k = Math.min(N, Math.floor(t) + 1);
  const complete = t >= N;
  const step = dag.steps[Math.min(k, N) - 1];

  return (
    <div className="controls">
      <div className="ctl-group">
        <button className="btn btn-primary" onClick={onToggle} aria-label={playing ? "Pause" : "Run"}>
          <span className={`play-tri ${playing ? "paused" : ""}`} />
          {playing ? "PAUSE" : complete ? "REPLAY" : "RUN"}
        </button>
        <button className="btn" onClick={onReset} aria-label="Reset">
          RESET
        </button>
        <span className="ctl-sep" />
        <button className="btn btn-icon" onClick={onStepBack} aria-label="Step back" disabled={t <= 0}>
          ‹
        </button>
        <button className="btn btn-icon" onClick={onStepForward} aria-label="Step forward" disabled={complete}>
          ›
        </button>
      </div>

      <div className="ctl-step">
        <span className="ctl-step-num">
          STEP {String(Math.min(k, N)).padStart(2, "0")} / {String(N).padStart(2, "0")}
        </span>
        <span className="ctl-step-name">{complete ? "RUN COMPLETE" : step?.id ?? ""}</span>
      </div>

      <div className="ctl-group">
        <span className="ctl-label">SPEED</span>
        {SPEEDS.map((s) => (
          <button
            key={s}
            className={`btn btn-speed ${speed === s ? "on" : ""}`}
            onClick={() => onSpeed(s)}
            aria-pressed={speed === s}
          >
            {s}×
          </button>
        ))}
      </div>

      <input
        className="scrubber"
        type="range"
        min={0}
        max={N}
        step={0.01}
        value={t}
        onChange={(e) => onScrub(Number(e.target.value))}
        aria-label="Timeline scrubber"
      />
    </div>
  );
}
