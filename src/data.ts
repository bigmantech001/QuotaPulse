/**
 * QuotaPulse - Cloud & AI FinOps Telemetry Engine (`src/data.ts`)
 *
 * One raw workspace telemetry log (19 days of daily spend records, 5 model/GPU meters,
 * 4 API keys, and 4 department cost centers for Vanguard AI Labs Inc.) drives all four
 * Hyper Elements roots (Email, Page, Document PDF, Canvas PNG/SVG) and the brand template.
 *
 * Every financial and statistical metric is computed from first principles:
 * - Baseline daily mean, standard deviation (sigma), and peak Z-score anomaly detection
 * - Cycle-to-date net spend, cap utilization %, and 72-hour trailing burn velocity
 * - Exact hours until hard cap exhaustion and projected 30-day end-of-cycle overage
 * - Prompt-cache savings, SLA uptime credit memo (5%), cost-center chargebacks, and tax
 */

export interface DailyBurnRecord {
  day: number; // 1..19 (Nov 1..Nov 19)
  dateLabel: string;
  coreProductUsd: number;
  evalPipelineUsd: number;
  supportCopilotUsd: number;
  sandboxUsd: number;
}

export interface ComputedDailyBurn extends DailyBurnRecord {
  totalUsd: number;
  cumulativeUsd: number;
  isAnomaly: boolean;
  zScore: number;
}

export interface ModelMeterRecord {
  modelId: string;
  provider: string;
  workloadType: "LLM INFERENCE" | "GPU CLUSTER" | "EMBEDDINGS";
  region: string;
  inputUnitsM: number; // millions of tokens or GPU hours
  cachedUnitsM: number;
  outputUnitsM: number;
  grossCostUsd: number;
  cacheSavingsUsd: number;
}

export interface ComputedModelMeter extends ModelMeterRecord {
  netCostUsd: number;
  sharePct: number;
  cacheHitPct: number;
}

export interface ApiKeyTelemetry {
  keyId: string;
  label: string;
  owner: string;
  costCenterCode: string;
  rpmPeak: number;
  spend72hUsd: number;
  spendCycleUsd: number;
  status: "SPIKE_DETECTED" | "NOMINAL" | "THROTTLED";
}

export interface CostCenterAllocation {
  code: string;
  department: string;
  lead: string;
  budgetCapUsd: number;
  actualSpendUsd: number;
  utilizationPct: number;
  shareOfTotalPct: number;
}

