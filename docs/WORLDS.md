# One YUTORI universe

Use the ringed planet in any app's top bar to open the galaxy. Select the Sun for YUTORI, Earth for GrowingTogether or the golden ringed world for FINORA. The three dots offer stationary shortcuts. Your current world resumes in place. Selecting another world uses the same tab. Save any unfinished edits before switching. The sandboxed private app uses a top-level link activated directly by your tap.

YUTORI begins on black and opens the galaxy. Private access checks still run before entry. Use `?view=today` to go straight to the desk. Direct app views take precedence. Tap, scroll or press a key to skip the 2.7-second eclipse opening. Repeat visits in this tab fade in over 600 ms. Hover, focus, or tap empty space to reveal world names. Drag the sky to move the planets. Choose the framed circle for Zen mode and tap anywhere to come back. System reduced motion is respected.

The silver Moon opens Rewind. Pick a date to add a manual memory, habit or financial win. The clock offers the same shortcut. Replay runs from January through today. Only dates and categories enter the sky. Each private app stores manual entries in that browser origin, where another person using the profile could see them. The demos use tab storage. The Cloud review also includes ten example moments.

| Home for each record | What belongs here |
| --- | --- |
| YUTORI | Personal commitments, health habits, learning and reflection |
| GrowingTogether | Shared family care, vaccinations, growth, education, memories and family milestones |
| FINORA | Financial evidence, transactions, accounts, investments and projections |

For example, keep a child's school milestone in GrowingTogether and model the cost in FINORA. Use YUTORI for a personal reminder to revisit that plan. The switcher passes no family identifiers, financial amounts, sessions or records. Each world still works on its own. Future shortcuts could open a named screen with the same permission checks, such as a school goal opening FINORA's Plan screen.

## Household and privacy boundaries

| Situation | Source of truth | What may cross worlds |
| --- | --- | --- |
| Someone plans to cook, clean or call a relative | The individual’s YUTORI commitments | Optional habit dates only |
| A parent or child remembers cooking together | GrowingTogether Shared_Moments for that child | Optional memory dates only, with separate consent |
| Groceries, school fees, deliveries, vehicle or household expenses | FINORA transaction evidence | Optional financial milestone dates only |

Keep shared household schedules, meal plans, family documents and inventory outside the child journal. There is no shared household operations service in this release. Keep existing source rows intact until the owners agree on migration and reconcile duplicates. A personal reminder and a bank transaction are separate facts. Never post a second expense when a reminder is completed.

The public previews use fictional records. Each app applies its own authorization. The optional owner-only bridge exchanges dated categories. It carries no notes, goal text, amounts, child identities or account details. A same-day flag can help the adult guide suggest time together. [Personal practice](PERSONAL_GUIDE.md) and [family practice](https://github.com/asish312/GrowingTogether/blob/main/docs/FAMILY_JOURNAL.md) document the separate AI permissions. Children can share attempts, worries and difficult days without receiving scores or adult coaching.

## Configure a deployment

Each Google Apps Script project can set the following **Script Properties** in Project Settings. Use the same URL values across projects for a common directory. The defaults work without any new sheets or properties.

| Property | Default |
| --- | --- |
| YUTORI_URL | https://yutori.hello-ishavipanda.workers.dev/ |
| GROWINGTOGETHER_URL | https://growingtogether.hello-ishavipanda.workers.dev/ |
| FINORA_URL | https://finora-living-world.hello-ishavipanda.workers.dev/ |
| WORLD_ALLOWED_USERS | Blank preserves the project's existing access policy |

For example, set `WORLD_ALLOWED_USERS` in GrowingTogether to `parent1@example.org, parent2@example.org`. Use exact Google account emails. A populated list denies missing identities, invalid entries and unlisted users. The project checks the list when loading the private app and on authenticated web requests. The list stays on the server. Users can see the three world names even if a destination refuses access.

The list can only restrict existing access. Google deployment permissions still apply. YUTORI requires its configured owner and staging workbook. GrowingTogether still honors `ALLOWED_USERS`. FINORA still enforces its owner and `PFIS_ALLOWED_EMAILS` rules. This change covers the FINORA dashboard. Its separate transaction ingestion endpoint keeps its existing authentication. Never broaden a deployment just to make a link work.

Use **Settings → World links** or the ringed icon on the map to override HTTPS links in one browser for that app. Restore defaults and save to follow project settings again. Use public addresses without credentials, access tokens or personal data. Project changes apply on reload. Public previews use fictional records and keep link edits for the tab.

The Workers currently redirect to Google Apps Script. Share the Worker URLs or point branded domains at those Workers. Google controls the final address during sign-in and after a redirect. Keeping a branded address in the bar throughout would require a separate hosted frontend and an authenticated API. The current UI relies on Apps Script's HTML service and google.script.run.

## Optional owner-only date sync

This feature starts disabled. Navigation works independently. The source workbooks stay separate. To share dates across projects, the owner can install the small [Apps Script library](../universe/bridge/Code.gs) in a private, standalone Apps Script project. Do not deploy the library as a web app.

1. In the library's Script Properties set `WORLD_SYNC_EMAIL` to the one Google account authorized to see all three worlds. Save a version. Share the library only with the trusted owner.
2. Add that version to each participating app under **Libraries** with the identifier `UniverseSky`. Set `WORLD_SYNC_EMAIL` in each participating app to the same account. Leave it unset on any project that should stay independent.
3. Stage each app using its normal permissions. Load YUTORI in a write-enabled staging workbook, the GrowingTogether home view with personal information enabled, and a full current-period FINORA dashboard with income visible. Reload the universe to read the latest available dates.
4. To disable sync remove the property or library. Delete `SKY_habit`, `SKY_memory` and `SKY_win` in the library's properties to erase prior snapshots. Removing an app's permission does not erase earlier contributions. A year change filters earlier dates on read.

The library keeps a deduplicated list of dates for each category and the account owning the snapshot. It records completed activity days, dated family memories, and the first day a fully funded reserve goal was observed. No titles, notes, health values, amounts or record IDs are sent. A missing library, missing Google identity or mismatched address skips sync. If using the library, make sure all participating project editors are trusted. Verify access with both the owner and a denied account before rollout.

## Maintain one component

Edit the files in `YUTORI/universe/`. They provide the map, link settings, JavaScript and server helpers. The [imagery credits and rendering notes](../universe/textures/README.md) cover NASA, ESO and Solar System Scope. Each app embeds a generated copy so a remote script cannot inspect private records or unexpectedly change a release. The only handwritten integration in each app is the trigger, settings entry and server connection.

With all three repositories checked out side by side, run these commands from YUTORI.

```sh
npm run build
node scripts/universe.mjs --siblings --write
node scripts/universe.mjs --siblings
npm run validate
node universe/orbits.test.mjs
node universe/bridge.test.mjs
(cd ../GrowingTogether && npm test && npm run validate && node scripts/build-demo.mjs)
(cd ../FINORA-Living-World && node tests/mobile-app/companion.test.js && node --test tests/demo/*.test.cjs && node scripts/build-demo.cjs)
```

The command without `--write` detects drift. Each repository can still build independently. Review the generated diffs and release the apps separately. For private staging, update each project's complete deployment files together, using YUTORI's `apps-script/`, GrowingTogether's `src/` and FINORA's `src/mobile-app/`. Keep the existing workbooks and deployment scopes. No migration is needed.

Check an allowed and a denied account in staging. Verify a denied direct link cannot load data, changing a list revokes the next request, and restore defaults returns the expected destinations. A Google deployment that withholds the active email cannot use a restrictive list. Keep public preview data fictional.
