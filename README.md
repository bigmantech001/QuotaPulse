# QuotaPulse — Cloud & AI FinOps Spend Alert, Cost Explorer, CFO Statement & Slack Spike Card Kit

**Every token spike, GPU cluster hour, prompt-cache discount, and departmental chargeback — computed from one workspace telemetry log.**  
QuotaPulse is an enterprise Cloud & AI FinOps communications kit built with **[Hyper Elements](https://github.com/hyper-elements/hyper-elements) (`@hyper-elements/react`)**. Designed with the precision of a financial ledger and an observability terminal — crisp ledger ivory (`#F7F6F0`), deep obsidian headers (`#0B0F19`), critical anomaly crimson (`#DC2626`), inference indigo (`#3730A3`), and efficiency emerald (`#047857`).

![QuotaPulse Multi-Format Showcase](docs/screenshots/hero-composite.png)

---

## The Story

On **Day 19** of a 30-day enterprise billing cycle (`01 NOV 2026 – 30 NOV 2026`), workspace **`ws_prod_vanguard_09` (Vanguard AI Labs Inc.)** crosses **90.3% (`$45,165.00`)** of its **`$50,000.00`** monthly hard spend cap.

The culprit: an unthrottled multi-agent SWE-Bench evaluation loop running on API key **`ak_live_eval_swarm_04`** (`Cost Center CC-204 // Autonomous Eval Pipeline`), which drives a **72-hour burn surge (`$4,623/day` vs. `$1,956/day` baseline mean = `+24.73σ` anomaly)** across `claude-4-opus-202608` and a dedicated `8× H100-80GB-SXM5` GPU node in `us-east-1`. Left unmitigated, the workspace will exhaust its hard cap in **25.1 hours** (`2026-11-20 23:21 UTC`) and finish the month at **`$96,022` (`+$46,022` overage)**. **QuotaPulse** turns one raw telemetry log into all four operational and executive outputs required to diagnose, throttle, and account for the spike.

---

## One Telemetry Log In (`src/data.ts`), Every Metric Computed Out

All four Hyper Elements roots (`<Email>`, `<Page>`, `<Document>`, `<Canvas>`) plus the governed `<SpendAlertTemplate>` brand template render from one structured telemetry log in [`src/data.ts`](src/data.ts). Every statistical and accounting figure is derived in code:

- **19-Day Baseline Distribution & Z-Score Anomaly Detection:** Computes the pre-spike daily mean (**`$1,955.94/day`**) and standard deviation (**`σ = $128.36`**) across Days 1–16, then evaluates each day's Z-score (`z = (x - μ) / σ`), flagging Days 17–19 (`$4,120 → $4,620 → $5,130/day`, peaking at **`+24.73σ`**).
- **72-Hour Trailing Velocity & Cap Exhaustion Forecast:** Integrates the 72-hour trailing burn velocity (**`$4,623.33/day`**, `2.36×` baseline) against remaining cap headroom (**`$4,835.00`**) to calculate exact hours until cap exhaustion (**`25.1 hours`**) and unmitigated 30-day end-of-month projection (**`$96,022`**).
- **Prompt-Cache Efficiency & Async Batch Arbitrage Simulator:** Aggregates gross metered usage (**`$55,665.00`**) minus 90% cached-input token discounts (**`-$10,340.00` saved**) across 5 LLM/GPU meters, and calculates the exact savings of migrating `ak_live_eval_swarm_04` to the 50%-off Async Batch API with a 120 RPM token-bucket cap (**`-$47,482` saved**, bringing 30-day spend down to **`$48,540` / `97.1%` of cap**).
- **CFO Chargeback Ledger, SLA Uptime Credit & VAT Reconciliation:** Sums daily spend across 4 engineering cost centers (`CC-101`, `CC-204`, `CC-302`, `CC-409`), applies a contractual **5.0% SLA Uptime Credit Memo** (`99.92%` actual vs. `99.95%` Enterprise SLA = **`-$2,258.25`**), and computes **8.1% VAT (`+$3,475.45`)** for a final accrued net payable of **`$46,382.20`**.

---

## The Five Hyper Elements Outputs

| Root / Entry | Output File(s) | What It Renders |
| :--- | :--- | :--- |
| **`<Email>`** (`600px`) | `out/quota-threshold-email.html`<br>`out/quota-threshold-email.txt`<br>`out/email-clients/*.html` | **90.3% Spend Threshold & `+24.73σ` Anomaly Alert Email** — High-contrast crimson breach banner, 20-segment email-safe quota utilization meter (zero SVG for Classic Outlook Windows), model/GPU breakdown, offending API key attribution table, and 1-click throttle CTAs. |
| **`<Page>`** (`1140px`) | `out/finops-usage-portal.html`<br>`out/finops-usage-portal.txt` | **Customer FinOps Cost Explorer & Anomaly Portal** — Includes a custom `<Svg>` 30-Day Daily Burn Bar Chart + Cumulative Trajectory Curve against the `$50,000` cap ceiling, Batch API arbitrage simulator, model ledger, and department chargeback tables. |
| **`<Document>`** (`A4`, 2 pages) | `out/cfo-finops-statement.pdf`<br>`out/cfo-finops-statement.html` | **2-Page CFO FinOps Cost Allocation & Chargeback Statement PDF** — Rendered server-side via `renderPdf()` (`@hyper-elements/react/pdf`) with `<PageHeader>`, `<PageFooter>`, and `<PageNumber />`. Page 1 presents the executive financial summary, burn chart, and metered invoice with SLA credit & VAT; Page 2 presents the departmental chargeback ledger (`CC-101` to `CC-409`), API key audit, and controller sign-off. |
| **`<Canvas>`** (`1200×630`) | `out/slack-finops-spike-card.png`<br>`out/slack-finops-spike-card.svg` | **Dark-Mode Slack / PagerDuty `#finops-alerts` Webhook Unfurl Card** — Rendered server-side via `renderImage()` (`@hyper-elements/react/image`) with bundled WOFF fonts. Displays the 30-day burn trajectory chart alongside an ivory incident forensics & Batch API savings card. |
| **`template()`** (`Brand Template`) | `out/brand-template-alert.html` | **Governed FinOps Brand Template (`quotapulse.SpendAlert`)** — Built with `@hyper-elements/react/template` and `@hyper-elements/lint`, enforcing typed fields, a restricted `mitigationSlot` (`allow: [Column, Heading, Text, Button, Link]`), domain whitelisting, and layout rules. |

---

## Visual Previews

### 1. `<Canvas>` — 1200×630 Slack / PagerDuty Webhook Unfurl Card (`out/slack-finops-spike-card.png`)
![QuotaPulse Slack FinOps Spike Card](docs/screenshots/canvas-card.png)

### 2. `<Page>` — 1140px FinOps Cost Explorer & Anomaly Portal (`out/finops-usage-portal.html`)
![QuotaPulse Web FinOps Portal](docs/screenshots/page-full.png)

### 3. `<Email>` — 600px Outlook & Gmail Safe Threshold Breach Alert (`out/quota-threshold-email.html`)
![QuotaPulse Threshold Alert Email](docs/screenshots/email-preview.png)

### 4. `<Document>` — 2-Page A4 CFO Chargeback Statement & SLA Audit PDF (`out/cfo-finops-statement.pdf`)
![QuotaPulse 2-Page CFO Statement](docs/screenshots/document-print.png)

---

## How Hyper Elements Was Used

1. **Unified Brand Theme (`defineTheme` in [`src/theme.ts`](src/theme.ts)):** Centralizes the financial ledger palette, typography scale (`Archivo`, `Inter`, `JetBrains Mono`), and button variants (`ink`, `indigo`) across all four roots.
2. **Format-Aware Shared Components ([`src/components.tsx`](src/components.tsx)):**
   - `<DailyBurnTrajectorySvgChart />` uses Hyper Elements' `<Svg>`, `<Rect>`, `<Line>`, `<Circle>`, and `<Polygon>` primitives to plot 19 days of actual daily burn bars (indigo for nominal, crimson for `>3σ` anomalies), 11 days of projected burn bars, the `$1,956/day` baseline mean line, the `$50,000` cap ceiling, and the cumulative trajectory curve.
   - `<EmailQuotaGaugeTable />` renders a 20-cell segmented quota meter using pure email-safe `<Table>` primitives so Classic Outlook on Windows renders the utilization gauge without SVG support.
3. **Brand Template Guardrails ([`src/template.tsx`](src/template.tsx)):** Uses `template()` and `field.slot()` from `@hyper-elements/react/template` with `lint({ kind: "transactional" })` from `@hyper-elements/lint`.
4. **Validation, Outlines & Local Email-Client Simulation ([`src/render.tsx`](src/render.tsx) & [`src/check.tsx`](src/check.tsx)):**
   - All roots are validated via `validate()` and exported as structural text trees via `outline()` (`out/*.outline.txt`).
   - `renderInEmailClients()` from `@hyper-elements/email-clients` generates **7 local email client previews** (`outlook.html`, `outlook-com.html`, `outlook-com.mac.html`, `gmail.html`, `gmail.mac.html`, `apple-mail.html`, `apple-mail.iphone.html`) in `out/email-clients/`.
   - **Validation Result:** **`0 errors, 0 warnings`** across all four roots, PDF renderer, Canvas image renderer, Brand Template, and email-client checks.

---

## Reproduce & Run Locally

Requires **Node.js 20+**. All fonts (`Archivo`, `Inter`, `JetBrains Mono` in `.woff`) are bundled locally in `assets/fonts/` — zero external network requests or API keys are required.

```bash
# 1. Install dependencies
npm install

# 2. Validate & render all outputs into out/ (HTML, TXT, 2-page PDF, PNG, SVG, outlines, and 7 email-client previews)
npm run build

# 3. Run the standalone zero-warning validation & outline check
npm run check

# 4. (Optional) Regenerate the documentation screenshots in docs/screenshots/
npm run screenshots
```

---

## Repository Structure

```text
QuotaPulse/
├── assets/fonts/          # Bundled Archivo, Inter & JetBrains Mono WOFF fonts for deterministic PDF/PNG rendering
├── docs/screenshots/      # Rendered screenshots (hero-composite, canvas-card, page-full, email-preview, document-print)
├── out/                   # Generated HTML, plain-text, A4 PDF, PNG, SVG, structural outlines & 7 email-client previews
└── src/
    ├── data.ts            # Single telemetry log + Z-score anomaly detector, burn velocity forecast, cache & SLA math
    ├── theme.ts           # Shared defineTheme() FinOps ledger palette and typography scale
    ├── components.tsx     # Shared masthead, anomaly banner, 20-cell email quota gauge & <Svg> 30-day burn trajectory chart
    ├── email.tsx          # <Email> root (600px 90.3% spend cap & +24.73 sigma anomaly alert)
    ├── page.tsx           # <Page> root (1140px FinOps cost explorer & Batch API arbitrage portal)
    ├── document.tsx       # <Document> root (2-page A4 CFO chargeback statement & SLA credit audit PDF)
    ├── canvas.tsx         # <Canvas> root (1200x630 dark-mode Slack/PagerDuty webhook unfurl card)
    ├── template.tsx       # template() brand template (quotapulse.SpendAlert) with @hyper-elements/lint rules
    ├── check.tsx          # Standalone validation & outline() inspector (exits non-zero on any error or warning)
    ├── render.tsx         # Full multi-format build pipeline (render, renderPdf, renderImage, renderInEmailClients)
    └── screenshots.ts     # Playwright screenshot & hero composite generator
```
