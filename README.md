# YUTORI

**Make room for life.**

Personal intelligence for the things that matter — without turning life into a spreadsheet chore or a scorecard.

[Try Architecture 2.0 (fictional preview)](https://asish312.github.io/YUTORI/next/) · [Private pilot deployment](docs/DEPLOYMENT.md) · [Product roadmap](PRIORITIES.md)

- Living Day: one next useful action and configured observations.
- Personal Observatory: real 7/30/90-day evidence, coverage and observed-only statistics.
- Life Desk and Journal: commitments and optional reflection.
- Find / Ask: local command workspace, optional consented Gemini capture and explicit approval.
- iPhone-first: compact bottom navigation, Quick Add, optional companion shortcut and owner-authenticated Shortcut launch.

## Architecture 2.0

Google Apps Script + private Google Sheets, shared runtime contracts and checked ES modules. Vertical backend slices, named persistence operations, FSD frontend, separate server state and device preferences, isolated fictional preview. Build artifacts are generated; edit `src/` rather than generated HTML. Existing pilot is retained as a reversible deployment path.

- [Architecture decisions](docs/architecture/ADR-001-google-native-pilot.md) · [Boundaries](docs/architecture/ADR-002-boundaries.md) · [Integrity](docs/architecture/ADR-003-integrity.md)
- [Adversarial review](docs/architecture/ADVERSARIAL-REVIEW.md) · [30-day pilot](docs/architecture/PRODUCT-PILOT.md) · [Current status](PROGRESS.md)
- `npm install` · `npm run validate` · `npm run package`

**Status:** owner-only staging pilot. Source and matching artifacts are checked in; no live migration, automatic Health ingestion, real Gemini acceptance or production certification. Public preview is session-only fictional data. Never commit personal data or secrets.

## License

[GNU GPL-3.0-only](LICENSE).

Web-first pilot: [Gemini draft workflow](docs/GEMINI_DRAFT_WORKFLOW.md). Reuse the existing Manual_Entry tab for optional direct/scheduled Gemini proposals; owner review is required. First deploy the original workbook with Gemini disabled. iPhone Shortcuts is intentionally deferred.

Explore [Quiet Observatory UI](docs/UI_EXPERIENCE.md) and the [interactive demo](https://asish312.github.io/YUTORI/next/).
