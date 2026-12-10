# Personal Life Intelligence System
## Product & Architecture Blueprint

**Status:** Foundation proposal  
**Repository:** asish312/Personal_Habit_Intelligence_System  
**Default branch:** main  
**Implementation status:** Greenfield. The repository currently contains planning documents only.

---

## 1. Product intent

Build a personal intelligence system that helps a person understand how they are living, notice meaningful patterns, make deliberate choices, and gradually align everyday behaviour with what matters to them.

This is not a conventional habit tracker, productivity scoreboard, medical device, or chatbot wrapped around a spreadsheet.

**Product promise:** help me see my life more clearly and choose my next step more intentionally.

The system should make room for health, focus, relationships, learning, rest, experiences, purpose, and contribution. These are lenses for reflection, not mandatory categories or scores. The user defines which dimensions matter and how they change over time.

### Product principles

1. **Meaning before measurement.** Collect a metric only when it can answer a useful question or support a user-defined intention.
2. **Evidence before interpretation.** Separate captured facts, deterministic calculations, statistical associations, and AI-generated hypotheses.
3. **Agency before automation.** The system can observe and recommend automatically; consequential changes require explicit approval.
4. **Consistency without shame.** No punitive streaks, guilt language, or assumptions that every day should be maximally productive.
5. **Private by default.** Minimise collection, restrict access, avoid unnecessary third-party services, and make data export and deletion possible.
6. **Quiet intelligence.** Notify only when something is useful, timely, and actionable.
7. **Composable by design.** New Shortcuts, data sources, metrics, agent tools, and screens should be added through configuration and stable contracts rather than rewrites.
8. **Graceful uncertainty.** Missing, delayed, estimated, or low-confidence data must be visible and must never be silently presented as fact.

## 2. Product experience

The visual direction takes inspiration from the engineering and interaction quality of FINORA Living World, not its financial metaphors or visual identity.

### Experience character

- An immersive, responsive digital environment with depth, restrained glow, subtle particles, and purposeful transitions.
- A calm visual hierarchy: today's meaningful signal first, deeper analysis when requested.
- One coherent AI companion, not a collection of decorative characters.
- Charts and visualisations must explain something. Motion must not obscure data or slow down common tasks.
- Mobile-first capture and review, with a complete and readable desktop experience.
- Respect reduced-motion preferences, accessibility, contrast, text scaling, and touch targets.

### Primary experience areas

| Area | User question | Experience |
|---|---|---|
| Today | What is worth noticing today? | Daily narrative, key signals, capture freshness, chosen intentions |
| Patterns | What is changing and why might it be? | Trends, comparisons, associations, day-of-week rhythms |
| Life dimensions | How am I doing in the areas I care about? | User-defined lenses, not universal grades |
| Memory | Have I experienced this before? | Daily reflections, weekly/monthly summaries, significant events |
| Experiments | What small change could I test? | Hypothesis, baseline, duration, outcome and reflection |
| Companion | Help me understand or decide. | Evidence-grounded conversation and approved actions |
| Data health | Can I trust what I am seeing? | Missing sources, duplicates, stale syncs, estimates and errors |
| Settings | What does the system know and control? | Sources, goals, permissions, privacy, notifications and export |

### Narrative, not scoreboards

A daily view should answer: What happened? What is notable compared with my own baseline? What is missing or uncertain? What did I say mattered today? What is one useful reflection or next step?

Do not invent a single overall life score. Health, relationships, learning and purpose are not interchangeable quantities.

## 3. System context and data flow

The iPhone Shortcuts are independent capture clients. Each writes events through a shared ingestion contract. The app reads the same canonical records and derived summaries that the agent uses.

