/**
 * Post a scenario's Slack payload to an incoming webhook.
 *
 *   npm run slack                                   # dry run: prints out/slack-payload.json
 *   SLACK_WEBHOOK_URL=https://hooks.slack.com/... npm run slack -- --scenario=warning
 *
 * Reads the payload `npm run build` wrote; nothing is sent unless SLACK_WEBHOOK_URL is set.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_SCENARIO, selectedScenarioId } from "./scenarios";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const id = selectedScenarioId();
const file = join(root, "out", ...(id === DEFAULT_SCENARIO ? [] : ["scenarios", id]), "slack-payload.json");
const payload = await readFile(file, "utf8");
const webhook = process.env.SLACK_WEBHOOK_URL;

if (!webhook) {
  console.log(payload);
  console.log(`Dry run: set SLACK_WEBHOOK_URL to post this payload (${file.replace(root + "/", "")}).`);
} else {
  if (!/^https:\/\/hooks\.slack\.com\//.test(webhook)) {
    console.error("SLACK_WEBHOOK_URL must be a Slack incoming webhook (https://hooks.slack.com/...).");
    process.exit(1);
  }
  const res = await fetch(webhook, { method: "POST", headers: { "content-type": "application/json" }, body: payload });
  const body = await res.text();
  console.log(`Slack answered ${res.status}: ${body}`);
  if (!res.ok) process.exitCode = 1;
}
