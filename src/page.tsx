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
  SectionHeader,
  SpendAnomalyBanner,
} from "./components";

export default function FinOpsUsagePortalPage() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;

  return (
    <Page
      theme={quotapulseTheme}
      width={1140}
      lang="en"
      title={`QuotaPulse FinOps Cost Explorer & Anomaly Telemetry · ${s.workspace.organization}`}
      description={`Real-time token and GPU compute burn rate, +${m.peakZScore} sigma anomaly diagnostics, prompt-cache savings, and cost-center chargebacks for ${s.workspace.id}.`}
      style={{
        backgroundColor: COLORS.paper,
        gap: 24,
      }}
    >
      <Section style={{ padding: [28, 24], gap: 22 }}>
        {/* 1. Masthead */}
        <FinOpsMasthead
          badge="QUOTAPULSE // FINOPS COST EXPLORER & ANOMALY PORTAL"
          subtitle={`${s.workspace.tier} · BILLING CYCLE ${s.workspace.billingCycleLabel}`}
        />

        {/* 2. Crimson Spend Anomaly Alert Banner */}
        <SpendAnomalyBanner />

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
              accentColor={COLORS.crimson}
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
                tone="crimson"
              />
              <FinOpsKpi
                label="72H BURN VELOCITY"
                value={`${formatUsd(m.trailingDailyVelocityUsd, 0)}/d`}
                subvalue={`${m.velocityMultiplier}x vs ${formatUsd(m.baselineMeanUsd, 0)}/d mean`}
                tone="crimson"
              />
              <FinOpsKpi
                label="30-DAY FORECAST"
                value={formatUsd(m.projectedEndOfMonthUsd, 0)}
                subvalue={`+${formatUsd(m.projectedOverageUsd, 0)} overage (${m.projectedUtilizationPct}%)`}
                tone="crimson"
              />
              <FinOpsKpi
                label="CACHE DISCOUNTS"
                value={`-${formatUsd(m.totalCacheSavingsUsd, 0)}`}
                subvalue={`Gross usage ${formatUsd(m.grossMeterTotalUsd, 0)}`}
                tone="emerald"
              />
            </Grid>

            <Row
              stackOnMobile={false}
              style={{
                backgroundColor: COLORS.indigoSoft,
                border: { width: 1, style: "solid", color: COLORS.indigo },
                padding: 16,
                alignItems: "center",
                gap: 16,
              }}
            >
              <Column style={{ flex: 3, gap: 4 }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.indigo }}>
                  BATCH API & PROMPT-CACHE ARBITRAGE SIMULATOR
                </Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: COLORS.ink }}>
                  Switching <Span style={{ fontFamily: FONTS.mono, fontWeight: 600 }}>{s.incidentSummary.offendingKeyId}</Span>{" "}
                  to Async Batch Inference (50% discount) + 120 RPM rate limit saves{" "}
                  <Span style={{ fontWeight: 700, color: COLORS.emerald }}>
                    {formatUsd(s.incidentSummary.projectedRemediationSavingsUsd, 0)}
                  </Span>{" "}
                  over the remaining 11 days, reducing projected EOM spend to{" "}
                  <Span style={{ fontWeight: 700 }}>{formatUsd(m.postRemediationProjectedUsd, 0)}</Span> (within cap).
                </Text>
              </Column>
              <Column style={{ flex: 1 }}>
                <Button variant="indigo" href="https://quotapulse.vanguard.example/remediate/batch-policy">
                  Apply Policy Now
                </Button>
              </Column>
            </Row>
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
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: "#F87171" }}>
                ROOT-CAUSE ANOMALY SIGNATURE
              </Text>
              <Heading level={2} style={{ fontSize: 22, color: COLORS.white }}>
                {s.incidentSummary.offendingKeyId}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
                {s.incidentSummary.costCenter} · {s.incidentSummary.ownerEmail}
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
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>ANOMALY Z-SCORE</Text>
                  <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: "#F87171" }}>
                    +{m.peakZScore} sigma
                  </Text>
                </Column>
                <Column style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>72H SPIKE BURN</Text>
                  <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.white }}>
                    {formatUsd(8845, 0)}
                  </Text>
                </Column>
              </Row>
              <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: "#CBD5E1" }}>
                {s.incidentSummary.offendingWorkload}
              </Text>
            </Column>

            <Button href="https://quotapulse.vanguard.example/keys/ak_live_eval_swarm_04/throttle">
              Throttle Key to 120 RPM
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
            title="30-DAY DAILY BURN BARS & CUMULATIVE CAP EXHAUSTION TRAJECTORY"
            rightTag={`BASELINE MEAN ${formatUsd(m.baselineMeanUsd, 0)}/D (SIGMA ${formatUsd(
              m.baselineStdDevUsd,
              0
            )}) · PEAK DAY 19: ${formatUsd(m.peakDaySpendUsd, 0)}`}
            accentColor={COLORS.indigo}
          />

          <DailyBurnTrajectorySvgChart width={1040} height={260} dark={false} />

          <Row stackOnMobile={false}>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.indigo, fontWeight: 600 }}>
                ■ INDIGO BARS: Days 1-16 Nominal Daily Burn ($1,760 - $2,160/d)
              </Text>
            </Column>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.crimson, fontWeight: 600, textAlign: "center" }}>
                ■ CRIMSON BARS: Days 17-19 Eval Swarm Surge ($4,120 - $5,130/d)
              </Text>
            </Column>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.inkSecondary, fontWeight: 600, textAlign: "right" }}>
                ─ BLACK / AMBER CURVE: Cumulative Spend vs $50,000 Cap Ceiling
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
                    ? "8x H100 SXM5"
                    : `${mod.inputUnitsM.toFixed(1)}M (${mod.cacheHitPct}% hit)`}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.workloadType === "GPU CLUSTER" ? "4,120.0 GPU-h" : `${mod.outputUnitsM.toFixed(1)}M tok`}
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
              rightTag="4 ENGINEERING UNITS"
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
              rightTag="4 ACTIVE KEYS"
              accentColor={COLORS.crimson}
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
                      backgroundColor: isSpike ? COLORS.crimsonSoft : COLORS.surface,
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
                        color: isSpike ? COLORS.crimson : COLORS.emerald,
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
