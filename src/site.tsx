/**
 * The live preview (GitHub Pages): index.html at the repo root, itself a Hyper Elements <Page>.
 *
 * Built from what `npm run build` wrote for every scenario (snapshot.json, the client preview manifest), so it links
 * the committed outputs and never restates a figure the engine didn't compute. Validated like every other root:
 * `npm run check` runs it with --check and fails on any error or warning.
 */
import React from "react";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  Button,
  Column,
  Heading,
  Image,
  Link,
  Page,
  Row,
  Section,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
  formatDiagnostics,
  render,
  validate,
  type Diagnostic,
} from "@hyper-elements/react";
import { COLORS, FONTS, SEVERITY_TONES, quotapulseTheme } from "./theme";
import { SCENARIOS, DEFAULT_SCENARIO } from "./scenarios";
import { REPO_URL, SUBMISSION_URL, repoFileUrl, siteUrl } from "./site-config";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const dirOf = (id: string) => (id === DEFAULT_SCENARIO ? "out" : `out/scenarios/${id}`);

type Snap = {
  scenarioId: string;
  scenarioLabel: string;
  severity: keyof typeof SEVERITY_TONES;
  workspace: { id: string; organization: string; monthlyCapUsd: number; currentDay: number; totalDaysInCycle: number };
  metrics: { utilizationPct: number; currentNetSpendUsd: number; projectedEndOfMonthUsd: number; projectedUtilizationPct: number };
  mitigation: { recommended: { label: string; eomUsd: number; capPct: number; savingsUsd: number } };
  copy: { subject: string; severityLabel: string; headline: string; countdownLabel: string; countdownValue: string };
};
type Manifest = { checkedClients: unknown[]; previews: { id: string; filename: string; width: number; dark: boolean; variant: string; computer?: string; approximate: boolean }[] };

const mono = { fontFamily: FONTS.mono, fontSize: 12, color: COLORS.inkSecondary } as const;
const card = { backgroundColor: COLORS.surface, border: { width: 2, style: "solid", color: COLORS.ink }, padding: 24, gap: 14 } as const;

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Column style={{ gap: 4 }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 600, letterSpacing: 1.2, color: COLORS.crimson }}>{kicker}</Text>
      <Heading level={2} style={{ fontSize: 26 }}>
        {title}
      </Heading>
    </Column>
  );
}

function ScenarioCard({ s }: { s: Snap }) {
  const tone = SEVERITY_TONES[s.severity];
  const dir = dirOf(s.scenarioId);
  const links: [string, string][] = [
    ["Alert email", siteUrl(`${dir}/quota-threshold-email.html`)],
    ["Cost explorer page", siteUrl(`${dir}/finops-usage-portal.html`)],
    ["CFO statement (PDF)", siteUrl(`${dir}/cfo-finops-statement.pdf`)],
    ["Slack card (PNG)", siteUrl(`${dir}/slack-finops-spike-card.png`)],
    ["Slack webhook payload (JSON)", siteUrl(`${dir}/slack-payload.json`)],
    ["Unlayer editor design (JSON)", siteUrl(`${dir}/unlayer/brand-template.design.json`)],
    ["Engine snapshot (JSON)", siteUrl(`${dir}/snapshot.json`)],
  ];
  return (
    <Column style={{ flex: 1, ...card, padding: 0, gap: 0 }}>
      <Column style={{ backgroundColor: tone.accent, padding: [14, 18], gap: 2 }}>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 600, letterSpacing: 1, color: COLORS.white }}>
          {s.copy.severityLabel} · {s.scenarioLabel.toUpperCase()}
        </Text>
        <Text style={{ fontFamily: FONTS.heading, fontSize: 18, fontWeight: 900, color: COLORS.white }}>
          {s.workspace.organization}
        </Text>
      </Column>
      <Column style={{ padding: 18, gap: 12 }}>
        <Image
          src={siteUrl(`${dir}/slack-finops-spike-card.png`)}
          alt={`Slack card for ${s.workspace.id}: ${s.copy.headline}`}
          style={{ width: "100%" }}
        />
        <Text style={{ fontFamily: FONTS.body, fontSize: 14, fontWeight: 700, color: COLORS.ink }}>{s.copy.subject}</Text>
        <Text style={mono}>
          {usd0(s.metrics.currentNetSpendUsd)} of {usd0(s.workspace.monthlyCapUsd)} on day {s.workspace.currentDay}/
          {s.workspace.totalDaysInCycle}. No action: {usd0(s.metrics.projectedEndOfMonthUsd)} ({s.metrics.projectedUtilizationPct}% of cap). With{" "}
          {s.mitigation.recommended.label}: {usd0(s.mitigation.recommended.eomUsd)} ({s.mitigation.recommended.capPct}%).
        </Text>
        <Column style={{ gap: 4 }}>
          {links.map(([label, href]) => (
            <Text key={label} style={{ fontFamily: FONTS.body, fontSize: 14 }}>
              <Link href={href} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                {label}
              </Link>
            </Text>
          ))}
        </Column>
        <Text style={{ ...mono, fontSize: 11 }}>Telemetry: src/scenarios/{s.scenarioId}.ts</Text>
      </Column>
    </Column>
  );
}

