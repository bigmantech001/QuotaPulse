/**
 * QuotaPulse - Cloud & AI FinOps Telemetry Engine (`src/data.ts`)
 *
 * Turns one scenario's raw telemetry (`src/scenarios/*.ts`: daily spend per cost center, model/GPU meters,
 * API keys, remediation policy) into the snapshot every Hyper Elements root renders from. Everything shown in
 * the Email, Page, Document, Canvas and brand template is derived here:
 *
 * - Baseline daily mean / standard deviation and per-day z-scores (anomaly at z >= 3)
 * - Per-cost-center trailing-72h z-scores, which decide each API key's status and the offending key
 * - Utilization, 72h burn velocity, hours until cap exhaustion and the end-of-cycle forecast
 * - Prompt-cache savings (cached volume x list price x cache discount) and the metered ledger
 * - A remediation simulator comparing no action, Batch API only, RPM cap only and both
 * - SLA credit (only when the SLA was missed), tax and net payable
 * - Severity (nominal / warning / critical), which drives every root's colors, copy and calls to action
 *
 * Three ledgers must agree: daily records, cost-center chargebacks / API keys (derived from the daily records)
 * and the model meter ledger. If the meters don't tie out to the cent, the build stops.
 */
import type { ApiKeyInput, ScenarioInput } from "./types";
import { SCENARIOS, selectedScenarioId } from "./scenarios";

export type Severity = "nominal" | "warning" | "critical";
export type MitigationOptionId = "none" | "batch" | "rpm" | "both";

const round2 = (n: number) => Math.round(n * 100) / 100;
const round1 = (n: number) => Math.round(n * 10) / 10;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const stdDev = (xs: number[]) => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};
const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** "25.1 HOURS" under two days, else "4.6 DAYS". */
export function formatDuration(hours: number): string {
  return hours < 48 ? `${round1(hours)} HOURS` : `${round1(hours / 24)} DAYS`;
}

