"use client";

/**
 * DagCanvas — the animated substrate SVG.
 * Pillar glyphs: square = Veritas · circle = Lumen · triangle = Faber
 *                network = Nexus · diamond = the single human gate
 */

import type { DagEdge, TypedExecutionDag } from "@/lib/dag";
import {
  CY_CORE,
  CY_O,
  CY_T,
  DRAW_LEFT,
  type EdgeView,
  type Layout,
  type Runtime,
  VIEW_H,
  VIEW_W,
  edgePoint,
} from "@/lib/engine";

const STAGE_NAMES = [
  "INGEST",
  "SPLIT",
  "STREAM·1",
  "STREAM·2",
  "STREAM·3",
  "MERGE",
  "SCOPE",
  "BUILD",
  "VERIFY",
  "OBSERVE",
];

interface Props {
  dag: TypedExecutionDag;
  lay: Layout;
  rt: Runtime;
  selected: string | null;
  onSelect: (id: string | null) => void;
}

const KIND_MOD: Record<DagEdge["kind"], string> = {
  flow: "k-flow",
  correct: "k-correct",
  learn: "k-learn",
};

function Glyph({ glyph, x, y }: { glyph: string; x: number; y: number }) {
  switch (glyph) {
    case "square":
      return <rect className="shape" x={x - 23} y={y - 23} width={46} height={46} rx={5} />;
    case "circle":
      return <circle className="shape" cx={x} cy={y} r={23} />;
    case "triangle":
      return <polygon className="shape" points={`${x},${y - 27} ${x + 26},${y + 20} ${x - 26},${y + 20}`} />;
    case "diamond":
      return <polygon className="shape" points={`${x},${y - 28} ${x + 26},${y} ${x},${y + 28} ${x - 26},${y}`} />;
    case "network":
      return (
        <g>
          <line className="shape-line" x1={x} y1={y} x2={x} y2={y - 19} />
          <line className="shape-line" x1={x} y1={y} x2={x + 19} y2={y} />
          <line className="shape-line" x1={x} y1={y} x2={x} y2={y + 19} />
          <line className="shape-line" x1={x} y1={y} x2={x - 19} y2={y} />
          <circle className="shape shape-core" cx={x} cy={y} r={8.5} />
          <circle className="shape shape-sat" cx={x} cy={y - 19} r={4.5} />
          <circle className="shape shape-sat" cx={x + 19} cy={y} r={4.5} />
          <circle className="shape shape-sat" cx={x} cy={y + 19} r={4.5} />
          <circle className="shape shape-sat" cx={x - 19} cy={y} r={4.5} />
        </g>
      );
    default:
      return <rect className="shape" x={x - 23} y={y - 23} width={46} height={46} rx={5} />;
  }
}

function LaneLabel({ x, y, glyph, title, sub }: { x: number; y: number; glyph: string; title: string; sub: string }) {
  const gy = y - 4;
  return (
    <g className="lane-label">
      {glyph === "square" && <rect x={x} y={gy - 6} width={9} height={9} />}
      {glyph === "circle" && <circle cx={x + 4.5} cy={gy - 1.5} r={4.5} />}
      {glyph === "triangle" && <polygon points={`${x + 4.5},${gy - 7} ${x + 9.5},${gy + 3} ${x - 0.5},${gy + 3}`} />}
      <text className="lane-title" x={x + 16} y={gy}>
        {title}
      </text>
      <text className="lane-sub" x={x + 16} y={gy + 15}>
        {sub}
      </text>
    </g>
  );
}

function chipWidth(text: string): number {
  return text.length * 5.4 + 16;
}

/** fade chips near the endpoints so they dissolve into nodes / exit ports instead of clipping */
function chipAlpha(s: number, isExit: boolean): number {
  const fadeIn = Math.max(0, Math.min(1, (s - 0.05) / 0.14));
  const outStart = isExit ? 0.86 : 0.8;
  const fadeOut = Math.max(0, Math.min(1, (outStart + 0.14 - s) / 0.14));
  return Math.min(fadeIn, fadeOut);
}

