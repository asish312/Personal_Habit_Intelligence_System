# Try YUTORI — public preview v0.2

The public preview is a static browser app with fictional records. It supports manual activity logging, creating/completing commitments, date navigation, a journal, a daily evidence view, optional rule-based natural-language capture with confirmation, dynamic palette, landscape, particles and a six-petal coverage flower. No external AI or private account is connected. Captures are session-only; appearance preferences are local to the device. Do not enter sensitive personal data. No 3D characters are included.

## Publish
Repository Settings → Pages → Build and deployment → Source: Deploy from a branch → default branch (`main` until renamed to `master`) → /docs → Save. This branch publishing route needs no special workflow permission. GitHub Pages will build the static site. Expected URL: https://asish312.github.io/YUTORI/. Check the Pages deployment status; URL is not guaranteed until the site is published. For local use: `python -m http.server 8000 --directory docs`, open localhost:8000.

## Structure
- docs/index.html: shell
- docs/assets/base.css: original visual system
- docs/assets/foundation.js: shared utilities/state
- docs/assets/data.js: demo transport and private google.script.run adapter
- docs/assets/views.js: base renderers
- docs/assets/interactions.js: capture, tasks and proposal handling
- docs/assets/living-core.js: pure evidence/palette and local command rules
- docs/assets/living.js + living.css: optional atmosphere, flower, settings
- docs/assets/start.js: startup
- tests/living.test.cjs: rules checks

Run `node tests/living.test.cjs` and `node --check docs/assets/living.js` locally. Full browser/device testing remains required for the new version. Public static code is not the private Apps Script deployment. Private deployment needs owner-controlled script project, staging workbook, configuration, auth and validation; never copy personal records, keys or script secrets into this repository.

## Visual research
MDN [animation performance](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate) and [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion): small bounded DOM particle set, CSS transforms, visibility pause, no mandatory external renderer. Flower uses source coverage, never inferred life quality; no recorded value versus numeric zero is distinct. Time chooses palette only; activity coverage modulates lighting. This is deterministic, not AI. True real-time 3D remains deferred. [GitHub publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). [Apps Script web apps](https://developers.google.com/apps-script/guides/web) and [client-server interface](https://developers.google.com/apps-script/guides/html/communication) guide the private integration.

## Open gates
Verify static preview via GitHub Pages and device testing. Validate committed staging source, agree five-tab vs additive migration, stage workbook, test actual Gemini and owner-only deployment. Current preview is not production automation.

## Private staging deployment — manual-first (not production)

1. Make a private Google Sheets **copy** of the legacy workbook; retain the original. If starting with XLSX, import/convert to native Google Sheets. Name it YUTORI — Staging. Set spreadsheet timezone Asia/Kolkata.
2. Open script.google.com, create standalone project YUTORI. Add all five .gs files from apps-script/ (Core, Repository, Service, AI, Setup), create HTML file Index and paste the generated [deployment/Index.html](../deployment/Index.html). No Node required for manual deployment. Alternatively run `node scripts/build-private.cjs` and copy dist/apps-script. Do not paste docs/index.html, which has relative asset paths. After editing frontend source, regenerate with `node scripts/build-private.cjs --refresh-html` and commit the generated file.
3. Project Settings: V8, Asia/Kolkata, default Google Cloud project, show appsscript.json. Copy apps-script/appsscript.json (MYSELF and USER_ACCESSING). Script Properties: OWNER_EMAIL = deploying Google account, WORKBOOK_ID = staging sheet ID only, STAGING_ONLY = TRUE. No Gemini key initially. No public access, no triggers, no Advanced Services, no API executable.
4. Run prepareStagingWorkbook from the editor and authorize. It adds metadata and seeds, disables SYSTEM_ENABLED, enables DRY_RUN_MODE, disables Gemini, AI capture and legacy command/shortcut flags, clears the legacy 1 kg target. Do not run against original. Re-running setup resets these safety flags intentionally.
5. Run validateStagingWorkbook; inspect Execution log for ok:true and errors:[], timezone, enabled activities, record counts and warnings. This is schema/config preflight, not formula certification. Review Activity_Config (SUM vs LATEST, targets, units, quick_capture, ai_access).
6. Deploy > New deployment > Web app: Execute as **User accessing the web app**, Who has access **Only myself**. Authorize as OWNER_EMAIL. If this owner-only combination is unavailable, stop rather than granting broader access. Use private /exec URL.
7. With writes disabled, confirm app loads and a write is rejected. On staging copy only, set SYSTEM_ENABLED TRUE and DRY_RUN_MODE FALSE; refresh. Log newspaper status and reading; inspect Raw_Events. Create/complete/reopen task; inspect Commitments. Test missing vs zero, duplicate retry, invalid inputs and Manual_Entry READY processing. Verify reload retains records. Keep AI flags FALSE.
8. Only after manual tests pass, optionally configure GEMINI_API_KEY in Script Properties, GEMINI_ENABLED TRUE, AI_CAPTURE_ENABLED TRUE, GEMINI_MODEL (verify with own key), GEMINI_MAX_DAILY_CALLS (start with 5), and ai_access TRUE for approved activities. Gemini receives explicit capture text plus approved activity registry. Confirm proposals, test provider errors and expiry. Disable both flags when not wanted.
9. Code updates: Deploy > Manage deployments > Edit > New version to keep same /exec URL. No triggers until implemented and validated.

This is additive staging over five legacy tabs, not a five-table migration. Legacy Activity_State, Daily_Review and Ops_Dashboard are not maintained automatically. Full formula parity, schedules, source precedence, recurrence, automated reviews, Shortcuts, Apple Health, live Gemini, mobile Safari and production migration remain open. STAGING_ONLY is a configuration guard, not proof of backup or copy.

## Single branch policy

Owner requests one branch named master. At review main was default; feat/phis-v1-foundation diverged with 46 unique commits, license-gpl-v3 diverged with 2. Archive their tips with tags before removing branches; do not merge obsolete implementations into active code merely to remove a branch. Rename main to master in GitHub Branches UI; verify Pages source master /docs and CI references. Connector cannot rename/delete refs; no branch created or deleted here.
