# YUTORI

**Make room for life.**

Personal intelligence for what matters, without turning life into a scorecard.

[Open the interactive preview](https://asish312.github.io/YUTORI/) · [Deploy your private app](docs/DEPLOYMENT.md)

## One deployment folder

**Copy everything inside [apps-script/](apps-script/) to your Apps Script project.** It already contains the generated Index.html and Gateway.gs. There is no second deployment folder, fallback UI or build step for manual installation.

| Folder | Purpose |
| --- | --- |
| apps-script/ | All files required for private deployment |
| src/ | Modular application source, shared contracts and demo runtime |
| docs/ | Public fictional preview and documentation |
| scripts/ | Development-only build and boundary checks |
| tests/ | Automated validation |

Use your existing Google Sheets workbook. Start with manual capture, observation history, commitments and reflections. Optional Gemini uses the existing Manual_Entry sheet; Shortcuts comes last. No additional spreadsheet design or infrastructure.

## Development

`npm install` · `npm run format` · `npm run build` · `npm run validate`

Edit source in src/ or backend domain files in apps-script/. Generated apps-script/Index.html, apps-script/Gateway.gs and docs/index.html must be rebuilt together using npm run build. The old /next/ public URL redirects to the single current demo.

[UI experience](docs/UI_EXPERIENCE.md) · [Gemini workflow](docs/GEMINI_DRAFT_WORKFLOW.md) · [Architecture decisions](docs/architecture/ADR-002-boundaries.md) · [Progress](PROGRESS.md)

Private deployment remains an owner-only staging pilot. Public preview uses fictional session-only records. Never commit real personal data or secrets.

[GPL-3.0-only](LICENSE).

Source formatting uses pinned Prettier with a preferred 100-character line width. CI rejects unformatted authored code. Generated HTML and Gateway are rebuilt, not hand-edited; their consistency is checked separately.