export default function DagCanvas({ dag, lay, rt, selected, onSelect }: Props) {
  const maxStage = Math.max(...dag.nodes.map((n) => n.stage));
  const stages = Array.from({ length: maxStage + 1 }, (_, i) => i);

  return (
    <svg
      className="dag-svg"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label="TORIIS GATE typed_execution_dag substrate animation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelect(null);
      }}
    >

      {/* backdrop */}
      <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill="#0a0a0d" />

      {/* stage ticks */}
      {stages.map((s) => {
        const x = stageXSafe(s);
        return (
          <g key={`stage-${s}`}>
            <line className="stage-line" x1={x} y1={44} x2={x} y2={568} />
            <text className="stage-label" x={x} y={32}>
              {STAGE_NAMES[s] ?? `S${s}`}
            </text>
          </g>
        );
      })}

      {/* lane separators + labels */}
      <line className="lane-sep" x1={DRAW_LEFT} y1={200} x2={1236} y2={200} />
      <line className="lane-sep" x1={DRAW_LEFT} y1={420} x2={1236} y2={420} />
      <LaneLabel x={12} y={CY_T} glyph="square" title="T STREAM" sub="VERITAS" />
      <LaneLabel x={12} y={CY_CORE} glyph="triangle" title="CORE" sub="FABER" />
      <LaneLabel x={12} y={CY_O} glyph="circle" title="O STREAM" sub="LUMEN" />

      {/* edges */}
      {Object.values(lay.edges).map((view) => {
        const { edge } = view;
        const warm = rt.edgeWarm[edge.id];
        const flowing = rt.edgeFlowing[edge.id];
        const km = KIND_MOD[edge.kind];
        const tap = edge.tap ? "tap" : "";
        return (
          <g key={edge.id} className={`edge ${km} ${tap} ${warm ? "warm" : ""} ${flowing ? "flowing" : ""}`}>
            <path className="line" d={view.path} />
            {view.arrow && (
              <path
                className="arw"
                d="M 0 0 L -8 3.6 L -8 -3.6 Z"
                transform={`translate(${view.arrow.x}, ${view.arrow.y}) rotate(${view.arrow.a})`}
              />
            )}
          </g>
        );
      })}

      {/* exit ports */}
      {Object.values(lay.edges)
        .filter((v) => v.exit)
        .map((view) => {
          const ex = view.exit!;
          const lit = rt.exitLit[view.edge.id];
          return (
            <g key={`exit-${view.edge.id}`} className={`exit ${lit ? "lit" : ""}`}>
              <path
                className="exit-chev"
                d={`M ${ex.x - 12} ${ex.y - 7} L ${ex.x - 4} ${ex.y} L ${ex.x - 12} ${ex.y + 7} M ${ex.x - 3} ${ex.y - 7} L ${ex.x + 5} ${ex.y} L ${ex.x - 3} ${ex.y + 7}`}
              />
              <text className="exit-label" x={ex.x - 14} y={ex.y - 11}>
                {ex.label}
              </text>
            </g>
          );
        })}

      {/* pending dots */}
      {Object.values(lay.edges).map((view) =>
        rt.pending[view.edge.id] ? (
          <g key={`pend-${view.edge.id}`} className={`pending ${KIND_MOD[view.edge.kind]}`}>
            {(() => {
              const pos = edgePoint(view, 0.88);
              return (
                <>
                  <circle className="pending-halo" cx={pos.x} cy={pos.y} r={9} />
                  <circle className="pending-dot" cx={pos.x} cy={pos.y} r={4.2} />
                </>
              );
            })()}
          </g>
        ) : null
      )}

      {/* nodes */}
      {dag.nodes.map((node) => {
        const nv = lay.nodes[node.id];
        if (!nv) return null;
        const state = rt.nodeState[node.id] ?? "future";
        const ring = rt.nodeRing[node.id];
        const isSel = selected === node.id;
        return (
          <g
            key={node.id}
            className={`node ${state} ${isSel ? "selected" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(isSel ? null : node.id);
            }}
          >
            <title>{`${node.id} — ${node.name}`}</title>
            {state === "active" && <circle className="node-ring" cx={nv.x} cy={nv.y} r={30} />}
            {ring && <circle className="node-ring secondary" cx={nv.x} cy={nv.y} r={30} />}
            {isSel && <circle className="sel-ring" cx={nv.x} cy={nv.y} r={33} />}
            <Glyph glyph={node.glyph} x={nv.x} y={nv.y} />
            <text className="node-id" x={nv.x} y={nv.y + 42}>
              {node.id}
            </text>
            <text className="node-name" x={nv.x} y={nv.y + 55}>
              {node.name}
            </text>
          </g>
        );
      })}

      {/* artifact chips in flight — rendered above nodes so they pass over glyphs cleanly */}
      {rt.chips.map((chip, i) => {
        const view = lay.edges[chip.edgeId];
        if (!view) return null;
        const pos = edgePoint(view, chip.s);
        const w = chipWidth(chip.artifact);
        const cx = Math.min(pos.x, 1236 - w / 2);
        const alpha = chipAlpha(chip.s, view.edge.to === null);
        if (alpha <= 0.02) return null;
        return (
          <g
            key={`chip-${i}`}
            className={`chip ${KIND_MOD[chip.kind]}`}
            transform={`translate(${cx}, ${pos.y})`}
            opacity={alpha}
          >
            <rect x={-w / 2} y={-8.5} width={w} height={17} rx={3} />
            <text x={0} y={3.5}>
              {chip.artifact}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// stage x mirrored from engine (kept local to avoid an extra export churn)
function stageXSafe(stage: number): number {
  return 168 + stage * 108;
}
