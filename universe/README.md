# YUTORI living universe

Open **docs/universe.html** from a downloaded checkout for a standalone visit. The textures and renderer are embedded. All three destinations open in the current tab. No external requests are needed to see the scene.

Open **docs/index.html** for the integrated demo. The sun returns to the YUTORI app in the same tab. Click the ringed planet or YUTORI brand in the app to come back to the galaxy. In Apps Script the galaxy appears only after a successful load. Explicit deep links such as `?view=quick-add` take precedence. `?view=today` goes straight to the app.

- Tap, scroll or press a key to skip the 2.7-second eclipse reveal. Session storage selects a 600 ms fade for repeat visits in this tab.
- Select a world or its name. The three dots open fixed destinations. Drag empty space to turn the orbits.
- The framed circle enters Zen. Tap or press a key to return. The ringed icon opens settings for HTTPS addresses, reduced motion, sound and haptics. Sound and haptics start off.
- Names fade away after the opening. Hover or focus a planet to identify it. Tap empty sky to reveal all names for a moment. The controls stay dim until approached.
- The sky follows the device clock. Hardware WebGL 2 draws a tone-mapped solar surface and instanced particles. Software renderers use a lighter Canvas path. Recent memory, habit and win dates affect the corresponding trails without sending data to a new service.
- Use the clock to revisit this calendar year. Select a date before adding a memory, habit or financial win. Replay moves through the year. Undo removes the latest addition. Automatic dates appear only when the optional owner library is configured.
- In the standalone and private pages, local storage holds the year, date offsets and categories on this browser origin. Anyone using the same browser profile can see them. No free text, identity, health records or amounts are read or stored by this feature. The demo keeps moments and link changes in tab storage.

## Integration

The shared scene is assembled by `universe/build.mjs`. Edit the source in this directory and run `npm run build` from the repository root. The command produces the standalone file and both existing HTML bundles. Do not edit those generated files by hand. The app signals `universeopen` after startup or when the brand is activated. A modal dialog keeps keyboard focus in the universe. The existing app animation loops yield while it is open.

The single component also powers GrowingTogether and FINORA. Use [the setup and release guide](../docs/WORLDS.md) for server configuration, access controls, optional date sync, and regenerating the embedded copies. The review server and GitHub Pages navigate to fictional demos. Private apps use the configured HTTPS destinations.

## Checks

```sh
npm ci
npm run validate
node universe/orbits.test.mjs
node universe/bridge.test.mjs
node tests/browser-smoke.mjs
```

The geometry check samples 25,168 positions and approximates label sizes. The smoke test needs Playwright Chromium. Inspect actual typography, first-load behavior, keyboard and touch interaction, frame pacing and thermal load on real devices before releasing.

## Rendering

Earth lighting uses the local clock without geolocation. Rotations and orbital speeds are accelerated. The Moon phase is an approximation based on the mean synodic month. Its phase follows the selected day during replay. FINORA moves along a wider solar orbit. A comet crosses every 47 seconds, and the tail points away from the Sun. Nearby stars connect when the pointer approaches or a moment is recorded.

[Image credits](textures/README.md) cover Earth, clouds, city lights, surface relief and the sky. Distant stars, textures, sphere coordinates and ring layers are cached. Slow frames reduce pixel and particle counts. This is an artistic illustration designed for navigation.
