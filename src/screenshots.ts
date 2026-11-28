/**
 * Screenshots for the README (docs/screenshots/), drawn from what `npm run build` wrote:
 *
 * - canvas-card, email-preview, page-full, document-print: the four roots, breach scenario
 * - scenarios: the same kit rendered from all three scenario files, side by side
 * - email-clients-grid: every email client preview (light and dark, Windows / Mac / iPhone), drawn in Chromium
 * - hero-composite: the banner at the top of the README
 *
 * It also opens each email client preview, reads the findings it records (`#email-client-findings`: what the
 * client removed or changed) and rewrites out/email-clients/COMPATIBILITY.md with them.
 * Needs Google Chrome (Playwright's `chrome` channel) and network access for the previews' stand-in fonts.
 */
import { chromium, type BrowserContext } from "playwright";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeCompatibilityReport, type PreviewFindings, type PreviewManifest } from "./compat-report";
import { SCENARIOS, DEFAULT_SCENARIO } from "./scenarios";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");
const shotsDir = join(root, "docs", "screenshots");
const b64 = async (f: string) => (await readFile(f)).toString("base64");
const scenarioDir = (id: string) => (id === DEFAULT_SCENARIO ? outDir : join(outDir, "scenarios", id));

async function shoot(ctx: BrowserContext, file: string, width: number, path: string, clipHeight?: number) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`file://${file}`, { waitUntil: "networkidle" });
  await page.screenshot(clipHeight ? { path, clip: { x: 0, y: 0, width, height: clipHeight } } : { path, fullPage: true });
  await page.close();
}

