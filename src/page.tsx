import React from "react";
import {
  Button,
  Column,
  Grid,
  Heading,
  Page,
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
  DailyBurnTrajectorySvgChart,
  FinOpsKpi,
  FinOpsMasthead,
  formatUsd,
  MitigationOptionsTable,
  primaryButtonVariant,
  SectionHeader,
  SpendStatusBanner,
  tone,
} from "./components";
import { alertCopy } from "./copy";

export default function FinOpsUsagePortalPage() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const c = alertCopy();
  const over = m.projectedOverageUsd > 0;
  const fk = s.mitigation.focusKey;
  const fkCc = s.costCenters.find((x) => x.code === fk.costCenterCode)!;
  const nominalDays = s.computedDaily.filter((d) => !d.isAnomaly);
  const anomalyDays = s.computedDaily.filter((d) => d.isAnomaly);
  const range = (xs: typeof nominalDays) =>
    `${formatUsd(Math.min(...xs.map((d) => d.totalUsd)), 0)} - ${formatUsd(Math.max(...xs.map((d) => d.totalUsd)), 0)}/d`;
  const dayList = (xs: typeof nominalDays) =>
    xs.length === 1 ? `Day ${xs[0].day}` : `Days ${xs[0].day}-${xs[xs.length - 1].day}`;

  return (
    <Page
      theme={quotapulseTheme}
      width={1140}
      lang="en"
      title={`QuotaPulse FinOps Cost Explorer & Anomaly Telemetry · ${s.workspace.organization}`}
      description={`Token and GPU burn rate, anomaly diagnostics, a remediation simulator, prompt-cache savings and cost-center chargebacks for ${s.workspace.id}.`}
      style={{
        backgroundColor: COLORS.paper,
        gap: 24,
      }}
    >
      <Section style={{ padding: [28, 24], gap: 22 }}>
        {/* 1. Masthead */}
        <FinOpsMasthead
          badge={`COST EXPLORER // ${c.severityLabel}`}
          subtitle={`${s.workspace.tier} · BILLING CYCLE ${s.workspace.billingCycleLabel}`}
        />

        {/* 2. Severity banner */}
        <SpendStatusBanner />

        {/* 3. Executive FinOps KPI Strip + Remediation Control Card */}
        <Row style={{ gap: 20, alignItems: "stretch" }}>
          <Column
            style={{
              flex: 2,
              backgroundColor: COLORS.surface,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              gap: 18,
            }}
          >
            <SectionHeader
              num="01"
              title="WORKSPACE CYCLE-TO-DATE METRICS & BURN FORECAST"
              rightTag={`DAY ${s.workspace.currentDay} OF ${s.workspace.totalDaysInCycle} · HARD CAP ${formatUsd(
                s.workspace.monthlyCapUsd,
                0
              )}`}
              accentColor={tone().accent}
            />

            <Grid
              columns={4}
              style={{
                gap: 14,
                backgroundColor: "#FAF9F4",
                padding: 16,
                border: { width: 1, style: "solid", color: COLORS.ink },
              }}
            >
              <FinOpsKpi
                label="NET CYCLE SPEND"
                value={formatUsd(m.currentNetSpendUsd, 0)}
                subvalue={`${m.utilizationPct}% of ${formatUsd(s.workspace.monthlyCapUsd, 0)} cap`}
                tone="accent"
              />
              <FinOpsKpi
                label="72H BURN VELOCITY"
                value={`${formatUsd(m.trailingDailyVelocityUsd, 0)}/d`}
                subvalue={`${m.velocityMultiplier}x vs ${formatUsd(m.baselineMeanUsd, 0)}/d mean`}
                tone="accent"
              />
              <FinOpsKpi
                label="30-DAY FORECAST"
                value={formatUsd(m.projectedEndOfMonthUsd, 0)}
                subvalue={
                  over
                    ? `+${formatUsd(m.projectedOverageUsd, 0)} overage (${m.projectedUtilizationPct}%)`
                    : `${m.projectedUtilizationPct}% of cap`
                }
                tone={over ? "crimson" : "emerald"}
              />
              <FinOpsKpi
                label="CACHE DISCOUNTS"
                value={`-${formatUsd(m.totalCacheSavingsUsd, 0)}`}
                subvalue={`Gross usage ${formatUsd(m.grossMeterTotalUsd, 0)}`}
                tone="emerald"
              />
            </Grid>

            <Column
              style={{
                backgroundColor: COLORS.indigoSoft,
                border: { width: 1, style: "solid", color: COLORS.indigo },
                padding: 16,
                gap: 10,
              }}
            >
              <Row stackOnMobile={false} style={{ alignItems: "center", gap: 16 }}>
                <Column style={{ flex: 3, gap: 4 }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.indigo }}>
                    {c.mitigationTitle} · {m.remainingDaysInCycle} DAYS LEFT IN CYCLE
                  </Text>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: COLORS.ink }}>
                    {s.mitigation.recommendedAction}
                  </Text>
                </Column>
                <Column style={{ flex: 1 }}>
                  <Button variant="indigo" href={s.url(`/keys/${fk.keyId}/policy`)}>
                    Apply Policy Now
                  </Button>
                </Column>
              </Row>
              <MitigationOptionsTable fontSize={11} />
            </Column>
          </Column>

          {/* Right: Offending Key Incident Card */}
          <Column
            style={{
              flex: 1,
              backgroundColor: COLORS.ink,
              color: COLORS.white,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              justifyContent: "space-between",
              gap: 14,
            }}
          >
            <Column style={{ gap: 6 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: tone().onDark }}>
                {s.offendingKey ? "ROOT-CAUSE ANOMALY SIGNATURE" : "LARGEST BATCH-ELIGIBLE WORKLOAD"}
              </Text>
              <Heading level={2} style={{ fontSize: 22, color: COLORS.white }}>
                {fk.keyId}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
                {fkCc.code} / {fkCc.department} · {fk.ownerEmail}
              </Text>
            </Column>

            <Column
              style={{
                backgroundColor: "#1E293B",
                padding: 14,
                gap: 8,
                border: { width: 1, style: "solid", color: "#334155" },
              }}
            >
              <Row stackOnMobile={false}>
                <Column style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>RUN-RATE VS BASELINE</Text>
                  <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: tone().onDark }}>
                    {(fkCc.trailingDailyUsd / fkCc.baselineDailyUsd).toFixed(1)}x
                  </Text>
                </Column>
                <Column style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>72H KEY BURN</Text>
                  <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.white }}>
                    {formatUsd(fk.spend72hUsd, 0)}
                  </Text>
                </Column>
              </Row>
              <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: "#CBD5E1" }}>
                {fk.workload} · peak {fk.rpmPeak} RPM vs {fk.rpmBaseline} baseline
              </Text>
            </Column>

            <Button variant={primaryButtonVariant()} href={c.primaryCta.href}>
              {c.primaryCta.label}
            </Button>
          </Column>
        </Row>

        {/* 4. 30-Day Daily Burn & Cumulative Trajectory Vector Chart */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 24,
            gap: 16,
          }}
        >
          <SectionHeader
            num="02"
            title={`${s.workspace.totalDaysInCycle}-DAY DAILY BURN BARS & CUMULATIVE SPEND TRAJECTORY`}
            rightTag={`BASELINE MEAN ${formatUsd(m.baselineMeanUsd, 0)}/D (SIGMA ${formatUsd(
              m.baselineStdDevUsd,
              0
            )}) · DAY ${m.peakDay}: ${formatUsd(m.peakDaySpendUsd, 0)}`}
            accentColor={COLORS.indigo}
          />

          <DailyBurnTrajectorySvgChart width={1040} height={260} dark={false} />

          <Row stackOnMobile={false}>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.indigo, fontWeight: 600 }}>
                ■ INDIGO BARS: {dayList(nominalDays)} nominal ({range(nominalDays)})
              </Text>
            </Column>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.crimson, fontWeight: 600, textAlign: "center" }}>
                {anomalyDays.length
                  ? `■ CRIMSON BARS: ${dayList(anomalyDays)} anomaly, z >= 3 (${range(anomalyDays)})`
                  : "■ NO ANOMALY DAYS (z >= 3) THIS CYCLE"}
              </Text>
            </Column>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.inkSecondary, fontWeight: 600, textAlign: "right" }}>
                ─ BLACK / AMBER CURVE: Cumulative Spend vs {formatUsd(s.workspace.monthlyCapUsd, 0)} Cap
              </Text>
            </Column>
          </Row>
        </Column>

        {/* 5. Model & GPU Cluster Meter Table */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 24,
            gap: 14,
          }}
        >
          <SectionHeader
            num="03"
            title="METERED LLM INFERENCE & DEDICATED GPU CLUSTER LEDGER"
            rightTag={`GROSS ${formatUsd(m.grossMeterTotalUsd, 0)} − CACHE ${formatUsd(
              m.totalCacheSavingsUsd,
              0
            )} = NET ${formatUsd(m.currentNetSpendUsd, 0)}`}
            accentColor={COLORS.indigo}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [10, 12],
              border: { width: 2, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white }}>
                MODEL / GPU RESOURCE
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white }}>
                PROVIDER / REGION
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                INPUT / CACHED
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                OUTPUT / HOURS
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                GROSS COST
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                CACHE SAVED
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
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
                    fontSize: 12,
                    fontWeight: 600,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.modelId}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 12,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.provider} · <Span style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.muted }}>{mod.region}</Span>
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
                    ? mod.modelId.replace(/^.*\((.*)\)$/, "$1")
                    : `${mod.inputTokensM.toFixed(1)}M (${mod.cacheHitPct}% hit)`}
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
                    : `${mod.outputTokensM.toFixed(1)}M tok`}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {formatUsd(mod.grossCostUsd)}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    color: mod.cacheSavingsUsd > 0 ? COLORS.emerald : COLORS.muted,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.cacheSavingsUsd > 0 ? `-${formatUsd(mod.cacheSavingsUsd)}` : "$0.00"}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 12,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {formatUsd(mod.netCostUsd)} ({mod.sharePct}%)
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>

        {/* 6. Bottom Two-Column Split: Cost-Center Chargebacks + API Key Anomaly Log */}
        <Row style={{ gap: 20, alignItems: "stretch" }}>
          <Column
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              gap: 14,
            }}
          >
            <SectionHeader
              num="04"
              title="DEPARTMENT COST-CENTER CHARGEBACK LEDGER"
              rightTag={`${s.costCenters.length} COST CENTERS`}
              accentColor={COLORS.emerald}
            />

            <Table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                cellPadding: [9, 10],
                border: { width: 1, style: "solid", color: COLORS.ink },
              }}
            >
              <TableRow header style={{ backgroundColor: "#FAF9F4" }}>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600 }}>CODE / DEPT</TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                  BUDGET
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                  ACTUAL
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                  UTIL %
                </TableCell>
              </TableRow>
              {s.costCenters.map((cc) => {
                const over = cc.utilizationPct > 100;
                return (
                  <TableRow
                    key={cc.code}
                    style={{
                      backgroundColor: over ? COLORS.crimsonSoft : COLORS.surface,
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
                      {cc.code} · {cc.department}
                    </TableCell>
                    <TableCell
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 11,
                        textAlign: "right",
                        border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                      }}
                    >
                      {formatUsd(cc.budgetCapUsd, 0)}
                    </TableCell>
                    <TableCell
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 11,
                        fontWeight: 600,
                        textAlign: "right",
                        border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                      }}
                    >
                      {formatUsd(cc.actualSpendUsd, 0)}
                    </TableCell>
                    <TableCell
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 11,
                        fontWeight: 600,
                        color: over ? COLORS.crimson : COLORS.emerald,
                        textAlign: "right",
                        border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                      }}
                    >
                      {cc.utilizationPct}%
                    </TableCell>
                  </TableRow>
                );
              })}
            </Table>
          </Column>

          <Column
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              gap: 14,
            }}
          >
            <SectionHeader
              num="05"
              title="API KEY TELEMETRY & RATE-LIMIT GOVERNANCE"
              rightTag={`${s.apiKeys.length} ACTIVE KEYS`}
              accentColor={tone().accent}
            />

            <Table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                cellPadding: [9, 10],
                border: { width: 1, style: "solid", color: COLORS.ink },
              }}
            >
              <TableRow header style={{ backgroundColor: "#FAF9F4" }}>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600 }}>KEY ID</TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                  PEAK RPM
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                  CYCLE SPEND
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, textAlign: "right" }}>
                  STATE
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
                    </TableCell>
                    <TableCell
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 11,
                        textAlign: "right",
                        border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                      }}
                    >
                      {k.rpmPeak}
                    </TableCell>
                    <TableCell
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 11,
                        fontWeight: 600,
                        textAlign: "right",
                        border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                      }}
                    >
                      {formatUsd(k.spendCycleUsd, 0)}
                    </TableCell>
                    <TableCell
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 10,
                        fontWeight: 600,
                        color: isSpike ? tone().accent : COLORS.emerald,
                        textAlign: "right",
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
        </Row>
      </Section>
    </Page>
  );
}
