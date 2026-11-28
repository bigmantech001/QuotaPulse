/**
 * QuotaPulse Brand Template (`quotapulse.SpendAlert`)
 *
 * `@hyper-elements/react/template` + `@hyper-elements/lint` guardrails for agent-written alerts: a fixed FinOps
 * masthead and footer, typed fields (severity is pattern-checked, text is length-capped), a governed
 * `mitigationSlot` that only accepts Column, Heading, Text, Button and Link with no styles of its own, and link
 * rules that keep every href on a QuotaPulse tenant host. `npm run check` runs `src/guardrails.tsx`, which feeds
 * this template the kind of values a misbehaving agent writes and shows each one rejected.
 */
import React from "react";
import { Button, Column, Email, Heading, Link, Section, Text, prop } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import { COLORS, FONTS, SEVERITY_TONES, quotapulseTheme } from "./theme";
import { FINOPS_SNAPSHOT } from "./data";
import { alertCopy } from "./copy";

const s = FINOPS_SNAPSHOT;
const c = alertCopy();

export const LINK_DOMAINS = ["quotapulse.example", "*.quotapulse.example"] as const;

export default template({
  id: "quotapulse.SpendAlert",
  version: "1.1.0",
  label: "QuotaPulse FinOps Spend Threshold & Anomaly Alert",
  guidance:
    "Automated FinOps spend alert for an AI workspace. Precision telemetry tone: state the numbers, the cause and one action.",
  root: "Email",
  fields: {
    severity: prop.text({
      label: "Severity",
      required: true,
      pattern: "^(critical|warning|nominal)$",
      guidance: "critical when the cap runs out within 72 hours, warning on a forecast breach or alert line, else nominal.",
    }),
    preview: prop.text({
      label: "Inbox preview text",
      required: true,
      maxLength: 140,
      guidance: "Summarize workspace ID, utilization percentage, and the forecast or exhaustion time.",
    }),
    workspaceId: prop.text({
      label: "Workspace identifier",
      required: true,
      maxLength: 40,
      pattern: "^ws_[a-z0-9_]+$",
      guidance: "The workspace's ID exactly as the billing system writes it, e.g. ws_prod_vanguard_09.",
    }),
    utilizationLabel: prop.text({
      label: "Quota utilization summary",
      required: true,
      maxLength: 60,
      guidance: "Share of the cap used, then spend over cap: 89.8% ($44,875 / $50,000).",
    }),
    statusLine: prop.text({
      label: "Exhaustion countdown or forecast",
      required: true,
      maxLength: 60,
      guidance: "When the cap runs out (CAP EXHAUSTS IN 17 HOURS), or the end-of-cycle forecast if it won't.",
    }),
    mitigationSlot: field.slot({
      label: "FinOps Mitigation & Rate-Limit Slot",
      required: true,
      allow: [Column, Heading, Text, Button, Link],
      styles: "none",
      guidance: "One short remediation section naming the API key, the policy and its saving, and one button.",
    }),
  },
  rules: {
    plugins: { lint: lint({ kind: "transactional" }) },
    require: {
      lint: ["link-text", "lang"],
      core: ["layout/overflow"],
    },
    links: {
      domains: [...LINK_DOMAINS],
    },
    root: {
      lang: true,
      previewText: true,
    },
  },
  example: {
    severity: s.severity,
    preview: c.preview.length <= 140 ? c.preview : c.preview.slice(0, 137) + "...",
    workspaceId: s.workspace.id,
    utilizationLabel: `${s.metrics.utilizationPct}% (${c.headline.replace(/^.*\((.*)\)$/, "$1")})`,
    statusLine: `${c.countdownLabel} ${c.countdownValue}`,
    mitigationSlot: (
      <Column>
        <Heading level={2}>{c.mitigationTitle.replace(/ SIMULATOR$/, "")}: {s.mitigation.focusKey.keyId}</Heading>
        <Text>{s.mitigation.recommendedAction}</Text>
        <Button href={c.primaryCta.href}>{c.primaryCta.label}</Button>
      </Column>
    ),
  },
  render(v) {
    const accent = SEVERITY_TONES[v.severity as keyof typeof SEVERITY_TONES]?.accent ?? COLORS.crimson;
    return (
      <Email theme={quotapulseTheme} width={600} lang="en" previewText={v.preview} style={{ backgroundColor: COLORS.paper, gap: 16 }}>
        <Section style={{ backgroundColor: COLORS.ink, padding: 20 }}>
          <Text style={{ fontFamily: FONTS.heading, fontSize: 18, fontWeight: 900, color: COLORS.white }}>
            / QUOTAPULSE FINOPS · WORKSPACE {v.workspaceId}
          </Text>
        </Section>
        <Section style={{ backgroundColor: accent, padding: 20 }}>
          <Text style={{ fontFamily: FONTS.heading, fontSize: 21, fontWeight: 900, color: COLORS.white }}>
            CAP UTILIZATION: {v.utilizationLabel} · {v.statusLine}
          </Text>
        </Section>
        <Section
          field="mitigationSlot"
          style={{ backgroundColor: COLORS.surface, padding: 24, border: { width: 2, style: "solid", color: COLORS.ink } }}
        >
          {v.mitigationSlot}
        </Section>
        <Section style={{ padding: 16 }}>
          <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: COLORS.inkSecondary }}>
            QuotaPulse Enterprise FinOps Governance.{" "}
            <Link href="https://quotapulse.example/alerts/policies" style={{ color: COLORS.indigo }}>
              Configure workspace spend threshold policies
            </Link>
            .
          </Text>
        </Section>
      </Email>
    );
  },
});
