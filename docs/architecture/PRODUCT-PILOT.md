# YUTORI — prove the product before expanding it

Status: proposed acceptance targets, not observed results.

## Minimal daily loop

1. Morning: one useful priority or pending responsibility; no daily planning ceremony.
2. During the day: capture an explicit observation/commitment via one Shortcut or manual web action; automate only approved, actually available signals.
3. Evening: optional short reflection, no mandatory mood or life score.
4. Weekly: evidence-backed review with one actionable adjustment, including insufficient-data status when appropriate.

Start with at most three manual routines chosen by the owner. Reading/focus, a meaningful commitment and optional reflection are candidates, not mandated trackers. A separate approved Apple Health aggregate (e.g. steps or sleep) may be added only after device permission, source precedence, missing-vs-zero and ingestion replay tests. No new data category unless it changes a real decision. FINORA owns finance; Growing Together owns family/child records.

## Pilot sequence (30 days after successful private staging smoke test)

- Days 1–7: manual-first, AI disabled. Validate capture, status transitions, reload, retries, corrections/recovery limitations and private workbook integrity. Identify which actions are actually useful.
- Days 8–14: add one explicit Shortcut capture path only after the authentication and idempotency gate. Measure interactions and verify retries. Do not rely on untested background health capture.
- Days 15–21: inspect observed-only 7/30-day history and useful signals. Exclude gaps, disclose denominators and no unsupported inference. Validate any selected automation under actual conditions.
- Days 22–30: optional AI capture and weekly evidence summary only where consent and privacy permit; keep deterministic workflow usable independently. Review what to keep, simplify or remove.

## Acceptance scorecard (targets, not promises)

| Indicator | Proposed target |
|---|---|
| Capture friction | Typical explicit capture in <= 10 seconds; measure on actual iPhone |
| Daily burden | <= 2 minutes on typical days; no required journal |
| Reliability | No duplicate accepted records on retry; no silent write loss in controlled acceptance tests |
| Usefulness | At least one decision improved or responsibility caught per week |
| Sustainability | Voluntary continued use by day 30 without adding a new tracking obligation |
| Trust | Missing is not zero; no unauthorized writes or data disclosure; recovery tested before production |
| Optional AI | Manual capture, Find and evidence review remain useful when off |

Measure by small weekly notes rather than adding another telemetry system. An unused feature is a deletion candidate. Do not invent engagement, score health, or optimize for screen time. If the product fails the usefulness gate, simplify the workflow rather than adding technology.

## Release gates

Current Apps Script pilot remains the rollback path. The new src/ architecture now includes a compiled private frontend/RPC artifact and a fictional end-to-end preview. Strict typecheck/build/CI results are reported by GitHub Actions. Actual workbook/device verification remains required before replacing the current runtime. Test owner authorization, no direct cross-module writes, stable request identity, rate limiting, conflict/replay, formula protection, privacy, restore and migration reconciliation. Automated capture, recurring tasks, longitudinal signals, weekly reviews and a production migration are not certified or implied by this plan.
