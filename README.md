# ReAlchemy

A combine-things game that tries to follow real physics and chemistry.

- `data/gen_data.py`: items, reactions and badges (edit here)
- `src/`: game rules (`engine.js`), screen (`app.js`, `page.html`) and icons
- `python3 tools/build.py`: checks the data and builds `dist/app` (installable) and `dist/preview.html`
- `node --test tests/engine.test.js`: rule tests
- `node tests/play.js <screenshot-folder>`: plays the built app in a phone-sized browser (needs Playwright)

To publish, serve the contents of `dist/app` from any HTTPS host.
