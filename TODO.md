# YUTORI progress and next steps

[Try the fictional preview](https://asish312.github.io/YUTORI/) · [Experience guide](docs/UI_EXPERIENCE.md) · [README](README.md)

Continue on `main`. Keep the public demo session-only and the private app connected to the existing workbook. Update this list when a change ships. Leave an item open until its check has actually run.

## Next stages

Follow the [living universe storyline](docs/LIVING_UNIVERSE_JOURNAL.md). Keep the scroll transition and the moving particles around the planet. The goal is one continuous world in which a person can see where their observations come from, where they gather and what they mean.

- [ ] **Time and energy** — Show accepted observations traveling from their configured sources into dated traces. Reconcile corrections and retries. Keep natural motion independent of activity.
- [ ] **Life Desk** — Check that orbital motion stays visible behind commitments across viewports and after scrolling.
- [ ] **Life Patterns** — Make the waves easy to interpret. Distinguish the measured series from ambient motion and show dates, units, values and gaps.
- [ ] **Journal** — Give the tree and animals independent, believable movement. Keep water independent of logging.
- [ ] **Settings** — Expose optional Gemini controls, consent and draft review. Verify private provider access.

## Stage 1 change log

- [x] Separate the natural sky from the selected date. Use device time, optional rounded coordinates and approximate solar elevation and lunar phase. Default the interface to Auto and preserve manual choices.
- [x] Continue movement in the weekly passage when scroll stops. Keep the Journal river flowing regardless of activity and retain the guide’s recovery prompt.
- [x] Rebuild Today around one full-screen lake with portrait and landscape compositions. Project a rotating cloud texture onto a shaded globe, draw rings at two depths and move the lights and touch targets together.
- [x] Add moving spray, accelerating waterfall streams, glints and drifting sparks. Keep the light current moving between the day view and the week.
- [x] Collapse navigation, perspective controls, focus and logging. Reveal a domain by choosing an orbiting light or the stationary Explore control. Follow the selected domain to its recent source records.
- [x] Verify the orbit and camera in the [desktop and phone captures](docs/UI_EXPERIENCE.md). Fix touch navigation so the matching record opens after scrolling to its heading.
- [ ] Measure perceived motion and battery cost on an iPhone. Validate artwork, contrast and touch targets under real daylight before expanding this scene.

## Current checkpoint

- [x] **Today** — The entrance plays once per tab. Horizon has rotating cloud bands and ring particles, moving falls and slow ripples. Domain lights open the selected day’s records.
- [x] **Life Desk** — Eight moving planets surround the Sun. Earth uses NASA imagery. The planets are an illustration with compressed distances and timing.
- [x] **Life Patterns** — Renamed Observatory in the app. The oldest and newest points stay in view when the selected date changes. Hollow lights mark gaps.
- [x] **Journal** — Activity domains light the tree. Its guide explains the guardian and offers an optional AI draft when enabled. The river keeps flowing through a confirmed miss.
- [x] **Sky** — Added autonomous star drift, twinkling, a revolving moon, satellites, aircraft lights, meteors and a faint Milky Way under dark skies. Motion settings and reduced motion remain available.

## Verify this release

- [x] Exercise the Journal state changes and AI draft entry in a browser.
- [x] Run the responsive browser suite and check the generated private app with a simulated Apps Script connection.
- [x] Verified the [home build](https://github.com/asish312/YUTORI/commit/e0162be66a4b82ec00341c6547f6c8a1debbc79b) on GitHub Pages against the generated HTML and three captures. Tested touch and keyboard navigation on the deployed preview. [All three CI jobs passed](https://github.com/asish312/YUTORI/actions/runs/49569725103).
- [ ] Check the private deployment with the owner’s configured activities, including a corrected check and a day with no records.
- [ ] Check battery use and legibility on physical iOS and Android devices during a longer visit.

## Try the Journal in the demo

1. Open **Journal** and expand **Tree guide**. The stag visits on a quiet day. Recorded numeric zero never pauses the river.
2. Open **Capture**, choose **Evening walk**, select **Confirmed missed** and save. The wolf appears and the river continues to flow.
3. Save **Completed** for the same walk and date. The tiger visits. Reaching a positive configured numeric target also brings the tiger.
4. Save a reflection to see the crane. A confirmed miss takes precedence over a reflection. Refreshing the public demo clears demo edits.

## Next design checks

- [ ] Test whether tapping the tree itself makes the guide easier to discover.
- [ ] Review how well people can explain a suggestion and reach an action from a pattern. See [pilot measures](docs/architecture/PRODUCT-PILOT.md).
- [ ] Review visual density with more than eight recorded domains. The tree currently shows up to eight streams of light.
