# ADR-001 — Google-native, modular, value-first pilot

Status: Accepted direction for the pilot, 2026-12-13. Not deployment approval.

## Context

YUTORI is a personal life intelligence product, primarily for one owner in the Google ecosystem, with iPhone Shortcuts as the intended low-friction capture client. The product must demonstrate durable utility before any infrastructure migration. Existing private Google Sheets remain authoritative. FINORA and Growing Together retain their independent ledgers; no cross-project database access is authorized.

References reviewed: FINORA-Living-World 138b0054ef597cd30f2cf9dc495edbdc45f4e00d; GrowingTogether a92f58174a66bb64518b837245266886f869e3f1; YUTORI baseline 4fa6687fdc25ec27f2e8bd03431be8e500a9af42.

## Options

| Approach | Benefit | Cost / risk |
|---|---|---|
| Apps Script, Sheets, modular ES modules and shared checked contracts | Fits existing data, low operating overhead, reversible migration | Quotas, no general ACID transactions, deployment packaging and authorization constraints |
| Next.js + managed PostgreSQL/Supabase | Managed SQL transactions, richer hosted frontend | New hosting, identity, privacy, data migration and maintenance |
| Vite/React + Fastify + PostgreSQL | Explicit API, excellent module and database control | Highest operational burden; no current evidence that scale requires it |

## Decision

Keep Google Sheets and owner-only Apps Script for the pilot. Use iPhone Shortcuts (manual first, automation only after authorization and reliability acceptance), optional Siri, and a responsive web application for interpretation, review and configuration. Use strict checked ES modules, contract-first request/response decoders, vertical slices, FSD public APIs, and ports for Sheets, clock, auth, logging, AI and ingestion. Package the modules for Apps Script; source modules do not imply direct native ESM support in the runtime. Keep the proven pilot path available until the replacement passes parity and deployment smoke tests.

Google Sheets formulas may derive transparent, rebuildable projections; backend rules own validation and writes. One authoritative record per observation. LockService helps coordinate writers within one script project but does not provide distributed transactions or guard direct workbook edits. Use stable request IDs, payload conflict checks, explicit state transitions, bounded quotas, sanitized structured logs and reconciliation. Do not place secrets or personal payloads in source, public demos or logs.

Separate server state, ephemeral form drafts and device preferences. AI is optional and fail-closed; no autonomous mutations, and no automatic disclosure of health, finance or family history. External providers are adapters, never domain authorities. Keep the source of truth private. No new scheduled triggers or workbook migration until explicitly tested.

## Shortcut trust boundary

The existing owner-only browser RPC cannot be assumed callable by a background Shortcut. First prove a minimal authenticated request and replay on the actual iPhone. If a separate machine ingress becomes necessary, design a dedicated limited-scope, revocable, rotated credential and signed/replay-aware request contract, test platform authentication and ensure it shares the canonical write authority. Never relax the browser app to anonymous access to make a Shortcut work. Do not install or schedule integrations before this gate. Offline/locked device and permission failures must be observable, never recorded as zero.

## Reconsider if

Measured latency, quota failures, growth, concurrent writer requirements or recovery needs repeatedly prevent accepted daily use despite batching and bounded reads. Revisit a managed relational store before considering distributed services. No migration merely for architectural novelty.

## Sources

- Google Apps Script quotas: https://developers.google.com/apps-script/guides/services/quotas
- Google web apps: https://developers.google.com/apps-script/guides/web
- Google performance practices: https://developers.google.com/apps-script/guides/support/best-practices
- LockService: https://developers.google.com/apps-script/reference/lock/
- Apple personal automations: https://support.apple.com/en-in/guide/shortcuts/-apd602971e63/ios
- Feature-Sliced Design: https://feature-sliced.design/docs/reference
