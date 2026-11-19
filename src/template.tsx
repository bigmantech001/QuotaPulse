/**
 * QuotaPulse Brand Template (`quotapulse.SpendAlert`)
 *
 * Demonstrates `@hyper-elements/react/template` + `@hyper-elements/lint` guardrails:
 * Fixed FinOps masthead, typed spend/threshold fields, a governed `mitigationSlot`
 * allowing only approved elements (`Column`, `Heading`, `Text`, `Button`, `Link`),
 * and domain/overflow validation rules.
 */
import React from "react";
import {
  Button,
  Column,
  Email,
  Heading,
  Link,
  Section,
  Text,
  prop,
} from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import { COLORS, FONTS, quotapulseTheme } from "./theme";
import { FINOPS_SNAPSHOT } from "./data";
import { formatUsd } from "./components";

export default template({
  id: "quotapulse.SpendAlert",
  version: "1.0.0",
  label: "QuotaPulse FinOps Spend Threshold & Anomaly Alert",
  guidance:
    "Automated FinOps threshold breach bulletin for enterprise AI workspaces. Precision telemetry tone.",
  root: "Email",
  fields: {
    preview: prop.text({
      label: "Inbox preview text",
      required: true,
      maxLength: 140,
      guidance: "Summarize workspace ID, utilization percentage, and hours until cap exhaustion.",
    }),
    workspaceId: prop.text({
      label: "Workspace identifier",
      required: true,
      maxLength: 40,
    }),
    utilizationLabel: prop.text({
      label: "Quota utilization summary",
      required: true,
      maxLength: 60,
    }),
    exhaustionEta: prop.text({
      label: "Exhaustion countdown",
      required: true,
      maxLength: 40,
    }),
    mitigationSlot: field.slot({
      label: "FinOps Mitigation & Rate-Limit Slot",
      required: true,
      allow: [Column, Heading, Text, Button, Link],
      styles: "none",
      guidance:
        "One short remediation section explaining the offending API key and a primary throttle/cap button.",
    }),
  },
  rules: {
    plugins: { lint: lint({ kind: "transactional" }) },
    require: {
      lint: ["link-text", "lang"],
      core: ["layout/overflow"],
    },
    links: {
      domains: ["quotapulse.vanguard.example", "*.vanguard.example"],
    },
    root: {
      lang: true,
      previewText: true,
    },
  },
  example: {
    preview: `CRITICAL FINOPS ALERT: ${FINOPS_SNAPSHOT.workspace.id} reached ${FINOPS_SNAPSHOT.metrics.utilizationPct}% of its $50,000 monthly cap. Exhaustion in ${FINOPS_SNAPSHOT.metrics.hoursUntilExhaustion} hours.`,
    workspaceId: FINOPS_SNAPSHOT.workspace.id,
    utilizationLabel: `${FINOPS_SNAPSHOT.metrics.utilizationPct}% (${formatUsd(
      FINOPS_SNAPSHOT.metrics.currentNetSpendUsd,
      0
    )} / ${formatUsd(FINOPS_SNAPSHOT.workspace.monthlyCapUsd, 0)})`,
    exhaustionEta: `${FINOPS_SNAPSHOT.metrics.hoursUntilExhaustion} HOURS (${FINOPS_SNAPSHOT.metrics.exhaustionUtcLabel})`,
    mitigationSlot: (
      <Column>
        <Heading level={2}>Migrate Eval Swarm to Async Batch Queue</Heading>
        <Text>
          API key ak_live_eval_swarm_04 (Cost Center CC-204) triggered a +{FINOPS_SNAPSHOT.metrics.peakZScore} sigma burn anomaly.
          Applying the 50%-off Async Batch policy and a 120 RPM token-bucket limit saves {formatUsd(FINOPS_SNAPSHOT.incidentSummary.projectedRemediationSavingsUsd, 0)}
          this cycle, reducing projected EOM spend to {formatUsd(FINOPS_SNAPSHOT.metrics.postRemediationProjectedUsd, 0)}.
        </Text>
        <Button href="https://quotapulse.vanguard.example/keys/ak_live_eval_swarm_04/throttle">
          Apply Batch & Rate-Limit Policy
        </Button>
      </Column>
    ),
  },
  render(v) {
    return (
      <Email
        theme={quotapulseTheme}
        width={600}
        lang="en"
        previewText={v.preview}
        style={{ backgroundColor: COLORS.paper, gap: 16 }}
      >
        <Section style={{ backgroundColor: COLORS.ink, padding: 20 }}>
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 18,
              fontWeight: 900,
              color: COLORS.white,
            }}
          >
            + QUOTAPULSE FINOPS · WORKSPACE {v.workspaceId}
          </Text>
        </Section>
        <Section
          style={{
            backgroundColor: COLORS.crimson,
            padding: 20,
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 21,
              fontWeight: 900,
              color: COLORS.white,
            }}
          >
            CAP UTILIZATION: {v.utilizationLabel} · EXHAUSTS IN {v.exhaustionEta}
          </Text>
        </Section>
        <Section
          field="mitigationSlot"
          style={{
            backgroundColor: COLORS.surface,
            padding: 24,
            border: { width: 2, style: "solid", color: COLORS.ink },
          }}
        >
          {v.mitigationSlot}
        </Section>
        <Section style={{ padding: 16 }}>
          <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted }}>
            QuotaPulse Enterprise FinOps Governance.{" "}
            <Link href="https://quotapulse.vanguard.example/alerts/policies">
              Configure workspace spend threshold policies
            </Link>
            .
          </Text>
        </Section>
      </Email>
    );
  },
});
