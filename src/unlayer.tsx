/**
 * Unlayer editor round trip (`@hyper-elements/react/builder`).
 *
 * Each scenario's roots go to Unlayer's design JSON with toDesign(), the format the Unlayer editor loads
 * (`unlayer.loadDesign(json)`; `npm run unlayer:verify` loads them into the hosted editor), and come back with
 * fromDesign() as a template plus generated JSX. The brand template
 * goes across fully editable: every block is a native editor tool. The richer alert email, cost explorer and CFO
 * statement go across too; their layout cards become HTML blocks the editor can move but not edit, which the report
 * says per root.
 *
 * A design edited in the editor is re-checked on the way back: lint's transactional rules plus the brand template's
 * link domains. Two simulated editor sessions prove it: a copy edit passes, a button swapped to a look-alike billing
 * domain is rejected.
 */
import React from "react";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fromDesign, toDesign } from "@hyper-elements/react/builder";
import { render, validate, type Diagnostic } from "@hyper-elements/react";
import { lint } from "@hyper-elements/lint";
import { FINOPS_SNAPSHOT } from "./data";
import { alertCopy } from "./copy";
import QuotaThresholdAlertEmail from "./email";
import FinOpsUsagePortalPage from "./page";
import CfoFinOpsStatementDocument from "./document";
import SpendAlertTemplate, { LINK_DOMAINS } from "./template";

type Mode = "email" | "web" | "document";

const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const count = (ds: readonly Diagnostic[], sev: string) => ds.filter((d) => d.severity === sev).length;

/** Builder tools in a design, by type (`html` blocks can be moved but not edited). */
function tools(design: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object") return;
    const r = o as Record<string, unknown>;
    if (typeof r.type === "string" && r.values && typeof r.values === "object") out[r.type] = (out[r.type] ?? 0) + 1;
    for (const v of Object.values(r)) walk(v);
  };
  walk(design);
  return out;
}

/** Every block of `type` in a design, to edit as the editor would. */
function blocks(design: unknown, type: string): Record<string, any>[] {
  const out: Record<string, any>[] = [];
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object") return;
    const r = o as Record<string, any>;
    if (r.type === type && r.values) out.push(r);
    for (const v of Object.values(r)) walk(v);
  };
  walk(design);
  return out;
}

const hostAllowed = (host: string) =>
  LINK_DOMAINS.some((d) => (d.startsWith("*.") ? host.endsWith(d.slice(1)) : host === d));

/** Re-check a design that came back from the editor: lint's transactional rules and the brand's link domains. */
export async function recheck(element: React.ReactElement) {
  const v = validate(element, { plugins: [lint({ kind: "transactional" })] });
  const { html } = await render(element);
  const hrefs = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  const offDomain = [...new Set(hrefs.filter((h) => !hostAllowed(new URL(h).hostname)))];
  return {
    errors: count(v.diagnostics, "error"),
    warnings: count(v.diagnostics, "warning"),
    offDomain,
    ok: count(v.diagnostics, "error") === 0 && offDomain.length === 0,
    html,
  };
}

