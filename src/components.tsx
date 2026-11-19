import React from "react";
import {
  Circle,
  Column,
  Heading,
  Line,
  Polygon,
  Rect,
  Row,
  Span,
  Svg,
  Table,
  TableCell,
  TableRow,
  Text,
} from "@hyper-elements/react";
import { COLORS, FONTS } from "./theme";
import { FINOPS_SNAPSHOT } from "./data";

export function formatUsd(n: number, decimals = 2): string {
  return `$${n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/**
 * Numbered section rule divider shared across Email, Page, Document, and Canvas.
 */
export function SectionHeader({
  num,
  title,
  rightTag,
  accentColor = COLORS.crimson,
}: {
  num: string;
  title: string;
  rightTag?: string;
  accentColor?: string;
}) {
  return (
    <Column
      style={{
        border: { top: { width: 2, style: "solid", color: COLORS.ink } },
        padding: [10, 0, 4, 0],
      }}
    >
      <Row stackOnMobile={false} style={{ alignItems: "center" }}>
        <Column style={{ flex: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: COLORS.ink,
            }}
          >
            <Span style={{ color: accentColor, fontWeight: 600 }}>[{num}]</Span> {title}
          </Text>
        </Column>
        {rightTag ? (
          <Column style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: 1,
                color: COLORS.muted,
                textAlign: "right",
              }}
            >
              {rightTag}
            </Text>
          </Column>
        ) : null}
      </Row>
    </Column>
  );
}

/**
 * Financial / Telemetry KPI tile.
 */
export function FinOpsKpi({
  label,
  value,
  subvalue,
  tone = "default",
  dark = false,
}: {
  label: string;
  value: string;
  subvalue?: string;
  tone?: "default" | "crimson" | "emerald" | "indigo";
  dark?: boolean;
}) {
  const labelColor = dark ? "#94A3B8" : COLORS.muted;
  const valueColor =
    tone === "crimson"
      ? COLORS.crimson
      : tone === "emerald"
      ? dark
        ? "#34D399"
        : COLORS.emerald
      : tone === "indigo"
      ? dark
        ? "#818CF8"
        : COLORS.indigo
      : dark
      ? COLORS.white
      : COLORS.ink;
  const subColor = dark ? "#CBD5E1" : COLORS.inkSecondary;

  return (
    <Column style={{ gap: 3 }}>
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: labelColor,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: FONTS.heading,
          fontSize: 21,
          fontWeight: 900,
          lineHeight: 1.15,
          color: valueColor,
        }}
      >
        {value}
      </Text>
      {subvalue ? (
        <Text
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            color: subColor,
          }}
        >
          {subvalue}
        </Text>
      ) : null}
    </Column>
  );
}

/**
 * QuotaPulse Obsidian Masthead with Workspace & Alert ID.
 */
export function FinOpsMasthead({
  badge,
  subtitle,
}: {
  badge: string;
  subtitle: string;
}) {
  const s = FINOPS_SNAPSHOT;
  return (
    <Column
      style={{
        backgroundColor: COLORS.ink,
        color: COLORS.white,
        padding: [18, 24],
        gap: 10,
      }}
    >
      <Row stackOnMobile={false} style={{ alignItems: "center" }}>
        <Column style={{ flex: 2, gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 18,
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
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              color: "#94A3B8",
              letterSpacing: 0.6,
            }}
          >
            {subtitle} · WORKSPACE {s.workspace.id} ({s.workspace.primaryRegion})
          </Text>
        </Column>
        <Column style={{ flex: 1, alignItems: "end", gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              color: "#F87171",
              letterSpacing: 1,
              textAlign: "right",
            }}
          >
            {badge}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              fontWeight: 600,
              color: COLORS.white,
              textAlign: "right",
            }}
          >
            ALERT {s.alertId} · DAY {s.workspace.currentDay}/{s.workspace.totalDaysInCycle}
          </Text>
        </Column>
      </Row>
    </Column>
  );
}

/**
 * High-contrast Crimson Spend Threshold & Anomaly Banner.
 */
export function SpendAnomalyBanner() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  return (
    <Column
      style={{
        backgroundColor: COLORS.crimson,
        color: COLORS.white,
        padding: [16, 22],
        border: { width: 2, style: "solid", color: COLORS.ink },
        gap: 6,
      }}
    >
      <Row stackOnMobile={false} style={{ alignItems: "center", gap: 12 }}>
        <Column style={{ flex: 3, gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1.2,
              color: COLORS.white,
            }}
          >
            CRITICAL THRESHOLD BREACH · +{m.peakZScore} SIGMA BURN ANOMALY
          </Text>
          <Heading
            level={2}
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: COLORS.white,
            }}
          >
            {m.utilizationPct}% OF MONTHLY CAP USED ({formatUsd(m.currentNetSpendUsd, 0)} /{" "}
            {formatUsd(s.workspace.monthlyCapUsd, 0)})
          </Heading>
        </Column>
        <Column
          style={{
            flex: 1,
            backgroundColor: COLORS.ink,
            padding: [8, 12],
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 10,
              color: "#CBD5E1",
              letterSpacing: 1,
            }}
          >
            CAP EXHAUSTS IN
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 16,
              fontWeight: 600,
              color: "#F87171",
            }}
          >
            {m.hoursUntilExhaustion} HOURS
          </Text>
        </Column>
      </Row>
      <Text
        style={{
          fontFamily: FONTS.body,
          fontSize: 12,
          color: COLORS.white,
        }}
      >
        Root Cause: API key <Span style={{ fontFamily: FONTS.mono, fontWeight: 600 }}>{s.incidentSummary.offendingKeyId}</Span>{" "}
        ({s.incidentSummary.costCenter}) burned{" "}
        <Span style={{ fontWeight: 700 }}>{formatUsd(m.last72hSpendUsd, 0)} in 72h</Span> ({m.velocityMultiplier}x baseline velocity).
        Hard cap exhausts on <Span style={{ fontWeight: 700 }}>{m.exhaustionUtcLabel}</Span>.
      </Text>
    </Column>
  );
}

/**
 * Email-safe (Zero-SVG) 20-segment Quota Utilization Bar for Classic Outlook & Gmail.
 * Segments 1..12 = Baseline Spend (Indigo), Segments 13..18 = 72h Spike (Crimson),
 * Segments 19..20 = Remaining 9.7% Headroom (Muted Ivory).
 */
export function EmailQuotaGaugeTable() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const segments = Array.from({ length: 20 }, (_, i) => {
    if (i < 13) return COLORS.indigo;
    if (i < 18) return COLORS.crimson;
    return "#E2E8F0";
  });

  return (
    <Column style={{ gap: 6 }}>
      <Row stackOnMobile={false}>
        <Column style={{ flex: 2 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.ink }}>
            CYCLE QUOTA METER: {formatUsd(m.currentNetSpendUsd)} / {formatUsd(s.workspace.monthlyCapUsd)} ({m.utilizationPct}%)
          </Text>
        </Column>
        <Column style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.crimson, textAlign: "right" }}>
            REMAINING: {formatUsd(m.remainingCapUsd)}
          </Text>
        </Column>
      </Row>
      <Table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          cellPadding: [7, 0],
          border: { width: 2, style: "solid", color: COLORS.ink },
        }}
      >
        <TableRow>
          {segments.map((bg, idx) => (
            <TableCell
              key={`seg-${idx}`}
              style={{
                backgroundColor: bg,
                border: { right: { width: 1, style: "solid", color: COLORS.white } },
              }}
            >
              {" "}
            </TableCell>
          ))}
        </TableRow>
      </Table>
      <Row stackOnMobile={false}>
        <Column style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.indigo, fontWeight: 600 }}>
            ■ BASELINE (DAYS 1-16): $31,295
          </Text>
        </Column>
        <Column style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.crimson, fontWeight: 600, textAlign: "center" }}>
            ■ 72H EVAL SPIKE (DAYS 17-19): $13,870
          </Text>
        </Column>
        <Column style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted, fontWeight: 600, textAlign: "right" }}>
            □ HEADROOM: {formatUsd(m.remainingCapUsd, 0)}
          </Text>
        </Column>
      </Row>
    </Column>
  );
}

/**
 * Pure Vector 19-Day Daily Burn + 30-Day Cap Exhaustion Projection Chart (<Svg>)
 * for Page, Document PDF, and Canvas PNG/SVG.
 */
export function DailyBurnTrajectorySvgChart({
  width = 860,
  height = 240,
  dark = false,
}: {
  width?: number;
  height?: number;
  dark?: boolean;
}) {
  const bg = dark ? "#0B0F19" : "#FAF9F4";
  const gridColor = dark ? "#1E293B" : "#E2DFD5";
  const ink = dark ? "#FFFFFF" : COLORS.ink;
  const barNominal = dark ? "#6366F1" : COLORS.indigo;
  const barAnomaly = COLORS.crimson;
  const projBarColor = dark ? "#7F1D1D" : "#FECACA";

  const days = FINOPS_SNAPSHOT.computedDaily;
  const maxDailyUsd = 5600; // Y-axis scale for daily bars
  const chartLeft = 40;
  const chartRight = 825;
  const chartTop = 26;
  const chartBottom = 212;
  const chartW = chartRight - chartLeft;
  const chartH = chartBottom - chartTop;

  // 30 slots across the 30-day billing cycle (Days 1..19 actual, Days 20..30 projected)
  const slotW = chartW / 30;
  const barW = Math.round(slotW * 0.66);

  const yForDaily = (usd: number) =>
    Math.round(chartBottom - Math.min(1, usd / maxDailyUsd) * chartH);

  // Cumulative line normalized against $95,000 projected ceiling
  const maxCumulativeUsd = 98000;
  const yForCumulative = (usd: number) =>
    Math.round(chartBottom - Math.min(1, usd / maxCumulativeUsd) * chartH);

  const capLineY = yForCumulative(FINOPS_SNAPSHOT.workspace.monthlyCapUsd);
  const baselineLineY = yForDaily(FINOPS_SNAPSHOT.metrics.baselineMeanUsd);

  // Build cumulative coordinates across all 30 days
  const cumulativePts: Array<{ x: number; y: number; day: number; isProjected: boolean }> = [];
  for (let d = 1; d <= 30; d++) {
    const cx = Math.round(chartLeft + (d - 0.5) * slotW);
    if (d <= 19) {
      const rec = days[d - 1];
      cumulativePts.push({
        x: cx,
        y: yForCumulative(rec.cumulativeUsd),
        day: d,
        isProjected: false,
      });
    } else {
      const projCum =
        FINOPS_SNAPSHOT.metrics.currentNetSpendUsd +
        (d - 19) * FINOPS_SNAPSHOT.metrics.trailingDailyVelocityUsd;
      cumulativePts.push({
        x: cx,
        y: yForCumulative(projCum),
        day: d,
        isProjected: true,
      });
    }
  }

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 860 240"
      title="QuotaPulse 30-Day Daily Burn Bars and Cumulative Cap Breach Trajectory"
    >
      <Rect x={0} y={0} width={860} height={240} style={{ fill: bg, stroke: ink, strokeWidth: 2 }} />

      {/* Horizontal grid rules */}
      {[55, 105, 155, 212].map((gy, i) => (
        <Line
          key={`grid-${i}`}
          x1={chartLeft}
          y1={gy}
          x2={chartRight}
          y2={gy}
          style={{ stroke: gridColor, strokeWidth: 1 }}
        />
      ))}

      {/* $50,000 Monthly Hard Cap Ceiling Line */}
      <Line
        x1={chartLeft}
        y1={capLineY}
        x2={chartRight}
        y2={capLineY}
        style={{ stroke: COLORS.crimson, strokeWidth: 2, opacity: 0.85 }}
      />

      {/* Baseline Daily Mean Line ($1,960/day) */}
      <Line
        x1={chartLeft}
        y1={baselineLineY}
        x2={chartRight}
        y2={baselineLineY}
        style={{ stroke: COLORS.emerald, strokeWidth: 1.5, opacity: 0.7 }}
      />

      {/* Days 1..19 Actual Daily Burn Bars */}
      {days.map((rec, idx) => {
        const bx = Math.round(chartLeft + idx * slotW + (slotW - barW) / 2);
        const by = yForDaily(rec.totalUsd);
        const bh = Math.max(4, chartBottom - by);
        return (
          <Rect
            key={`bar-${rec.day}`}
            x={bx}
            y={by}
            width={barW}
            height={bh}
            style={{
              fill: rec.isAnomaly ? barAnomaly : barNominal,
              opacity: rec.isAnomaly ? 0.95 : 0.82,
            }}
          />
        );
      })}

      {/* Days 20..30 Projected Unmitigated Burn Bars */}
      {Array.from({ length: 11 }, (_, i) => {
        const dayNum = 20 + i;
        const bx = Math.round(chartLeft + (dayNum - 1) * slotW + (slotW - barW) / 2);
        const by = yForDaily(FINOPS_SNAPSHOT.metrics.trailingDailyVelocityUsd);
        const bh = Math.max(4, chartBottom - by);
        return (
          <Rect
            key={`proj-${dayNum}`}
            x={bx}
            y={by}
            width={barW}
            height={bh}
            style={{
              fill: projBarColor,
              stroke: COLORS.crimson,
              strokeWidth: 1,
              opacity: 0.65,
            }}
          />
        );
      })}

      {/* Cumulative Spend Trajectory Line Segments */}
      {cumulativePts.slice(1).map((pt, idx) => {
        const prev = cumulativePts[idx];
        return (
          <Line
            key={`cum-${pt.day}`}
            x1={prev.x}
            y1={prev.y}
            x2={pt.x}
            y2={pt.y}
            style={{
              stroke: pt.isProjected ? "#F59E0B" : dark ? "#38BDF8" : COLORS.ink,
              strokeWidth: pt.isProjected ? 2.5 : 3,
            }}
          />
        );
      })}

      {/* Cap Breach Marker on Day 21 */}
      <Circle
        cx={cumulativePts[20].x}
        cy={capLineY}
        r={6}
        style={{
          fill: COLORS.crimson,
          stroke: dark ? COLORS.white : COLORS.ink,
          strokeWidth: 2.5,
        }}
      />

      {/* Current Day 19 Snapshot Marker */}
      <Circle
        cx={cumulativePts[18].x}
        cy={cumulativePts[18].y}
        r={5.5}
        style={{
          fill: dark ? "#38BDF8" : COLORS.indigo,
          stroke: COLORS.white,
          strokeWidth: 2,
        }}
      />

      {/* Alert Triangle above Day 19 Spike Bar */}
      <Polygon
        points={`${cumulativePts[18].x},${yForDaily(days[18].totalUsd) - 18} ${
          cumulativePts[18].x - 7
        },${yForDaily(days[18].totalUsd) - 6} ${cumulativePts[18].x + 7},${
          yForDaily(days[18].totalUsd) - 6
        }`}
        style={{ fill: COLORS.crimson }}
      />
    </Svg>
  );
}
