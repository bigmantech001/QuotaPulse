/**
 * Runs a script once per scenario, each in its own process (a scenario is chosen when src/data.ts loads).
 *
 *   npm run build                       # every scenario: breach -> out/, others -> out/scenarios/<id>/
 *   npm run build -- --scenario=healthy # one scenario
 *   npm run check                       # validate every scenario, the agent guardrail suite and the site
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENARIOS } from "./scenarios";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [task = "render"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const only = process.argv.find((a) => a.startsWith("--scenario="))?.slice("--scenario=".length);
if (only && !SCENARIOS[only]) {
  console.error(`Unknown scenario "${only}". Known: ${Object.keys(SCENARIOS).join(", ")}`);
  process.exit(1);
}
const scenarios = only ? [only] : Object.keys(SCENARIOS);

// Each scenario runs through tsx's own CLI rather than `node --import tsx`, which needs Node 20.6 or newer.
const tsxCli = createRequire(import.meta.url).resolve("tsx/cli");
const run = (script: string, args: string[] = []) =>
  spawnSync(process.execPath, [tsxCli, join(root, "src", script), ...args], { stdio: "inherit", cwd: root }).status ?? 1;

let failed = 0;
for (const id of scenarios) {
  if (run(`${task}.tsx`, [`--scenario=${id}`]) !== 0) failed++;
}
if (task === "check" && !only && run("guardrails.tsx") !== 0) failed++;
// The live-preview site (index.html, a Hyper Elements <Page>) is built from every scenario's outputs.
if (!only && run("site.tsx", task === "check" ? ["--check"] : []) !== 0) failed++;

console.log(`\n=== ${task.toUpperCase()}: ${scenarios.length} scenario(s), ${failed ? `${failed} FAILED` : "all passed"} ===`);
process.exitCode = failed ? 1 : 0;
