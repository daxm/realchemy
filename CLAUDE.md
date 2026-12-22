# ReAlchemy

A combine-things game that tries to follow real physics and chemistry. Design decisions and planned stages are in `realchemy-notes.md`.

## Git

Use git in whatever manner makes the most sense for this project, including committing and pushing when appropriate, without asking first.

## Working on the code

- Edit items, reactions and badges in `data/gen_data.py`. `data/data.json` and `dist/` are generated.
- After changing `data/` or `src/`, run `python3 tools/build.py`, then `node --test tests/engine.test.js`.
- Commit the rebuilt `dist/` with the source change.
- `node tests/play.js <screenshot-folder>` plays the built app in a phone-sized browser (needs Playwright).
