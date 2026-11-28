import React from "react";
import { formatDiagnostics, outline, validate, type Diagnostic } from "@hyper-elements/react";
import { EMAIL_CLIENTS, emailClients, type EmailClient } from "@hyper-elements/email-clients";
import { FINOPS_SNAPSHOT } from "./data";

import QuotaThresholdAlertEmail from "./email";
import FinOpsUsagePortalPage from "./page";
import CfoFinOpsStatementDocument from "./document";
import SlackFinOpsSpikeCanvas from "./canvas";
import SpendAlertTemplate from "./template";

const counts = (ds: readonly Diagnostic[]) => ({
  errors: ds.filter((d) => d.severity === "error").length,
  warnings: ds.filter((d) => d.severity === "warning").length,
  notes: ds.filter((d) => d.severity !== "error" && d.severity !== "warning").length,
});

async function main() {
  const s = FINOPS_SNAPSHOT;
  const plugin = await emailClients({ clients: Object.keys(EMAIL_CLIENTS) as EmailClient[] });
  console.log(`=== QUOTAPULSE CHECK · scenario "${s.scenarioId}" · severity ${s.severity.toUpperCase()} ===`);
  const r = s.reconciliation;
  console.log(
    `Ledgers tie out: daily ${r.dailyLedgerUsd.toFixed(2)} = cost centers ${r.costCenterLedgerUsd.toFixed(2)} = ` +
      `API keys ${r.apiKeyLedgerUsd.toFixed(2)} = meters ${r.meterLedgerUsd.toFixed(2)}`
  );
  let totalErrors = 0;
  let totalWarnings = 0;

  const targets = [
    {
      label: `Email (QuotaThresholdAlertEmail + email-clients plugin, ${Object.keys(EMAIL_CLIENTS).length} clients)`,
      el: <QuotaThresholdAlertEmail />,
      opts: { plugins: [plugin] },
    },
    {
      label: "Page (FinOpsUsagePortalPage)",
      el: <FinOpsUsagePortalPage />,
      opts: undefined,
    },
    {
      label: "Document (CfoFinOpsStatementDocument)",
      el: <CfoFinOpsStatementDocument />,
      opts: undefined,
    },
    {
      label: "Canvas (SlackFinOpsSpikeCanvas)",
      el: <SlackFinOpsSpikeCanvas />,
      opts: undefined,
    },
  ];
  const results = targets.map((t) => ({ label: t.label, res: validate(t.el, t.opts) }));
  // The brand template is checked by its own rules (fields, slot, link domains, required lint rules).
  results.push({
    label: "Brand Template (quotapulse.SpendAlert.check(example))",
    res: SpendAlertTemplate.check(SpendAlertTemplate.example),
  });

  for (const t of results) {
    const res = t.res;
    const c = counts(res.diagnostics);
    totalErrors += c.errors;
    totalWarnings += c.warnings;
    console.log(`[${t.label}] errors=${c.errors} warnings=${c.warnings} notes=${c.notes}`);
    const formatted = formatDiagnostics(res.diagnostics as Diagnostic[]);
    if (formatted && (c.errors > 0 || c.warnings > 0)) {
      console.log(formatted);
    }
  }

  console.log("\n--- Structural Outline (Email Root) ---");
  console.log(outline(<QuotaThresholdAlertEmail />).split("\n").slice(0, 12).join("\n") + "\n...");

  console.log(`\n=== SUMMARY: ${totalErrors} errors, ${totalWarnings} warnings ===`);
  if (totalErrors > 0 || totalWarnings > 0) {
    process.exitCode = 1;
  }
}

await main();
