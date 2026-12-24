# Full-Game Content Completion Standard

The [M3-14 content manifest](../../data/delivery/content_manifest.v1.json) is the release ledger for Chronicles of the Cinder Crown on Godot 4.7 Forward+ and Rust `seed_core`. The JS registries own authored data. The Rust catalogs and Godot consumers establish the desktop scope. The manifest records each inventory's actual IDs and links the source and automated test for each claim.

## Release criteria

| Pillar | Required evidence |
| --- | --- |
| Story, quests, and endings | Discover and complete the main story, regional side quests, faction and companion arcs, and repeatable contracts through the desktop entry. Replay each branch from a valid starting state. Verify failure and expiry consequences, fallback offers, repeat cooldowns, world-ending flags, and one payout per eligible completion across save and reload. Every prerequisite and hook must resolve, every stage must be reachable, and every playable route must allow a terminal outcome. |
| Settlements and terrain | Exercise the full 315 km² atlas, all five fixed capitals and nine anchored towns, biome regions, and the village, post-station, and camp tiers. Verify seeded placement, access, and route connectivity. Verify all seven macro landform generators with their real recipes, biome hosts, geometry, and deterministic site placement. |
| Combat | Encounter all eight archetypes in actual play. Verify their distinct behavior and the parity of damage, resources, statuses, environmental effects, rewards, and saved state across real time and tactical turns. Complete boss phases and settlement in both clocks, including a mid-fight switch and reload. The shared Rust showcase and the desktop Deepwell boss require their own evidence. |
| Economy and progression | Earn progress through combat, crafting, trade, and exploration. Exercise profession unlocks, stations, cooking, regional trade, and tier 1–4 harvest chains. Trace the actual species, drop, stock transaction, recipe, and usable output. Verify insufficient-stock rejection and exactly-once settlement on retry and reload. |
| Catalog and wardrobe | Account for every asset across registration, reviewed world tags, compilation, runtime resolution, and composition or consumption. Use the same catalog for world routing and review. Account for every garment and race pair by its runtime admission status, verify cloth and rigid clearances over the ten-pose sweep, and retain rejected and unmeasured pairs. Close creature and garment deep-polish waves with the returned visual and fit evidence. |
| Evidence and sign-off | Every item needs a repository source and a real automated test reference. Declare region, prerequisites, actors, rewards, and terminal outcomes for quest rows. Record open evidence wherever data or coverage is missing. A passing compilation, a data registration, or a test path alone can never count as completed gameplay. Release requires execution receipts from the shipped entry points that demonstrate the claimed results. |

## Ledger and gate

- Quest rows carry `id`, `kind`, `region`, `prerequisites`, `actors`, `rewards`, `branchesAndEndings`, `reachabilityVerified`, `sourceFile`, and `testRef`. Region IDs use the source namespace. An empty region array with `unrestricted_trigger` records a quest whose trigger has no region restriction. Deepwell campaign region labels identify the setting using registered scheduler regions. Scope at the precise encounter or trigger remains a desktop acceptance check.
- The gate checks the JS packs, the real-pack IDs in the 307A export, the full-world Rust graph, and the separate Deepwell campaign. It verifies live stage edges, ending and reward IDs, and compatible prerequisite histories with AND across quests and OR within a quest's qualifying endings. It uses the authored topology validator for chapter and hook rules. The 307A synthetic demonstration chain is test data. World-registry quest references are entities and props. Legacy society offers have their own rows with their actual metadata and remain open for graph and playthrough evidence.
- `reachabilityVerified` certifies graph reachability. `endingEvidence` describes the scope of the linked tests. The JS binder exercises authored endings and selected detours. Native and Godot tests cover selected routes, including the convoy failure and two of the three full-world finales. For a release receipt, exercise discovery, player actions, the ending, and settlement in the target build. Record the build, seed or save, route, ending, and payout so the result can be replayed.
- The [world coverage checker](../../scripts/engineering/check-world-coverage.mjs) supplies live counts for all five asset stages, including the local bake directory. The ledger checks stable catalog totals, review IDs, wardrobe admission and verdicts, and the exact items assigned to the deep-polish waves. Review status alone leaves mesh installation and runtime consumption open.
- `ok` is the result of ledger validation. `releaseReady` requires a valid ledger and closure of the open release evidence. `--strict` exits nonzero for ledger errors, including stale values, broken references, and unreachable graph content. Outstanding release and polish evidence appears in `openGaps`. Preserve it until the corresponding evidence exists.

```sh
node scripts/engineering/check-game-completion.mjs --strict --summary
node scripts/engineering/check-game-completion.mjs --strict --json
node --test tests/m3-game-completion.test.js
```

Update the manifest with intentional source changes and review the resulting diff alongside the relevant outcome tests. The CLI reads the checkout and leaves the manifest and sources untouched. `--manifest <path>` validates an alternate ledger against the same live inputs.

## Baseline evidence

The ledger covers 66 graph quests with 173 graph-reachable endings and 7 separately tracked legacy offers. The local five-stage catalog audit begins at 3,067 registered and reviewed assets. With the world GLB bakes absent, 243 resolve through the downstream stages. Runtime wardrobe admits 174 of 287 items with 1,603 valid pairs across 17 races. The motion snapshot has 29 partial passes and 35 failures across 64 cape candidates. The queue contains 17 creature and 12 garment polish waves. Desktop quest and boss playthroughs, growth-route receipts, Q1 caravan prop hydration, and wardrobe clearance remain open.
