# Adversarial review — architecture 2.0 pilot

## Threats addressed

| Failure mode | Guard / evidence |
|---|---|
| Prototype key or unknown RPC | Allowlisted gateway with null-prototype route map; strict decoder |
| Unknown or malformed input/output | Runtime schema rejects extras and invalid dates; server errors sanitized |
| Unauthorized request / disabled feature | Owner authorization before lock; server feature and staging gates |
| Timeout and retry | Stable draft ID; identical replay and payload conflict checks; user told not to start a second draft |
| Double approval / expired proposal | Per-item receipt and prior accepted record lookup |
| Stale task edit | Expected revision on modular UI; same-state replay harmless |
| Late snapshot response | Generation guard and explicit selected-date check |
| Missing values | Null preserved in history; chart gaps, observed-only statistics |
| Provider prompt injection | No raw command executor; server validates allowed activities and requires approval |
| Public preview leakage | Fictional in-memory adapter only; private HTML fails closed |
| Personal logs | Structured metadata only; no payload or provider text |
| Motion / mobile clutter | Compact workspace, optional companion, reduced-motion rule |

## Remaining blockers before production

- CI verification of the latest commit, mobile Safari browser/device acceptance and live GAS deployment tests; isolated JS assertions are not a substitute.
- Raw_Events, Commitments and Manual_Entry have named owning files and projected read operations. The Apps Script runtime remains global, and the bridge is transitional; typed module isolation does not yet cover every legacy helper. Legacy RPCs still exist under owner authorization. Do not claim complete vertical-slice persistence isolation.
- Direct workbook editing or another Apps Script project bypasses script lock; no ACID transaction guarantee. Backups, source precedence, formula parity, partial-write reconciliation and restore tests required before cutover.
- A failed response may hide an already committed write. Draft ID survives retries while the dialog remains open; closing/reloading can lose it. Inspect ledger after ambiguous timeout before resubmitting. Durable outbox and correction workflow are deferred.
- The Observatory rejects incompatible units or malformed numeric rows. Observed mean still depends on the current registry aggregation; historical aggregation/source-policy changes must be versioned before long-run comparisons. Do not silently compare incompatible histories.
- No certified live Gemini, automated Apple Health, Shortcuts machine capture, recurring schedules or weekly intelligence. Keep off until each is proven.
- No measured performance or accessibility certification. No background triggers enabled.

Decision: release the next architecture as an opt-in owner-only staging pilot, with prior UI retained. Not production certification.