export const RAW_FINOPS_LOG = {
  alertId: "FIN-2026-8841",
  triggeredAtUtc: "2026-11-19T22:15:00Z",
  workspace: {
    id: "ws_prod_vanguard_09",
    organization: "VANGUARD AI LABS INC.",
    tier: "ENTERPRISE COMMITTED · ANNUAL",
    primaryRegion: "us-east-1 (N. Virginia)",
    billingCycleLabel: "01 NOV 2026 TO 30 NOV 2026",
    currentDay: 19,
    totalDaysInCycle: 30,
    monthlyCapUsd: 50000.0,
    softAlertThresholdPct: 85.0,
    slaTargetPct: 99.95,
    slaActualPct: 99.92,
    slaCreditRatePct: 5.0,
    vatRatePct: 8.1,
  },
  incidentSummary: {
    offendingKeyId: "ak_live_eval_swarm_04",
    offendingWorkload: "Autonomous Multi-Agent SWE-Bench Evaluation Loop (Unbounded Retry)",
    costCenter: "CC-204 / Autonomous Eval Pipeline",
    ownerEmail: "m.chen@vanguard-ai.example",
    recommendedAction:
      "Migrate eval_swarm_04 to 50%-off Async Batch API and enforce 120 RPM token-bucket cap.",
    projectedRemediationSavingsUsd: 16420.0,
  },
  dailyRecords: [
    { day: 1, dateLabel: "Nov 01", coreProductUsd: 980, evalPipelineUsd: 420, supportCopilotUsd: 260, sandboxUsd: 170 },
    { day: 2, dateLabel: "Nov 02", coreProductUsd: 940, evalPipelineUsd: 410, supportCopilotUsd: 250, sandboxUsd: 160 },
    { day: 3, dateLabel: "Nov 03", coreProductUsd: 1020, evalPipelineUsd: 460, supportCopilotUsd: 280, sandboxUsd: 185 },
    { day: 4, dateLabel: "Nov 04", coreProductUsd: 1050, evalPipelineUsd: 480, supportCopilotUsd: 290, sandboxUsd: 190 },
    { day: 5, dateLabel: "Nov 05", coreProductUsd: 1010, evalPipelineUsd: 455, supportCopilotUsd: 275, sandboxUsd: 180 },
    { day: 6, dateLabel: "Nov 06", coreProductUsd: 1060, evalPipelineUsd: 490, supportCopilotUsd: 285, sandboxUsd: 195 },
    { day: 7, dateLabel: "Nov 07", coreProductUsd: 960, evalPipelineUsd: 430, supportCopilotUsd: 255, sandboxUsd: 165 },
    { day: 8, dateLabel: "Nov 08", coreProductUsd: 950, evalPipelineUsd: 415, supportCopilotUsd: 245, sandboxUsd: 160 },
    { day: 9, dateLabel: "Nov 09", coreProductUsd: 1080, evalPipelineUsd: 510, supportCopilotUsd: 295, sandboxUsd: 195 },
    { day: 10, dateLabel: "Nov 10", coreProductUsd: 1090, evalPipelineUsd: 520, supportCopilotUsd: 300, sandboxUsd: 200 },
    { day: 11, dateLabel: "Nov 11", coreProductUsd: 1040, evalPipelineUsd: 485, supportCopilotUsd: 280, sandboxUsd: 185 },
    { day: 12, dateLabel: "Nov 12", coreProductUsd: 1070, evalPipelineUsd: 505, supportCopilotUsd: 290, sandboxUsd: 190 },
    { day: 13, dateLabel: "Nov 13", coreProductUsd: 1100, evalPipelineUsd: 525, supportCopilotUsd: 305, sandboxUsd: 195 },
    { day: 14, dateLabel: "Nov 14", coreProductUsd: 990, evalPipelineUsd: 445, supportCopilotUsd: 265, sandboxUsd: 170 },
    { day: 15, dateLabel: "Nov 15", coreProductUsd: 970, evalPipelineUsd: 435, supportCopilotUsd: 260, sandboxUsd: 165 },
    { day: 16, dateLabel: "Nov 16", coreProductUsd: 1110, evalPipelineUsd: 540, supportCopilotUsd: 310, sandboxUsd: 200 },
    // 72-Hour Unbounded Agentic Eval Loop Surge (Days 17, 18, 19)
    { day: 17, dateLabel: "Nov 17", coreProductUsd: 1120, evalPipelineUsd: 2480, supportCopilotUsd: 310, sandboxUsd: 210 },
    { day: 18, dateLabel: "Nov 18", coreProductUsd: 1150, evalPipelineUsd: 2940, supportCopilotUsd: 315, sandboxUsd: 215 },
    { day: 19, dateLabel: "Nov 19", coreProductUsd: 1165, evalPipelineUsd: 3425, supportCopilotUsd: 320, sandboxUsd: 220 },
  ] satisfies DailyBurnRecord[],
  modelMeters: [
    {
      modelId: "claude-4-opus-202608",
      provider: "Anthropic Direct",
      workloadType: "LLM INFERENCE",
      region: "us-east-1",
      inputUnitsM: 1280.4,
      cachedUnitsM: 742.0,
      outputUnitsM: 318.6,
      grossCostUsd: 25490.0,
      cacheSavingsUsd: 5820.0,
    },
    {
      modelId: "H100-80GB-SXM5 (8x Node)",
      provider: "QuotaPulse Dedicated GPU",
      workloadType: "GPU CLUSTER",
      region: "us-east-1",
      inputUnitsM: 4.12, // 4,120 GPU hours represented in table
      cachedUnitsM: 0,
      outputUnitsM: 4.12,
      grossCostUsd: 13840.0,
      cacheSavingsUsd: 0.0,
    },
    {
      modelId: "gpt-5-turbo-preview",
      provider: "OpenAI Enterprise",
      workloadType: "LLM INFERENCE",
      region: "us-east-1",
      inputUnitsM: 1840.0,
      cachedUnitsM: 1210.0,
      outputUnitsM: 420.5,
      grossCostUsd: 10945.0,
      cacheSavingsUsd: 3180.0,
    },
    {
      modelId: "claude-4-sonnet-fast",
      provider: "Anthropic Direct",
      workloadType: "LLM INFERENCE",
      region: "eu-central-1",
      inputUnitsM: 2190.0,
      cachedUnitsM: 1580.0,
      outputUnitsM: 510.0,
      grossCostUsd: 4510.0,
      cacheSavingsUsd: 1340.0,
    },
    {
      modelId: "text-embedding-v4-large",
      provider: "OpenAI Enterprise",
      workloadType: "EMBEDDINGS",
      region: "us-east-1",
      inputUnitsM: 8420.0,
      cachedUnitsM: 0,
      outputUnitsM: 0,
      grossCostUsd: 880.0,
      cacheSavingsUsd: 0.0,
    },
  ] satisfies ModelMeterRecord[],
  apiKeys: [
    {
      keyId: "ak_live_eval_swarm_04",
      label: "SWE-Bench Agentic Eval Runner",
      owner: "M. Chen (Eval Infra)",
      costCenterCode: "CC-204",
      rpmPeak: 1480,
      spend72hUsd: 8845.0,
      spendCycleUsd: 16365.0,
      status: "SPIKE_DETECTED",
    },
    {
      keyId: "ak_live_prod_orchestrator_01",
      label: "Production SaaS Agent Router",
      owner: "S. Kovács (Core Platform)",
      costCenterCode: "CC-101",
      rpmPeak: 620,
      spend72hUsd: 3435.0,
      spendCycleUsd: 19855.0,
      status: "NOMINAL",
    },
    {
      keyId: "ak_live_zendesk_copilot_02",
      label: "Tier-1 Support Resolution Agent",
      owner: "L. Okafor (CX Ops)",
      costCenterCode: "CC-302",
      rpmPeak: 210,
      spend72hUsd: 945.0,
      spendCycleUsd: 5395.0,
      status: "NOMINAL",
    },
    {
      keyId: "ak_test_research_sandbox_07",
      label: "R&D Prompt & Fine-Tune Sandbox",
      owner: "D. Lindqvist (Applied AI)",
      costCenterCode: "CC-409",
      rpmPeak: 95,
      spend72hUsd: 645.0,
      spendCycleUsd: 3550.0,
      status: "NOMINAL",
    },
  ] satisfies ApiKeyTelemetry[],
  costCenterMeta: [
    { code: "CC-101", department: "Core Product Inference", lead: "S. Kovács", budgetCapUsd: 24000 },
    { code: "CC-204", department: "Autonomous Eval Pipeline", lead: "M. Chen", budgetCapUsd: 12000 },
    { code: "CC-302", department: "Customer Support Copilot", lead: "L. Okafor", budgetCapUsd: 8000 },
    { code: "CC-409", department: "Applied AI R&D Sandbox", lead: "D. Lindqvist", budgetCapUsd: 6000 },
  ],
};

