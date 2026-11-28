import type { ScenarioInput } from "../types";
import breach from "./breach";
import warning from "./warning";
import healthy from "./healthy";

/** Every registered scenario, in display order. `breach` is the default and renders into `out/`. */
export const SCENARIOS: Record<string, ScenarioInput> = { breach, warning, healthy };
export const DEFAULT_SCENARIO = "breach";

/** The scenario this process renders: `--scenario=<id>` on the command line, else QUOTAPULSE_SCENARIO, else breach. */
export function selectedScenarioId(): string {
  const arg = process.argv.find((a) => a.startsWith("--scenario="));
  const id = arg?.slice("--scenario=".length) ?? process.env.QUOTAPULSE_SCENARIO ?? DEFAULT_SCENARIO;
  if (!SCENARIOS[id]) {
    throw new Error(`Unknown scenario "${id}". Known: ${Object.keys(SCENARIOS).join(", ")}`);
  }
  return id;
}
