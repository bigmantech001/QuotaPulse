import React from "react";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ElementsError,
  formatDiagnostics,
  outline,
  render,
  validate,
  type Diagnostic,
} from "@hyper-elements/react";
import { renderPdf } from "@hyper-elements/react/pdf";
import { renderImage } from "@hyper-elements/react/image";
import {
  EMAIL_CLIENTS,
  PREVIEW_CLIENTS,
  emailClients,
  renderInEmailClients,
  type EmailClient,
} from "@hyper-elements/email-clients";

import QuotaThresholdAlertEmail from "./email";
import FinOpsUsagePortalPage from "./page";
import CfoFinOpsStatementDocument from "./document";
import SlackFinOpsSpikeCanvas from "./canvas";
import SpendAlertTemplate from "./template";
import { FINOPS_SNAPSHOT } from "./data";
import { DEFAULT_SCENARIO } from "./scenarios";
import { alertCopy } from "./copy";
import { readFindings, writeCompatibilityReport, type PreviewManifest } from "./compat-report";
import { checkSlackPayload, slackPayload } from "./slack";
import { unlayerRoundTrip } from "./unlayer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scenarioId = FINOPS_SNAPSHOT.scenarioId;
const isDefault = scenarioId === DEFAULT_SCENARIO;
// The default (breach) scenario renders into out/; the others into out/scenarios/<id>/.
const outDir = isDefault ? join(root, "out") : join(root, "out", "scenarios", scenarioId);
const rel = (f: string) => (isDefault ? `out/${f}` : `out/scenarios/${scenarioId}/${f}`);
/** Every email client the checks know (26), not only the default 11. */
const ALL_CLIENTS = Object.keys(EMAIL_CLIENTS) as EmailClient[];

const fontFile = (name: string) => readFile(join(root, "assets", "fonts", name));

async function loadFonts() {
  return [
    { family: "Archivo", src: await fontFile("Archivo-500.woff"), weight: 500 },
    { family: "Archivo", src: await fontFile("Archivo-700.woff"), weight: 700 },
    { family: "Archivo", src: await fontFile("Archivo-900.woff"), weight: 900 },
    { family: "Inter", src: await fontFile("Inter-Regular.woff"), weight: 400 },
    { family: "Inter", src: await fontFile("Inter-Medium.woff"), weight: 500 },
    { family: "Inter", src: await fontFile("Inter-SemiBold.woff"), weight: 600 },
    { family: "Inter", src: await fontFile("Inter-Bold.woff"), weight: 700 },
    { family: "JetBrains Mono", src: await fontFile("JetBrainsMono-Regular.woff"), weight: 400 },
    { family: "JetBrains Mono", src: await fontFile("JetBrainsMono-SemiBold.woff"), weight: 600 },
  ];
}

const counts = (ds: readonly Diagnostic[]) => ({
  errors: ds.filter((d) => d.severity === "error").length,
  warnings: ds.filter((d) => d.severity === "warning").length,
  notes: ds.filter((d) => d.severity !== "error" && d.severity !== "warning").length,
});

let totalErrors = 0;
let totalWarnings = 0;

const report = (label: string, ds: readonly Diagnostic[]) => {
  const c = counts(ds);
  totalErrors += c.errors;
  totalWarnings += c.warnings;
  console.log(`\n[${label}] errors=${c.errors} warnings=${c.warnings} notes=${c.notes}`);
  if (c.errors > 0 || c.warnings > 0) {
    const text = formatDiagnostics(ds as Diagnostic[]);
    if (text) console.log(text);
  }
};

async function step<T>(label: string, fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ElementsError) {
      report(`${label} FAILED`, e.diagnostics);
      return null;
    }
    throw e;
  }
}

