# ReAlchemy: conversation and decisions

Summary as of 21 December 2026. This is a summary, not a word-for-word transcript.

## The idea

A combine-things game, inspired by memories of an old phone game ("Alchemy" or similar), but true to physics and chemistry. Start at quarks, set the conditions, and make real particles, elements and molecules. It should be educational and factual. Name: **ReAlchemy** (not yet checked for existing use).

## Design decisions

| Area | Decision |
|---|---|
| Start | Quarks |
| Controls | You set the temperature and pressure dials yourself, plus extras you unlock |
| Goal | Open sandbox that fills a periodic table and molecule shelf |
| Audience | Curious adults, with equations and sources one tap away |
| Yields | Main product and a meter showing how good the settings were |
| Supply | Unlimited once discovered |
| Time | A Wait button that jumps ahead |
| Look | Alchemist's lab: parchment and brass |
| Progress | Badges ("seals"), shown on a trophy shelf |
| Platform | Installable web app (same app for Android and iPhone) |

Failed attempts should explain why nothing happened.

## Planned stages

1. Protons and neutrons from quarks
2. Deuterium, helium, then carbon up to iron (Big Bang and stars)
3. Heavier elements up to uranium (neutron capture)
4. Molecules: hydrogen, water, ammonia, methane, salt
5. Minerals, polymers, amino acids

## Badges

Built since the first slice: Stardust (carbon-12), The Iron Wall, Midas Touch (gold-197), Heavy Metal (uranium-238), Bread from Air (ammonia), and tiers up to 1,000 discoveries.

Not yet built:
- Collision Course: make gold in a neutron star merger
- Mastery badges for near-best yields

## What is built (first slice)

- Quarks to protons and neutrons, deuterium, tritium and helium; then atoms, hydrogen gas and water
- Temperature and pressure dials, spark, Wait button for decay
- Collection screen, grimoire of discovered reactions, 10 seals (one secret)
- Backup code for progress
- Oxygen and the spark unlock after making hydrogen gas
- No catalysts yet
- Added 22 December: search and filters, discovery pop-up, collapsible sections, press-and-hold info, self-emptying crucible
- Added 22 December (second batch): the full data build-out. 118 elements, all 3,439 nuclei from NUBASE2020 with real masses, half-lives and decay modes, captures and decays worked out by the engine, atoms from nuclei and electrons, about 60 compounds and 30 materials, catalysts, current and light switches, a full periodic table, paged lists, and a Sandbox switch
- The recipe lists leave out poisons, toxic gases and explosives on purpose

Playable version (private to the Claude account that made it): https://claude.ai/artifact/2f9mreci5fDWsQd5sfF1VX

Session: https://claude.ai/code/session_0151bK8epUnEdWpvLf1SjgSi

## Still to verify

- Nuclear energies agree with particle masses, but both were entered from memory
- The science notes have not been checked against sources online
- Temperature and pressure limits are rounded approximations for play
- The settings meter is a game score, not a measured yield
- Installing on a real phone has not been tried

## In the zip

| Path | Contents |
|---|---|
| `data/gen_data.py` | Hand-written particles, nuclear steps and badges (edit here) |
| `data/elements.py`, `chemistry.py`, `materials.py` | Elements, compounds and materials (edit here) |
| `data/nuclides.py`, `data/source/` | Isotope table parser and the IAEA source files |
| `src/` | Game rules, screen and icons |
| `tools/build.py` | Checks the data and builds the app |
| `tests/` | Rule tests and a simulated phone play-through |
| `dist/app/` | The built web app |

## Run it at home

From the unzipped folder (use `python` on Windows):

```bash
python3 -m http.server 8000 --directory dist/app
```

Then open http://localhost:8000.

## Publish it from a personal GitHub account

Check which account `gh` is using:

```bash
gh auth status
```

Then run one at a time:

```bash
git init -b main
```

```bash
git add .
```

```bash
git commit -m "First ReAlchemy slice"
```

```bash
gh repo create realchemy --public --source=. --push
```

```bash
git subtree push --prefix dist/app origin gh-pages
```

In the repository's Settings, under Pages, check that it publishes from the `gh-pages` branch. Open the address shown there on your phone and choose Add to Home Screen. The repository and app will be public.

## To continue with Claude later

Start a new session with the `realchemy` repository (or the unzipped folder) and attach this file.
