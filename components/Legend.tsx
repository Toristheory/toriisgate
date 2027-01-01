"use client";

/**
 * Legend — pillar glyphs and edge kinds.
 */

export default function Legend() {
  return (
    <div className="legend">
      <div className="legend-group">
        <span className="legend-title">PILLARS</span>
        <span className="legend-item">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <rect x="2" y="2" width="10" height="10" rx="1.5" fill="none" stroke="#9a9aa3" strokeWidth="1.4" />
          </svg>
          Veritas · Trust
        </span>
        <span className="legend-item">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="5" fill="none" stroke="#9a9aa3" strokeWidth="1.4" />
          </svg>
          Lumen · Openness
        </span>
        <span className="legend-item">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <polygon points="7,1.5 13,12.5 1,12.5" fill="none" stroke="#9a9aa3" strokeWidth="1.4" />
          </svg>
          Faber · Realization
        </span>
        <span className="legend-item">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="1.8" fill="none" stroke="#9a9aa3" strokeWidth="1.2" />
            <circle cx="7" cy="1.5" r="1.2" fill="#9a9aa3" />
            <circle cx="12.5" cy="7" r="1.2" fill="#9a9aa3" />
            <circle cx="7" cy="12.5" r="1.2" fill="#9a9aa3" />
            <circle cx="1.5" cy="7" r="1.2" fill="#9a9aa3" />
            <line x1="7" y1="7" x2="7" y2="1.5" stroke="#9a9aa3" strokeWidth="1" />
            <line x1="7" y1="7" x2="12.5" y2="7" stroke="#9a9aa3" strokeWidth="1" />
            <line x1="7" y1="7" x2="7" y2="12.5" stroke="#9a9aa3" strokeWidth="1" />
            <line x1="7" y1="7" x2="1.5" y2="7" stroke="#9a9aa3" strokeWidth="1" />
          </svg>
          Nexus · Interdep.
        </span>
        <span className="legend-item">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <polygon points="7,1 13,7 7,13 1,7" fill="none" stroke="#f5a623" strokeWidth="1.4" />
          </svg>
          Human gate
        </span>
      </div>
      <span className="legend-sep" />
      <div className="legend-group">
        <span className="legend-title">EDGES</span>
        <span className="legend-item">
          <svg width="26" height="8" viewBox="0 0 26 8">
            <line x1="0" y1="4" x2="26" y2="4" stroke="#ff3b34" strokeWidth="1.6" />
          </svg>
          flow
        </span>
        <span className="legend-item">
          <svg width="26" height="8" viewBox="0 0 26 8">
            <line x1="0" y1="4" x2="26" y2="4" stroke="#f5a623" strokeWidth="1.6" strokeDasharray="5 4" />
          </svg>
          correct
        </span>
        <span className="legend-item">
          <svg width="26" height="8" viewBox="0 0 26 8">
            <line x1="0" y1="4" x2="26" y2="4" stroke="#a06bff" strokeWidth="1.6" strokeDasharray="5 4" />
          </svg>
          learned_constraint
        </span>
      </div>
    </div>
  );
}