/** Screenshot an HTML composite; height 0 sizes it to its content. */
async function compose(ctx: BrowserContext, html: string, width: number, height: number, path: string) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width, height: height || 1000 });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.screenshot(height ? { path } : { path, fullPage: true });
  await page.close();
}

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0B0F19; color: #F7F6F0; font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; overflow: hidden; }
  .badge { display: inline-block; background: #DC2626; color: #FFF; font-family: monospace; font-weight: 700; font-size: 12px;
           padding: 4px 10px; letter-spacing: 1.5px; margin-bottom: 8px; }
  h1 { font-size: 32px; font-weight: 900; letter-spacing: -0.5px; color: #FFF; }
  .sub { font-family: monospace; font-size: 13px; color: #94A3B8; }
  .label { font-family: monospace; font-size: 12px; font-weight: 700; letter-spacing: 1px; color: #F87171; }
  .label span { color: #94A3B8; font-weight: 400; }
`;

async function main() {
  await mkdir(shotsDir, { recursive: true });
  // Intermediate captures go to a temp folder, so docs/screenshots/ only ever holds the finished images.
  const work = await mkdtemp(join(tmpdir(), "quotapulse-shots-"));
  const browser = await chromium.launch({ channel: "chrome" });
  const ctx = await browser.newContext({ deviceScaleFactor: 2 });

  // 1. The four roots (breach scenario)
  await copyFile(join(outDir, "slack-finops-spike-card.png"), join(shotsDir, "canvas-card.png"));
  await shoot(ctx, join(outDir, "quota-threshold-email.html"), 680, join(shotsDir, "email-preview.png"));
  await shoot(ctx, join(outDir, "finops-usage-portal.html"), 1220, join(shotsDir, "page-full.png"));
  await shoot(ctx, join(outDir, "cfo-finops-statement.html"), 900, join(shotsDir, "document-print.png"));
  console.log("wrote docs/screenshots/{canvas-card,email-preview,page-full,document-print}.png");

  // 2. Three scenarios side by side: Slack card + top of the alert email, each from its own telemetry file
  const cols: string[] = [];
  for (const [id, sc] of Object.entries(SCENARIOS)) {
    const dir = scenarioDir(id);
    const emailTop = join(work, `email-top-${id}.png`);
    await shoot(ctx, join(dir, "quota-threshold-email.html"), 680, emailTop, 1060);
    const snap = JSON.parse(await readFile(join(dir, "snapshot.json"), "utf8"));
    cols.push(`<div class="col">
      <div class="label">${sc.label.toUpperCase()} <span>· src/scenarios/${id}.ts · ${snap.severity}</span></div>
      <img class="card" src="data:image/png;base64,${await b64(join(dir, "slack-finops-spike-card.png"))}" />
      <img class="email" src="data:image/png;base64,${await b64(emailTop)}" />
    </div>`);
  }
  await compose(
    ctx,
    `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${BASE_CSS}
      body { width: 1800px; height: 1300px; padding: 32px 40px; }
      .head { border-bottom: 2px solid #DC2626; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; }
      .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
      .col { display: flex; flex-direction: column; gap: 12px; }
      .card { width: 100%; border: 2px solid #334155; }
      .email { width: 100%; height: 760px; object-fit: cover; object-position: top; border: 2px solid #334155; background: #F7F6F0; }
    </style></head><body>
      <div class="head"><div><div class="badge">// ONE TEMPLATE · THREE TELEMETRY FILES</div>
      <h1>Severity drives every root: colors, copy, calls to action and the remediation plan</h1></div>
      <div class="sub">npm run build -- --scenario=&lt;id&gt;</div></div>
      <div class="grid">${cols.join("")}</div>
    </body></html>`,
    1800,
    1300,
    join(shotsDir, "scenarios.png")
  );
  console.log("wrote docs/screenshots/scenarios.png");

  // 2b. A GIF that cycles the three scenarios' Slack cards: ffmpeg, else ImageMagick, else skipped with a note.
  const frames = Object.keys(SCENARIOS).map((id) => join(scenarioDir(id), "slack-finops-spike-card.png"));
  const gifPath = join(shotsDir, "scenarios.gif");
  const list = join(work, "frames.txt");
  await writeFile(list, [...frames.flatMap((f) => [`file '${f}'`, "duration 2.6"]), `file '${frames[frames.length - 1]}'`].join("\n") + "\n");
  const attempts: [string, string[]][] = [
    ["ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf",
      "fps=8,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
      "-loop", "0", gifPath]],
    ["magick", [...frames, "-resize", "960x", "-set", "delay", "260", "-loop", "0", "-colors", "128", "-layers", "Optimize", gifPath]],
  ];
  const made = attempts.find(([cmd, args]) => spawnSync(cmd, args, { stdio: "ignore" }).status === 0);
  console.log(made ? `wrote docs/screenshots/scenarios.gif (${made[0]})` : "skipped docs/screenshots/scenarios.gif (needs ffmpeg or ImageMagick)");

  // 3. Every email client preview, drawn in Chromium; collect each preview's findings
  const manifest: PreviewManifest = JSON.parse(await readFile(join(outDir, "email-clients", "manifest.json"), "utf8"));
  const findings: Record<string, PreviewFindings> = {};
  const tiles: string[] = [];
  const SCALE = 0.42;
  const TILE_H = 1180;
  for (const p of manifest.previews) {
    const page = await ctx.newPage();
    await page.setViewportSize({ width: Math.max(900, p.width + 60), height: 1600 });
    await page.goto(`file://${join(outDir, "email-clients", p.filename)}`);
    await page.waitForSelector("html[data-email-client-ready]", { timeout: 60_000 });
    const f = JSON.parse((await page.$eval("#email-client-findings", (e) => e.textContent)) ?? "{}");
    findings[p.id] = {
      status: f.ready ?? (await page.getAttribute("html", "data-email-client-ready")) ?? "unknown",
      removed: f.removed ?? [],
      missing: f.missing ?? [],
      diagnostics: f.diagnostics ?? [],
    };
    const frame = await page.$("iframe");
    const box = await frame!.boundingBox();
    const shot = join(work, `client-${p.id}.png`);
    await page.screenshot({ path: shot, clip: { x: box!.x, y: box!.y, width: box!.width, height: Math.min(TILE_H, box!.height) } });
    await page.close();
    tiles.push(`<div class="tile" style="width:${Math.round(p.width * SCALE)}px">
      <div class="tl">${p.id}<span>${p.width}px${p.approximate ? " · approx." : ""}</span></div>
      <img src="data:image/png;base64,${await b64(shot)}" style="width:${Math.round(p.width * SCALE)}px" />
    </div>`);
    console.log(`  drew ${p.id}: ${findings[p.id].status}, ${findings[p.id].removed.length} change(s)`);
  }
  await compose(
    ctx,
    `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${BASE_CSS}
      body { width: 2400px; padding: 32px 40px 40px; overflow: visible; }
      .head { border-bottom: 2px solid #DC2626; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
      .wall { display: flex; flex-wrap: wrap; gap: 18px 14px; align-items: flex-start; }
      .tile { display: flex; flex-direction: column; gap: 6px; }
      .tl { font-family: monospace; font-size: 12px; font-weight: 700; color: #F7F6F0; display: flex; flex-direction: column; gap: 2px; white-space: nowrap; }
      .tl span { color: #94A3B8; font-weight: 400; font-size: 11px; }
      .tile img { height: ${Math.round(TILE_H * SCALE)}px; object-fit: cover; object-position: top; border: 1px solid #334155; background: #FFF; }
    </style></head><body>
      <div class="head"><div><div class="badge">// @hyper-elements/email-clients · renderInEmailClients()</div>
      <h1>The breach alert in ${manifest.previews.length} email client renderings, light and dark</h1></div>
      <div class="sub">checked against ${manifest.checkedClients.length} clients · ${manifest.diagnostics.filter((d) => d.severity === "error" || d.severity === "warning").length} errors/warnings · out/email-clients/COMPATIBILITY.md</div></div>
      <div class="wall">${tiles.join("")}</div>
    </body></html>`,
    2400,
    0,
    join(shotsDir, "email-clients-grid.png")
  );
  await writeFile(join(outDir, "email-clients", "findings.json"), JSON.stringify(findings, null, 2) + "\n");
  await writeCompatibilityReport(join(outDir, "email-clients"), manifest, findings);
  console.log("wrote docs/screenshots/email-clients-grid.png and out/email-clients/COMPATIBILITY.md (with findings)");

  // 4. Hero composite
  const guardrails = await readFile(join(outDir, "guardrails-report.md"), "utf8");
  const held = guardrails.match(/\*\*(\d+\/\d+) guardrails hold/)?.[1] ?? "";
  await compose(
    ctx,
    `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${BASE_CSS}
      body { width: 1600px; height: 980px; padding: 36px 44px; display: flex; flex-direction: column; justify-content: space-between; }
      .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #DC2626; padding-bottom: 16px; }
      .sub { text-align: right; line-height: 1.6; }
      .grid { display: grid; grid-template-columns: 1.25fr 0.9fr 0.85fr; gap: 24px; height: 770px; padding-top: 20px; }
      .colm { display: flex; flex-direction: column; gap: 16px; height: 100%; }
      .panel { background: #141B2D; border: 2px solid #334155; padding: 12px; display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
      .panel-label { display: flex; justify-content: space-between; font-family: monospace; font-size: 11px; font-weight: 700; color: #F87171;
                     letter-spacing: 1px; border-bottom: 1px solid #334155; padding-bottom: 6px; }
      .panel-label span { color: #94A3B8; }
      .img-wrap { width: 100%; height: 100%; overflow: hidden; background: #F7F6F0; border: 1px solid #0B0F19; }
      .img-wrap img { width: 100%; display: block; }
    </style></head><body>
      <div class="header">
        <div><div class="badge">// QUOTAPULSE · HYPER ELEMENTS CLOUD & AI FINOPS KIT</div>
        <h1>One Telemetry File → Alert Email, Cost Portal, CFO PDF, Slack Card & Agent-Safe Template</h1></div>
        <div class="sub">0 ERRORS · 0 WARNINGS · 3 SCENARIOS<br/>${manifest.previews.length} CLIENT PREVIEWS · ${manifest.checkedClients.length} CLIENTS CHECKED<br/>${held} AGENT GUARDRAILS HOLD</div>
      </div>
      <div class="grid">
        <div class="colm">
          <div class="panel" style="height: 315px;">
            <div class="panel-label">01 // &lt;Canvas&gt; 1200x630 Slack card <span>renderImage()</span></div>
            <div class="img-wrap" style="background:#0B0F19;"><img src="data:image/png;base64,${await b64(join(shotsDir, "canvas-card.png"))}" /></div>
          </div>
          <div class="panel" style="flex: 1;">
            <div class="panel-label">02 // &lt;Page&gt; 1140px cost explorer <span>render() + &lt;Svg&gt;</span></div>
            <div class="img-wrap"><img src="data:image/png;base64,${await b64(join(shotsDir, "page-full.png"))}" /></div>
          </div>
        </div>
        <div class="colm"><div class="panel" style="height: 100%;">
          <div class="panel-label">03 // &lt;Email&gt; 600px alert <span>renderInEmailClients()</span></div>
          <div class="img-wrap"><img src="data:image/png;base64,${await b64(join(shotsDir, "email-preview.png"))}" /></div>
        </div></div>
        <div class="colm"><div class="panel" style="height: 100%;">
          <div class="panel-label">04 // &lt;Document&gt; 2-page A4 CFO PDF <span>renderPdf()</span></div>
          <div class="img-wrap"><img src="data:image/png;base64,${await b64(join(shotsDir, "document-print.png"))}" /></div>
        </div></div>
      </div>
    </body></html>`,
    1600,
    980,
    join(shotsDir, "hero-composite.png")
  );
  console.log("wrote docs/screenshots/hero-composite.png");

  await browser.close();
  await rm(work, { recursive: true, force: true });
}

await main();
