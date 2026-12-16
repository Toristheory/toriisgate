# TORIIS GATE — Graph Vizier (CP.G-VIZ)

**tor∨sg∧te** — animated visualizer for the `typed_execution_dag` of the TORIIS GATE 2.0.0 substrate.

**Live site:** https://toriis-gate-vizier-c569.zai-ai.site

## What it shows

The substrate's full run as a **14-step cadence simulation** on a custom SVG canvas:

1–2 INGEST (trusted / open) → 3 SPLIT (blast-radius classification) → 4 parallel T/O launch → 5–8 T-stream (pattern → propose) ∥ O-stream (speculate → assess) → 9 deterministic MERGE join → 10 SCOPE → 11 BUILD → 12 VERIFY (deviation detected) → 13 CORRECT loop through the single human gate — rebuild + PASS → 14 OBSERVE + learned constraint back to the Splitter.

- **15 nodes** across three lanes — T stream (Veritas · square), CORE (Faber · triangle), O stream (Lumen · circle) — plus the Nexus observer (network glyph) and the single human gate (diamond, amber)
- **19 typed edges** — `flow` (red), `correct` (amber dashed, the human-gate correction loop), `learn` (purple, the learned constraint), dotted log taps, and two exit ports (`realized_output · validated`, `interdependence_report`)
- **Playback** — RUN / PAUSE / REPLAY / RESET, single-step ‹ ›, speed 0.5× / 1× / 2×, timeline scrubber
- **Narration** — the substrate's `[ID ACTIVATED]` narration contract, streamed live as the cadence runs
- **Inspector** — click any node for its role, guardrail, check rule and CONSUMES / PRODUCES artifacts
- **INGEST JSON** — paste or upload any valid `typed_execution_dag`; per-path validation errors; APPLY DAG / EXPORT CURRENT / RESTORE SNAPSHOT / UPLOAD .JSON
- Gate markers, traveling artifact chips, pending dots, exit-port lights

## Deliverables in this repo

| File | What |
| --- | --- |
| `app/`, `components/`, `hooks/`, `lib/` | the visualizer app (Next.js 16 App Router · React 19 · TypeScript · zero UI dependencies) |
| `lib/snapshot.ts` | the embedded 2.0.0 substrate snapshot — 15 nodes · 19 edges · 14 steps |
| `public/substrate_2.0.0_snapshot.json` | the same snapshot as a standalone JSON artifact — served by the live site at [`/substrate_2.0.0_snapshot.json`](https://toriis-gate-vizier-c569.zai-ai.site/substrate_2.0.0_snapshot.json) and accepted directly by UPLOAD .JSON |
| `scripts/export-snapshot.mjs` | regenerates the JSON artifact from the embedded snapshot |
| `lib/dag.ts` | the `typed_execution_dag` schema + full validator used by INGEST JSON |

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
# or production:
npm run build && npm start
```

Export the standalone snapshot artifact (Node ≥ 23, type stripping):

```bash
node scripts/export-snapshot.mjs [outPath]
```

## Static export & deployment

The app is a single fully client-side page, so the live site is a **static export**:

1. In `next.config.ts` set `output: "export"` and drop `cacheComponents` / `partialPrefetching` (both are incompatible with `output: 'export'` — this repo's committed config keeps the dev flags, so swap them only for an export build).
2. `npx next build` emits `out/`.
3. `out/` is served by a zero-dependency static file server bound to `0.0.0.0:$PORT`.

## Schema — `typed_execution_dag` (condensed)

```jsonc
{
  "type": "typed_execution_dag",
  "version": "1.0.0",
  "substrate": "2.0.0",
  "nodes": [{ "id", "name", "lane": "T|CORE|O", "glyph": "square|circle|triangle|network|diamond",
              "stage": 0..12, "row": -1|0|1, "role", "guardrail", "check" }],
  "edges": [{ "id", "from", "to" /* or null for an exit port */, "kind": "flow|correct|learn",
              "artifact", "exit_label?", "exit_dy?", "via?", "tap?", "consumer_step?" }],
  "steps":  [{ "n" /* = position */, "id", "title", "activates": [nodeId],
               "inputs": [edgeId], "outputs": [edgeId], "pulses"?, "extra_flows"?, "dur"?, "narration" }]
}
```

Limits enforced by the validator: ≤ 64 nodes, ≤ 96 edges, ≤ 64 steps; unique ids; no self-loops; `exit_label` required when `to` is null.

## Notes

- All visuals are custom inline SVG — `app/favicon.ico` and the create-next-app template SVGs in `public/` are unused and not tracked in this repo.
- `.zcode-site/` and `.zcode-site.json` (deployment state) are local-only and gitignored.
- Hydration safety: SVG geometry coordinates are rounded to 2 decimals in `lib/engine.ts` so server and client markup match bit-for-bit.
