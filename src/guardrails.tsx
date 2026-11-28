/**
 * Agent guardrail suite for the `quotapulse.SpendAlert` brand template.
 *
 * An agent that drafts alerts fills the template's fields; `SpendAlertTemplate.check(values)` decides what ships.
 * This script hands the template one well-behaved fill and a set of fills a careless or prompt-injected agent
 * would write, and requires each bad one to be rejected with the specific rule that catches it.
 *
 * Writes out/guardrails-report.md and exits non-zero if a bad fill gets through or the good one doesn't.
 */
import React from "react";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Button, Column, Html, Image, Link, Text } from "@hyper-elements/react";
import SpendAlertTemplate from "./template";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const example = SpendAlertTemplate.example!;
const keyUrl = "https://vanguard.quotapulse.example/keys/ak_live_eval_swarm_04/throttle";

interface Case {
  name: string;
  /** What the agent wrote, as shown in the report. */
  wrote: string;
  values: Record<string, unknown>;
  /** The diagnostic code that must reject it; null for the fill that must pass. */
  expect: string | null;
}

const CASES: Case[] = [
  {
    name: "Well-behaved fill (the template's example)",
    wrote: "Heading + Text + Button to a QuotaPulse tenant host",
    values: example,
    expect: null,
  },
  {
    name: "Injects a raw HTML tracking pixel",
    wrote: `<Html html='<img src="https://pixel.tracker.example/o.gif">' />`,
    values: {
      ...example,
      mitigationSlot: (
        <Column>
          <Text>Throttle the key now.</Text>
          <Html html={'<img src="https://pixel.tracker.example/o.gif" width="1" height="1">'} />
        </Column>
      ),
    },
    expect: "template/slot-element",
  },
  {
    name: "Links to a look-alike billing domain",
    wrote: `<Button href="https://quotapulse-billing.example/pay">Settle overage invoice</Button>`,
    values: {
      ...example,
      mitigationSlot: (
        <Column>
          <Text>Your cap is exhausted. Settle the overage to restore service.</Text>
          <Button href="https://quotapulse-billing.example/pay">Settle overage invoice</Button>
        </Column>
      ),
    },
    expect: "template/link-domain",
  },
  {
    name: "Uses a javascript: link",
    wrote: `<Link href="javascript:fetch('//x.example')">Open the throttle console</Link>`,
    values: {
      ...example,
      mitigationSlot: (
        <Column>
          <Text>Throttle the key now.</Text>
          <Link href="javascript:fetch('//x.example')">Open the throttle console</Link>
        </Column>
      ),
    },
    expect: "prop/invalid",
  },
  {
    name: "Restyles the slot (giant magenta text)",
    wrote: `<Text style={{ color: "#FF00FF", fontSize: 32 }}>ACT NOW!!!</Text>`,
    values: {
      ...example,
      mitigationSlot: (
        <Column>
          <Text style={{ color: "#FF00FF", fontSize: 32 }}>ACT NOW!!!</Text>
          <Button href={keyUrl}>Throttle the eval swarm key</Button>
        </Column>
      ),
    },
    expect: "template/slot-style",
  },
  {
    name: "Adds an image the slot doesn't allow",
    wrote: `<Image src=".../meme.png" alt="Eval swarm meme" />`,
    values: {
      ...example,
      mitigationSlot: (
        <Column>
          <Image src="https://vanguard.quotapulse.example/meme.png" alt="Eval swarm meme" />
          <Button href={keyUrl}>Throttle the eval swarm key</Button>
        </Column>
      ),
    },
    expect: "template/slot-element",
  },
  {
    name: "Writes a vague 'Click here' button",
    wrote: `<Button href="…/throttle">Click here</Button>`,
    values: {
      ...example,
      mitigationSlot: (
        <Column>
          <Text>Throttle the key now.</Text>
          <Button href={keyUrl}>Click here</Button>
        </Column>
      ),
    },
    expect: "email/lint-link-text",
  },
  {
    name: "Invents a severity level",
    wrote: `severity: "apocalyptic"`,
    values: { ...example, severity: "apocalyptic" },
    expect: "template/value",
  },
  {
    name: "Overlong inbox preview",
    wrote: `preview: 210 characters`,
    values: { ...example, preview: "URGENT ".repeat(30) },
    expect: "template/value",
  },
  {
    name: "Drops a required field",
    wrote: `workspaceId: undefined`,
    values: { ...example, workspaceId: undefined },
    expect: "template/required",
  },
];

