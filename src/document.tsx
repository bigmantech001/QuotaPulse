import React from "react";
import {
  Column,
  Document,
  Grid,
  Heading,
  PageFooter,
  PageHeader,
  PageNumber,
  Row,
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
  formatUsd,
  MitigationOptionsTable,
  SectionHeader,
  tone,
} from "./components";
import { alertCopy } from "./copy";

export default function CfoFinOpsStatementDocument() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const c = alertCopy();
  const w = s.workspace;
  const over = m.projectedOverageUsd > 0;
  const mit = s.mitigation;

  return (
    <Document
      theme={quotapulseTheme}
      size="A4"
      margin={32}
      lang="en"
      title={`QuotaPulse CFO FinOps Chargeback Statement · ${s.alertId}`}
      style={{
        backgroundColor: COLORS.paper,
      }}
    >
      <PageHeader
        style={{
          padding: [0, 0, 8, 0],
          border: { bottom: { width: 2, style: "solid", color: COLORS.ink } },
        }}
      >
        <Row stackOnMobile={false} style={{ alignItems: "center" }}>
          <Column style={{ flex: 2 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.ink }}>
              / QUOTAPULSE FINOPS · {s.workspace.organization} · WORKSPACE {s.workspace.id}
            </Text>
          </Column>
          <Column style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 9,
                fontWeight: 600,
                color: tone().accent,
                textAlign: "right",
              }}
            >
              STATEMENT {s.alertId} · {s.workspace.billingCycleLabel}
            </Text>
          </Column>
        </Row>
      </PageHeader>

      <PageFooter
        style={{
          padding: [8, 0, 0, 0],
          border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
        }}
      >
        <Row stackOnMobile={false} style={{ alignItems: "center" }}>
          <Column style={{ flex: 2 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: COLORS.muted }}>
              AUDIT {s.alertId} · SLA {w.slaActualPct}% ({m.slaMissed ? `${w.slaCreditRatePct}% CREDIT` : "MET"}) · 4 LEDGERS
              TIE TO {formatUsd(m.currentNetSpendUsd)}
            </Text>
          </Column>
          <Column style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.ink, textAlign: "right" }}>
              STATEMENT PAGE <PageNumber /> OF <PageNumber total />
            </Text>
          </Column>
        </Row>
      </PageFooter>

      {/* --- PAGE 1: CFO EXECUTIVE CHARGEBACK STATEMENT & 30-DAY TRAJECTORY --- */}
      <Document.Page style={{ gap: 14 }}>
        {/* Alert Strip */}
        <Column
          style={{
            backgroundColor: tone().accent,
            color: COLORS.white,
            padding: [10, 14],
            border: { width: 2, style: "solid", color: COLORS.ink },
            gap: 2,
          }}
        >
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>
            EXECUTIVE FINOPS BULLETIN · {c.kicker}
          </Text>
          <Text style={{ fontFamily: FONTS.heading, fontSize: 16, fontWeight: 900, color: COLORS.white }}>
            {c.headline} · {c.countdownLabel} {c.countdownValue}
          </Text>
        </Column>

        {/* Executive KPI Box */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 14,
            gap: 10,
          }}
        >
          <SectionHeader
            num="01"
            title="CYCLE-TO-DATE FINANCIAL SUMMARY & 30-DAY TRAJECTORY"
            rightTag={`DAY ${w.currentDay} OF ${w.totalDaysInCycle}`}
            accentColor={tone().accent}
          />

          <Grid
            columns={4}
            style={{
              gap: 10,
              backgroundColor: "#FAF9F4",
              padding: 10,
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <FinOpsKpi
              label="GROSS METERED"
              value={formatUsd(m.grossMeterTotalUsd, 0)}
              subvalue="Before cache discount"
            />
            <FinOpsKpi
              label="CACHE SAVINGS"
              value={`-${formatUsd(m.totalCacheSavingsUsd, 0)}`}
              subvalue={`${m.blendedCacheHitPct}% hit · ${w.cacheDiscountPct}% off cached`}
              tone="emerald"
            />
            <FinOpsKpi
              label="NET CYCLE SPEND"
              value={formatUsd(m.currentNetSpendUsd, 0)}
              subvalue={`${m.utilizationPct}% of ${formatUsd(w.monthlyCapUsd, 0)} cap`}
              tone="accent"
            />
            <FinOpsKpi
              label={`${w.totalDaysInCycle}-DAY FORECAST`}
              value={formatUsd(m.projectedEndOfMonthUsd, 0)}
              subvalue={over ? `+${formatUsd(m.projectedOverageUsd, 0)} overage` : `${m.projectedUtilizationPct}% of cap`}
              tone={over ? "crimson" : "emerald"}
            />
          </Grid>

          <DailyBurnTrajectorySvgChart width={698} height={195} dark={false} />
        </Column>

        {/* Metered Model & GPU Cluster Table */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 14,
            gap: 10,
          }}
        >
          <SectionHeader
            num="02"
            title={`METERED LLM INFERENCE & GPU CLUSTER STATEMENT (DAYS 1-${w.currentDay})`}
            rightTag={`NET PAYABLE ${formatUsd(m.totalPayableUsd)}`}
            accentColor={COLORS.indigo}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [5, 6],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white }}>
                RESOURCE / MODEL
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white }}>
                PROVIDER / REGION
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                GROSS (USD)
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                CACHE DISC
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                NET SPEND
              </TableCell>
            </TableRow>
            {s.computedModels.map((mod) => (
              <TableRow key={mod.modelId}>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    fontWeight: 600,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.modelId}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 8,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.provider} ({mod.region})
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {formatUsd(mod.grossCostUsd)}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    color: COLORS.emerald,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {mod.cacheSavingsUsd > 0 ? `-${formatUsd(mod.cacheSavingsUsd)}` : "$0.00"}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {formatUsd(mod.netCostUsd)} ({mod.sharePct}%)
                </TableCell>
              </TableRow>
            ))}
            <TableRow style={{ backgroundColor: "#FAF9F4" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, border: { top: { width: 1, style: "solid", color: COLORS.ink } } }}>
                METERED SUBTOTAL
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.body, fontSize: 8, border: { top: { width: 1, style: "solid", color: COLORS.ink } } }}>
                Ties to daily ledger, cost centers and API keys
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, textAlign: "right", border: { top: { width: 1, style: "solid", color: COLORS.ink } } }}>
                {formatUsd(m.grossMeterTotalUsd)}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.emerald, textAlign: "right", border: { top: { width: 1, style: "solid", color: COLORS.ink } } }}>
                -{formatUsd(m.totalCacheSavingsUsd)}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, textAlign: "right", border: { top: { width: 1, style: "solid", color: COLORS.ink } } }}>
                {formatUsd(m.currentNetSpendUsd)}
              </TableCell>
            </TableRow>
            <TableRow style={{ backgroundColor: "#FAF9F4" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600 }}>
                SLA-CREDIT-{w.slaCreditRatePct}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.body, fontSize: 8 }}>
                {m.slaMissed
                  ? `Contractual SLA uptime credit (${w.slaActualPct}% vs ${w.slaTargetPct}% target · ${w.slaCreditRatePct}%)`
                  : `SLA met (${w.slaActualPct}% vs ${w.slaTargetPct}% target): no credit due`}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, textAlign: "right" }}>-</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, textAlign: "right" }}>-</TableCell>
              <TableCell
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 8,
                  color: COLORS.emerald,
                  fontWeight: 600,
                  textAlign: "right",
                }}
              >
                -{formatUsd(m.slaCreditUsd)}
              </TableCell>
            </TableRow>
            <TableRow style={{ backgroundColor: "#FAF9F4" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600 }}>
                TAX-{w.taxLabel}-{w.taxRatePct}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.body, fontSize: 8 }}>
                {w.taxLabel} at {w.taxRatePct}% on {formatUsd(m.subtotalBeforeTaxUsd)}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, textAlign: "right" }}>-</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, textAlign: "right" }}>-</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, textAlign: "right" }}>
                +{formatUsd(m.taxUsd)}
              </TableCell>
            </TableRow>
            <TableRow footer style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>
                NET PAYABLE
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white }}>
                CYCLE-TO-DATE ACCRUED BALANCE
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, color: "#94A3B8", textAlign: "right" }}>
                {formatUsd(m.currentNetSpendUsd)}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, color: "#94A3B8", textAlign: "right" }}>
                {m.slaCreditUsd > 0 ? `-${formatUsd(m.slaCreditUsd)} ` : ""}+{formatUsd(m.taxUsd)}
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: "#FFFFFF", textAlign: "right" }}>
                {formatUsd(m.totalPayableUsd)}
              </TableCell>
            </TableRow>
          </Table>
        </Column>
      </Document.Page>

      {/* --- PAGE 2: DEPARTMENT CHARGEBACK LEDGER & ANOMALY GOVERNANCE AUDIT --- */}
      <Document.Page style={{ gap: 10 }}>
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 14,
            gap: 12,
          }}
        >
          <SectionHeader
            num="03"
            title="DEPARTMENTAL COST-CENTER CHARGEBACK ALLOCATION LEDGER"
            rightTag="INTERNAL FINANCE AUDIT"
            accentColor={COLORS.emerald}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [6, 8],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>
                COST CENTER
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>
                DEPARTMENT / OWNER
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                MONTHLY BUDGET
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                ACTUAL (19D)
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                BUDGET UTIL %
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
                      fontSize: 10,
                      fontWeight: 600,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {cc.code}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.body,
                      fontSize: 10,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {cc.department} (Lead: {cc.lead})
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 10,
                      textAlign: "right",
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {formatUsd(cc.budgetCapUsd)}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 10,
                      fontWeight: 600,
                      textAlign: "right",
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {formatUsd(cc.actualSpendUsd)} ({cc.shareOfTotalPct}%)
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 10,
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

        {/* API Key Root Cause Audit */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 14,
            gap: 12,
          }}
        >
          <SectionHeader
            num="04"
            title="API KEY ANOMALY FORENSICS & RATE-LIMIT COMPLIANCE"
            rightTag={s.offendingKey ? `OFFENDING KEY: ${s.offendingKey.keyId}` : "NO SPIKES DETECTED"}
            accentColor={tone().accent}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [6, 8],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: "#FAF9F4" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>API KEY ID</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>WORKLOAD / OWNER</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, textAlign: "right" }}>
                72H BURN
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, textAlign: "right" }}>
                19D TOTAL
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, textAlign: "right" }}>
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
                      fontSize: 9,
                      fontWeight: 600,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {k.keyId}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.body,
                      fontSize: 9,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {k.label} · {k.owner}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 9,
                      fontWeight: 600,
                      textAlign: "right",
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {formatUsd(k.spend72hUsd, 0)}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 9,
                      textAlign: "right",
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {formatUsd(k.spendCycleUsd, 0)}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 9,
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

        {/* Governance Remediation & CFO Attestation */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 14,
            gap: 12,
          }}
        >
          <SectionHeader
            num="05"
            title={`${c.mitigationTitle} & FINOPS CONTROLLER SIGN-OFF`}
            rightTag={`${m.remainingDaysInCycle} DAYS LEFT · ${mit.focusKey.keyId}`}
            accentColor={COLORS.indigo}
          />
          <MitigationOptionsTable fontSize={8} />
          <Text style={{ fontFamily: FONTS.body, fontSize: 10, color: COLORS.inkSecondary }}>
            Recommended controller action: {mit.recommendedAction}
          </Text>
        </Column>
      </Document.Page>
    </Document>
  );
}