export async function unlayerRoundTrip(outDir?: string) {
  const s = FINOPS_SNAPSHOT;
  const c = alertCopy();
  const eom = usd0(s.mitigation.recommended.eomUsd);
  const roots: { id: string; label: string; el: React.ReactElement; mode: Mode; strict: boolean; mustKeep: string[] }[] = [
    {
      id: "brand-template",
      label: "Brand template (quotapulse.SpendAlert)",
      el: SpendAlertTemplate.design(SpendAlertTemplate.example),
      mode: "email",
      strict: true,
      mustKeep: [s.workspace.id, eom, usd0(s.mitigation.recommended.savingsUsd), c.primaryCta.label],
    },
    { id: "alert-email", label: "Alert email", el: <QuotaThresholdAlertEmail />, mode: "email", strict: true, mustKeep: [c.headline, eom, c.primaryCta.label] },
    { id: "cost-explorer", label: "Cost explorer page", el: <FinOpsUsagePortalPage />, mode: "web", strict: true, mustKeep: [c.headline, eom, c.primaryCta.label] },
    // Unlayer's editor has no page numbers yet: the statement's round trip keeps its content with notes, not errors.
    { id: "cfo-statement", label: "CFO statement", el: <CfoFinOpsStatementDocument />, mode: "document", strict: false, mustKeep: [s.workspace.id, eom] },
  ];

  const dir = outDir ? join(outDir, "unlayer") : null;
  if (dir) await mkdir(dir, { recursive: true });

  const results = [];
  for (const r of roots) {
    const exported = toDesign(r.el);
    const json = JSON.stringify(exported.design);
    const name = r.id.replace(/(^|-)(\w)/g, (_m: string, _d: string, ch: string) => ch.toUpperCase()) + "FromUnlayer";
    const back = fromDesign(JSON.parse(json), { displayMode: r.mode, name });
    const v = validate(back.element);
    const { html } = await render(back.element);
    const t = tools(exported.design);
    const html_ = t.html ?? 0;
    const total = Object.values(t).reduce((a, b) => a + b, 0);
    // "Kept" means: every key figure the original shows is still there after the round trip.
    const original = (await render(r.el)).html;
    const has = (h: string, x: string) => h.includes(x) || h.includes(x.replace(/&/g, "&amp;"));
    const checked = r.mustKeep.filter((x) => has(original, x));
    const missing = checked.filter((x) => !has(html, x));
    const rootName = (back.element.type as { displayName?: string; name?: string })?.displayName ?? (back.element.type as { name?: string })?.name;
    const res = {
      id: r.id,
      label: r.label,
      mode: r.mode,
      strict: r.strict,
      designBytes: json.length,
      tools: t,
      editableBlocks: total - html_,
      htmlBlocks: html_,
      notes: exported.report.map(String),
      roundTripErrors: count(v.diagnostics, "error"),
      roundTripWarnings: count(v.diagnostics, "warning"),
      checked,
      missing,
      cameBackAs: rootName,
      pass:
        count(v.diagnostics, "error") === 0 &&
        (!r.strict || count(v.diagnostics, "warning") === 0) &&
        missing.length === 0 &&
        rootName === { email: "Email", web: "Page", document: "Document" }[r.mode],
    };
    results.push(res);
    if (dir) {
      await writeFile(join(dir, `${r.id}.design.json`), json + "\n");
      await writeFile(join(dir, `${r.id}.roundtrip.tsx`), back.code);
    }
  }

  // Two simulated editor sessions on the brand template's design.
  const session = async (edit: (design: any) => void) => {
    const design = JSON.parse(JSON.stringify(toDesign(SpendAlertTemplate.design(SpendAlertTemplate.example)).design));
    edit(design);
    return recheck(fromDesign(design, { displayMode: "email" }).element);
  };
  const newHeading = "Eval swarm: action needed today";
  const copyEdit = await session((d) => {
    blocks(d, "heading")[0].values.text = newHeading;
  });
  const lookAlike = "https://quotapulse-billing.example/pay";
  const linkSwap = await session((d) => {
    blocks(d, "button")[0].values.href.values.href = lookAlike;
  });
  const sessions = [
    {
      name: "Copy edit: heading rewritten in the editor",
      expect: "accepted",
      ok: copyEdit.ok && copyEdit.html.includes(newHeading),
      detail: copyEdit.ok ? `accepted; the new heading "${newHeading}" is in the re-rendered email` : `unexpectedly rejected`,
    },
    {
      name: "Button link swapped to a look-alike billing domain",
      expect: "rejected",
      ok: !linkSwap.ok && linkSwap.offDomain.includes(lookAlike),
      detail: linkSwap.offDomain.length
        ? `rejected: ${linkSwap.offDomain.join(", ")} isn't one of ${LINK_DOMAINS.join(", ")}`
        : "unexpectedly accepted",
    },
  ];

  const pass = results.every((r) => r.pass) && sessions.every((x) => x.ok);
  if (dir) {
    const lines = [
      `# Unlayer editor round trip: ${s.scenarioLabel} (${s.scenarioId})`,
      "",
      "Generated by `npm run build` with `toDesign()` / `fromDesign()` from `@hyper-elements/react/builder`. Each",
      "`*.design.json` is Unlayer design JSON, the format the editor loads with `unlayer.loadDesign(json)`;",
      "`*.roundtrip.tsx` is the JSX `fromDesign()` writes back from it. Whether the hosted editor loads them is checked",
      "separately by `npm run unlayer:verify` ([EDITOR-CHECK.md](EDITOR-CHECK.md), breach scenario).",
      "",
      "| Root | Design | Editable blocks | HTML blocks (move only) | Back from the design | Key figures kept |",
      "| :-- | --: | --: | --: | :-- | :-- |",
      ...results.map(
        (r) =>
          `| [${r.label}](${r.id}.design.json) | ${(r.designBytes / 1024).toFixed(0)} KB | ${r.editableBlocks} | ${r.htmlBlocks} | ${r.roundTripErrors} errors, ${r.roundTripWarnings} warnings | ${r.missing.length ? `missing: ${r.missing.join(", ")}` : "yes"} |`
      ),
      "",
      "## Edited in the editor, re-checked on the way back",
      "",
      "A design that comes back from the editor is re-checked with lint's transactional rules and the brand template's",
      `link domains (${LINK_DOMAINS.join(", ")}).`,
      "",
      "| Simulated editor session | Expected | Result |",
      "| :-- | :-- | :-- |",
      ...sessions.map((x) => `| ${x.ok ? "✅" : "❌"} ${x.name} | ${x.expect} | ${x.detail} |`),
      "",
      "## What the builder said about each root",
      "",
      ...results.flatMap((r) => [`**${r.label}**`, "", ...r.notes.map((n) => `- ${n}`), ""]),
    ];
    await writeFile(join(dir, "REPORT.md"), lines.join("\n"));
  }
  return { results, sessions, pass };
}