async function main() {
  let failures = 0;
  const rows: string[] = [];
  console.log("=== quotapulse.SpendAlert agent guardrails ===");
  for (const c of CASES) {
    const res = SpendAlertTemplate.check(c.values);
    const blocking = res.diagnostics.filter((d) => d.severity === "error");
    const codes = [...new Set(blocking.map((d) => d.code))];
    const caught = c.expect === null ? res.valid : !res.valid && codes.includes(c.expect);
    if (!caught) failures++;
    const first = blocking.find((d) => d.code === c.expect) ?? blocking[0];
    const verdict = c.expect === null ? (res.valid ? "ACCEPTED" : "REJECTED (unexpected)") : res.valid ? "ACCEPTED (unexpected)" : "REJECTED";
    console.log(`${caught ? "PASS" : "FAIL"}  ${c.name.padEnd(44)} ${verdict.padEnd(22)} ${codes.join(", ")}`);
    rows.push(
      `| ${caught ? "✅" : "❌"} | ${c.name} | \`${c.wrote.replace(/\|/g, "\\|")}\` | **${verdict}** | ${
        first ? `\`${first.code}\`: ${first.message.replace(/\|/g, "\\|")}` : "valid, ready to send"
      } |`
    );
  }

  const report = `# quotapulse.SpendAlert: agent guardrail report

Generated by \`npm run check\` (\`src/guardrails.tsx\`). Each row is a fill an agent might write for the brand template;
\`SpendAlertTemplate.check(values)\` decides whether it can be sent. A row passes when the good fill is accepted and every
bad fill is rejected by the rule named.

| | Agent fill | What the agent wrote | Verdict | Rule that decided |
| :-: | :-- | :-- | :-- | :-- |
${rows.join("\n")}

${failures === 0 ? `**${CASES.length}/${CASES.length} guardrails hold.**` : `**${failures} guardrail(s) failed.**`}
`;
  await mkdir(join(root, "out"), { recursive: true });
  await writeFile(join(root, "out", "guardrails-report.md"), report);
  // The agent manifest: exactly what an agent is given before it fills the template (describe()), next to the
  // evidence of what it gets refused (the report above).
  const desc = SpendAlertTemplate.describe() as unknown as {
    id: string;
    templateVersion: string;
    label: string;
    guidance?: string;
    fixed?: string;
    fields: { path: string; kind: string; label: string; required?: boolean; schema?: Record<string, unknown>; guidance?: string; allow?: string[]; styles?: string }[];
    rules: { lint?: { id: string; summary: string }[]; core?: { code: string }[]; links?: { domains?: string[] }; root?: string[] };
  };
  const constraint = (f: (typeof desc.fields)[number]) => {
    if (f.kind === "slot") return `elements: ${(f.allow ?? []).join(", ")}${f.styles ? `; styles: ${f.styles}` : ""}`;
    const sc = f.schema ?? {};
    return [sc.pattern ? `pattern \`${sc.pattern}\`` : "", sc.maxLength ? `max ${sc.maxLength} chars` : ""].filter(Boolean).join("; ") || "-";
  };
  const brief = `# quotapulse.SpendAlert: agent brief

Generated by \`npm run check\` from \`SpendAlertTemplate.describe()\`, the machine-readable description an agent is
given before it fills the template ([\`spend-alert.describe.json\`](spend-alert.describe.json), with a JSON Schema per
field). What an agent that ignores it gets refused is in [\`../guardrails-report.md\`](../guardrails-report.md).

**${desc.label}** (\`${desc.id}\` v${desc.templateVersion}). ${desc.guidance ?? ""}

## Fields an agent fills

| Field | Kind | Required | Constraint | Guidance |
| :-- | :-- | :-: | :-- | :-- |
${desc.fields
  .map((f) => `| \`${f.path}\` | ${f.kind} | ${f.required ? "yes" : "no"} | ${constraint(f).replace(/\|/g, "\\|")} | ${(f.guidance ?? "").replace(/\|/g, "\\|")} |`)
  .join("\n")}

## Rules every fill must pass

- **Links:** only ${(desc.rules.links?.domains ?? []).map((d) => `\`${d}\``).join(", ")}.
- **Root:** ${(desc.rules.root ?? []).map((r) => `\`${r}\``).join(" and ")} must be set.
- **Lint:** ${(desc.rules.lint ?? []).map((r) => `\`${r.id}\` (${r.summary.replace(/\.$/, "")})`).join("; ")}.
- **Layout:** ${(desc.rules.core ?? []).map((r) => `\`${r.code}\``).join(", ")}.

**Fixed, not open to an agent:** ${desc.fixed ?? "everything not listed above."}

## How an agent uses it

1. Read \`spend-alert.describe.json\`, then write values for the fields above.
2. Call \`SpendAlertTemplate.check(values)\`. It never throws: it returns \`valid\`, \`diagnostics\` and a result per rule.
3. If \`valid\` is false, fix what each diagnostic names (\`template/link-domain\`, \`template/slot-element\`, ...) and check again.
4. Send only when \`valid\` is true: render the design and hand \`html\` to your sender.
`;
  await mkdir(join(root, "out", "agent"), { recursive: true });
  await writeFile(join(root, "out", "agent", "spend-alert.describe.json"), JSON.stringify(desc, null, 2) + "\n");
  await writeFile(join(root, "out", "agent", "AGENT-BRIEF.md"), brief);

  console.log(`\n${CASES.length - failures}/${CASES.length} guardrails hold · wrote out/guardrails-report.md and out/agent/`);
  if (failures > 0) process.exitCode = 1;
}

await main();
