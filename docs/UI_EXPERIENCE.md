# YUTORI — four views of one life

Today opens over a lake. Use the lower-left perspective control to move between Horizon, Canopy, Orbit and Weave. All share one selected day. **My day** or a downward scroll reveals the day’s intention, focus, observations and records. Those sections start collapsed. The upper-right menu opens Life Desk, Life Patterns, Journal, refresh and settings.

[Desktop view](media/today-desktop.webp) · [Phone view](media/today-phone.webp) · [A selected light](media/today-light.webp)

## Follow a light

1. Hover over a moving light or focus it with the keyboard to reveal its name and hold its position. Choose it or use **Explore** for a stationary list. The artwork shows up to two domains at once. Scroll the list sideways for the rest.
2. A light means at least one accepted observation in that configured domain. The trails show motion. Their particle counts have no numerical meaning.
3. Select an activity for capture, its chart for the week, or its book for Journal. **View recent records** opens the domain’s entries in the selected day’s available history. The gateway returns at most 80 recent records. Close the selected light with Escape, the close control or a tap on open sky.
4. Scroll through the week in either direction. Select a date to revisit its records or open Life Patterns for 7, 30 or 90 days. A comparison needs four recorded days in each of two adjacent weeks. Missing values stay absent and recorded zero stays visible.
5. Choose **Plan a next step** to edit a proposed title and date before saving.

Journal can show earlier entries and comparable observations alongside them. It pairs numeric values only when both snapshots have the same activity ID and unit. It makes no inference about why they changed.

## Capture without leaving the day

The plus opens Capture. Search or Ctrl/Cmd + K finds activities, pages, commitments and history. In the fictional preview, try **Reading 20 min**. The local shortcut checks an exact activity name or alias, a number in range and an optional matching unit. Ambiguous entries never prefill a value. Press Enter to review the first result. Saving always requires an explicit action.

When available, AI drafting is a separate action. Typing in Search or Capture makes no provider request. Review the text before requesting suggestions, then choose which records to approve.

## Sky and time

Appearance defaults to Auto, which uses the device appearance preference and solar elevation. Obsidian and Moonstone are manual choices. The clock uses device time even while viewing older records. The optional whole-degree latitude and longitude stay in browser preferences. Without them the scene uses an illustrative equatorial observer and the current time-zone offset. Solar elevation, lunar altitude and illumination use approximate orbital elements. The projected scene is artistic. Missing observations and confirmed misses never stop the river.

## Rendering and limits

Natural Sky uses local sidereal time and a wide view toward the equator. It approximates the Sun, Moon and the five bright planets. Circular orbits, a synthetic background star field, selected real star groups and the projected galactic plane are an artistic approximation. Moon size and the lighting of the landscape are illustrative. Cloud motion is local and does not represent weather reports. **Settings → Appearance → Horizon** switches to Cinematic Universe. Orbit and Weave are also artistic views.

The landscape renderer separates terrain and sky on a cached canvas. Daylight changes the terrain, clouds, shadows and water highlights. Tapping the open lake makes ripples. Petals drift independently around anchored trees. The tree and rock shapes remain still. Wildlife is omitted. Journal lights branches for recorded text activities. Nothing about a missed activity controls the environment.

The renderer honors reduced motion, limits particle counts on small screens and suspends animation in hidden tabs. No data calls occur per animation frame. The weekly view reads history on demand. The private app uses the same Sheets contract and deployment process.

See the [pilot measures](architecture/PRODUCT-PILOT.md) and [product storyline](LIVING_UNIVERSE_JOURNAL.md). Test readability, power use, capture time and perceived usefulness on real devices and owner data before claiming product impact.
