# ADR-003 — Owner-only capture and evidence integrity

Accepted for staging; no anonymous machine ingress.

Authorization precedes locks and quota work. The modular gateway allowlists commands, rejects unexpected fields, validates server output, returns stable error codes and logs only route, outcome, correlation ID and duration. Guard failures are fail-closed. Legacy mutation budgets and AI daily quotas apply independently; fixed-size counters avoid new daily property keys. Apps Script locks serialize writers in one script project; they do not protect direct edits or another script project.

Stable request identity is scoped to the operation; retries return the previous receipt for the same payload. Changed payload with reused ID conflicts. Commitment updates carry expected revision and use explicit target state; a same-state replay is harmless. AI proposals are server-held and expire; already committed approved IDs can be recovered from the ledger. Confirmations report per-item outcomes, not atomic multi-operation transactions.

AI off means manual capture still works. No arbitrary tool calls, autonomous writes, external history sharing, or provider access from public preview. Gemini receives explicit consented capture text and approved definitions only.

The observatory uses a bounded date window and the configured aggregation over accepted records. It does not zero-fill missing days or compare different units. Current source precedence and historical formula parity still require workbook validation. It reports coverage, observed mean and range, not life scores or medical claims.

For iPhone Shortcuts use owner-authenticated Open URLs initially. Navigation intent only (view=quick-add or view=observatory); no data or credentials in the URL. A background machine write endpoint remains deferred until authentication, revocation, replay, permissions and device tests are accepted.

Residual risks: direct sheet edits, cross-project writers, partial Sheets operations, quota exhaustion, cache expiry, transport timeout with ambiguous outcome, workbook schema drift, malformed historical rows. The pilot remains owner-only on a private copy, with backups and reconciliation required. No distributed transaction or unattended health ingestion guarantee.
