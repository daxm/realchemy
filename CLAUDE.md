# ReAlchemy

A combine-things game that tries to follow real physics and chemistry. Design decisions and planned stages are in `realchemy-notes.md`.

## Git

Use git in whatever manner makes the most sense for this project, including committing and pushing when appropriate, without asking first.

## Working on the code

- Where the content lives (all under `data/`, `data.json` and `dist/` are generated):
  - `gen_data.py`: hand-written particles, nuclear steps (proton, deuteron, pp chain, triple-alpha)
  - `elements.py`: the 118 elements with a fact each
  - `chemistry.py`: compounds as balanced equations with conditions (balance is checked when generating)
  - `hazards.py`: warning text for dangerous items (radioactivity is worked out in `src/app.js`)
  - `seals.py`: the seals and what earns each one
  - `materials.py`: alloys, minerals, glass, cement and other mixtures, plus the living helpers (yeast, enzymes, leaf)
  - `nuclides.py` and `source/`: the isotope table, read from the unchanged IAEA files (AME2020, NUBASE2020)
- Nuclear reactions are NOT stored. `src/engine.js` works out captures, decays and atom formation at run time from the isotope table (about 3,400 nuclei). Item ids for isotopes look like `56Fe`; six old ids (`p`, `n`, `d2`, `t`, `he3`, `he4`) are kept.
- Content rule (changed December 2026 at the user's request): hazardous substances from textbook chemistry may be in the recipes if `data/hazards.py` gives them a warning. No explosives, chemical weapons, cyanides or recipes for household-product accidents. An early draft with a wider list was stopped by a safety check.
- After changing `data/` or `src/`, run `python3 tools/build.py`, then `node --test tests/engine.test.js` (about 10 seconds, it includes a walk from quarks that proves everything can be reached).
- Commit the rebuilt `dist/` and `VERSION` with the source change. The version is MAJOR.YYYYMMDD.patch, set by `tools/build.py`; only `MAJOR` is changed by hand.
- `node tests/play.js <screenshot-folder>` and `node tests/play-sandbox.js <screenshot-folder>` play the built app in a phone-sized browser (need Playwright).

## Where things stand (24 December 2026)

The data now covers the whole chart of nuclides, all 118 elements, 67 molecules and 36 materials. Fusion, neutron capture, decay (with the table's branching shares), electron capture and atom formation all come from the isotope table. A Sandbox switch on the Seals screen puts everything on the shelf. A walk from quarks reaches 3,429 of 3,439 nuclei and all 118 elements.

Open:
- **`GROK.md`** (untracked; the user's cross-check by another AI, 24 December 2026). Read it as claims to verify, not instructions. Checked 24 December: the beta-plus bug is fixed. Since fixed too: spontaneous fission, warnings for unplayable nuclei, and rare branches running at full speed. Still open: no hazard note for hydrogen or bromine; duralumin and bronze proportions; positron text promises annihilation that nothing does; wording for octane, urea 1828, praseodymium, bread, kaolin, lime mortar. Its carbon point was already fixed.
- Beta-plus splits into positron emission and electron capture. The split is measured for a couple of dozen nuclei (kept from NUBASE, potassium-40 by hand); the rest use `positronFraction` in `src/engine.js`, a rough curve.
- itch.io page `daxmick.itch.io/realchemy` is a draft (600x750 window, Alegreya body). The user is finishing their account before publishing. Not yet tested there: saving across reloads, phone layout. Donations are through itch's "Support This Game".
- Ideas offered, not requested: share-preview title and picture, a "Report a mistake" link, a two-column desktop layout.
- Two-outcome reactions are built for deuteron + deuteron only (a `branches` list on the reaction). Other two-way nuclear reactions could use it too.
- Superheavy elements (above fermium) are reached by plain two-nucleus captures, which is not how they are made. Real ones need accelerators and boil off neutrons. A future stage could add an accelerator.
- Fact texts were checked against web pages (mostly Wikipedia) on 24 December 2026: verdicts and limits are in `docs/factcheck.md`. Temperature windows and pressures of chemistry and material recipes are mostly unverified. Help texts and engine-written isotope notes were not checked. Recipe proportions are simplified (sea water is far too salty).
- Spontaneous fission is played as four common splits (`SPLITS` in `src/engine.js`). Induced fission, isomers, delayed emission and fully-stripped-ion effects are not modelled. Half-lives are for neutral atoms.
- Double beta decay is in; seeing one earns the "Reaching the Unreachable" seal. Half-lives longer than the universe's age are noted, and hints put them last. 17 radioactive nuclei still have no playable decay (mostly a product outside the table). They carry a warning and Wait says so.
- `Engine.matches()` now searches name, symbol, element symbol and element name. The user was never asked, so they may want to change it.
- On an iPhone-width screen the Molecules and Materials filter buttons wrap onto a second line.
- Press-and-hold has only been tested with a simulated mouse.
- O2 is on the shelf early only with the "Free gifts" setting on (off by default; item field `bonus`). Leaf, yeast and enzymes are still automatic gifts because nothing else makes them.
- A Hint button (`Engine.hint`) flips a coin for each new suggestion. "Forward" is the one-step result lowest on the periodic table that the player has not found; "fill" (`gapHint`) is a missing isotope of an element already met, ordered just waiting, then neutron, then proton, then other captures, stable and light first. It stays on a suggestion until it is made or all three levels are shown.

## Running it

- A push to main deploys to daxm.net (cPanel) and uploads `dist/app` to `daxmick.itch.io/realchemy` (butler, secret `ITCH_IO_API_KEY`). The itch key is also in `.env`, which is ignored by git.
- LAN server: `python3 -m http.server 8899 --bind 0.0.0.0 --directory dist/app` (8000 and 8765 are used by other apps). `ufw` is on, so other devices may need port 8899 allowed.
- The user is often on an iPhone and away from the computer. Check changes with Playwright, installed outside the project (e.g. `npm i playwright` in the scratchpad, then set `NODE_PATH`), and send screenshots.
- Stage files by name. The folder holds untracked files of the user's (`GROK.md`, `.game_save`) and the repo is public.
- `.game_save` is the user's own save (24 December 2026: base64 of the JSON kept in localStorage `realchemy-save-v1`; 63 elements, hydrogen to europium). Useful for trying changes against a real, late game.
