import React from "react";
import { formatDiagnostics, outline, validate, type Diagnostic } from "@hyper-elements/react";
import { emailClients } from "@hyper-elements/email-clients";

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
  const plugin = await emailClients();
  let totalErrors = 0;
  let totalWarnings = 0;

  const targets = [
    {
      label: "Email (QuotaThresholdAlertEmail + email-clients plugin)",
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
    {
      label: "Brand Template (quotapulse.SpendAlert example)",
      el: <SpendAlertTemplate {...SpendAlertTemplate.example!} />,
      opts: undefined,
    },
  ];

  for (const t of targets) {
    const res = validate(t.el, t.opts);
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
  console.log(outline(<QuotaThresholdAlertEmail />).split("\n").slice(0, 18).join("\n") + "\n...");

  console.log(`\n=== SUMMARY: ${totalErrors} errors, ${totalWarnings} warnings ===`);
  if (totalErrors > 0 || totalWarnings > 0) {
    process.exitCode = 1;
  }
}

await main();