\`\`\`mermaid
flowchart TD
  subgraph CAPTURE["Capture sources"]
    A["Sleep & recovery Shortcut"]
    B["Movement & exercise Shortcut"]
    C["Habits & intentions Shortcut"]
    D["Screen-time Shortcut"]
    E["Manual / voice capture"]
  end
  A --> API
  B --> API
  C --> API
  D --> API
  E --> API
  API["Versioned ingestion API"] --> VALIDATE["Validate, authenticate, deduplicate"]
  VALIDATE --> LOG["Append-only capture ledger"]
  LOG --> NORMAL["Normalise & aggregate"]
  NORMAL --> SHEETS["Google Sheets — canonical store"]
  SHEETS --> ENGINE["Deterministic intelligence services"]
  ENGINE --> READ["Read/query API"]
  ENGINE --> MEMORY["Daily / weekly / monthly memory"]
  READ --> APP["Living World application"]
  READ --> TOOLS["Agent tool registry"]
  MEMORY --> TOOLS
  TOOLS --> AGENT["Personal life companion"]
  AGENT --> APP
  AGENT --> PROPOSAL["Proposed action"]
  PROPOSAL --> APPROVAL["User approval"]
  APPROVAL --> EXEC["Allowlisted action executor"]
\`\`\`

### Responsibility boundaries

- **iPhone Shortcuts:** collect and submit source observations; they do not calculate global scores or write directly into presentation-specific tables.
- **Apps Script:** authenticated ingress, validation, idempotency, storage access, deterministic analytics, scheduling, read APIs, and controlled action execution.
- **Google Sheets:** inspectable canonical store for the initial implementation.
- **Application:** render server-provided data, visualisations, explanations and interaction states; do not create a second analytics implementation.
- **Agent:** plan questions, call allowlisted tools, interpret returned evidence, explain uncertainty, and propose actions.
- **LLM provider:** replaceable service behind an adapter. Provider-specific response formats must not leak into domain logic.

## 4. Event-first data contract

### Why not one append-only row per day?

Different Shortcuts can run at different times and may retry after network failures. A sleep record, a habit check-in and a screen-time record are separate observations. Treating each submission as a complete daily row risks overwriting data, creating duplicate days, or making partial capture look complete.

Use an append-only capture ledger as the ingestion boundary. Derive a daily consolidated view from the events. Corrections should be explicit correction or superseding events; do not silently rewrite the original observation.

### Common event envelope

Every Shortcut submission must use a shared envelope:

| Field | Requirement | Meaning |
|---|---|---|
| event_id | Required, globally unique per submission | Idempotency key |
| schema_version | Required | Payload contract version |
| source_id | Required | Stable identifier for the Shortcut/source |
| event_type | Required | E.g. sleep.recorded, habit.checkin |
| occurred_at | Required ISO-8601 with offset | When the observation happened |
| captured_at | Required ISO-8601 with offset | When the phone captured it |
| timezone | Required IANA timezone | Local interpretation context |
| subject_date | Required local date | Day to which the observation belongs |
| payload | Required object | Typed source-specific values |
| quality | Optional structured metadata | Source, confidence, estimate/manual flags |

The server adds received_at, ingest_status, and a server request ID. Never trust a client-supplied timestamp as server receipt time.

### Ingestion rules

1. Validate required envelope fields and payload types.
2. Authenticate each source using a revocable per-client credential; do not embed a permanent secret in a publicly inspectable Shortcut.
3. Reject unsupported schema versions with a clear machine-readable response.
4. Enforce idempotency on event_id; a retry returns the original result and does not create a second record.
5. Preserve the original payload and source metadata in the ledger.
6. Record validation failures in a controlled error log without exposing secrets.
7. Return a compact response containing ok, event_id, duplicate, and a safe error code when applicable.
8. Never assume all sources have arrived when building a daily summary. Track expected, received, stale and unavailable sources separately.

### Initial event families

Start with only the data supported by the existing specification:

- sleep.recorded: sleep duration, bedtime, wake time, source and quality.
- recovery.recorded: resting heart rate, HRV and measurement context.
- movement.recorded: steps, exercise minutes and activity timing where available.
- body_measurement.recorded: weight and measurement context.
- screen_time.recorded: total and optional per-app duration.
- habit.checkin: habit ID, completion state, optional note and local date.
- reflection.recorded: mood/energy/focus ratings, win, blocker, tags or free text when the user chooses to provide them.
- intention.recorded: user-defined intention and optional outcome.

Do not add water, meals, alcohol, caffeine, relationships or other categories merely because an AI could analyse them. Add a source only when the user wants it and a reliable capture method exists.

### Logical spreadsheet model

These are logical responsibilities, not a command to create every tab immediately. The physical workbook layout should be finalised during the schema implementation phase.

| Logical table | Responsibility | Write policy |
|---|---|---|
| CAPTURE_LOG | Original accepted and rejected event envelopes | Append-only |
| DAILY_SUMMARY | Consolidated per-day facts and source completeness | Derived |
| HABIT_DEFINITIONS | User-defined habits, dimensions and active dates | Controlled update |
| GOALS | User-defined targets and effective dates | Controlled update |
| ANALYTICS | Trends, baselines, comparisons and statistical results | Derived |
| MEMORY | Daily/weekly/monthly reflections with provenance | Append/version |
| EXPERIMENTS | User-approved behaviour experiments and outcomes | Controlled update |
| CONFIG | Source registry, thresholds, feature flags and provider config | Controlled update |
| ACTION_LOG | Agent proposals, approvals, execution and results | Append-only |
| SYSTEM_LOG | Operational events and safe error details | Append-only |

Every table needs a documented primary key, field types, timezone policy, retention policy, and owner of writes. Avoid sheet-column positions as an implicit API.

## 5. Deterministic intelligence before AI

The following must be computed by ordinary, tested code:

- Daily source completeness and freshness.
- Habit completion counts and rates, with user-defined habit schedules.
- Current and historical consistency windows, without moralising streak language.
- Rolling averages and period comparisons with sample counts.
- Personal baselines and deviations.
- Day-of-week and context-aware summaries where sample size is sufficient.
- Correlations only when sample size, missingness and confounders are disclosed.
- Data quality, duplicate and outlier flags.

Every analytical result should carry its metric and period, value and unit, comparison/baseline definition, sample count, source coverage, calculation version, and caveat or confidence classification.

Do not infer causation from correlation. Do not claim sleep caused low focus based on a handful of observations. Do not compare weekends, travel, illness or unusual days as if context were identical unless the analysis explicitly accounts for it.

### Scores policy

- Avoid a universal life score.
- Avoid opaque AI-generated health, discipline or focus scores as authoritative measurements.
- If the user wants a personal rating, store it as a subjective self-report with its own scale and wording.
- AI may summarise, but must not silently convert a narrative impression into a clinical or objective score.
- Health-related information is for personal reflection, not diagnosis or treatment advice.

## 6. Agent architecture

The agent is a tool-using reasoning layer, not a direct spreadsheet operator.

### Initial read-only tool registry

| Tool | Contract purpose |
|---|---|
| get_today_summary(date?) | Consolidated day, source freshness and caveats |
| get_metric_trend(metric, range, interval?) | Time series, baseline and sample count |
| get_habit_history(habit_id, range) | Habit check-ins and consistency |
| compare_periods(metric_or_dimension, period_a, period_b) | Like-for-like comparison |
| find_patterns(question_scope, filters) | Supported pattern retrieval with evidence |
| find_similar_days(date, criteria) | Similar days with explicit matching criteria |
| get_memory(range, granularity) | Daily, weekly or monthly reflections |
| get_data_quality(range?) | Missing, stale, duplicate and estimated data |
| get_user_intentions(range?) | User-defined priorities and active intentions |
| get_experiment(experiment_id?) | Experiment design, baseline and outcome |

Tool contracts must define validated inputs, bounded date ranges, maximum result sizes, typed outputs, error codes and permission level. Tools return structured evidence, not arbitrary spreadsheet ranges.

### Agent response protocol

A grounded answer should distinguish:
1. **What the data shows** — facts and computed results.
2. **What it may suggest** — plausible interpretation, explicitly labelled.
3. **What is unknown** — missing data, small sample, confounders.
4. **What could be tried** — one proportionate option, not a command.

The agent should ask a clarifying question when the intent or evidence is insufficient. It must not fabricate unavailable data or pretend to have executed an action.

### Authority levels

| Level | Capability | Policy |
|---|---|---|
| Observe | Read approved personal data | Automatic, scoped |
| Analyse | Run deterministic tools and compare evidence | Automatic |
| Reflect | Explain and ask useful questions | Automatic |
| Recommend | Suggest goals, experiments or plans | No mutation |
| Act | Change a goal, create a reminder or modify a plan | Explicit user approval and audit log |

No arbitrary code execution, unrestricted sheet access, hidden tool calls, or unapproved outbound messages. Every action needs a preview, clear scope, confirmation, result and audit entry. Support cancellation and reversal where technically possible.

## 7. Memory design

Memory should preserve useful context without treating every AI sentence as truth.

- **Daily memory:** concise reflection linked to the underlying day and source coverage.
- **Weekly memory:** recurring patterns, changes, exceptions and unresolved questions.
- **Monthly memory:** longer-term shifts, experiments and user reflections.
- **Milestone memory:** significant events explicitly marked by the user.

Every generated memory record should include its date range, source record IDs or query provenance, model/provider version, prompt version, generation timestamp and user feedback status. Corrections create a new version; they do not erase the source facts.

Semantic embeddings are a later optimisation, not a prerequisite. First implement metadata filters and reliable date/metric retrieval. Add vector search only when real usage demonstrates that keyword and structured retrieval are insufficient.

## 8. Life experiments and meaningful direction

The system should help the user test small changes rather than issue generic advice.

An experiment contains a user-owned question or hypothesis, the behaviour being tested, a realistic duration, relevant baseline measures, context to record (travel, illness, unusual workload, etc.), a review date, observed outcome and the user's own interpretation.

Example: “Does a short walk after lunch help my afternoon focus?” Compare a defined baseline and trial period, report missing data and other changes, and avoid claiming causation from an uncontrolled experiment.

Intentions and life dimensions are user-defined, editable and optional. The system must never decide that career output is more valuable than family presence, or that rest is a failure.

## 9. Technical direction

### Initial stack

- **Capture:** iOS Shortcuts and supported Apple Health reads.
- **Backend:** Google Apps Script web app and time-based triggers.
- **Canonical store:** Google Sheets, with a documented schema and controlled write paths.
- **Application:** HTML/CSS/JavaScript served by Apps Script, using a modular component and service structure inspired by FINORA Living World.
- **AI:** provider adapter around a hosted LLM; provider and model configured outside domain logic.
- **Notifications:** optional provider adapter, disabled until explicitly configured.
- **Tests:** pure JavaScript domain tests runnable with Node.js, plus Apps Script boundary/preflight checks.
- **CI:** GitHub Actions for linting, schema/contract validation and tests.

### Suggested source organisation

Final names may be adjusted after the first implementation review.

\`\`\`text
src/
  app/                 # App entry, routing, view composition
  components/           # Reusable UI components
  styles/               # Tokens, themes, responsive and motion rules
  client/                # API client and client-side state
  server/
    api/                # doGet/doPost and request routing
    ingestion/          # Auth, validation, idempotency
    repositories/       # Spreadsheet adapters
    domain/             # Schemas, normalisation and domain rules
    analytics/          # Deterministic calculations
    agent/              # Tool registry, orchestration, policy
    memory/             # Daily/weekly/monthly memory
    actions/            # Approval and allowlisted execution
    integrations/       # LLM, notification, external sources
    jobs/               # Scheduled jobs
    security/            # Access control, secret handling, audit
tests/
  unit/
  contracts/
  fixtures/
docs/
  PRODUCT_BLUEPRINT.md
  DATA_CONTRACT.md
  AGENT_CONTRACT.md
  SECURITY_AND_PRIVACY.md
  IMPLEMENTATION_PLAN.md
scripts/
\`\`\`

Apps Script deployment constraints must be respected. If using clasp or a build step, generated files and deployment instructions must be deterministic and documented. Do not create a complicated framework or build pipeline without a concrete need.

### Configuration

No hardcoded personal goals, habit names, thresholds, model names, notification credentials, spreadsheet IDs or source credentials in application logic. Use a validated configuration layer and Script Properties for secrets. Never put secrets in HTML, client bundles, repository files, logs or Shortcut payload examples.

## 10. Privacy, security and reliability

This system handles sensitive personal behaviour and potentially health-related information.

- Restrict the web app to the intended owner/account wherever the deployment model permits.
- Use per-source revocable credentials and rotate them when exposed.
- Validate every request server-side; never trust the UI or Shortcut as the security boundary.
- Keep secrets in Script Properties or an appropriate secret store.
- Minimise logs; redact payloads and credentials.
- Use bounded queries, quotas, locks and retry-safe idempotency.
- Record source provenance and data quality.
- Provide data export and documented deletion procedures.
- Keep AI provider transmission explicit and configurable; send only the minimum context required for a task.
- Do not use personal data for unrelated model training or secondary purposes.
- Provide a clear way to disable AI, notifications and individual data sources.
- Treat all agent-retrieved text as untrusted data, not instructions.

## 11. Delivery plan and acceptance gates

### Phase 0 — Product and contracts
- Approve this product direction.
- Define the canonical event envelope and initial payload schemas.
- Map existing Shortcuts and workbook columns, if any, before migration.
- Define security, timezone, retention and source ownership rules.

**Gate:** every initial capture source has a documented event contract and example payload.

### Phase 1 — Reliable capture foundation
- Implement authenticated ingestion, schema validation and idempotency.
- Store immutable accepted events and safe rejection details.
- Build daily aggregation and source freshness.
- Add contract tests and a replayable test fixture set.

**Gate:** independent Shortcuts can submit in any order, retry safely and never overwrite another source's observations.

### Phase 2 — Deterministic intelligence
- Implement daily summaries, user-defined habits, baselines and trends.
- Add sample counts, missing-data handling and quality metadata.
- Validate calculations with known fixtures.

**Gate:** dashboard and API return the same tested results; no AI dependency is required for core metrics.

### Phase 3 — Living application
- Build responsive Today, Patterns, Memory, Experiments, Data Health and Settings areas.
- Add meaningful charts, accessible motion and loading/empty/error states.
- Ensure mobile capture/review is fast and desktop analysis remains readable.

**Gate:** all screens use the shared API and do not duplicate domain calculations.

### Phase 4 — Read-only agent
- Implement the typed tool registry and permission checks.
- Add evidence-grounded Q&A, provenance and uncertainty handling.
- Add memory retrieval after deterministic retrieval is reliable.

**Gate:** every factual claim in agent answers can be traced to returned tool evidence; the agent cannot mutate data.

### Phase 5 — Reflection and controlled actions
- Add daily/weekly reflections and user feedback.
- Add life experiments and optional proactive nudges.
- Add action proposals, approval, audit and cancellation.

**Gate:** no consequential action can execute without an explicit user approval.

### Later possibilities, not initial scope

Semantic/vector memory, voice and image capture, predictive insights, additional wearable/calendar integrations, and more sophisticated agent planning are later options. Each must solve a demonstrated user problem before being introduced.

## 12. Definition of done

The foundation is not complete until:
- Every capture source has a versioned schema and stable identity.
- Retries do not create duplicate events.
- Partial days remain visibly partial.
- Original observations are preserved.
- Calculations are deterministic and covered by tests.
- The app and agent share the same read services.
- AI outputs are distinguishable from measured facts.
- Agent tools are typed, bounded and permissioned.
- Mutations require explicit approval and are audited.
- Secrets are absent from source control and client code.
- The interface works on phone and desktop and respects reduced motion.
- Setup, configuration, deployment, recovery and data export are documented.

---

## Appendix A — Existing specification disposition

The existing root documents remain useful as source material. Their core ideas are retained: iPhone-first capture, sleep/recovery/movement/habits/screen time, a Google Sheets-backed history, daily and weekly reflection, historical questions, and low-cost automation.

The following original ideas need refinement before implementation:
- Replace one complete daily append with independent, idempotent source events and a derived daily view.
- Treat discipline, health and focus scores as optional subjective or explicitly defined measures, not AI truth.
- Treat correlation and prediction cautiously, with sample sizes and caveats.
- Defer vector storage until structured retrieval proves insufficient.
- Keep model routing configurable and provider-independent.
- Add privacy, source authentication, auditability and user-approved action boundaries from the beginning.

## Appendix B — Reference implementation

[FINORA Living World](https://github.com/asish312/FINORA-Living-World) is a reference for responsive UI craft, modularity, configuration-driven behaviour, motion discipline and engineering quality. Do not copy its financial domain model, branding, colour semantics, or large files wholesale. Reuse patterns only after evaluating whether they fit this product.
