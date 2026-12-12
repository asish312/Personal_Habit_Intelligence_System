# Try YUTORI — public preview v0.2

The public preview is a static browser app with fictional records. It supports manual activity logging, creating/completing commitments, date navigation, a journal, a daily evidence view, optional rule-based natural-language capture with confirmation, dynamic palette, landscape, particles and a six-petal coverage flower. No external AI or private account is connected. Captures are session-only; appearance preferences are local to the device. Do not enter sensitive personal data. No 3D characters are included.

## Publish
Repository Settings → Pages → Build and deployment → Source: Deploy from a branch → main → /docs → Save. This branch publishing route needs no special workflow permission. GitHub Pages will build the static site. Expected URL: https://asish312.github.io/YUTORI/. Check the Pages deployment status; URL is not guaranteed until the site is published. For local use: `python -m http.server 8000 --directory docs`, open localhost:8000.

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
Verify static preview via GitHub Pages and device testing. Finish sanitized Apps Script source integration, agree five-tab vs additive migration, stage workbook, test actual Gemini and owner-only deployment. Current preview is not production automation.

## Private staging build (not live yet)

1. Make a **private copy** of the existing PLIS workbook. Do not use the original.
2. Run `node scripts/build-private.cjs`. Create an Apps Script project under your own Google account and copy the files in dist/apps-script (including generated Index.html and manifest).
3. In Script Properties configure OWNER_EMAIL, WORKBOOK_ID for the private copy, and STAGING_ONLY=TRUE. Never commit values. Use Only myself / execute as me. Run prepareWorkbook_ from the editor, authorize, and inspect the added config columns. Keep SYSTEM_ENABLED false or DRY_RUN_MODE true until ready to test mutations.
4. Review activity aggregation/targets/units/life_dimension and source permissions. A direct Gemini app integration is not configured. To test optional Gemini capture, set GEMINI_ENABLED and AI_CAPTURE_ENABLED to TRUE, configure GEMINI_MODEL and GEMINI_MAX_DAILY_CALLS, store GEMINI_API_KEY in Script Properties, and individually approve activities with ai_access. Provider calls transmit the explicit capture text and approved registry; do not enable without accepting provider terms.
5. Deploy as a web app, access Only myself. Verify manual capture, task persistence, duplicate retry, AI-off, expired AI proposals, manual inbox, data freshness and formula parity with staging records. The public Pages demo does not connect to the private app.

Staging adapter is additive against the five named legacy tabs; no five-tab migration has been executed. Formula views from the original workbook remain in place. The new core computes daily aggregation; formulas/derived analytics need reconciliation before production. No automated jobs, Apple Health sync, scheduled review, true AI conversation/history or real-time push are enabled yet.
