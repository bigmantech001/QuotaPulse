import React from "react";
import {
  Button,
  Column,
  Divider,
  Email,
  Heading,
  Link,
  Row,
  Section,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
} from "@hyper-elements/react";
import { COLORS, FONTS, quotapulseTheme } from "./theme";
import { FINOPS_SNAPSHOT } from "./data";
import {
  EmailQuotaGaugeTable,
  FinOpsKpi,
  FinOpsMasthead,
  formatUsd,
  MitigationOptionsTable,
  primaryButtonVariant,
  SectionHeader,
  SpendStatusBanner,
  tone,
} from "./components";
import { alertCopy, shortKey } from "./copy";

export default function QuotaThresholdAlertEmail() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const c = alertCopy();
  const over = m.projectedOverageUsd > 0;

  return (
    <Email
      theme={quotapulseTheme}
      width={600}
      lang="en"
      title={c.subject}
      previewText={c.preview}
      style={{
        backgroundColor: COLORS.paper,
        gap: 16,
      }}
    >
      <Section style={{ padding: [20, 12], gap: 16 }}>
        {/* 1. Masthead */}
        <FinOpsMasthead
          badge={c.statusChip}
          subtitle={`${s.workspace.tier} · CYCLE ${s.workspace.billingCycleLabel}`}
        />

        {/* 2. Severity banner (crimson breach / amber warning / emerald on-track) */}
        <SpendStatusBanner />

        {/* 3. Quota Gauge & Burn Velocity Card */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 20,
            gap: 16,
          }}
        >
          <SectionHeader
            num="01"
            title="QUOTA UTILIZATION & BURN VELOCITY TELEMETRY"
            rightTag={`CAP ${formatUsd(s.workspace.monthlyCapUsd, 0)}`}
            accentColor={tone().accent}
          />

          <EmailQuotaGaugeTable />

          <Row style={{ gap: 10 }}>
            <Column
              style={{
                flex: 1,
                backgroundColor: "#FAF9F4",
                padding: 12,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
              }}
            >
              <FinOpsKpi
                label="72H BURN VELOCITY"
                value={`${formatUsd(m.trailingDailyVelocityUsd, 0)}/d`}
                subvalue={`${m.velocityMultiplier}x vs ${formatUsd(m.baselineMeanUsd, 0)}/d base`}
                tone="accent"
              />
            </Column>
            <Column
              style={{
                flex: 1,
                backgroundColor: "#FAF9F4",
                padding: 12,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
              }}
            >
              <FinOpsKpi
                label="30-DAY PROJECTION"
                value={formatUsd(m.projectedEndOfMonthUsd, 0)}
                subvalue={
                  over
                    ? `+${formatUsd(m.projectedOverageUsd, 0)} (${m.projectedUtilizationPct}%)`
                    : `${m.projectedUtilizationPct}% of cap`
                }
                tone={over ? "crimson" : "emerald"}
              />
            </Column>
            <Column
              style={{
                flex: 1,
                backgroundColor: "#FAF9F4",
                padding: 12,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
              }}
            >
              <FinOpsKpi
                label="PROMPT CACHE SAVED"
                value={formatUsd(m.totalCacheSavingsUsd, 0)}
                subvalue={`${m.blendedCacheHitPct}% hit · ${s.workspace.cacheDiscountPct}% off cached`}
                tone="emerald"
              />
            </Column>
          </Row>

          {/* Remediation Advisory Box */}
          <Column
            style={{
              backgroundColor: COLORS.indigoSoft,
              border: { width: 1, style: "solid", color: COLORS.indigo },
              padding: [12, 14],
              gap: 4,
            }}
          >
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.indigo }}>
              {c.mitigationTitle} · {s.mitigation.focusKey.keyId}
            </Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.ink }}>
              {s.mitigation.recommendedAction}
            </Text>
          </Column>

          <MitigationOptionsTable fontSize={10} />

          <Row style={{ gap: 12 }}>
            <Column style={{ flex: 1 }}>
              <Button variant={primaryButtonVariant()} href={c.primaryCta.href}>
                {c.primaryCta.label}
              </Button>
            </Column>
            <Column style={{ flex: 1 }}>
              <Button variant="ink" href={c.secondaryCta.href}>
                {c.secondaryCta.label}
              </Button>
            </Column>
          </Row>
        </Column>

        {/* 4. Model & GPU Cluster Meter Breakdown */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 20,
            gap: 14,
          }}
        >
          <SectionHeader
            num="02"
            title={`MODEL & GPU CLUSTER METER BREAKDOWN (DAYS 1-${s.workspace.currentDay})`}
            rightTag={`NET ${formatUsd(m.currentNetSpendUsd, 0)}`}
            accentColor={COLORS.indigo}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [8, 8],
              border: { width: 2, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.white }}>
                MODEL / CLUSTER
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                VOLUME
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                CACHE HIT
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                NET SPEND
              </TableCell>
            </TableRow>
            {s.computedModels.map((mod, idx) => (
              <TableRow
                key={mod.modelId}
                style={{
                  backgroundColor: idx % 2 === 0 ? COLORS.surface : "#FAF9F4",
                }}
              >
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 600,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.modelId}
                  {"\n"}
                  <Span style={{ fontSize: 10, color: COLORS.muted, fontWeight: 400 }}>
                    {mod.workloadType} · {mod.region}
                  </Span>
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.workloadType === "GPU CLUSTER"
                    ? `${(mod.gpuHours ?? 0).toLocaleString("en-US")} GPU-h`
                    : `${mod.inputTokensM.toFixed(0)}M in / ${mod.outputTokensM.toFixed(0)}M out`}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    color: mod.cacheHitPct > 0 ? COLORS.emerald : COLORS.muted,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.cacheHitPct > 0 ? `${mod.cacheHitPct}% (-${formatUsd(mod.cacheSavingsUsd, 0)})` : "N/A"}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {formatUsd(mod.netCostUsd, 0)} ({mod.sharePct}%)
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>

        {/* 5. API Key Anomaly Attribution Table */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 20,
            gap: 12,
          }}
        >
          <SectionHeader
            num="03"
            title="API KEY ANOMALY & COST-CENTER ATTRIBUTION"
            rightTag={s.offendingKey ? `SPIKE: ${shortKey(s.offendingKey.keyId)}` : "ALL KEYS NOMINAL"}
            accentColor={tone().accent}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [8, 8],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: "#FAF9F4" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600 }}>
                API KEY / OWNER
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600 }}>
                COST CENTER
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                72H BURN
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                STATUS
              </TableCell>
            </TableRow>
            {s.apiKeys.map((k) => {
              const isSpike = k.status === "SPIKE_DETECTED";
              return (
                <TableRow
                  key={k.keyId}
                  style={{
                    backgroundColor: isSpike ? tone().soft : COLORS.surface,
                  }}
                >
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 600,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {k.keyId}
                    {"\n"}
                    <Span style={{ fontFamily: FONTS.body, fontSize: 10, color: COLORS.inkSecondary }}>
                      {k.owner} · Peak {k.rpmPeak} RPM
                    </Span>
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {k.costCenterCode}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 600,
                      textAlign: "right",
                      color: isSpike ? tone().accent : COLORS.ink,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {formatUsd(k.spend72hUsd, 0)}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 10,
                      fontWeight: 600,
                      textAlign: "right",
                      color: isSpike ? tone().accent : COLORS.emerald,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {k.status}
                  </TableCell>
                </TableRow>
              );
            })}
          </Table>
        </Column>

        {/* 6. Footer */}
        <Column
          style={{
            backgroundColor: COLORS.ink,
            color: COLORS.white,
            padding: 18,
            gap: 8,
          }}
        >
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>
            TELEMETRY DIGEST: {s.alertId} · TRIGGERED {s.triggeredAtUtc} · SLA UPTIME {s.workspace.slaActualPct}% (
            {m.slaMissed ? `${s.workspace.slaCreditRatePct}% CREDIT APPLIED` : "TARGET MET"})
          </Text>
          <Divider />
          <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: "#CBD5E1" }}>
            QuotaPulse Enterprise FinOps Governance.{" "}
            <Link
              href={s.url("/statements/2026-11")}
              style={{ color: "#F87171", fontWeight: 700 }}
            >
              Download CFO Chargeback PDF
            </Link>{" "}
            or{" "}
            <Link
              href={s.url("/alerts/policies")}
              style={{ color: "#FFFFFF" }}
            >
              configure webhook threshold rules
            </Link>
            .
          </Text>
        </Column>
      </Section>
    </Email>
  );
}
