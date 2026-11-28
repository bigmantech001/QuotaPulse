/**
 * QuotaPulse scenario input contract.
 *
 * A scenario is one workspace's raw billing telemetry for the current cycle: daily spend per cost center,
 * metered model / GPU usage, API keys and the remediation policy QuotaPulse may recommend. Nothing in a
 * scenario is pre-computed: every total, z-score, forecast, savings figure and ledger line is derived in
 * `src/data.ts`, and the engine refuses to build if the meter ledger doesn't tie out to the daily ledger.
 *
 * To plug in your own workspace, copy `src/scenarios/breach.ts`, replace the numbers, register it in
 * `src/scenarios/index.ts`, and run `npm run build -- --scenario=<id>`.
 */

export interface WorkspaceConfig {
  id: string;
  organization: string;
  tier: string;
  primaryRegion: string;
  billingCycleLabel: string;
  currentDay: number;
  totalDaysInCycle: number;
  monthlyCapUsd: number;
  /** Alert line: at or above this share of the cap the workspace is at least a WARNING. */
  softAlertThresholdPct: number;
  slaTargetPct: number;
  slaActualPct: number;
  /** Credit applied to cycle spend when actual uptime misses the SLA target. */
  slaCreditRatePct: number;
  taxLabel: string;
  taxRatePct: number;
  /** Discount on cached input tokens (prompt caching), applied to each meter's cached volume. */
  cacheDiscountPct: number;
  /** Tenant console host; every link in every output is built from it (and the brand template whitelists it). */
  appBaseUrl: string;
}

export interface CostCenterInput {
  code: string;
  department: string;
  lead: string;
  budgetCapUsd: number;
}

export interface ApiKeyInput {
  keyId: string;
  label: string;
  owner: string;
  ownerEmail: string;
  costCenterCode: string;
  workload: string;
  /** Short resource summary shown on the Slack card (e.g. "claude-4-opus + 8x H100 SXM5"). */
  resources: string;
  rpmPeak: number;
  /** Typical sustained RPM before any anomaly: the rate-limit simulation scales the baseline spend by cap / this. */
  rpmBaseline: number;
  /** Share of this key's spend that can move to the async Batch API (the rest is GPU time or latency-bound). */
  batchEligiblePct: number;
}

export interface DailySpendInput {
  day: number;
  dateLabel: string;
  /** Spend in USD by cost-center code. */
  spend: Record<string, number>;
}

export interface ModelMeterInput {
  modelId: string;
  provider: string;
  workloadType: "LLM INFERENCE" | "GPU CLUSTER" | "EMBEDDINGS";
  region: string;
  inputTokensM: number;
  cachedTokensM: number;
  outputTokensM: number;
  gpuHours?: number;
  /** List price per million input tokens; cache savings = cached volume x this x cacheDiscountPct. */
  inputUsdPerM: number;
  /** Metered gross cost before the cache discount. */
  grossCostUsd: number;
}

export interface RemediationPolicy {
  batchDiscountPct: number;
  rpmCap: number;
}

export interface ScenarioInput {
  id: string;
  label: string;
  alertId: string;
  triggeredAtUtc: string;
  workspace: WorkspaceConfig;
  costCenters: CostCenterInput[];
  apiKeys: ApiKeyInput[];
  dailyRecords: DailySpendInput[];
  modelMeters: ModelMeterInput[];
  policy: RemediationPolicy;
}
