"use client";

/**
 * Inspector — role, guardrail and check rules for the selected node.
 */

import type { TypedExecutionDag } from "@/lib/dag";

interface Props {
  dag: TypedExecutionDag;
  selected: string | null;
}

const PILLAR_NAME: Record<string, string> = {
  T: "Veritas — Trust",
  O: "Lumen — Openness",
  CORE: "Faber — Realization (core)",
};

export default function Inspector({ dag, selected }: Props) {
  if (!selected) {
    return (
      <div className="inspector-empty">
        <p>
          <span className="empty-glyph">◇</span> Click any node on the canvas for its role, guardrail and check rules.
        </p>
      </div>
    );
  }

  const node = dag.nodes.find((n) => n.id === selected);
  if (!node) {
    return (
      <div className="inspector-empty">
        <p>Unknown node.</p>
      </div>
    );
  }

  const incoming = dag.edges.filter((e) => e.to === node.id);
  const outgoing = dag.edges.filter((e) => e.from === node.id);

  return (
    <div className="inspector">
      <div className="insp-head">
        <span className={`insp-glyph g-${node.glyph}`} />
        <div>
          <div className="insp-id">{node.id}</div>
          <div className="insp-name">{node.name}</div>
        </div>
      </div>

      <dl className="insp-fields">
        <div className="insp-field">
          <dt>PILLAR / LANE</dt>
          <dd>
            {node.lane === "CORE" ? "Faber — core lane" : node.lane === "T" ? "Veritas — T stream" : "Lumen — O stream"}
          </dd>
        </div>
        <div className="insp-field">
          <dt>ROLE</dt>
          <dd>{node.role || "—"}</dd>
        </div>
        <div className="insp-field">
          <dt>GUARDRAIL</dt>
          <dd>{node.guardrail || "—"}</dd>
        </div>
        <div className="insp-field">
          <dt>CHECK RULE</dt>
          <dd>{node.check || "—"}</dd>
        </div>
      </dl>

      {(incoming.length > 0 || outgoing.length > 0) && (
        <div className="insp-io">
          {incoming.length > 0 && (
            <div className="insp-io-block">
              <div className="insp-io-title">CONSUMES</div>
              {incoming.map((e) => (
                <div key={e.id} className={`insp-io-row k-${e.kind}`}>
                  <span className="io-arrow">→</span> {e.artifact}
                  <span className="io-from">from {e.from}</span>
                </div>
              ))}
            </div>
          )}
          {outgoing.length > 0 && (
            <div className="insp-io-block">
              <div className="insp-io-title">PRODUCES</div>
              {outgoing.map((e) => (
                <div key={e.id} className={`insp-io-row k-${e.kind}`}>
                  <span className="io-arrow">→</span> {e.artifact}
                  <span className="io-from">to {e.to ?? "exit"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
