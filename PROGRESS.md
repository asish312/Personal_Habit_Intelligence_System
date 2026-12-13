# YUTORI — implementation progress

Updated: 2026-12-13 (Asia/Kolkata). Product: **YUTORI — Make room for life.**

## Owner decisions
- Build a minimal, intelligent, manual-first system. No Apple Shortcut or AI provider is required for core operations.
- Google Sheets is canonical storage; Apps Script owns validation and recoverable operations; prefer transparent formulas for simple deterministic analytics and configuration for ordinary trackers.
- Obsidian & Moonstone: pitch black, crystal glass, restrained champagne/jade highlights, meaningful motion with an off switch.
- The Little World is deferred until genuine independent 3D characters are feasible. No 2D character models, grouped mascot animation or mandatory companion. Core UI has priority.

## Current evidence / status
| Area | Status | Evidence or remaining gate |
|---|---|---|
| Repository | Planning baseline | Existing README and PRIORITIES; this commit records progress, not a deployment |
| Local foundation v0.1 | Prototype outside Git | Apps Script Core.gs, Code.gs, Setup.gs, AI.gs, Index.html, manifest; local preview and test sources exist in the conversation workspace |
| Workbook | Reviewed legacy input | 17 worksheets; proposed additive staging prototype uses existing Activity_Config, Raw_Events, Commitments, Manual_Entry; no live migration |
| Manual capture / task operations | Local prototype | Configuration-driven inputs, independent events, task create/complete, manual inbox reconciliation; live writes unverified |
| AI | Local proposal flow | Optional Gemini adapter, confirmation and validation; no verified live model calls |
| Domain tests | 10/10 passed locally on 2026-12-13 | Date, zero/null, unknown activity, range, options, snapshots, session sum, confirmed miss, formula injection, registry and request keys |
| Browser | Prior local preview smoke checks reported | Desktop/mobile Chromium; not live Apps Script or Safari certification |
| The Little World | DEFERRED | Earlier SVG/CSS character experiments are not approved as final or production features |
| Production | NOT READY | No staging workbook migration, owner authorization, live formula verification, real AI call, deployment or pilot acceptance |

The prototype uses an additive legacy workbook approach and does not implement the five-tab target in PRIORITIES.md. Resolve that contract explicitly before migration; keep the original workbook backed up. Do not expose real personal data or secrets in the public repository. The source package is not represented as checked in by this documentation commit.

## Next work — in order
- [ ] P0: finalize storage and configuration contract; map existing workbook fields, formulas, IDs and data ownership; retain useful legacy calculations.
- [ ] P1: import reviewed, sanitized source into Git; add fixtures and CI; validate lock/retry/conflict/replay, safe sheet staging and source-aware aggregation. Reconcile the additive prototype with the five-tab target.
- [ ] P2: manual-first Today, Life Desk, Patterns/Rhythm, Journal and Settings; configurable quick capture, permanent task IDs, recurrence, corrections, historical evidence and missing-vs-missed distinction. AI disabled acceptance test.
- [ ] P3: formula-driven summaries and meaningful analytics; test mobile Safari and desktop, accessibility, performance, reduced-motion and offline/error UX.
- [ ] P4: optional Gemini bounded tool proposals, explicit approval for sensitive operations, privacy/cost limits, provider outage fallback, daily and weekly review.
- [ ] P5: staging migration dry run and reconciliation; owner-only deployment and pilot. Apple Health, Siri, Shortcuts and Notes are optional later integrations.
- [ ] P6: evaluate [The Little World](docs/THE_LITTLE_WORLD.md) only after the core is useful; do not block release on 3D.

Maintain this file with implementation commits, test results, known gaps and migration/deployment status. Mark complete only after the applicable acceptance gate.

## v0.2 browser preview
- Source checked in under docs/ with modular CSS, shared state/transport, views, interactions and optional living visuals. Based on earlier working preview, not a separate mockup.
- Added deterministic adaptive palette, glowing tree/planet, capped particles, coverage flower, configurable local command assistant, and per-feature flags. No true Gemini call in public preview; no 3D characters.
- Rule test file added; execution and full browser verification still pending. The prior 10 domain tests apply to the earlier local prototype only.
- GitHub Pages publishing source must be configured; private Apps Script source and migration/deployment still open. See docs/DEPLOYMENT.md.

### Staging backend source integration
- Added owner-only Apps Script modules, private HTML build script, explicit staging setup guard, validated manual entry/task/inbox endpoints and optional Gemini capture with expiring server-held proposals. This is an additive legacy staging adapter, not the final five-tab migration.
- Public preview rule assertions: 12 passed against committed JS in isolated execution. Earlier local core suite: 10 passed on rerun; new committed backend test file added. Device/browser integration, formula parity, Apps Script/Gemini and Pages publication remain unverified.
- No private workbook, personal data or API keys committed. No live deployments or migrations performed. 

## Staging deployment readiness review (2026-12-13)
- Uploaded legacy workbook reopened: 17 tabs, required legacy headers match, 26 Raw_Events, 2 commitments, 13 submitted Manual_Entry rows, no duplicate nonblank raw idempotency keys. Formula parity remains open.
- Added staging-only guard, safe setup and read-only validateStagingWorkbook; owner-only manifest. Setup disables writes/AI/legacy commands and removes legacy 1 kg target. No live sheet changed.
- Branch review: main active; feat/phis-v1-foundation has 46 unique commits (tip da7df002f6173658dfae854dfa60e9aea3d56027), license-gpl-v3 has 2 (tip 94a241e4a2a05bbe2b65114c562c5df16aeba5ff). Preserve tips before deletion. Target sole branch master; connector cannot rename/delete refs. No new branch created.
- Private staging setup only; no production certification. See docs/DEPLOYMENT.md.

### Deployment package checks
- Copy-ready deployment/Index.html bundles all 7 JS modules and 2 stylesheets; concatenated frontend and all 5 backend modules parse successfully.
- 10 backend core, 12 living-rule, and 15 simulated staging assertions passed in isolated JS execution (37 total). The staging test uses synthetic Sheets/service mocks, not a deployed Google runtime. Added tests/staging.test.cjs for reproducibility.
- No real workbook writes, live Google authorization, formula recalculation or actual Gemini requests verified. Public Pages enabled previously but live URL unverified. Start owner-only staging; production gate remains open.
