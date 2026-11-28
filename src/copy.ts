/**
 * Severity-driven copy and calls to action, shared by every root so the Email, Page, Document, Canvas and
 * brand template always tell the same story for a given scenario.
 */
import { FINOPS_SNAPSHOT, formatDuration, type FinOpsSnapshot } from "./data";

const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export const shortKey = (keyId: string) => keyId.replace(/^ak_(live|test)_/, "");

export function alertCopy(s: FinOpsSnapshot = FINOPS_SNAPSHOT) {
  const m = s.metrics;
  const w = s.workspace;
  const mit = s.mitigation;
  const key = mit.focusKey;
  const short = shortKey(key.keyId);
  const cap = usd0(w.monthlyCapUsd);
  const lastIsAnomaly = s.computedDaily[s.computedDaily.length - 1].isAnomaly;
  const eta = m.hoursUntilExhaustion === null ? null : formatDuration(m.hoursUntilExhaustion);
  const overThreshold = m.utilizationPct >= w.softAlertThresholdPct;

  const byLevel = {
    critical: {
      severityLabel: "CRITICAL",
      statusChip: `THRESHOLD BREACH // >${w.softAlertThresholdPct}% CAP`,
      kicker: `CRITICAL THRESHOLD BREACH · +${m.peakZScore} SIGMA BURN ANOMALY`,
      subject: `[QuotaPulse CRITICAL] ${m.utilizationPct}% of monthly cap used, exhausts in ${eta?.toLowerCase()}`,
      preview: `${w.id} is at ${m.utilizationPct}% of its ${cap} cap after a +${m.peakZScore} sigma spike on ${key.keyId}. Cap exhausts in ${eta?.toLowerCase()}.`,
      primaryCta: { label: `Throttle Key ${short}`, href: s.url(`/keys/${key.keyId}/throttle`) },
      secondaryCta:
        mit.capIncreaseUsd > 0
          ? { label: `Raise Cap by ${usd0(mit.capIncreaseUsd)}`, href: s.url(`/workspaces/${w.id}/cap`) }
          : { label: "Adjust Monthly Spend Cap", href: s.url(`/workspaces/${w.id}/cap`) },
    },
    warning: {
      severityLabel: "WARNING",
      statusChip: `FORECAST WARNING // ${w.softAlertThresholdPct}% ALERT LINE`,
      kicker:
        (overThreshold
          ? `SPEND FORECAST WARNING · ${w.softAlertThresholdPct}% ALERT LINE CROSSED`
          : "SPEND FORECAST WARNING · CAP BREACH PROJECTED") + (lastIsAnomaly ? ` · +${m.peakZScore} SIGMA` : ""),
      subject: `[QuotaPulse Warning] ${m.utilizationPct}% of cap used, breach forecast in ${eta?.toLowerCase() ?? "this cycle"}`,
      preview: `${w.id} is at ${m.utilizationPct}% of its ${cap} cap and on pace for ${m.projectedUtilizationPct}%. ${key.keyId} is the main driver.`,
      primaryCta: {
        label: `Apply Batch + ${mit.policy.rpmCap} RPM Policy`,
        href: s.url(`/keys/${key.keyId}/policy`),
      },
      secondaryCta: { label: "Open Cost Explorer", href: s.url(`/workspaces/${w.id}/explorer`) },
    },
    nominal: {
      severityLabel: "ON TRACK",
      statusChip: "WEEKLY SPEND DIGEST // ON TRACK",
      kicker: "ON TRACK · NO BURN ANOMALIES DETECTED",
      subject: `[QuotaPulse Digest] ${m.utilizationPct}% of cap used, on pace for ${m.projectedUtilizationPct}%`,
      preview: `${w.id} is at ${m.utilizationPct}% of its ${cap} cap on day ${w.currentDay}, on pace for ${m.projectedUtilizationPct}%. No anomalies.`,
      primaryCta: { label: "Open Cost Explorer", href: s.url(`/workspaces/${w.id}/explorer`) },
      secondaryCta: { label: `Enable Batch for ${short}`, href: s.url(`/keys/${key.keyId}/batch`) },
    },
  } as const;

  return {
    ...byLevel[s.severity],
    headline: `${m.utilizationPct}% OF MONTHLY CAP USED (${usd0(m.currentNetSpendUsd)} / ${cap})`,
    countdownLabel: eta ? "CAP EXHAUSTS IN" : "FORECAST END OF CYCLE",
    countdownValue: eta ?? `${m.projectedUtilizationPct}% OF CAP`,
    eta,
    mitigationTitle: mit.mode === "remediation" ? "REMEDIATION SIMULATOR" : "OPTIONAL SAVINGS SIMULATOR",
  };
}
