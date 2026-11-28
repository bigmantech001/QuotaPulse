# QuotaPulse

**A FinOps (financial operations for cloud and AI spend) alert template: one workspace's billing telemetry in, a severity-aware alert email, cost explorer page, CFO statement PDF, Slack card, Unlayer editor design and agent-safe brand template out.**

QuotaPulse reads one scenario file of raw telemetry (daily spend per cost center, model and GPU meters, API keys, a remediation policy) and renders five outputs with Hyper Elements. It computes every figure on them and picks a severity (critical, warning or nominal) that sets each output's colors, copy, calls to action and remediation plan. Everything is judged by one rule: **every number on every output is computed from the telemetry file, and the four ledgers (daily spend, cost-center chargebacks, API key audit and model meters) must agree to the cent, or the build stops.**

Built for the Hyper Elements Template Challenge (November 2026) · **Not affiliated with Unlayer or Hyper Elements** · Live preview: [bigmantech001.github.io/QuotaPulse](https://bigmantech001.github.io/QuotaPulse/) · Code: [github.com/bigmantech001/QuotaPulse](https://github.com/bigmantech001/QuotaPulse) (public, MIT)

**Judges, start here:** the [live preview](https://bigmantech001.github.io/QuotaPulse/) links every output of all three scenarios and the 22 email client previews, no install needed. [`docs/screenshots/scenarios.png`](docs/screenshots/scenarios.png) shows one template rendered from three telemetry files. Next, the 2-page CFO statement [`out/cfo-finops-statement.pdf`](out/cfo-finops-statement.pdf), the agent guardrail results [`out/guardrails-report.md`](out/guardrails-report.md), and the email tested in 22 client renderings [`out/email-clients/COMPATIBILITY.md`](out/email-clients/COMPATIBILITY.md). To run it yourself: `npm install && npm run check` (under 3 seconds after install).

![The Slack card for each scenario in turn: a critical breach, a forecast warning, a healthy month](docs/screenshots/scenarios.gif)

![QuotaPulse: one telemetry file to five outputs](docs/screenshots/hero-composite.png)

---

## Five outputs, nothing to install to see them

| Output | What it is | See it without installing |
| --- | --- | --- |
| **Alert email** (`<Email>`, 600px) | A breach alert, forecast warning or weekly digest, depending on severity. It has a banner in crimson, amber or emerald with a countdown ("CAP EXHAUSTS IN 17 HOURS") or a forecast, and a 20-segment quota meter built from table cells, so classic Outlook (which can't draw SVG, the vector image format) still shows it. It also carries the remediation simulator table, the model and GPU meters, the API keys and two calls to action. The email's subject line is computed too: `[QuotaPulse CRITICAL] 89.8% of monthly cap used, exhausts in 17 hours`. | [`out/quota-threshold-email.html`](out/quota-threshold-email.html), plain text [`.txt`](out/quota-threshold-email.txt), 22 client previews in [`out/email-clients/`](out/email-clients/) |
| **Cost explorer** (`<Page>`, 1140px) | KPI (key performance indicator) strip, remediation simulator, root-cause card, a 30-day chart of daily burn bars with the cumulative spend line against the cap, the meter ledger, cost-center chargebacks and API key governance. | [`out/finops-usage-portal.html`](out/finops-usage-portal.html), [screenshot](docs/screenshots/page-full.png) |
| **CFO statement** (`<Document>`, A4, 2 pages) | Page 1: summary, chart and an invoice that adds up (gross metered $54,127.00, cache discount -$9,252.00, subtotal $44,875.00, SLA (service-level agreement) credit -$2,243.75, VAT (value-added tax) +$3,453.13, net payable $46,084.38). Page 2: chargeback ledger, API key audit, the simulator and controller sign-off. | [`out/cfo-finops-statement.pdf`](out/cfo-finops-statement.pdf) |
| **Slack card** (`<Canvas>`, 1200x630) | A dark unfurl card for a Slack or PagerDuty webhook: spend, velocity, forecast, the offending key and the saving the recommended policy buys. | [`out/slack-finops-spike-card.png`](out/slack-finops-spike-card.png), [`.svg`](out/slack-finops-spike-card.svg) |
| **Brand template** (`template()`) | `quotapulse.SpendAlert`, the template an AI agent fills to write alerts. Typed fields, a governed slot and link rules decide what it may send. Nine bad fills, ten cases in all, are run against it on every check. *The agent can write the alert. It can't send a look-alike billing link.* | [`out/brand-template-alert.html`](out/brand-template-alert.html), [`out/guardrails-report.md`](out/guardrails-report.md) |

### More to explore

| Feature | What it is | Where |
| --- | --- | --- |
| **Three scenarios** | `breach` (Vanguard AI Labs, $50,000 cap, an eval retry loop at 18x its baseline: critical), `warning` (Ferrow Analytics, $30,000 cap, a re-embedding backfill: warning) and `healthy` (Tallis Learning, $40,000 cap, no anomaly: nominal). Same template, three telemetry files. | [`src/scenarios/`](src/scenarios/), outputs in `out/` and [`out/scenarios/`](out/scenarios/) |
| **Remediation simulator** | Compares no action, Async Batch API only, an RPM (requests per minute) cap only and both, over the days left in the cycle. If even both can't get under the cap, it asks for a cap raise and the secondary button changes to "Raise Cap by $11,000". | [`src/data.ts`](src/data.ts) step 6, rendered by `MitigationOptionsTable` in [`src/components.tsx`](src/components.tsx) |
| **Ledger reconciliation** | The four ledgers are compared to the cent on every build. `npm run check` prints them. | [`src/data.ts`](src/data.ts) step 7 |
| **Email client testing** | The email is checked against all 26 clients `@hyper-elements/email-clients` knows and rendered in 22 client previews, light and dark, on Windows, Mac and iPhone. Each preview's findings (what that client removed or changed) are collected into a report. | [`out/email-clients/COMPATIBILITY.md`](out/email-clients/COMPATIBILITY.md), [grid](docs/screenshots/email-clients-grid.png) |
| **Engine snapshot** | Every computed figure and the copy the outputs used, as JSON, for agents and tests. | [`out/snapshot.json`](out/snapshot.json) |
| **Outlines** | Structural text trees of the email and page from `outline()`, so an agent can read the layout without a browser. | [`out/quota-threshold-email.outline.txt`](out/quota-threshold-email.outline.txt) |
| **Unlayer editor round trip** | Each output as Unlayer design JSON, loaded into the hosted Unlayer editor, and back as a template with generated JSX. Edits coming back are re-checked ([below](#open-it-in-unlayers-editor)). | [`out/unlayer/`](out/unlayer/) |
| **Slack webhook payload** | A Block Kit message per scenario with the same figures, the card image (served by the live preview) and both calls to action. `npm run slack` posts it to your incoming webhook, or prints it. | [`out/slack-payload.json`](out/slack-payload.json) |
| **Agent brief** | What an agent is given before it fills the brand template: `describe()`'s JSON Schema per field, the rules, and how to use `check()`. | [`out/agent/AGENT-BRIEF.md`](out/agent/AGENT-BRIEF.md) |
| **Live preview** | [`index.html`](index.html), itself a Hyper Elements `<Page>` built from every scenario's snapshot and validated like the other outputs, served by GitHub Pages. | [bigmantech001.github.io/QuotaPulse](https://bigmantech001.github.io/QuotaPulse/) |

The kit runs from four npm scripts: `build` renders every scenario, `check` validates and gates, `guardrails` runs the agent suite alone, and `screenshots` redraws the images and email client findings in Chrome. A scenario is picked with `--scenario=<id>` or `QUOTAPULSE_SCENARIO`.

![One template, three telemetry files](docs/screenshots/scenarios.png)

## Open it in Unlayer's editor

`toDesign()` from `@hyper-elements/react/builder` turns each output into Unlayer design JSON. `fromDesign()` turns a design, edited in the editor or not, back into a template and its JSX. [`src/unlayer.tsx`](src/unlayer.tsx) does both on every build, and `npm run check` fails if a round trip loses a figure or comes back as the wrong root.

| Output (breach) | Editable blocks | Move-only HTML blocks | Back through `fromDesign()` | In the hosted Unlayer editor |
| :-- | --: | --: | :-- | :-- |
| Brand template | 6 | 0 | 0 errors, 0 warnings | loads; its export keeps every figure |
| Alert email | 5 | 5 | 0 errors, 0 warnings | loads; its export keeps every figure |
| Cost explorer page | 4 | 12 | 0 errors, 0 warnings | loads; its export keeps every figure |
| CFO statement | 7 | 5 | 0 errors, 5 warnings (the editor has no page numbers yet) | **not verified:** `document` mode loaded no content in the public embed |

The brand template is the one meant for editing, and it arrives with every block a native editor tool (heading, paragraphs, button). The richer email and page arrive whole, but their layout cards become HTML blocks the editor can move and not edit. Sources: [`out/unlayer/REPORT.md`](out/unlayer/REPORT.md) (written by every build) and [`out/unlayer/EDITOR-CHECK.md`](out/unlayer/EDITOR-CHECK.md) (written by `npm run unlayer:verify`, which loads each design into Unlayer's public editor embed and exports HTML from it).

**Edited in the editor, re-checked on the way back.** A design coming back is re-checked with lint's transactional rules and the brand template's link domains. Two simulated editor sessions run on every build: rewriting the heading is accepted and the new heading appears in the re-rendered email; swapping the button to `https://quotapulse-billing.example/pay` is rejected.

![The QuotaPulse brand template open in the hosted Unlayer editor](docs/screenshots/unlayer-editor.png)

## Why Hyper Elements is essential

- **No Hyper Elements, no single source.** The email, page, PDF and PNG are four roots built from the same components and one `defineTheme()` ([`src/theme.ts`](src/theme.ts)). The burn chart is one component made of `<Svg>`, `<Rect>`, `<Line>`, `<Circle>` and `<Polygon>` ([`src/components.tsx`](src/components.tsx)) that renders in the page, the PDF and the Slack PNG. Without it, the numbers would be re-implemented per format and drift.
- **No Hyper Elements, no gate.** `validate()` runs on every root in every scenario, and any error or warning fails `npm run check` ([`src/check.tsx`](src/check.tsx)). It caught a chart 2px wider than its PDF container during development (`layout/overflow: This Svg is 700px wide, wider than the 698px it's in`).
- **No Hyper Elements, no agent guardrails.** `template()`, `field.slot({ allow, styles: "none" })`, `prop.text({ pattern })`, link-domain rules and `@hyper-elements/lint` are what reject the bad fills ([`src/template.tsx`](src/template.tsx), [`src/guardrails.tsx`](src/guardrails.tsx)).
- **No Hyper Elements, no Unlayer round trip.** `toDesign()` and `fromDesign()` carry the same template into Unlayer's editor and back as JSX ([`src/unlayer.tsx`](src/unlayer.tsx)), so marketing can edit in the editor while engineering keeps code.
- **No Hyper Elements, no client evidence.** `emailClients()` checks the email against 26 clients, and `renderInEmailClients()` draws it with each client's model ([`src/render.tsx`](src/render.tsx)). On an iPhone the quota meter's three-column legend collided, which led to the one-entry-per-line legend the email has now.

## Architecture

QuotaPulse has four layers:
- **The data:** scenario files of raw telemetry ([`src/scenarios/`](src/scenarios/)), typed by [`src/types.ts`](src/types.ts).
- **The engine:** [`src/data.ts`](src/data.ts) computes everything and [`src/copy.ts`](src/copy.ts) turns severity into words and links.
- **The roots:** the email, page, document, canvas and brand template, all on one theme.
- **The gates:** validation, ledger reconciliation and the agent guardrail suite, which fail the build or the check on any problem.

There is no server, database or network call in the build. Screenshots are the only step that opens a browser.

### System overview

```mermaid
flowchart TB
  subgraph Data["Telemetry"]
    direction LR
    SC["src/scenarios/*.ts<br/>breach · warning · healthy"]
    TY["src/types.ts<br/>input contract"]
  end

  subgraph Engine["Engine"]
    direction LR
    DATA["src/data.ts<br/>z-scores · forecast · simulator<br/>severity · reconciliation"]
    COPY["src/copy.ts<br/>subject · banner · buttons"]
    THEME["src/theme.ts<br/>defineTheme + severity tones"]
  end

  subgraph Roots["Hyper Elements roots"]
    direction LR
    EM["Email 600px"]
    PG["Page 1140px"]
    DOC["Document A4"]
    CAN["Canvas 1200x630"]
    TPL["template()<br/>quotapulse.SpendAlert"]
  end

  subgraph Render["Renderers"]
    direction LR
    R1["render()<br/>email · page · doc · template"]
    R2["renderPdf()<br/>document"]
    R3["renderImage()<br/>canvas png + svg"]
    R4["renderInEmailClients()<br/>email, 22 previews"]
    R5["toDesign() · fromDesign()<br/>Unlayer design JSON"]
  end

  subgraph Gates["Gates"]
    direction LR
    CHK["check.tsx<br/>validate() every root"]
    GR["guardrails.tsx<br/>template.check()"]
  end

  OUT[("out/ + index.html<br/>files · previews · reports<br/>Slack payload · live preview")]
  SHOT["screenshots.ts<br/>Chrome via Playwright"]

  Data --> Engine
  Engine -- "one snapshot" --> Roots
  Roots --> Render
  Roots -- "exit 1 on any<br/>error or warning" --> Gates
  Render --> OUT
  OUT -- "previews" --> SHOT
  SHOT -- "findings.json" --> OUT
```

**One process per scenario.** A scenario is chosen when `src/data.ts` loads, so [`src/run-scenarios.ts`](src/run-scenarios.ts) runs `render.tsx` or `check.tsx` once per scenario in its own Node process. The default scenario, `breach`, writes to `out/`, and the others write to `out/scenarios/<id>/`. Only the default scenario renders the 22 client previews (about 700 KB each).

**Deterministic output.** Fonts are bundled WOFF (Web Open Font Format) files in `assets/fonts/`, and nothing reads the clock or the network. Two consecutive builds on the same Node version produce byte-identical files in `out/`. Across Node versions the PDFs' compressed bytes differ, but their decompressed content is identical. The browser findings that `npm run screenshots` collects are kept in `out/email-clients/findings.json`, and each build folds them back into `COMPATIBILITY.md`.

### Who can change what

```mermaid
flowchart LR
  DATAA["Scenario author<br/>src/scenarios/*.ts"] -- "numbers only" --> ENG["Engine<br/>src/data.ts"]
  TA["Template author<br/>src/template.tsx"] -- "fields, slot, rules" --> T["quotapulse.SpendAlert"]
  AG["AI agent<br/>fills the template"] -- "values only" --> CK["template.check()"]
  CK -- "valid" --> T
  CK -- "rejected with a code" --> AG
  ENG -- "throws if ledgers disagree" --> BUILD["npm run build"]
  BUILD --> GATE["npm run check<br/>exit 1 on any error or warning"]
```

| Actor | Lives in | Can | Can never |
| --- | --- | --- | --- |
| Scenario author | `src/scenarios/*.ts` | Set raw telemetry: daily spend per cost center, meters, keys, cap, alert line, SLA, tax, policy | Set a derived figure. Totals, z-scores, forecasts, savings and severity are computed. Meters that don't tie to the daily ledger stop the build. |
| Template author | `src/template.tsx` | Decide fields, patterns, length caps, which elements the slot allows, link domains and required lint rules | Be bypassed by a filler: `check()` applies every rule to every fill |
| AI agent (filler) | Whatever calls `SpendAlertTemplate.check(values)` | Write the fields and the `mitigationSlot` content | Use raw HTML, images or its own styles in the slot, link off `*.quotapulse.example`, use `javascript:` links, write "Click here", invent a severity, exceed length caps or drop a required field |
| Build | `src/render.tsx` | Render every root and write `out/` | Send anything. No email is sent and no webhook is called. |

### The data pipeline

```mermaid
flowchart LR
  RAW["Daily spend<br/>per cost center"] --> BASE["Baseline<br/>days before the last 72h"]
  BASE --> Z["Daily z-score<br/>anomaly at z >= 3"]
  RAW --> CCZ["Cost-center<br/>72h z-score"]
  CCZ --> KEY["Key status<br/>offending key"]
  RAW --> FC["Velocity · forecast<br/>hours to exhaustion"]
  FC & KEY --> SEV["Severity<br/>critical · warning · nominal"]
  KEY & FC --> SIM["Simulator<br/>none · batch · rpm · both"]
  MET["Model meters<br/>gross · cached tokens"] --> LED["Cache savings<br/>meter ledger"]
  LED & RAW --> REC{"4 ledgers<br/>agree?"}
  REC -- "no" --> STOP["throw: build stops"]
  REC -- "yes" --> SNAP["Snapshot<br/>roots + snapshot.json"]
  SEV & SIM --> SNAP
```

A z-score says how many standard deviations a day sits from the baseline mean. QuotaPulse flags a day at z >= 3. The baseline is every day before the trailing 72 hours. **Severity** is `critical` when the cap runs out within 72 hours, and `warning` when spend is past the workspace's alert line, the forecast is over the cap, or a key is spiking. Otherwise it is `nominal`. A healthy month has no offending key, so the simulator switches to optional savings and recommends the Batch API alone, because a rate cap changes nothing there.

### Building one scenario

```mermaid
sequenceDiagram
  autonumber
  participant N as npm run build
  participant S as run-scenarios.ts
  participant R as render.tsx
  participant D as data.ts
  participant H as Hyper Elements
  participant O as out/

  N->>S: build every scenario
  S->>R: tsx render.tsx --scenario=breach, own process
  R->>D: load scenario, build snapshot
  Note over D: throws if the 4 ledgers disagree
  R->>H: validate() each root with emailClients(26 clients)
  R->>H: template.check(example)
  R->>H: render() email, page, document, template
  R->>H: renderPdf() and renderImage() png + svg
  R->>H: renderInEmailClients(9 models, dark true)
  H-->>R: 22 previews, 5 skipped with reasons, diagnostics
  R->>O: files, snapshot.json, manifest.json, COMPATIBILITY.md
  S->>R: repeat for warning and healthy
```

### An agent fills the brand template

```mermaid
sequenceDiagram
  autonumber
  participant A as AI agent
  participant T as SpendAlertTemplate
  participant L as lint plugin
  participant X as Your sender

  A->>T: check(values)
  T->>T: fields: pattern, maxLength, required
  T->>T: slot: allowed elements, no own styles
  T->>T: links: domain and scheme
  T->>L: required rules link-text and lang
  alt valid
    T-->>A: valid, the design to render
    A->>X: render() html, then send it yourself
  else any rule fails
    T-->>A: invalid, with a diagnostic code
    Note over A,T: e.g. template/link-domain for quotapulse-billing.example
  end
```

`check()` never throws, and it returns `valid`, `diagnostics` and a result per required rule. The suite in [`src/guardrails.tsx`](src/guardrails.tsx) requires the exact expected code for each bad fill, not just "invalid".

### Email client testing

```mermaid
sequenceDiagram
  autonumber
  participant R as render.tsx
  participant E as email-clients
  participant O as out/email-clients
  participant P as screenshots.ts
  participant C as Chrome

  R->>E: renderInEmailClients(email, all models, dark)
  E-->>R: 22 preview files and diagnostics for 26 clients
  R->>O: previews, manifest.json, COMPATIBILITY.md
  P->>C: open each preview
  C-->>P: data-email-client-ready, findings JSON
  P->>O: COMPATIBILITY.md with what each client changed
  P->>P: email-clients-grid.png
```

### Adding your own workspace

```mermaid
flowchart TB
  subgraph S1["Your data"]
    direction LR
    A["Copy<br/>src/scenarios/breach.ts"] --> B["Replace the numbers<br/>spend · meters · keys · cap"]
    B --> C["Register it<br/>src/scenarios/index.ts"]
  end
  subgraph S2["Build and gate"]
    direction LR
    D["npm run build<br/>--scenario=yours"] --> F["out/scenarios/yours/"]
    F --> E["npm run check<br/>the gate"]
  end
  S1 -- "then" --> S2
```

The meter grosses must tie to the daily spend after the cache discount. If they don't, the build names the ledger that is off.

**End to end, verified on Nov 28, 2026 (UTC).** `npm run check` printed `Ledgers tie out: daily 44875.00 = cost centers 44875.00 = API keys 44875.00 = meters 44875.00` for `breach`, then `=== SUMMARY: 0 errors, 0 warnings ===` for each of the three scenarios, `10/10 guardrails hold` and `=== CHECK: 3 scenario(s), all passed ===`. For `breach`, the engine finds the eval key spending $18,225 in 72 hours, forecasts $124,460 (248.9% of cap) with no action, and recommends Batch API plus a 120 RPM cap. That lands at $60,108 (120.2%), saves $64,352 and needs an $11,000 cap raise. Every one of those figures appears identically in the email, page, PDF and Slack card.

## Guardrails and correctness

- **What an agent can and can never do.** An agent can fill five typed fields and one slot. It can never put `Html`, `Image` or its own styles in the slot (`template/slot-element`, `template/slot-style`), link outside `quotapulse.example` and `*.quotapulse.example` (`template/link-domain`), use a `javascript:` link (`prop/invalid`, refused by Hyper Elements core before the template's rules run), write "Click here" (`email/lint-link-text`), set a severity outside `critical|warning|nominal` (`template/value`), exceed the 140-character preview (`template/value`) or drop a required field (`template/required`). These rules live in [`src/template.tsx`](src/template.tsx).
- **Ledgers or nothing.** [`src/data.ts`](src/data.ts) compares the daily, cost-center, API key and meter ledgers to the cent, and throws if they disagree. API key spend is derived from its cost center, so the key audit can't drift from the chargeback ledger. An example error: `breach: meterLedgerUsd is 45035.00 but the daily ledger is 44875.00; the ledgers must tie out`.
- **Honest remediation.** The simulator never claims a mitigation lands under the cap when it can't. In `breach` the spike has already used the headroom, so it recommends a cap raise sized to the remaining overage plus 5%, rounded up to $500. An SLA credit is applied only when actual uptime missed the target.
- **Warnings fail the check.** `npm run check` exits 1 on any error or warning in any root of any scenario, or if any guardrail case doesn't get its expected verdict ([`src/check.tsx`](src/check.tsx), [`src/run-scenarios.ts`](src/run-scenarios.ts)).
- **Edits from the editor are re-checked.** A design coming back from Unlayer goes through lint's transactional rules and the brand's link domains before it counts ([`src/unlayer.tsx`](src/unlayer.tsx)).
- **Slack's limits are checked.** Every Slack payload is checked against Block Kit's documented limits (header 150 characters, 10 fields, button text 75, https image) before it's written ([`src/slack.ts`](src/slack.ts)).
- **Nothing is sent unless you ask.** No build or check step sends an email or calls a webhook. `npm run slack` posts only when you set `SLACK_WEBHOOK_URL`. Every link inside the outputs uses a reserved `.example` domain.
- **Test status (Nov 28, 2026 UTC, Node v26.5.0):**
  - 3 scenarios x 5 targets validated, with 0 errors and 0 warnings each.
  - 10 of 10 guardrail cases decided as expected.
  - 4 of 4 Unlayer round trips and 2 of 2 editor sessions passed in each scenario, and 3 Slack payloads were within Block Kit's limits.
  - The live-preview site validated with 0 errors and 0 warnings.
  - In the hosted Unlayer editor (`npm run unlayer:verify`, Nov 28, 2026), 3 of 4 designs loaded and exported every key figure. The CFO statement did not.
  - 4 ledgers tied in each scenario.
  - The email was checked against 26 clients with 0 errors and 0 warnings, and 21 informational notes (button corners in classic Outlook, `lang` dropped by 5 webmail clients). The 22 previews opened in Chrome: 16 `ok` and 6 `incomplete`. Every incomplete one is a Mac webmail preview drawn on a Mac without Archivo, Inter and JetBrains Mono installed, which falls back to Arial and Courier as a reader's Mac would.

## What's real and what's simulated

| Real | Simulated |
| --- | --- |
| Hyper Elements rendering: HTML, plain text, A4 PDF, PNG and SVG produced by `render()`, `renderPdf()` and `renderImage()` | All three workspaces, their companies, people, emails, API keys and spend. They are fictional and live in `src/scenarios/` |
| Validation and lint results, and `template.check()` verdicts | Model names (`claude-4-opus-202608`, `gpt-5-turbo-preview` and others) and their per-token prices, which are invented for the scenarios |
| Email client previews drawn with Hyper Elements' client models. They are approximations: classic Outlook, Outlook for Mac, AOL and the Gmail apps are marked `approximate` in each file | The remediation simulator: it assumes spend scales with request rate under a token bucket, and that the Batch API discount applies to the key's batch-eligible share |
| The engine's arithmetic: every figure follows from the scenario file and is checked by reconciliation | Severity thresholds and the alert line, which are product choices set per workspace |
| Unlayer design JSON written by Hyper Elements' builder adapter, loaded into the hosted Unlayer editor for 3 of 4 outputs | The two editor sessions: they edit the design JSON in code, as an editor edit would, rather than clicking in the editor |
| The live preview on GitHub Pages, serving the committed outputs | The Slack payload is checked against Block Kit's documented limits; it was not posted to a real Slack workspace during this build |
| | Every link inside the outputs (`*.quotapulse.example`) and every button target |

## Tech stack

TypeScript 5.9 on Node (tested on v26.5.0) with tsx 4.23, React 18.3, `@hyper-elements/react` 0.5.2 (core, `/pdf`, `/image`, `/template`), `@hyper-elements/email-clients` 0.5.3 with `@hyper-elements/email-client-models` 1.12.5, and `@hyper-elements/lint` 0.1.11. Underneath: `@react-pdf/renderer` 4.9, satori 0.33 and `@resvg/resvg-js` 2.6. Playwright 1.65 with Google Chrome draws the screenshots, opens the previews and drives the hosted Unlayer editor. ffmpeg or ImageMagick makes the GIF. Fonts: Archivo, Inter and JetBrains Mono.

## Run it locally

**Prerequisites:** Node.js 20 or newer. For `npm run screenshots` and `npm run unlayer:verify` only: Google Chrome and network access (the previews' stand-in fonts, the Unlayer editor). The GIF also needs ffmpeg or ImageMagick, and is skipped with a note without them.

```bash
npm install
npm run build                        # all scenarios: breach -> out/, others -> out/scenarios/<id>/
npm run build -- --scenario=healthy  # one scenario
npm run check                        # validate every root in every scenario, reconcile ledgers, run the guardrail suite
npm run guardrails                   # the agent guardrail suite alone
npm run screenshots                  # docs/screenshots/ (incl. the GIF) and the findings in out/email-clients/COMPATIBILITY.md
npm run unlayer:verify               # load each design into the hosted Unlayer editor -> out/unlayer/EDITOR-CHECK.md
npm run slack -- --scenario=warning  # print the Slack payload, or post it when SLACK_WEBHOOK_URL is set
```

| Variable | What it does |
| --- | --- |
| `--scenario=<id>` | Picks the scenario for `build` or `check` (`breach`, `warning`, `healthy`). Unset: `build` and `check` run all three. |
| `QUOTAPULSE_SCENARIO` | Same choice for running `src/render.tsx` or `src/check.tsx` directly. Unset means `breach`. An unknown ID stops with the list of known ones. |
| `SLACK_WEBHOOK_URL` | A Slack incoming webhook (`https://hooks.slack.com/...`) for `npm run slack`. Unset means a dry run that prints the payload. |
| `QUOTAPULSE_SITE_URL` | Where the live preview is served, for the Slack card image and the site's links. Unset means `https://bigmantech001.github.io/QuotaPulse`. |

No API keys are needed. `SLACK_WEBHOOK_URL` is optional.

**Test status (Nov 28, 2026 UTC):**

```text
=== SUMMARY: 0 errors, 0 warnings ===        (printed once per scenario: breach, warning, healthy)
10/10 guardrails hold · wrote out/guardrails-report.md and out/agent/
[site (index.html, <Page>)] errors=0 warnings=0
=== CHECK: 3 scenario(s), all passed ===
```

## Using it in a pipeline

The live preview on GitHub Pages serves the committed outputs; there is no backend. To use QuotaPulse for real:

1. **Feed it telemetry.** Write a scenario file from your billing export, or build the `ScenarioInput` object in code and call `buildSnapshot()` from [`src/data.ts`](src/data.ts).
2. **Gate in CI (continuous integration).** Run `npm run check`. It exits 1 on any validation error or warning, a ledger mismatch, or a guardrail that doesn't hold.
3. **Send.** Take `render()`'s `html` and `text` for the email to your email service provider. Post `slack-payload.json` to a Slack incoming webhook (`npm run slack` does it), and attach the PDF for finance. QuotaPulse sends nothing unless you set `SLACK_WEBHOOK_URL`.
4. **Let an agent write alerts.** Pass its values through `SpendAlertTemplate.check()` and send only when `valid` is true.

No first live run exists: QuotaPulse has not sent an alert to a real recipient.

## Repository map

```text
assets/fonts/            Archivo, Inter, JetBrains Mono WOFF files for deterministic PDF and PNG rendering
docs/screenshots/        scenarios.gif, hero-composite, scenarios, email-clients-grid, unlayer-editor, canvas-card, page-full,
                         email-preview, document-print
index.html, .nojekyll    the live preview (a Hyper Elements <Page> from src/site.tsx), served by GitHub Pages
out/                     breach outputs: email (.html, .txt, outline), page, PDF + print HTML, PNG, SVG, brand template,
                         snapshot.json, slack-payload.json, guardrails-report.md
out/unlayer/             Unlayer design JSON per output, round-trip JSX, REPORT.md, EDITOR-CHECK.md
out/agent/               spend-alert.describe.json and AGENT-BRIEF.md: what an agent is given
out/email-clients/       22 client previews, manifest.json, findings.json, COMPATIBILITY.md
out/scenarios/           warning/ and healthy/ outputs, incl. Slack payload and Unlayer designs (no client previews)
src/types.ts             the scenario input contract
src/scenarios/           breach.ts, warning.ts, healthy.ts (raw telemetry) and index.ts (registry, --scenario parsing)
src/data.ts              engine: baseline, z-scores, key status, forecast, severity, simulator, cache savings,
                         CFO ledger, reconciliation
src/copy.ts              severity-driven subject, preview, banner copy and calls to action
src/theme.ts             defineTheme(): palette, type scale, button variants, severity tones
src/components.tsx       masthead, severity banner, quota meter, simulator table, KPI tiles, <Svg> burn chart
src/email.tsx            <Email> root
src/page.tsx             <Page> root
src/document.tsx         <Document> root (2-page A4)
src/canvas.tsx           <Canvas> root (1200x630)
src/template.tsx         quotapulse.SpendAlert brand template
src/guardrails.tsx       agent guardrail suite (10 cases through template.check) and the agent brief
src/render.tsx           build pipeline for one scenario
src/check.tsx            validation and reconciliation for one scenario
src/run-scenarios.ts     runs render or check once per scenario, then the guardrails and the site
src/compat-report.ts     writes out/email-clients/COMPATIBILITY.md
src/screenshots.ts       Playwright screenshots, scenario composite and GIF, client grid, preview findings
src/unlayer.tsx          Unlayer round trip: toDesign/fromDesign, re-check of edited designs, REPORT.md
src/unlayer-verify.ts    loads each design into the hosted Unlayer editor (npm run unlayer:verify)
src/slack.ts             Slack Block Kit payload and its limit checks
src/send-slack.ts        npm run slack: dry run, or post to SLACK_WEBHOOK_URL
src/site.tsx             the live preview page (index.html)
src/site-config.ts       live preview, repo and submission URLs
LICENSE                  MIT
```

## Content policy

Every company, person, workspace, email address, API key and model ID in the scenarios is fictional. All links use the reserved `.example` domain, so nothing points at a real service. Hyper Elements, Unlayer, Slack, PagerDuty, Outlook, Gmail, Apple Mail, Yahoo Mail and AOL are named only to describe what the kit renders for or was tested against.

## Pre-existing work and credits

- **Hyper Elements** packages (`@hyper-elements/react`, `@hyper-elements/email-clients` and `@hyper-elements/lint`, MIT) do the rendering, validation, templates, lint and client checks. `@hyper-elements/email-client-models` is free to use under its own license (not open source), and its client models draw the previews. The email client checks include data from [caniemail.com](https://www.caniemail.com) (MIT), through the plugin.
- **Fonts:** Archivo, Inter and JetBrains Mono, under the SIL Open Font License 1.1.
- **Open-source npm packages** are listed in [`package.json`](package.json). They include React, `@react-pdf/renderer`, satori, `@resvg/resvg-js`, Playwright, tsx and TypeScript.
- **QuotaPulse code:** written for this challenge. The first version is commit `0d70e4c`. The scenarios, simulator, reconciliation, guardrail suite and email client testing came after it.

## License

MIT, see [`LICENSE`](LICENSE). The bundled fonts keep their own SIL Open Font License 1.1.

---

QuotaPulse is an independent entry in the Hyper Elements Template Challenge and is **not affiliated with Unlayer or Hyper Elements**. All workspaces and figures are fictional. The remediation simulator is a model, not a guarantee of savings.
