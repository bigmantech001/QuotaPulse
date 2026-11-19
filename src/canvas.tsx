import React from "react";
import {
  Canvas,
  Column,
  Heading,
  Row,
  Span,
  Text,
} from "@hyper-elements/react";
import { COLORS, FONTS, quotapulseTheme } from "./theme";
import { FINOPS_SNAPSHOT } from "./data";
import { DailyBurnTrajectorySvgChart, formatUsd } from "./components";

export default function SlackFinOpsSpikeCanvas() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;

  return (
    <Canvas
      theme={quotapulseTheme}
      width={1200}
      height={630}
      lang="en"
      title={`QuotaPulse FinOps Spike Card · ${s.workspace.organization} (${m.utilizationPct}% Cap Used)`}
      style={{
        backgroundColor: COLORS.ink,
        color: COLORS.white,
        padding: 40,
        gap: 20,
        justifyContent: "space-between",
      }}
    >
      {/* Top Bar: QuotaPulse Brand + Critical Sigma Spike Pill */}
      <Row
        stackOnMobile={false}
        style={{
          alignItems: "center",
          border: { bottom: { width: 2, style: "solid", color: "#334155" } },
          padding: [0, 0, 14, 0],
        }}
      >
        <Column style={{ flex: 2, gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 1.4,
              color: COLORS.white,
            }}
          >
            <Span
              style={{
                backgroundColor: COLORS.crimson,
                color: COLORS.white,
                fontFamily: FONTS.mono,
                fontWeight: 600,
              }}
            >
              {" / "}
            </Span>{" "}
            QUOTAPULSE FINOPS · {s.workspace.organization}
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 12, color: "#94A3B8" }}>
            WEBHOOK ALERT {s.alertId} · WORKSPACE {s.workspace.id} ({s.workspace.primaryRegion})
          </Text>
        </Column>

        <Column
          style={{
            flex: 1,
            backgroundColor: COLORS.crimson,
            padding: [8, 14],
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              fontWeight: 600,
              color: COLORS.white,
              letterSpacing: 1,
            }}
          >
            +{m.peakZScore} SIGMA SPIKE · EXHAUSTS IN {m.hoursUntilExhaustion}H
          </Text>
        </Column>
      </Row>

      {/* Center Split: Spend Metrics & 30-Day Burn Trajectory Chart (Left) + Incident Coupon (Right) */}
      <Row stackOnMobile={false} style={{ gap: 24, alignItems: "stretch" }}>
        <Column style={{ width: 760, gap: 14, justifyContent: "space-between" }}>
          <Row stackOnMobile={false} style={{ alignItems: "center" }}>
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
                NET SPEND (DAY {s.workspace.currentDay}/{s.workspace.totalDaysInCycle})
              </Text>
              <Heading level={1} style={{ fontSize: 54, fontWeight: 900, color: COLORS.white }}>
                {formatUsd(m.currentNetSpendUsd, 0)}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 13, color: "#F87171", fontWeight: 600 }}>
                {m.utilizationPct}% OF {formatUsd(s.workspace.monthlyCapUsd, 0)} CAP
              </Text>
            </Column>

            <Column style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#F87171",
                }}
              >
                72H VELOCITY ({m.velocityMultiplier}X BASE)
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 18,
                  fontWeight: 600,
                  color: COLORS.white,
                  backgroundColor: "#1E293B",
                  padding: [4, 12],
                }}
              >
                {formatUsd(m.trailingDailyVelocityUsd, 0)} / DAY
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#34D399",
                }}
              >
                CACHE SAVED: -{formatUsd(m.totalCacheSavingsUsd, 0)}
              </Text>
            </Column>

            <Column style={{ flex: 1, alignItems: "end", gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8", textAlign: "right" }}>
                30-DAY UNMITIGATED EOM
              </Text>
              <Heading level={1} style={{ fontSize: 54, fontWeight: 900, color: "#F87171", textAlign: "right" }}>
                {formatUsd(m.projectedEndOfMonthUsd, 0)}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 13, color: "#FBBF24", textAlign: "right" }}>
                +{formatUsd(m.projectedOverageUsd, 0)} OVERAGE ({m.projectedUtilizationPct}%)
              </Text>
            </Column>
          </Row>

          <DailyBurnTrajectorySvgChart width={760} height={225} dark={true} />
        </Column>

        {/* Right: High-Contrast Ivory Incident Forensics & Arbitrage Card */}
        <Column
          style={{
            width: 336,
            backgroundColor: COLORS.paper,
            color: COLORS.ink,
            padding: 22,
            justifyContent: "space-between",
            border: { width: 2, style: "solid", color: COLORS.crimson },
          }}
        >
          <Column style={{ gap: 6 }}>
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 600,
                color: COLORS.crimson,
                letterSpacing: 1,
              }}
            >
              OFFENDING API KEY · CC-204
            </Text>
            <Heading level={2} style={{ fontSize: 22, fontWeight: 900, color: COLORS.ink }}>
              eval_swarm_04
            </Heading>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.indigo, fontWeight: 600 }}>
              claude-4-opus + 8x H100 SXM5
            </Text>
          </Column>

          <Row
            stackOnMobile={false}
            style={{
              backgroundColor: COLORS.white,
              border: { width: 1, style: "solid", color: COLORS.ink },
              padding: 12,
            }}
          >
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>72H SPIKE</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.crimson }}>
                $8,845
              </Text>
            </Column>
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>PEAK RPM</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.ink }}>
                1,480
              </Text>
            </Column>
          </Row>

          <Column
            style={{
              backgroundColor: COLORS.emeraldSoft,
              border: { width: 1, style: "solid", color: COLORS.emerald },
              padding: 12,
              gap: 4,
            }}
          >
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.emerald }}>
              ASYNC BATCH API MITIGATION
            </Text>
            <Text style={{ fontFamily: FONTS.heading, fontSize: 22, fontWeight: 900, color: COLORS.emerald }}>
              -{formatUsd(s.incidentSummary.projectedRemediationSavingsUsd, 0)} SAVED
            </Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.inkSecondary }}>
              Mitigated EOM: {formatUsd(m.postRemediationProjectedUsd, 0)} (Under Cap)
            </Text>
          </Column>
        </Column>
      </Row>

      {/* Bottom Telemetry Strip */}
      <Row
        stackOnMobile={false}
        style={{
          border: { top: { width: 1, style: "solid", color: "#334155" } },
          padding: [12, 0, 0, 0],
        }}
      >
        <Column style={{ flex: 3 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
            CAP EXHAUSTION ETA: {m.exhaustionUtcLabel} · HEADROOM: {formatUsd(m.remainingCapUsd)}
          </Text>
        </Column>
        <Column style={{ flex: 2 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#F87171", fontWeight: 600, textAlign: "right" }}>
            SLA UPTIME {s.workspace.slaActualPct}% (-{formatUsd(m.slaCreditUsd, 0)} CREDIT) · NET {formatUsd(m.totalPayableUsd, 0)}
          </Text>
        </Column>
      </Row>
    </Canvas>
  );
}