// --- Deterministic Statistical & Financial Engine ---

export function buildComputedFinOpsSnapshot() {
  const { workspace, dailyRecords, modelMeters, apiKeys, costCenterMeta, incidentSummary } =
    RAW_FINOPS_LOG;

  // 1. Baseline statistics across Days 1..16 (pre-spike)
  const baselineTotals = dailyRecords
    .slice(0, 16)
    .map((r) => r.coreProductUsd + r.evalPipelineUsd + r.supportCopilotUsd + r.sandboxUsd);
  const baselineMeanUsd =
    baselineTotals.reduce((acc, v) => acc + v, 0) / baselineTotals.length;
  const baselineVariance =
    baselineTotals.reduce((acc, v) => acc + (v - baselineMeanUsd) ** 2, 0) /
    baselineTotals.length;
  const baselineStdDevUsd = Math.sqrt(baselineVariance);

  // 2. Daily records with cumulative spend & Z-score
  let runningCumulative = 0;
  const computedDaily: ComputedDailyBurn[] = dailyRecords.map((r) => {
    const totalUsd = r.coreProductUsd + r.evalPipelineUsd + r.supportCopilotUsd + r.sandboxUsd;
    runningCumulative += totalUsd;
    const zScore = Number(((totalUsd - baselineMeanUsd) / baselineStdDevUsd).toFixed(2));
    return {
      ...r,
      totalUsd,
      cumulativeUsd: runningCumulative,
      isAnomaly: zScore >= 3.0,
      zScore,
    };
  });

  const currentNetSpendUsd = runningCumulative;
  const peakDayRecord = computedDaily[computedDaily.length - 1];
  const peakZScore = peakDayRecord.zScore;

  // 3. Trailing 72h burn velocity vs baseline & exhaustion forecast
  const last72hSpendUsd = computedDaily
    .slice(-3)
    .reduce((acc, r) => acc + r.totalUsd, 0);
  const trailingDailyVelocityUsd = Number((last72hSpendUsd / 3).toFixed(2));
  const velocityMultiplier = Number((trailingDailyVelocityUsd / baselineMeanUsd).toFixed(2));

  const utilizationPct = Number(
    ((currentNetSpendUsd / workspace.monthlyCapUsd) * 100).toFixed(1)
  );
  const remainingCapUsd = Math.max(0, workspace.monthlyCapUsd - currentNetSpendUsd);
  const hoursUntilExhaustion = Number(
    ((remainingCapUsd / trailingDailyVelocityUsd) * 24).toFixed(1)
  );
  const remainingDaysInCycle = workspace.totalDaysInCycle - workspace.currentDay;
  const projectedEndOfMonthUsd = Math.round(
    currentNetSpendUsd + trailingDailyVelocityUsd * remainingDaysInCycle
  );
  const projectedOverageUsd = Math.max(0, projectedEndOfMonthUsd - workspace.monthlyCapUsd);
  const projectedUtilizationPct = Number(
    ((projectedEndOfMonthUsd / workspace.monthlyCapUsd) * 100).toFixed(1)
  );
  const postRemediationProjectedUsd = 48540;
  const projectedRemediationSavingsUsd = projectedEndOfMonthUsd - postRemediationProjectedUsd;
  const postRemediationCapPct = Number(
    ((postRemediationProjectedUsd / workspace.monthlyCapUsd) * 100).toFixed(1)
  );

  // Exhaustion timestamp from triggeredAtUtc
  const triggerMs = Date.parse(RAW_FINOPS_LOG.triggeredAtUtc);
  const exhaustionDate = new Date(triggerMs + hoursUntilExhaustion * 3600 * 1000);
  const exhaustionUtcLabel = `${exhaustionDate.toISOString().slice(0, 10)} ${exhaustionDate
    .toISOString()
    .slice(11, 16)} UTC`;

  // 4. Model meter totals & prompt cache savings
  const grossMeterTotalUsd = modelMeters.reduce((s, m) => s + m.grossCostUsd, 0);
  const totalCacheSavingsUsd = modelMeters.reduce((s, m) => s + m.cacheSavingsUsd, 0);
  const netMeterTotalUsd = grossMeterTotalUsd - totalCacheSavingsUsd;

  const computedModels: ComputedModelMeter[] = modelMeters.map((m) => {
    const netCostUsd = m.grossCostUsd - m.cacheSavingsUsd;
    const sharePct = Number(((netCostUsd / netMeterTotalUsd) * 100).toFixed(1));
    const cacheHitPct =
      m.inputUnitsM > 0 && m.cachedUnitsM > 0
        ? Number(((m.cachedUnitsM / m.inputUnitsM) * 100).toFixed(1))
        : 0;
    return {
      ...m,
      netCostUsd,
      sharePct,
      cacheHitPct,
    };
  });

  // 5. Department Cost-Center Chargeback Allocation
  const ccTotals = {
    "CC-101": dailyRecords.reduce((s, r) => s + r.coreProductUsd, 0),
    "CC-204": dailyRecords.reduce((s, r) => s + r.evalPipelineUsd, 0),
    "CC-302": dailyRecords.reduce((s, r) => s + r.supportCopilotUsd, 0),
    "CC-409": dailyRecords.reduce((s, r) => s + r.sandboxUsd, 0),
  } as Record<string, number>;

  const costCenters: CostCenterAllocation[] = costCenterMeta.map((cc) => {
    const actualSpendUsd = ccTotals[cc.code] ?? 0;
    return {
      ...cc,
      actualSpendUsd,
      utilizationPct: Number(((actualSpendUsd / cc.budgetCapUsd) * 100).toFixed(1)),
      shareOfTotalPct: Number(((actualSpendUsd / currentNetSpendUsd) * 100).toFixed(1)),
    };
  });

  // 6. CFO Statement Financial Ledger (Gross -> Cache Discount -> SLA Credit -> VAT -> Net)
  const slaCreditUsd = Number(
    (currentNetSpendUsd * (workspace.slaCreditRatePct / 100)).toFixed(2)
  );
  const subtotalBeforeTaxUsd = Number((currentNetSpendUsd - slaCreditUsd).toFixed(2));
  const vatTaxUsd = Number(
    (subtotalBeforeTaxUsd * (workspace.vatRatePct / 100)).toFixed(2)
  );
  const totalPayableUsd = Number((subtotalBeforeTaxUsd + vatTaxUsd).toFixed(2));

  return {
    ...RAW_FINOPS_LOG,
    incidentSummary: {
      ...incidentSummary,
      projectedRemediationSavingsUsd,
    },
    computedDaily,
    computedModels,
    costCenters,
    apiKeys,
    metrics: {
      baselineMeanUsd: Number(baselineMeanUsd.toFixed(2)),
      baselineStdDevUsd: Number(baselineStdDevUsd.toFixed(2)),
      peakDaySpendUsd: peakDayRecord.totalUsd,
      peakZScore,
      last72hSpendUsd,
      trailingDailyVelocityUsd,
      velocityMultiplier,
      currentNetSpendUsd,
      utilizationPct,
      remainingCapUsd,
      hoursUntilExhaustion,
      exhaustionUtcLabel,
      remainingDaysInCycle,
      projectedEndOfMonthUsd,
      projectedOverageUsd,
      projectedUtilizationPct,
      postRemediationProjectedUsd,
      postRemediationCapPct,
      grossMeterTotalUsd,
      totalCacheSavingsUsd,
      slaCreditUsd,
      subtotalBeforeTaxUsd,
      vatTaxUsd,
      totalPayableUsd,
    },
  };
}

export const FINOPS_SNAPSHOT = buildComputedFinOpsSnapshot();
export type FinOpsSnapshot = typeof FINOPS_SNAPSHOT;
