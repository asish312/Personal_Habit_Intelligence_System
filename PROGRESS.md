# YUTORI — current release state

2026-12-13 · main · owner-only pilot, not production migration.

## Implemented
- Modular public fictional preview and generated private Apps Script HTML; private runtime does not silently fall back to demo.
- Validated, locked and idempotent activity/task writes; manual READY inbox; owner-only workbook adapter; staging preflight and feature flags.
- Evidence-only next action, local Find / Ask YUTORI (Ctrl/Command+K), explicit AI requests, batch approval receipts and partial-failure retry. One refresh after batch; stale read responses are discarded.
- Quiet defaults: optional living flower and particles off for new users; existing device preferences retained. No new mascot or finance-specific UI.
- Eight bundled frontend modules and five backend modules parsed in isolated JS. 18 living-rule/next-action assertions and 22 simulated staging/batch assertions passed. Actual browser and Google runtime validation remains required.

## Gates
1. Private workbook copy, preflight, manual write and reload smoke test; follow [deployment guide](docs/DEPLOYMENT.md).
2. Optional Gemini validation with private key and explicit activity consent; test expiry, partial approval and provider failure.
3. Validate workbook formula parity and migration contract. Add historical analytics, recurrence, correction and source reconciliation only with tested data ownership. Apple Health/Shortcuts and unattended automation are not implemented.
4. Archive unique tips and delete obsolete branches through GitHub UI; keep main. [Roadmap](PRIORITIES.md) is the sole detailed plan. Deferred 3D research remains in [The Little World](docs/THE_LITTLE_WORLD.md).

No live workbook, credentials, deployment, or real Gemini requests are part of this repository change.

## Mobile refinement — 2026-12-13
- Adapted latest FINORA workspace and preference isolation pattern (reference commit 138b0054ef597cd30f2cf9dc495edbdc45f4e00d). Compact mobile header; bottom-sheet Find / Ask and Quick Add; opt-in static companion shortcut, independent processing motion and local next-action preference. No new animated character, new sheet or automatic AI calls.
- Removed duplicate inline Ask cards; preserved manual capture and configuration gates. Added keyboard result navigation and dialog focus restoration. Private bundle regenerated.
- Added preference/priority checks. Browser and live Apps Script verification still pending.
