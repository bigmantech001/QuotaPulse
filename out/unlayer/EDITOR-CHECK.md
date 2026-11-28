# Loaded in the hosted Unlayer editor

Run by `npm run unlayer:verify` on 2026-11-28 22:58 UTC: each `*.design.json` of the breach scenario was loaded into Unlayer's
public editor embed (`editor.unlayer.com/embed.js`) with `loadDesign()`, then exported with the editor's own
`exportHtml()`. A row passes when the editor was ready and its exported HTML still holds the figures the template shows.

| Design | Display mode | Editor ready | Editor's export | Figures in the editor's HTML |
| :-- | :-- | :-- | --: | :-- |
| ✅ Brand template (quotapulse.SpendAlert) | `email` | yes | 16 KB | ✓ ws_prod_vanguard_09<br>✓ $60,108<br>✓ Throttle Key eval_swarm_04 |
| ✅ Alert email | `email` | yes | 68 KB | ✓ ws_prod_vanguard_09<br>✓ $60,108<br>✓ Throttle Key eval_swarm_04 |
| ✅ Cost explorer page | `web` | yes | 62 KB | ✓ ws_prod_vanguard_09<br>✓ $60,108<br>✓ Throttle Key eval_swarm_04 |
| ❌ CFO statement | `document` | yes | 5 KB | ✗ ws_prod_vanguard_09<br>✗ $60,108 |

**1 of 4 did not come through the hosted editor.** The CFO statement's `document` display mode loaded no content in the public embed during this run, so it is not claimed as editor-verified; its design still round-trips through `fromDesign()` (see [REPORT.md](REPORT.md)).

![The brand template open in the Unlayer editor](../../docs/screenshots/unlayer-editor.png)
