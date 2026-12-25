# ReAlchemy

A combine-things game that tries to follow real physics and chemistry.

- `data/`: the content. `gen_data.py` (particles and nuclear steps), `elements.py`, `chemistry.py`, `materials.py`, `hazards.py`, `seals.py`
- `src/`: game rules (`engine.js`), screen (`app.js`, `page.html`) and icons
- `python3 tools/build.py`: checks the data and builds `dist/app` (installable)
- `node --test tests/engine.test.js`: rule tests
- `node tests/play.js <screenshot-folder>`: plays the built app in a phone-sized browser (needs Playwright; `tests/play-sandbox.js` does the same for the Sandbox)

A push to `main` runs the rule tests and then publishes `dist/app` (see `.github/workflows/deploy.yml`).