export function Site({ snaps, manifest }: { snaps: Snap[]; manifest: Manifest }) {
  const head = { fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.white } as const;
  const cell = { fontFamily: FONTS.mono, fontSize: 12, border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } } } as const;
  return (
    <Page
      theme={quotapulseTheme}
      width={1140}
      lang="en"
      title="QuotaPulse: a Hyper Elements FinOps alert template (live preview)"
      description="One billing telemetry file to an alert email, cost explorer, CFO PDF, Slack card, Unlayer design and agent-safe brand template. Three scenarios, 22 email client previews."
      style={{ backgroundColor: COLORS.paper, gap: 24 }}
    >
      <Section style={{ padding: [28, 24], gap: 28 }}>
        <Column style={{ backgroundColor: COLORS.ink, padding: [28, 32], gap: 10 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 600, letterSpacing: 1.4, color: "#F87171" }}>
            HYPER ELEMENTS TEMPLATE CHALLENGE · LIVE PREVIEW
          </Text>
          <Heading level={1} style={{ fontSize: 40, color: COLORS.white }}>
            QuotaPulse
          </Heading>
          <Text style={{ fontFamily: FONTS.body, fontSize: 17, color: "#CBD5E1" }}>
            One billing telemetry file in. An alert email, a cost explorer, a CFO statement PDF, a Slack card, an Unlayer
            editor design and an agent-safe brand template out. Every figure is computed, and the four ledgers must agree to
            the cent or the build stops.
          </Text>
          <Row stackOnMobile style={{ gap: 12 }}>
            <Column>
              <Button href={REPO_URL}>Source on GitHub</Button>
            </Column>
            <Column>
              <Button variant="indigo" href={SUBMISSION_URL}>
                Challenge submission
              </Button>
            </Column>
          </Row>
        </Column>

        <Image
          src={siteUrl("docs/screenshots/scenarios.gif")}
          alt="The Slack card for each scenario in turn: a critical breach in red, a forecast warning in amber, a healthy month in green"
          style={{ width: "100%" }}
        />

        <SectionTitle kicker="ONE TEMPLATE · THREE TELEMETRY FILES" title="Severity drives every output" />
        <Row stackOnMobile style={{ gap: 20, alignItems: "stretch" }}>
          {snaps.map((s) => (
            <ScenarioCard key={s.scenarioId} s={s} />
          ))}
        </Row>

        <Column style={card}>
          <SectionTitle kicker="@HYPER-ELEMENTS/EMAIL-CLIENTS" title={`The breach alert in ${manifest.previews.length} email client renderings`} />
          <Text style={{ fontFamily: FONTS.body, fontSize: 15 }}>
            Checked against all {manifest.checkedClients.length} clients the plugin knows, with 0 errors and 0 warnings. Each
            preview draws the email with that client's model and lists what the client changed. Open one in Chrome.{" "}
            <Link href={repoFileUrl("out/email-clients/COMPATIBILITY.md")} style={{ color: COLORS.indigo, fontWeight: 600 }}>
              Compatibility report
            </Link>
          </Text>
          <Table style={{ width: "100%", borderCollapse: "collapse", cellPadding: [7, 10], border: { width: 1, style: "solid", color: COLORS.ink } }}>
            <TableRow header style={{ backgroundColor: COLORS.ink }}>
              <TableCell style={head}>PREVIEW</TableCell>
              <TableCell style={head}>VARIANT</TableCell>
              <TableCell style={{ ...head, textAlign: "right" }}>WIDTH</TableCell>
              <TableCell style={head}>THEME</TableCell>
            </TableRow>
            {manifest.previews.map((p) => (
              <TableRow key={p.id}>
                <TableCell style={cell}>
                  <Link href={siteUrl(`out/email-clients/${p.filename}`)} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                    {p.id}
                  </Link>
                </TableCell>
                <TableCell style={cell}>
                  {p.variant}
                  {p.computer ? ` (${p.computer})` : ""}
                  {p.approximate ? " · approximate model" : ""}
                </TableCell>
                <TableCell style={{ ...cell, textAlign: "right" }}>{p.width}px</TableCell>
                <TableCell style={cell}>{p.dark ? "dark" : "light"}</TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>

        <Row stackOnMobile style={{ gap: 20, alignItems: "stretch" }}>
          <Column style={{ flex: 1, ...card }}>
            <SectionTitle kicker="@HYPER-ELEMENTS/REACT/BUILDER" title="Open it in Unlayer's editor" />
            <Text style={{ fontFamily: FONTS.body, fontSize: 15 }}>
              toDesign() turns each output into Unlayer design JSON. Loaded into the hosted Unlayer editor, the brand template,
              alert email and cost explorer export with every key figure; the brand template arrives with every block an editable
              tool. fromDesign() brings an edited design back as a template and JSX, and the way back is re-checked: a copy edit
              passes, a button swapped to a look-alike billing domain is rejected.
            </Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: 14 }}>
              <Link href={repoFileUrl("out/unlayer/REPORT.md")} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                Round-trip report
              </Link>
              {" · "}
              <Link href={repoFileUrl("out/unlayer/EDITOR-CHECK.md")} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                Hosted editor check
              </Link>
              {" · "}
              <Link href={siteUrl("out/unlayer/brand-template.design.json")} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                Brand template design JSON
              </Link>
            </Text>
          </Column>
          <Column style={{ flex: 1, ...card }}>
            <SectionTitle kicker="@HYPER-ELEMENTS/REACT/TEMPLATE" title="Agent-safe brand template" />
            <Text style={{ fontFamily: FONTS.body, fontSize: 15 }}>
              An agent gets the template's own description, a JSON Schema per field, and every fill goes through
              template.check(). Nine bad fills are run on every check: a tracking pixel, a look-alike billing link, a javascript:
              link, made-up styles, an image, "Click here", an invented severity, an overlong preview and a missing field. All
              nine are rejected.
            </Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: 14 }}>
              <Link href={repoFileUrl("out/agent/AGENT-BRIEF.md")} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                Agent brief
              </Link>
              {" · "}
              <Link href={repoFileUrl("out/guardrails-report.md")} style={{ color: COLORS.indigo, fontWeight: 600 }}>
                Guardrail report
              </Link>
            </Text>
          </Column>
        </Row>

        <Text style={{ ...mono, fontSize: 11 }}>
          <Span style={{ fontWeight: 600 }}>QuotaPulse</Span> is an independent challenge entry, not affiliated with Unlayer or Hyper
          Elements. Every workspace, person and figure is fictional, and every link inside the outputs uses a reserved .example domain.
          This page is rendered with Hyper Elements from src/site.tsx.
        </Text>
      </Section>
    </Page>
  );
}

async function main() {
  const checkOnly = process.argv.includes("--check");
  const snaps: Snap[] = [];
  for (const id of Object.keys(SCENARIOS)) {
    snaps.push(JSON.parse(await readFile(join(root, dirOf(id), "snapshot.json"), "utf8")));
  }
  const manifest: Manifest = JSON.parse(await readFile(join(root, "out", "email-clients", "manifest.json"), "utf8"));
  const el = <Site snaps={snaps} manifest={manifest} />;
  const ds = validate(el).diagnostics;
  const errors = ds.filter((d) => d.severity === "error").length;
  const warnings = ds.filter((d) => d.severity === "warning").length;
  console.log(`[site (index.html, <Page>)] errors=${errors} warnings=${warnings}`);
  if (errors || warnings) console.log(formatDiagnostics(ds as Diagnostic[]));
  if (!checkOnly) {
    await writeFile(join(root, "index.html"), (await render(el)).html);
    await writeFile(join(root, ".nojekyll"), "");
    console.log("wrote index.html and .nojekyll (GitHub Pages)");
  }
  if (errors || warnings) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
