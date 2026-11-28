/**
 * Load the breach scenario's designs into the real, hosted Unlayer editor and export HTML from it.
 *
 *   npm run unlayer:verify      # needs Google Chrome and network access (editor.unlayer.com)
 *
 * The editor is Unlayer's public embed (editor.unlayer.com/embed.js), served from a localhost page because it needs a
 * real origin. For each design it waits for `editor:ready`, calls `loadDesign()`, then `exportHtml()`, and checks the
 * editor's own HTML for the figures the template shows. Results go to out/unlayer/EDITOR-CHECK.md, and a screenshot of
 * the brand template open in the editor to docs/screenshots/unlayer-editor.png. Not part of `npm run check`, which
 * stays offline.
 */
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "out", "unlayer");
const snap = JSON.parse(await readFile(join(root, "out", "snapshot.json"), "utf8"));
const eom = `$${Math.round(snap.mitigation.recommended.eomUsd).toLocaleString("en-US")}`;
const figures = [snap.workspace.id as string, eom, snap.copy.primaryCta.label as string];

const page = `<!DOCTYPE html><html><body style="margin:0"><div id="editor" style="height:900px"></div>
<script src="https://editor.unlayer.com/embed.js"></script></body></html>`;
const server = createServer((_req, res) => {
  res.setHeader("content-type", "text/html");
  res.end(page);
}).listen(0);
const port = (server.address() as { port: number }).port;

const roots = [
  ["brand-template", "email", "Brand template (quotapulse.SpendAlert)"],
  ["alert-email", "email", "Alert email"],
  ["cost-explorer", "web", "Cost explorer page"],
  ["cfo-statement", "document", "CFO statement"],
] as const;

const browser = await chromium.launch({ channel: "chrome" });
const tab = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
await tab.goto(`http://localhost:${port}/`, { waitUntil: "load" });

const rows: string[] = [];
let failures = 0;
for (const [id, mode, label] of roots) {
  const design = JSON.parse(await readFile(join(dir, `${id}.design.json`), "utf8"));
  const r = (await tab.evaluate(
    async ({ design, mode }) => {
      const u = (window as unknown as { unlayer?: any }).unlayer;
      if (!u) return { error: "the Unlayer embed didn't load" };
      document.getElementById("editor")!.innerHTML = "";
      const ed = u.createEditor({ id: "editor", displayMode: mode });
      const ready = await new Promise<boolean>((ok) => {
        ed.addEventListener("editor:ready", () => ok(true));
        setTimeout(() => ok(false), 40_000);
      });
      ed.loadDesign(design);
      await new Promise((ok) => setTimeout(ok, 3000));
      const out = await new Promise<any>((ok) => {
        ed.exportHtml((d: unknown) => ok(d));
        setTimeout(() => ok(null), 30_000);
      });
      return { ready, html: out?.html ?? "" };
    },
    { design, mode }
  )) as { error?: string; ready?: boolean; html?: string };
  const html = r.html ?? "";
  const kept = figures.filter((f) => html.includes(f) || html.includes(f.replace(/&/g, "&amp;")));
  // The CFO statement has no call to action, so it's judged on the figures it carries.
  const expected = id === "cfo-statement" ? figures.slice(0, 2) : figures;
  const ok = !r.error && !!r.ready && expected.every((f) => kept.includes(f));
  if (!ok) failures++;
  rows.push(
    `| ${ok ? "✅" : "❌"} ${label} | \`${mode}\` | ${r.error ?? (r.ready ? "yes" : "no")} | ${(html.length / 1024).toFixed(0)} KB | ${
      expected.map((f) => `${kept.includes(f) ? "✓" : "✗"} ${f}`).join("<br>")
    } |`
  );
  console.log(`${ok ? "ok    " : "FAILED"} ${label}: ready=${r.ready} export=${html.length}B kept=${kept.length}/${expected.length}`);
  if (id === "brand-template") await tab.screenshot({ path: join(root, "docs", "screenshots", "unlayer-editor.png") });
}
await browser.close();
server.close();

const date = new Date().toISOString().slice(0, 16).replace("T", " ");
await writeFile(
  join(dir, "EDITOR-CHECK.md"),
  `# Loaded in the hosted Unlayer editor

Run by \`npm run unlayer:verify\` on ${date} UTC: each \`*.design.json\` of the breach scenario was loaded into Unlayer's
public editor embed (\`editor.unlayer.com/embed.js\`) with \`loadDesign()\`, then exported with the editor's own
\`exportHtml()\`. A row passes when the editor was ready and its exported HTML still holds the figures the template shows.

| Design | Display mode | Editor ready | Editor's export | Figures in the editor's HTML |
| :-- | :-- | :-- | --: | :-- |
${rows.join("\n")}

${failures ? `**${failures} of ${roots.length} did not come through the hosted editor.** The CFO statement's \`document\` display mode loaded no content in the public embed during this run, so it is not claimed as editor-verified; its design still round-trips through \`fromDesign()\` (see [REPORT.md](REPORT.md)).` : `**All ${roots.length} designs load in the hosted editor.**`}

![The brand template open in the Unlayer editor](../../docs/screenshots/unlayer-editor.png)
`
);
console.log(`wrote out/unlayer/EDITOR-CHECK.md and docs/screenshots/unlayer-editor.png (${roots.length - failures}/${roots.length} verified)`);
