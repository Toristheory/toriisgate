// Export the embedded 2.0.0 substrate snapshot as a standalone JSON artifact.
// The default output is public/substrate_2.0.0_snapshot.json — the artifact the
// deployed site serves at /substrate_2.0.0_snapshot.json and the INGEST JSON
// panel accepts directly via UPLOAD .JSON.
//
// Usage (from the project root, Node >= 23 — imports the .ts source through
// built-in type stripping; snapshot.ts only has type-only imports):
//   node scripts/export-snapshot.mjs [outPath]
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { SUBSTRATE_SNAPSHOT } from "../lib/snapshot.ts";

const out = resolve(process.argv[2] ?? "public/substrate_2.0.0_snapshot.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(SUBSTRATE_SNAPSHOT, null, 2) + "\n");
console.log(
  "wrote", out,
  "— nodes:", SUBSTRATE_SNAPSHOT.nodes.length,
  "edges:", SUBSTRATE_SNAPSHOT.edges.length,
  "steps:", SUBSTRATE_SNAPSHOT.steps.length
);
