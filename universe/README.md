# YUTORI living universe

Open **docs/universe.html** from a downloaded checkout for a standalone visit. The image and renderer are embedded. The three destinations open in separate tabs. No external requests are needed to see the scene.

Open **docs/index.html** for the integrated demo. The sun returns to the YUTORI app in the same tab. Click the YUTORI brand in the app to come back to the galaxy. In Apps Script the galaxy appears only after a successful load. Explicit deep links such as `?view=quick-add` take precedence. `?view=today` goes straight to the app.

- Tap, scroll or press a key to skip the 3.8-second introduction. A local preference remembers the first visit where storage is available.
- Select a world or its name. The three dots open fixed destinations. Drag empty space to turn the orbits.
- The framed circle enters Zen. Tap or press a key to return. The ringed icon opens settings for HTTPS addresses, reduced motion, sound and haptics. Sound and haptics start off.
- The spiral galaxy reveals a hint of a future destination. It has no live application attached.
- Use the clock to revisit this calendar year. Select a date before adding a memory, habit or financial win. Replay moves through the year. Undo removes the latest addition. There is no connection to any personal record store.
- In the standalone and private pages, local storage holds the year, date offsets and categories on this browser origin. Anyone using the same browser profile can see them. No free text, identity, health records or amounts are read or stored by this feature. The integrated demo keeps moments and link changes in memory. The intro preference is stored separately.

## Integration

The shared scene is assembled by `universe/build.mjs`. Edit the source in this directory and run `npm run build` from the repository root. The command produces the standalone file and both existing HTML bundles. Do not edit those generated files by hand. The app signals `universeopen` after startup or when the brand is activated. A modal dialog keeps keyboard focus in the universe. The existing app animation loops yield while it is open.

This branch is based on YUTORI main. The previous three-project local integration was unavailable, so this branch does not change either destination's code or any permissions. Cross-site navigation uses native new-tab links to preserve the originating galaxy. Each destination still authenticates independently. Settings here apply to this browser. To combine this with the earlier branch, retain its server access helpers and use this scene in place of its previous map. Do not insert both templates into the same document.

## Checks

```sh
npm ci
npm run validate
node universe/orbits.test.mjs
node tests/browser-smoke.mjs
```

The geometry check samples 25,168 positions and approximates label sizes. The smoke test needs Playwright Chromium. Inspect actual typography, first-load behavior, keyboard and touch interaction, frame pacing and thermal load on real devices before releasing.

## Rendering

The day and night shading follows device time. Longitude turns faster than real time for visibility. The terminator is illustrative and uses no geolocation. [NASA Goddard Blue Marble](../src/frontend/assets/README.md) is the Earth texture. Cloud cover, lights, solar relief, crater relief and dust are procedural. Distant stars, maps, projection coordinates and both halves of the rings are cached. Slow frames lower the pixel budget and particle count. Distances, orbital speeds and sizes are composed for navigation.