export function buildSnapshot(input: ScenarioInput) {
  const { workspace, dailyRecords, modelMeters, costCenters: ccInput, apiKeys: keyInput, policy } = input;
  const cap = workspace.monthlyCapUsd;
  const ccCodes = ccInput.map((c) => c.code);

  if (dailyRecords.length !== workspace.currentDay) {
    throw new Error(`${input.id}: ${dailyRecords.length} daily records for currentDay ${workspace.currentDay}`);
  }

  // 1. Baseline window = every day before the trailing 72h.
  const trailingDays = 3;
  const baselineDays = workspace.currentDay - trailingDays;
  const dayTotal = (r: (typeof dailyRecords)[number]) => sum(ccCodes.map((c) => r.spend[c] ?? 0));
  const totals = dailyRecords.map(dayTotal);
  const baselineTotals = totals.slice(0, baselineDays);
  const baselineMeanUsd = mean(baselineTotals);
  const baselineStdDevUsd = stdDev(baselineTotals);

  let running = 0;
  const computedDaily = dailyRecords.map((r, i) => {
    const totalUsd = totals[i];
    running += totalUsd;
    const zScore = round2((totalUsd - baselineMeanUsd) / baselineStdDevUsd);
    return { ...r, totalUsd, cumulativeUsd: running, zScore, isAnomaly: zScore >= 3 };
  });
  const currentNetSpendUsd = running;
  const last = computedDaily[computedDaily.length - 1];
  const anomalyDays = computedDaily.filter((d) => d.isAnomaly);

  // 2. Cost centers (chargeback ledger) with their own baseline and trailing-72h z-scores.
  const costCenters = ccInput.map((cc) => {
    const series = dailyRecords.map((r) => r.spend[cc.code] ?? 0);
    const base = series.slice(0, baselineDays);
    const trailing = series.slice(-trailingDays);
    const ccMean = mean(base);
    const ccStd = stdDev(base) || 1;
    const actualSpendUsd = sum(series);
    return {
      ...cc,
      actualSpendUsd,
      spend72hUsd: sum(trailing),
      baselineDailyUsd: ccMean,
      trailingDailyUsd: mean(trailing),
      trailingZScore: round2((trailing[trailing.length - 1] - ccMean) / ccStd),
      utilizationPct: round1((actualSpendUsd / cc.budgetCapUsd) * 100),
      shareOfTotalPct: round1((actualSpendUsd / currentNetSpendUsd) * 100),
    };
  });
  const ccByCode = Object.fromEntries(costCenters.map((c) => [c.code, c]));

  // 3. API keys: spend comes from their cost center, so the key audit always ties to the chargeback ledger.
  const apiKeys = keyInput.map((k) => {
    const cc = ccByCode[k.costCenterCode];
    if (!cc) throw new Error(`${input.id}: key ${k.keyId} has unknown cost center ${k.costCenterCode}`);
    const status: "SPIKE_DETECTED" | "NOMINAL" = cc.trailingZScore >= 3 ? "SPIKE_DETECTED" : "NOMINAL";
    return { ...k, spendCycleUsd: cc.actualSpendUsd, spend72hUsd: cc.spend72hUsd, zScore: cc.trailingZScore, status };
  });
  const offendingKey =
    [...apiKeys].filter((k) => k.status === "SPIKE_DETECTED").sort((a, b) => b.zScore - a.zScore)[0] ?? null;

  // 4. Velocity, utilization and exhaustion forecast.
  const last72hSpendUsd = sum(totals.slice(-trailingDays));
  const trailingDailyVelocityUsd = round2(last72hSpendUsd / trailingDays);
  const velocityMultiplier = round2(trailingDailyVelocityUsd / baselineMeanUsd);
  const utilizationPct = round1((currentNetSpendUsd / cap) * 100);
  const remainingCapUsd = Math.max(0, cap - currentNetSpendUsd);
  const remainingDaysInCycle = workspace.totalDaysInCycle - workspace.currentDay;
  const projectedEndOfMonthUsd = Math.round(currentNetSpendUsd + trailingDailyVelocityUsd * remainingDaysInCycle);
  const projectedOverageUsd = Math.max(0, projectedEndOfMonthUsd - cap);
  const projectedUtilizationPct = round1((projectedEndOfMonthUsd / cap) * 100);
  const hoursUntilExhaustion =
    projectedEndOfMonthUsd > cap ? round1((remainingCapUsd / trailingDailyVelocityUsd) * 24) : null;
  const triggerMs = Date.parse(input.triggeredAtUtc);
  const exhaustionUtcLabel =
    hoursUntilExhaustion === null
      ? "NOT PROJECTED THIS CYCLE"
      : new Date(triggerMs + hoursUntilExhaustion * 3_600_000).toISOString().slice(0, 16).replace("T", " ") + " UTC";

  // 5. Severity.
  const severity: Severity =
    hoursUntilExhaustion !== null && hoursUntilExhaustion <= 72
      ? "critical"
      : utilizationPct >= workspace.softAlertThresholdPct || projectedOverageUsd > 0 || offendingKey
      ? "warning"
      : "nominal";

  // 6. Remediation simulator. Focus key: the offending key, or (healthy month) the biggest optional Batch saving.
  const focusKey: (typeof apiKeys)[number] =
    offendingKey ??
    [...apiKeys].sort(
      (a, b) =>
        ccByCode[b.costCenterCode].trailingDailyUsd * b.batchEligiblePct -
        ccByCode[a.costCenterCode].trailingDailyUsd * a.batchEligiblePct
    )[0];
  const focusCc = ccByCode[focusKey.costCenterCode];
  const keyRunRate = focusCc.trailingDailyUsd;
  const othersRunRate = trailingDailyVelocityUsd - keyRunRate;
  const batchFactor = 1 - (policy.batchDiscountPct / 100) * (focusKey.batchEligiblePct / 100);
  // A token bucket at `rpmCap` lets the key run at most cap / baseline RPM times its baseline spend.
  const rpmCappedRate = Math.min(keyRunRate, focusCc.baselineDailyUsd * (policy.rpmCap / focusKey.rpmBaseline));
  const optionRate: Record<MitigationOptionId, number> = {
    none: keyRunRate,
    batch: keyRunRate * batchFactor,
    rpm: rpmCappedRate,
    both: rpmCappedRate * batchFactor,
  };
  const optionLabel: Record<MitigationOptionId, string> = {
    none: "No action",
    batch: `Async Batch API (${policy.batchDiscountPct}% off ${focusKey.batchEligiblePct}% of calls)`,
    rpm: `${policy.rpmCap} RPM token-bucket cap`,
    both: `Batch API + ${policy.rpmCap} RPM cap`,
  };
  const unmitigatedEom = currentNetSpendUsd + (othersRunRate + keyRunRate) * remainingDaysInCycle;
  const mitigationOptions = (Object.keys(optionRate) as MitigationOptionId[]).map((id) => {
    const dailyRateUsd = othersRunRate + optionRate[id];
    const eomUsd = Math.round(currentNetSpendUsd + dailyRateUsd * remainingDaysInCycle);
    return {
      id,
      label: optionLabel[id],
      keyDailyUsd: Math.round(optionRate[id]),
      dailyRateUsd: Math.round(dailyRateUsd),
      eomUsd,
      capPct: round1((eomUsd / cap) * 100),
      overageUsd: Math.max(0, eomUsd - cap),
      savingsUsd: Math.max(0, Math.round(unmitigatedEom) - eomUsd),
      hoursUntilExhaustion: eomUsd > cap ? round1((remainingCapUsd / dailyRateUsd) * 24) : null,
    };
  });
  // Spike: throttle and batch. Healthy month: a rate cap changes nothing, so recommend Batch alone.
  const recommended = mitigationOptions.find((o) => o.id === (offendingKey ? "both" : "batch"))!;
  // If even the full policy can't land under the cap, ask for a temporary cap raise covering the gap + 5%.
  const capIncreaseUsd = recommended.overageUsd > 0 ? Math.ceil((recommended.overageUsd * 1.05) / 500) * 500 : 0;
  const mitigation = {
    mode: offendingKey ? ("remediation" as const) : ("optimization" as const),
    focusKey,
    policy,
    options: mitigationOptions,
    recommended,
    capIncreaseUsd,
    recommendedAction: offendingKey
      ? `Move ${focusKey.keyId} to the ${policy.batchDiscountPct}%-off Async Batch API and enforce a ${policy.rpmCap} RPM token-bucket cap` +
        (capIncreaseUsd > 0
          ? `, then raise the cycle cap by ${usd0(capIncreaseUsd)}: even mitigated, spend lands at ${usd0(recommended.eomUsd)} (${recommended.capPct}% of cap).`
          : `: projected spend drops to ${usd0(recommended.eomUsd)} (${recommended.capPct}% of cap), back under the cap.`)
      : `Optional: move ${focusKey.keyId} (${focusKey.label}) to the Async Batch API to save ${usd0(recommended.savingsUsd)} over the rest of the cycle.`,
  };

  // 7. Meter ledger: cache savings are computed, and the meters must tie out to the daily ledger.
  const computedModels = modelMeters.map((m) => {
    const cacheSavingsUsd = round2(m.cachedTokensM * m.inputUsdPerM * (workspace.cacheDiscountPct / 100));
    return {
      ...m,
      cacheSavingsUsd,
      netCostUsd: round2(m.grossCostUsd - cacheSavingsUsd),
      cacheHitPct: m.inputTokensM > 0 && m.cachedTokensM > 0 ? round1((m.cachedTokensM / m.inputTokensM) * 100) : 0,
    };
  });
  const grossMeterTotalUsd = round2(sum(computedModels.map((m) => m.grossCostUsd)));
  const totalCacheSavingsUsd = round2(sum(computedModels.map((m) => m.cacheSavingsUsd)));
  const netMeterTotalUsd = round2(grossMeterTotalUsd - totalCacheSavingsUsd);
  const models = computedModels.map((m) => ({ ...m, sharePct: round1((m.netCostUsd / netMeterTotalUsd) * 100) }));
  const cachedTokens = sum(modelMeters.map((m) => m.cachedTokensM));
  const cacheableTokens = sum(modelMeters.filter((m) => m.cachedTokensM > 0).map((m) => m.inputTokensM));
  const blendedCacheHitPct = cacheableTokens > 0 ? round1((cachedTokens / cacheableTokens) * 100) : 0;

  const reconciliation = {
    dailyLedgerUsd: currentNetSpendUsd,
    costCenterLedgerUsd: sum(costCenters.map((c) => c.actualSpendUsd)),
    apiKeyLedgerUsd: sum(apiKeys.map((k) => k.spendCycleUsd)),
    meterLedgerUsd: netMeterTotalUsd,
  };
  for (const [ledger, value] of Object.entries(reconciliation)) {
    if (Math.abs(value - currentNetSpendUsd) > 0.005) {
      throw new Error(
        `${input.id}: ${ledger} is ${value.toFixed(2)} but the daily ledger is ${currentNetSpendUsd.toFixed(2)}; the ledgers must tie out`
      );
    }
  }

  // 8. CFO statement: metered subtotal -> SLA credit (only if missed) -> tax -> net payable.
  const slaMissed = workspace.slaActualPct < workspace.slaTargetPct;
  const slaCreditUsd = slaMissed ? round2(currentNetSpendUsd * (workspace.slaCreditRatePct / 100)) : 0;
  const subtotalBeforeTaxUsd = round2(currentNetSpendUsd - slaCreditUsd);
  const taxUsd = round2(subtotalBeforeTaxUsd * (workspace.taxRatePct / 100));
  const totalPayableUsd = round2(subtotalBeforeTaxUsd + taxUsd);

  const metrics = {
    baselineDays,
    baselineMeanUsd: round2(baselineMeanUsd),
    baselineStdDevUsd: round2(baselineStdDevUsd),
    baselineMinUsd: Math.min(...baselineTotals),
    baselineMaxUsd: Math.max(...baselineTotals),
    baselineSpendUsd: sum(baselineTotals),
    peakDay: last.day,
    peakDaySpendUsd: last.totalUsd,
    peakZScore: last.zScore,
    anomalyDayCount: anomalyDays.length,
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
    grossMeterTotalUsd,
    totalCacheSavingsUsd,
    blendedCacheHitPct,
    slaMissed,
    slaCreditUsd,
    subtotalBeforeTaxUsd,
    taxUsd,
    totalPayableUsd,
  };

  return {
    scenarioId: input.id,
    scenarioLabel: input.label,
    alertId: input.alertId,
    triggeredAtUtc: input.triggeredAtUtc,
    workspace,
    severity,
    computedDaily,
    computedModels: models,
    costCenters,
    apiKeys,
    offendingKey,
    mitigation,
    reconciliation,
    metrics,
    /** Absolute link into this tenant's QuotaPulse console. */
    url: (path: string) => `${workspace.appBaseUrl}${path}`,
  };
}

export type FinOpsSnapshot = ReturnType<typeof buildSnapshot>;
export type ApiKeyTelemetry = FinOpsSnapshot["apiKeys"][number] & ApiKeyInput;

export const FINOPS_SNAPSHOT: FinOpsSnapshot = buildSnapshot(SCENARIOS[selectedScenarioId()]);
