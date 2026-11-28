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
import { COLORS, FONTS, SEVERITY_TONES } from "./theme";
import { FINOPS_SNAPSHOT } from "./data";
import { alertCopy } from "./copy";

export function formatUsd(n: number, decimals = 2): string {
  return `$${n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/** The scenario's severity tone (banner, accents, gauge, primary button). */
export const tone = () => SEVERITY_TONES[FINOPS_SNAPSHOT.severity];

/** Theme Button variant for the scenario's primary call to action. */
export const primaryButtonVariant = () => {
  const b = tone().button;
  return b === "default" ? undefined : b;
};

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
  tone: kpiTone = "default",
  dark = false,
}: {
  label: string;
  value: string;
  subvalue?: string;
  tone?: "default" | "crimson" | "emerald" | "indigo" | "accent";
  dark?: boolean;
}) {
  const labelColor = dark ? "#94A3B8" : COLORS.muted;
  const valueColor =
    kpiTone === "accent"
      ? dark
        ? tone().onDark
        : tone().accent
      : kpiTone === "crimson"
      ? COLORS.crimson
      : kpiTone === "emerald"
      ? dark
        ? "#34D399"
        : COLORS.emerald
      : kpiTone === "indigo"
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
export function FinOpsMasthead({ badge, subtitle }: { badge: string; subtitle: string }) {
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
              color: tone().onDark,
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
 * Severity banner: crimson breach, amber forecast warning or emerald on-track digest, with the countdown
 * (or forecast) box and a one-line root cause computed from the telemetry.
 */
export function SpendStatusBanner() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const c = alertCopy();
  const k = s.offendingKey;
  const cc = k ? s.costCenters.find((x) => x.code === k.costCenterCode)! : null;
  return (
    <Column
      style={{
        backgroundColor: tone().accent,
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
            {c.kicker}
          </Text>
          <Heading level={2} style={{ fontSize: 22, fontWeight: 900, color: COLORS.white }}>
            {c.headline}
          </Heading>
        </Column>
        <Column style={{ flex: 1, backgroundColor: COLORS.ink, padding: [8, 12], alignItems: "center" }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#CBD5E1", letterSpacing: 1 }}>
            {c.countdownLabel}
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 600, color: tone().onDark }}>
            {c.countdownValue}
          </Text>
        </Column>
      </Row>
      {k && cc ? (
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.white }}>
          Root cause: API key <Span style={{ fontFamily: FONTS.mono, fontWeight: 600 }}>{k.keyId}</Span> ({cc.code} /{" "}
          {cc.department}) burned <Span style={{ fontWeight: 700 }}>{formatUsd(k.spend72hUsd, 0)} in 72h</Span> (
          {Math.round(cc.trailingDailyUsd / cc.baselineDailyUsd)}x its baseline).{" "}
          {c.eta ? (
            <>
              At this pace the cap is exhausted on <Span style={{ fontWeight: 700 }}>{m.exhaustionUtcLabel}</Span>.
            </>
          ) : (
            <>No cap exhaustion projected this cycle.</>
          )}
        </Text>
      ) : (
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.white }}>
          72h burn velocity <Span style={{ fontWeight: 700 }}>{formatUsd(m.trailingDailyVelocityUsd, 0)}/day</Span> (
          {m.velocityMultiplier}x baseline). Forecast end of cycle{" "}
          <Span style={{ fontWeight: 700 }}>{formatUsd(m.projectedEndOfMonthUsd, 0)}</Span> ({m.projectedUtilizationPct}% of
          cap). No API key shows a spike.
        </Text>
      )}
    </Column>
  );
}

/**
 * Email-safe (zero-SVG) 20-segment quota meter for Classic Outlook & Gmail: baseline spend, the trailing 72h
 * (in the severity accent when it holds an anomaly) and the headroom left, each sized from the telemetry.
 */
export function EmailQuotaGaugeTable() {
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const cap = s.workspace.monthlyCapUsd;
  const baseSeg = Math.min(20, Math.round((m.baselineSpendUsd / cap) * 20));
  const usedSeg = Math.min(20, Math.max(baseSeg, Math.round((m.currentNetSpendUsd / cap) * 20)));
  const trailingAnomalous = s.computedDaily.slice(-3).some((d) => d.isAnomaly);
  const trailingColor = trailingAnomalous ? tone().accent : "#6366F1";
  const segments = Array.from({ length: 20 }, (_, i) =>
    i < baseSeg ? COLORS.indigo : i < usedSeg ? trailingColor : "#E2E8F0"
  );
  const firstTrailingDay = m.baselineDays + 1;

  return (
    <Column style={{ gap: 6 }}>
      <Row stackOnMobile={false}>
        <Column style={{ flex: 2 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.ink }}>
            CYCLE QUOTA METER: {formatUsd(m.currentNetSpendUsd)} / {formatUsd(cap)} ({m.utilizationPct}%)
          </Text>
        </Column>
        <Column style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: tone().accent, textAlign: "right" }}>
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
      {/* One legend entry per line: three side by side collide on a phone. */}
      <Column style={{ gap: 2 }}>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.indigo, fontWeight: 600 }}>
          ■ BASELINE (DAYS 1-{m.baselineDays}): {formatUsd(m.baselineSpendUsd, 0)}
        </Text>
        <Text
          style={{ fontFamily: FONTS.mono, fontSize: 10, color: trailingAnomalous ? tone().accent : COLORS.indigo, fontWeight: 600 }}
        >
          ■ {trailingAnomalous ? "72H SPIKE" : "LAST 72H"} (DAYS {firstTrailingDay}-{s.workspace.currentDay}):{" "}
          {formatUsd(m.last72hSpendUsd, 0)}
        </Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted, fontWeight: 600 }}>
          □ HEADROOM: {formatUsd(m.remainingCapUsd, 0)}
        </Text>
      </Column>
    </Column>
  );
}

/**
 * Remediation / optional-savings simulator as an email-safe table: no action, Batch API only, RPM cap only and
 * both, each with the key's daily spend, the end-of-cycle forecast, its share of the cap and the saving.
 */
export function MitigationOptionsTable({ fontSize = 11 }: { fontSize?: number }) {
  const s = FINOPS_SNAPSHOT;
  const cap = s.workspace.monthlyCapUsd;
  const head = { fontFamily: FONTS.mono, fontSize: fontSize - 1, fontWeight: 600 as const, color: COLORS.white };
  const cell = (extra: Record<string, unknown> = {}) => ({
    fontFamily: FONTS.mono,
    fontSize,
    border: { top: { width: 1, style: "solid" as const, color: COLORS.borderSoft } },
    ...extra,
  });
  return (
    <Table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        cellPadding: [7, 8],
        border: { width: 1, style: "solid", color: COLORS.ink },
      }}
    >
      <TableRow header style={{ backgroundColor: COLORS.ink }}>
        <TableCell style={head}>OPTION</TableCell>
        <TableCell style={{ ...head, textAlign: "right" }}>KEY $/DAY</TableCell>
        <TableCell style={{ ...head, textAlign: "right" }}>END OF CYCLE</TableCell>
        <TableCell style={{ ...head, textAlign: "right" }}>SAVES</TableCell>
      </TableRow>
      {s.mitigation.options.map((o) => {
        const rec = o.id === s.mitigation.recommended.id;
        const over = o.eomUsd > cap;
        return (
          <TableRow key={o.id} style={{ backgroundColor: rec ? COLORS.indigoSoft : COLORS.surface }}>
            <TableCell style={cell({ fontWeight: rec ? 600 : 400, color: rec ? COLORS.indigo : COLORS.ink })}>
              {rec ? "> " : ""}
              {o.label}
            </TableCell>
            <TableCell style={cell({ textAlign: "right" })}>{formatUsd(o.keyDailyUsd, 0)}</TableCell>
            <TableCell
              style={cell({ textAlign: "right", fontWeight: 600, color: over ? COLORS.crimson : COLORS.emerald })}
            >
              {formatUsd(o.eomUsd, 0)} ({o.capPct}%)
            </TableCell>
            <TableCell style={cell({ textAlign: "right", color: o.savingsUsd > 0 ? COLORS.emerald : COLORS.muted })}>
              {o.savingsUsd > 0 ? `-${formatUsd(o.savingsUsd, 0)}` : "-"}
            </TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
}

const niceCeil = (n: number) => {
  const step = n > 20000 ? 10000 : n > 5000 ? 1000 : 500;
  return Math.ceil(n / step) * step;
};

/**
 * Pure vector daily burn + cumulative trajectory chart (<Svg>) for Page, Document PDF and Canvas PNG/SVG.
 * Scales, the projection, the cap-crossing marker and the anomaly marker all come from the snapshot.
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
  const s = FINOPS_SNAPSHOT;
  const m = s.metrics;
  const days = s.computedDaily;
  const totalDays = s.workspace.totalDaysInCycle;
  const cap = s.workspace.monthlyCapUsd;
  const projectedOver = m.projectedEndOfMonthUsd > cap;

  const bg = dark ? "#0B0F19" : "#FAF9F4";
  const gridColor = dark ? "#1E293B" : "#E2DFD5";
  const ink = dark ? "#FFFFFF" : COLORS.ink;
  const barNominal = dark ? "#6366F1" : COLORS.indigo;
  const projBarColor = projectedOver ? (dark ? "#7F1D1D" : "#FECACA") : dark ? "#312E81" : "#C7D2FE";
  const projStroke = projectedOver ? COLORS.crimson : COLORS.indigo;

  // Daily bars and cumulative spend share the plot: keep >= 2.2x baseline headroom so ordinary days sit well
  // below the cap line and only real spikes reach it.
  const maxDailyUsd = niceCeil(
    Math.max(...days.map((d) => d.totalUsd), m.trailingDailyVelocityUsd, m.baselineMeanUsd * 2) * 1.12
  );
  const maxCumulativeUsd = niceCeil(Math.max(m.projectedEndOfMonthUsd, cap) * 1.06);
  const chartLeft = 40;
  const chartRight = 825;
  const chartTop = 26;
  const chartBottom = 212;
  const chartH = chartBottom - chartTop;
  const slotW = (chartRight - chartLeft) / totalDays;
  const barW = Math.round(slotW * 0.66);
  const yForDaily = (usd: number) => Math.round(chartBottom - Math.min(1, usd / maxDailyUsd) * chartH);
  const yForCumulative = (usd: number) => Math.round(chartBottom - Math.min(1, usd / maxCumulativeUsd) * chartH);
  const xForDay = (d: number) => Math.round(chartLeft + (d - 0.5) * slotW);

  const capLineY = yForCumulative(cap);
  const baselineLineY = yForDaily(m.baselineMeanUsd);
  const cumulativeAt = (d: number) =>
    d <= days.length ? days[d - 1].cumulativeUsd : m.currentNetSpendUsd + (d - days.length) * m.trailingDailyVelocityUsd;
  const cumulativePts = Array.from({ length: totalDays }, (_, i) => ({
    day: i + 1,
    x: xForDay(i + 1),
    y: yForCumulative(cumulativeAt(i + 1)),
    isProjected: i + 1 > days.length,
  }));
  const breachDay = cumulativePts.find((p) => cumulativeAt(p.day) >= cap)?.day ?? null;
  const today = days[days.length - 1];
  const todayX = xForDay(today.day);
  const todayBarTop = yForDaily(today.totalUsd);

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 860 240"
      title={`QuotaPulse ${totalDays}-day daily burn bars and cumulative spend trajectory against the ${formatUsd(cap, 0)} cap`}
    >
      <Rect x={0} y={0} width={860} height={240} style={{ fill: bg, stroke: ink, strokeWidth: 2 }} />

      {[55, 105, 155, 212].map((gy, i) => (
        <Line key={`grid-${i}`} x1={chartLeft} y1={gy} x2={chartRight} y2={gy} style={{ stroke: gridColor, strokeWidth: 1 }} />
      ))}

      {/* Monthly hard cap ceiling (cumulative scale) */}
      <Line
        x1={chartLeft}
        y1={capLineY}
        x2={chartRight}
        y2={capLineY}
        style={{ stroke: COLORS.crimson, strokeWidth: 2, opacity: 0.85 }}
      />

      {/* Baseline daily mean (daily scale) */}
      <Line
        x1={chartLeft}
        y1={baselineLineY}
        x2={chartRight}
        y2={baselineLineY}
        style={{ stroke: COLORS.emerald, strokeWidth: 1.5, opacity: 0.7 }}
      />

      {/* Actual daily burn bars */}
      {days.map((rec, idx) => {
        const by = yForDaily(rec.totalUsd);
        return (
          <Rect
            key={`bar-${rec.day}`}
            x={Math.round(chartLeft + idx * slotW + (slotW - barW) / 2)}
            y={by}
            width={barW}
            height={Math.max(4, chartBottom - by)}
            style={{ fill: rec.isAnomaly ? COLORS.crimson : barNominal, opacity: rec.isAnomaly ? 0.95 : 0.82 }}
          />
        );
      })}

      {/* Projected bars at the trailing 72h velocity */}
      {Array.from({ length: totalDays - days.length }, (_, i) => {
        const dayNum = days.length + 1 + i;
        const by = yForDaily(m.trailingDailyVelocityUsd);
        return (
          <Rect
            key={`proj-${dayNum}`}
            x={Math.round(chartLeft + (dayNum - 1) * slotW + (slotW - barW) / 2)}
            y={by}
            width={barW}
            height={Math.max(4, chartBottom - by)}
            style={{ fill: projBarColor, stroke: projStroke, strokeWidth: 1, opacity: 0.65 }}
          />
        );
      })}

      {/* Cumulative spend trajectory */}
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

      {/* Where the trajectory crosses the cap */}
      {breachDay !== null ? (
        <Circle
          cx={xForDay(breachDay)}
          cy={capLineY}
          r={6}
          style={{ fill: COLORS.crimson, stroke: dark ? COLORS.white : COLORS.ink, strokeWidth: 2.5 }}
        />
      ) : null}

      {/* Today */}
      <Circle
        cx={todayX}
        cy={cumulativePts[today.day - 1].y}
        r={5.5}
        style={{ fill: dark ? "#38BDF8" : COLORS.indigo, stroke: COLORS.white, strokeWidth: 2 }}
      />

      {/* Anomaly marker above today's bar */}
      {today.isAnomaly ? (
        <Polygon
          points={`${todayX},${todayBarTop - 18} ${todayX - 7},${todayBarTop - 6} ${todayX + 7},${todayBarTop - 6}`}
          style={{ fill: COLORS.crimson }}
        />
      ) : null}
    </Svg>
  );
}
