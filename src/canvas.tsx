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
import { DailyBurnTrajectorySvgChart, formatUsd, tone } from "./components";
import { alertCopy, shortKey } from "./copy";

export default function SlackFinOpsSpikeCanvas() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const c = alertCopy();
  const over = m.projectedOverageUsd > 0;
  const mit = s.mitigation;
  const fk = mit.focusKey;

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
                backgroundColor: tone().accent,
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
            backgroundColor: tone().accent,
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
            {c.severityLabel} · {c.eta ? `EXHAUSTS IN ${c.eta}` : `FORECAST ${m.projectedUtilizationPct}% OF CAP`}
          </Text>
        </Column>
      </Row>

      {/* Center Split: Spend Metrics & 30-Day Burn Trajectory Chart (Left) + Incident Coupon (Right) */}
      <Row stackOnMobile={false} style={{ gap: 24, alignItems: "stretch" }}>
        <Column style={{ width: 760, gap: 14, justifyContent: "space-between" }}>
          <Row stackOnMobile={false} style={{ alignItems: "center" }}>
            <Column style={{ flex: 1.1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
                NET SPEND (DAY {s.workspace.currentDay}/{s.workspace.totalDaysInCycle})
              </Text>
              <Heading level={1} style={{ fontSize: 46, fontWeight: 900, color: COLORS.white }}>
                {formatUsd(m.currentNetSpendUsd, 0)}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 13, color: tone().onDark, fontWeight: 600 }}>
                {m.utilizationPct}% OF {formatUsd(s.workspace.monthlyCapUsd, 0)} CAP
              </Text>
            </Column>

            <Column style={{ flex: 0.8, alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 11,
                  fontWeight: 600,
                  color: tone().onDark,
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

            <Column style={{ flex: 1.1, alignItems: "end", gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8", textAlign: "right" }}>
                {s.workspace.totalDaysInCycle}-DAY FORECAST (NO ACTION)
              </Text>
              <Heading level={1} style={{ fontSize: 46, fontWeight: 900, color: over ? "#F87171" : "#34D399", textAlign: "right" }}>
                {formatUsd(m.projectedEndOfMonthUsd, 0)}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 13, color: "#FBBF24", textAlign: "right" }}>
                {over
                  ? `+${formatUsd(m.projectedOverageUsd, 0)} OVERAGE (${m.projectedUtilizationPct}%)`
                  : `${m.projectedUtilizationPct}% OF CAP`}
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
            border: { width: 2, style: "solid", color: tone().accent },
          }}
        >
          <Column style={{ gap: 6 }}>
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 600,
                color: tone().accent,
                letterSpacing: 1,
              }}
            >
              {s.offendingKey ? "OFFENDING API KEY" : "BATCH CANDIDATE"} · {fk.costCenterCode}
            </Text>
            <Heading level={2} style={{ fontSize: 22, fontWeight: 900, color: COLORS.ink }}>
              {shortKey(fk.keyId)}
            </Heading>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.indigo, fontWeight: 600 }}>
              {fk.resources}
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
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>72H BURN</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: tone().accent }}>
                {formatUsd(fk.spend72hUsd, 0)}
              </Text>
            </Column>
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>PEAK RPM</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.ink }}>
                {fk.rpmPeak.toLocaleString("en-US")}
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
              {mit.recommended.label.toUpperCase()}
            </Text>
            <Text style={{ fontFamily: FONTS.heading, fontSize: 22, fontWeight: 900, color: COLORS.emerald }}>
              -{formatUsd(mit.recommended.savingsUsd, 0)} SAVED
            </Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.inkSecondary }}>
              With policy: {formatUsd(mit.recommended.eomUsd, 0)} ({mit.recommended.capPct}% of cap)
              {mit.capIncreaseUsd > 0 ? ` · raise cap ${formatUsd(mit.capIncreaseUsd, 0)}` : ""}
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
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: tone().onDark, fontWeight: 600, textAlign: "right" }}>
            SLA UPTIME {s.workspace.slaActualPct}% ({m.slaMissed ? `-${formatUsd(m.slaCreditUsd, 0)} CREDIT` : "MET"}) · NET PAYABLE{" "}
            {formatUsd(m.totalPayableUsd, 0)}
          </Text>
        </Column>
      </Row>
    </Canvas>
  );
}
