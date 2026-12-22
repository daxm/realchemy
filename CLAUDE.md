# ReAlchemy

A combine-things game that tries to follow real physics and chemistry. Design decisions and planned stages are in `realchemy-notes.md`.

## Git

Use git in whatever manner makes the most sense for this project, including committing and pushing when appropriate, without asking first.

## Working on the code

- Edit items, reactions and badges in `data/gen_data.py`. `data/data.json` and `dist/` are generated.
- After changing `data/` or `src/`, run `python3 tools/build.py`, then `node --test tests/engine.test.js`.
- Commit the rebuilt `dist/` with the source change.
- `node tests/play.js <screenshot-folder>` plays the built app in a phone-sized browser (needs Playwright).

## Where things stand (22 December 2026)

Done since the first slice: search and type filters, a new-discovery pop-up that flies into Ingredients, collapsible bench sections, press-and-hold item info, and an Empty crucible button (the crucible also empties after a discovery).

Open:
- `matches()` in `src/engine.js` is a placeholder that searches names only. The user was offered the choice of what search should find.
- On an iPhone-width screen the Molecules filter button wraps onto its own line.
- Press-and-hold has only been tested with a simulated mouse.

## Running it

- LAN server: `python3 -m http.server 8899 --bind 0.0.0.0 --directory dist/app` (8000 and 8765 are used by other apps). `ufw` is on, so other devices may need port 8899 allowed.
- The user is often on an iPhone and away from the computer. Check changes with Playwright, installed outside the project, and send screenshots.