async function main() {
  await mkdir(isDefault ? join(outDir, "email-clients") : outDir, { recursive: true });
  console.log(`=== QUOTAPULSE BUILD · scenario "${scenarioId}" (${FINOPS_SNAPSHOT.severity}) -> ${rel("")} ===`);
  const fonts = await loadFonts();
  const plugin = await emailClients({ clients: ALL_CLIENTS });

  const email = <QuotaThresholdAlertEmail />;
  const page = <FinOpsUsagePortalPage />;
  const doc = <CfoFinOpsStatementDocument />;
  const canvas = <SlackFinOpsSpikeCanvas />;
  const brandTemplateEl = <SpendAlertTemplate {...SpendAlertTemplate.example!} />;

  // ——— 1. Validate all 4 roots + brand template ———
  report("validate email (with email-clients)", validate(email, { plugins: [plugin] }).diagnostics);
  report("validate page", validate(page).diagnostics);
  report("validate document", validate(doc).diagnostics);
  report("validate canvas", validate(canvas).diagnostics);
  // The template's own check: its fields, slot rules, link domains and required lint rules.
  report("check brand template (quotapulse.SpendAlert)", SpendAlertTemplate.check(SpendAlertTemplate.example).diagnostics);

  // ——— Computed snapshot, for agents and the README ———
  const { url: _url, ...snapshotJson } = FINOPS_SNAPSHOT;
  await writeFile(
    join(outDir, "snapshot.json"),
    JSON.stringify({ ...snapshotJson, copy: alertCopy() }, null, 2) + "\n"
  );

  // ——— 2. Save text outlines for AI agent inspection ———
  await writeFile(join(outDir, "quota-threshold-email.outline.txt"), outline(email));
  await writeFile(join(outDir, "finops-usage-portal.outline.txt"), outline(page));

  // ——— 3. Render Email → HTML + plain text ———
  const emailOut = await step("render email", () => render(email, { plugins: [plugin] }));
  if (emailOut) {
    report("render email", emailOut.diagnostics);
    await writeFile(join(outDir, "quota-threshold-email.html"), emailOut.html);
    await writeFile(join(outDir, "quota-threshold-email.txt"), emailOut.text ?? "");
    console.log(`wrote ${rel("")}quota-threshold-email.html (${emailOut.html.length} bytes)`);
  }

  // ——— 4. Render Brand Template → HTML ———
  const tplOut = await step("render brand template", () => render(brandTemplateEl));
  if (tplOut) {
    report("render brand template", tplOut.diagnostics);
    await writeFile(join(outDir, "brand-template-alert.html"), tplOut.html);
    console.log(`wrote ${rel("")}brand-template-alert.html (${tplOut.html.length} bytes)`);
  }

  // ——— 5. Render Page → Responsive Web HTML ———
  const pageOut = await step("render page", () => render(page));
  if (pageOut) {
    report("render page", pageOut.diagnostics);
    await writeFile(join(outDir, "finops-usage-portal.html"), pageOut.html);
    await writeFile(join(outDir, "finops-usage-portal.txt"), pageOut.text ?? "");
    console.log(`wrote ${rel("")}finops-usage-portal.html (${pageOut.html.length} bytes)`);
  }

  // ——— 6. Render Document → Print HTML + 2-Page A4 PDF ———
  const docOut = await step("render document (print html)", () => render(doc));
  if (docOut) {
    report("render document (print html)", docOut.diagnostics);
    await writeFile(join(outDir, "cfo-finops-statement.html"), docOut.html);
    console.log(`wrote ${rel("")}cfo-finops-statement.html (${docOut.html.length} bytes)`);
  }
  const pdfOut = await step("renderPdf document", () => renderPdf(doc, { fonts }));
  if (pdfOut) {
    report("renderPdf document", pdfOut.diagnostics);
    await writeFile(join(outDir, "cfo-finops-statement.pdf"), pdfOut.pdf);
    console.log(`wrote ${rel("")}cfo-finops-statement.pdf (${pdfOut.pdf.length} bytes)`);
  }

  // ——— 7. Render Canvas → PNG + SVG ———
  const pngOut = await step("renderImage canvas (png)", () =>
    renderImage(canvas, { fonts, format: "png" })
  );
  if (pngOut) {
    report("renderImage canvas (png)", pngOut.diagnostics);
    await writeFile(join(outDir, "slack-finops-spike-card.png"), pngOut.image);
    console.log(
      `wrote ${rel("")}slack-finops-spike-card.png (${pngOut.width}x${pngOut.height}, ${pngOut.image.length} bytes)`
    );
  }
  const svgOut = await step("renderImage canvas (svg)", () =>
    renderImage(canvas, { fonts, format: "svg" })
  );
  if (svgOut) {
    report("renderImage canvas (svg)", svgOut.diagnostics);
    await writeFile(join(outDir, "slack-finops-spike-card.svg"), svgOut.image);
    console.log(`wrote ${rel("")}slack-finops-spike-card.svg (${svgOut.image.length} bytes)`);
  }

  // ——— 8. Every email client preview the models can draw, light and dark (default scenario only: ~700 KB each) ———
  if (isDefault) {
    const previews = await step("renderInEmailClients", () =>
      renderInEmailClients(email, { plugins: [plugin], emailClients: [...PREVIEW_CLIENTS], dark: true })
    );
    if (previews) {
      report("email-client previews", previews.diagnostics);
      for (const p of previews.previews) {
        await writeFile(join(outDir, "email-clients", p.filename), p.html);
      }
      console.log(`wrote ${previews.previews.length} previews to ${rel("email-clients/")}`);
      const manifest: PreviewManifest = {
        checkedClients: ALL_CLIENTS.map((id) => ({ id, name: EMAIL_CLIENTS[id].name })),
        previews: previews.previews.map(({ html: _html, ...meta }) => meta),
        skipped: previews.skipped,
        diagnostics: previews.diagnostics.map((d) => ({
          code: d.code,
          severity: d.severity,
          message: d.message,
          path: (d as { path?: unknown }).path,
          clients: (d as { clients?: string[] }).clients,
          fix: (d as { fix?: string }).fix,
        })),
      };
      await writeFile(join(outDir, "email-clients", "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
      // Keeps the browser findings from the last `npm run screenshots` (findings.json), so a rebuild doesn't drop them.
      await writeCompatibilityReport(join(outDir, "email-clients"), manifest, await readFindings(join(outDir, "email-clients")));
      console.log("wrote " + rel("email-clients/COMPATIBILITY.md"));
    }
  }

  // ——— 9. Slack incoming-webhook payload (Block Kit), its image served from GitHub Pages ———
  const payload = slackPayload(FINOPS_SNAPSHOT, rel("slack-finops-spike-card.png"));
  const slackProblems = checkSlackPayload(payload);
  totalErrors += slackProblems.length;
  console.log(`\n[slack payload] errors=${slackProblems.length}${slackProblems.length ? "\n  " + slackProblems.join("\n  ") : ""}`);
  await writeFile(join(outDir, "slack-payload.json"), JSON.stringify(payload, null, 2) + "\n");
  console.log(`wrote ${rel("slack-payload.json")}`);

  // ——— 10. Unlayer editor round trip: toDesign() -> design JSON -> fromDesign(), plus two editor sessions ———
  const unlayer = await unlayerRoundTrip(outDir);
  const unlayerFailed = unlayer.results.filter((r) => !r.pass).length + unlayer.sessions.filter((x) => !x.ok).length;
  totalErrors += unlayerFailed;
  console.log(
    `\n[unlayer round trip] ${unlayer.results.map((r) => `${r.id} ${r.pass ? "ok" : "FAILED"}`).join(" · ")} · editor sessions ${unlayer.sessions.filter((x) => x.ok).length}/${unlayer.sessions.length}`
  );
  console.log(`wrote ${rel("unlayer/")} (design JSON, round-trip JSX, REPORT.md)`);

  console.log(`\n=== QUOTAPULSE BUILD COMPLETE (${scenarioId}): ${totalErrors} errors, ${totalWarnings} warnings ===`);
  if (totalErrors > 0) process.exitCode = 1;
}

await main();
