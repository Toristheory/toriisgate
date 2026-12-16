"use client";

/**
 * TORIIS GATE — GRAPH VIZIER (CP.G-VIZ)
 * tor∨sg∧te · animated visualizer for the typed_execution_dag substrate.
 */

import { useMemo, useState } from "react";
import DagCanvas from "@/components/DagCanvas";
import Controls from "@/components/Controls";
import Inspector from "@/components/Inspector";
import JsonPanel from "@/components/JsonPanel";
import Legend from "@/components/Legend";
import NarrationLog from "@/components/NarrationLog";
import { useTimeline } from "@/hooks/useTimeline";
import type { TypedExecutionDag } from "@/lib/dag";
import { deriveRuntime, layout } from "@/lib/engine";
import { SUBSTRATE_SNAPSHOT } from "@/lib/snapshot";

type Tab = "log" | "inspect" | "json";

export default function Page() {
  const [dag, setDag] = useState<TypedExecutionDag>(SUBSTRATE_SNAPSHOT);
  const [tab, setTab] = useState<Tab>("log");
  const [selected, setSelected] = useState<string | null>(null);
  const tl = useTimeline(dag);

  const lay = useMemo(() => layout(dag), [dag]);
  const rt = useMemo(() => deriveRuntime(dag, lay, tl.t), [dag, lay, tl.t]);

  const N = dag.steps.length;
  const currentStepIdx = tl.t <= 0 ? 0 : Math.min(N, Math.floor(tl.t) + 1);
  const runningStep = rt.complete ? N : rt.k;
  const step = dag.steps[runningStep - 1];

  const applyDag = (next: TypedExecutionDag) => {
    setDag(next);
    setSelected(null);
    setTab("log");
  };

  return (
    <div className="page">
      <header className="masthead">
        <div className="brand">
          <span className="brand-sphere" aria-hidden="true" />
          <span className="brand-word">
            tor<span className="glyph-or">∨</span>sg<span className="glyph-and">∧</span>te
          </span>
        </div>
        <div className="mast-mid">
          <h1 className="mast-title">
            TORIIS GATE <span className="mast-dim">—</span> GRAPH VIZIER
          </h1>
          <p className="mast-sub">
            animated substrate visualizer · <code>typed_execution_dag</code> · 14-step cadence simulation
          </p>
        </div>
        <div className="mast-tags">
          <span className="tag">CP.G-VIZ</span>
          <span className="tag">SUBSTRATE {dag.substrate}</span>
          <span className="tag tag-red">{dag.nodes.length} NODES</span>
          <span className="tag">{dag.steps.length} STEPS</span>
        </div>
      </header>

      <main className="workspace">
        <section className="stage">
          <Controls
            dag={dag}
            t={tl.t}
            playing={tl.playing}
            speed={tl.speed}
            onToggle={tl.toggle}
            onReset={tl.reset}
            onStepForward={tl.stepForward}
            onStepBack={tl.stepBack}
            onSpeed={tl.setSpeed}
            onScrub={tl.scrub}
          />

          <div className="canvas-wrap">
            <DagCanvas
              dag={dag}
              lay={lay}
              rt={rt}
              selected={selected}
              onSelect={(id) => {
                setSelected(id);
                if (id) setTab("inspect");
              }}
            />
          </div>

          <div className="statusline">
            <span className="status-cursor" aria-hidden="true" />
            <span className="status-step">
              {rt.complete
                ? "RUN COMPLETE — 14/14"
                : `${String(runningStep).padStart(2, "0")}/${String(N).padStart(2, "0")} · ${step?.id ?? ""}`}
            </span>
            <span className="status-text">
              {tl.t <= 0 && !rt.complete
                ? "Cadence armed. Press RUN to launch the substrate."
                : step
                  ? step.narration
                  : "Cadence armed. Press RUN to launch the substrate."}
            </span>
          </div>

          <Legend />
        </section>

        <aside className="panel">
          <div className="tabs" role="tablist">
            <button className={`tab ${tab === "log" ? "on" : ""}`} onClick={() => setTab("log")} role="tab" aria-selected={tab === "log"}>
              NARRATION
            </button>
            <button
              className={`tab ${tab === "inspect" ? "on" : ""}`}
              onClick={() => setTab("inspect")}
              role="tab"
              aria-selected={tab === "inspect"}
            >
              INSPECTOR{selected ? " ·" : ""}
            </button>
            <button className={`tab ${tab === "json" ? "on" : ""}`} onClick={() => setTab("json")} role="tab" aria-selected={tab === "json"}>
              INGEST JSON
            </button>
          </div>

          <div className="panel-body">
            {tab === "log" && <NarrationLog dag={dag} currentStep={currentStepIdx} complete={rt.complete} />}
            {tab === "inspect" && <Inspector dag={dag} selected={selected} />}
            {tab === "json" && <JsonPanel dag={dag} onApply={applyDag} onRestore={() => applyDag(SUBSTRATE_SNAPSHOT)} />}
          </div>
        </aside>
      </main>

      <footer className="footer">
        <span>
          TORIIS GATE · Cohort Prime substrate — <span className="p T">Veritas</span> ·{" "}
          <span className="p O">Lumen</span> · <span className="p R">Faber</span> · <span className="p I">Nexus</span>
        </span>
        <span className="footer-dim">stream isolation is absolute until the merge · the builder is a mechanical executor</span>
      </footer>
    </div>
  );
}
