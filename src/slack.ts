/**
 * Slack incoming-webhook payload (Block Kit) for a scenario: the same figures and calls to action as the other roots,
 * with the rendered Canvas card as its image (served from GitHub Pages, since Slack needs a public https URL).
 * `npm run slack` posts it to SLACK_WEBHOOK_URL, or prints it when that's unset.
 */
import { formatDuration, type FinOpsSnapshot } from "./data";
import { alertCopy } from "./copy";
import { siteUrl } from "./site-config";

const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
/** Slack's mrkdwn needs &, < and > escaped. */
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plain = (text: string, max: number) => ({ type: "plain_text" as const, text: text.slice(0, max), emoji: true });
const mrkdwn = (text: string) => ({ type: "mrkdwn" as const, text });

export function slackPayload(s: FinOpsSnapshot, cardPath: string) {
  const c = alertCopy(s);
  const m = s.metrics;
  const mit = s.mitigation;
  const icon = { critical: ":rotating_light:", warning: ":warning:", nominal: ":white_check_mark:" }[s.severity];
  const over = m.projectedOverageUsd > 0;
  return {
    text: c.subject,
    blocks: [
      { type: "header", text: plain(`${icon} ${c.severityLabel}: ${s.workspace.id}`, 150) },
      { type: "section", text: mrkdwn(`*${esc(c.headline)}*\n${esc(c.kicker)}`) },
      {
        type: "section",
        fields: [
          mrkdwn(`*Net spend (day ${s.workspace.currentDay}/${s.workspace.totalDaysInCycle})*\n${usd0(m.currentNetSpendUsd)} of ${usd0(s.workspace.monthlyCapUsd)}`),
          mrkdwn(`*72h velocity*\n${usd0(m.trailingDailyVelocityUsd)}/day (${m.velocityMultiplier}x baseline)`),
          mrkdwn(`*Forecast, no action*\n${usd0(m.projectedEndOfMonthUsd)} (${m.projectedUtilizationPct}% of cap)${over ? " :red_circle:" : ""}`),
          mrkdwn(`*With ${esc(mit.recommended.label)}*\n${usd0(mit.recommended.eomUsd)} (${mit.recommended.capPct}% of cap)`),
          mrkdwn(`*${s.offendingKey ? "Offending key" : "Batch candidate"}*\n\`${s.mitigation.focusKey.keyId}\``),
          mrkdwn(`*Cap exhausts*\n${m.hoursUntilExhaustion === null ? "not projected this cycle" : `in ${formatDuration(m.hoursUntilExhaustion).toLowerCase()} (${m.exhaustionUtcLabel})`}`),
        ],
      },
      {
        type: "image",
        image_url: siteUrl(cardPath),
        alt_text: `QuotaPulse ${c.severityLabel.toLowerCase()} card for ${s.workspace.id}: ${m.utilizationPct}% of cap used`,
      },
      { type: "context", elements: [mrkdwn(`${s.alertId} · ${esc(mit.recommendedAction)}`)] },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: plain(c.primaryCta.label, 75),
            url: c.primaryCta.href,
            ...(s.severity === "critical" ? { style: "danger" } : { style: "primary" }),
          },
          { type: "button", text: plain(c.secondaryCta.label, 75), url: c.secondaryCta.href },
        ],
      },
    ],
  };
}

export type SlackPayload = ReturnType<typeof slackPayload>;

/** Slack Block Kit limits, checked before a payload is written (problems, one line each). */
export function checkSlackPayload(p: SlackPayload): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, what: string) => ok || problems.push(what);
  need(p.text.length > 0 && p.text.length <= 3000, "fallback text must be 1-3000 characters");
  need(p.blocks.length <= 50, "at most 50 blocks");
  for (const b of p.blocks as Record<string, any>[]) {
    if (b.type === "header") need(b.text.text.length <= 150, "header text over 150 characters");
    if (b.type === "section") {
      if (b.text) need(b.text.text.length <= 3000, "section text over 3000 characters");
      if (b.fields) {
        need(b.fields.length <= 10, "more than 10 section fields");
        for (const f of b.fields) need(f.text.length <= 2000, "section field over 2000 characters");
      }
    }
    if (b.type === "image") {
      need(/^https:\/\//.test(b.image_url) && b.image_url.length <= 3000, "image_url must be https and at most 3000 characters");
      need(b.alt_text.length > 0 && b.alt_text.length <= 2000, "image alt_text must be 1-2000 characters");
    }
    if (b.type === "context") need(b.elements.length <= 10, "more than 10 context elements");
    if (b.type === "actions") {
      need(b.elements.length <= 25, "more than 25 actions");
      for (const e of b.elements) {
        need(e.text.text.length <= 75, `button text over 75 characters: ${e.text.text}`);
        need(/^https?:\/\//.test(e.url) && e.url.length <= 3000, "button url must be http(s), at most 3000 characters");
      }
    }
  }
  return problems;
}
