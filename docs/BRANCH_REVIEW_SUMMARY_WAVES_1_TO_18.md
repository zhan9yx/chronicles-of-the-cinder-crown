# Branch Review Summary: `feat/remote-orchestrator-continuation` (Waves 1 to 18)

> **Audience**: `main` branch review agent and project owner evaluating how to review, stage, or merge `feat/remote-orchestrator-continuation` into `main`.
> **Branch Status**: Clean fast-forward descendant of `origin/main` (`2195aa2`). Zero commits to `main`. Zero edits to `src/contracts/**` (`26/26` SHA-256 locks verified).

---

## 1. Executive Telemetry Snapshot

| Metric | Value | Notes |
| --- | --- | --- |
| Base (`origin/main`) | `2195aa2` | Verified ancestor (`git merge-base --is-ancestor origin/main HEAD`) |
| Branch Pre-Wave-1 Foundation | `2195aa2..7da9763` (64 commits) | Earlier mainline W1-W5, dual-face/motion W8-W9, Phases A-C, Tracks 1-3, Items 1-3 |
| Autonomous Waves 1 to 18 Campaign | `7da9763..HEAD` (267+ commits) | `1,370 files changed, +814,785 / -6,129` (>99% additive) |
| Locked Contracts (`src/contracts/**`) | `0` files modified | `check-contracts.mjs` PASS (`26/26` SHA-256 verified) |
| Registered Packs (`src/content/packs/manifest.json`) | `332` packs | `211` Wave 2-18 expansion packs, `0` importErrors, `0` dupPacks, `0` collisions |
| Expansion Biome Catalog (`godot/data/wave_expansion_biome_catalog_v1.json`) | `1,016` expansion assets | `12/12` canonical sub-biomes, `65` polities/factions, `13` domains, `204` link tables |
| Live Armory (`godot/data/armory_v1.json`) | `324` sorted entries | `190` baseline + `134` synced across 18 packs; `162` unique live-wired monster/NPC IDs |
| WebGL2 Gallery World-Tag Join | `4,108 / 4,108` assets | `reviewed: 4108, pending: 0, withRole: 4108` via `gallery-world-tags.mjs` expansion merge |
| New Pure Deterministic Rust Engines (`rust/seed_core`) | `7` new modules + `9` Wave test suites | Zero `.unwrap()` / `.expect()` / `unsafe` / `panic!()` / `HashMap` / `SystemTime` / `rand` |
| Subsystem Architecture Docs (`docs/subsystems/*.md`) | `17` guides (+ `rust/seed_core/ARCHITECTURE.md`) | `18/18` indexed in `docs/REUSE_AND_SSOT_REGISTRY.md` (`320` local links, `0` broken) |
| SSOT Governance Gate (`npm run eng:ssot-governance -- --strict`) | `8/8` PASS (`0 warn, 0 fail`) | `15/15` data mirrors byte-identical, `0` `ParticleProcessMaterial`, `0` legacy fauna overrides |
| World Integration Coherence Gate (`check-world-integration-coherence.mjs --strict`) | `14/14` PASS (`0 warn, 0 fail`) | End-to-end Rust -> GDExt -> Godot -> Armory -> Biome -> Docs checks |
| Rust Verification (`seed_core` + `seed_gdext`) | `185/185` tests PASS; `seed_gdext` `0` warnings | Verified offline with `--locked` |
| Production Pages Build (`npm run build:pages`) | PASS (`6m 39s`, `5,718` modules) | Emits `dist-pages/assets/showcase-catalog-index-4fa3fce81d0d.json` (`1.8M`, `4,108` assets) |

---

## 2. Architectural Pillars Delivered Across Waves 1 to 18

Every change follows `docs/REUSE_AND_SSOT_REGISTRY.md`: extend canonical frameworks instead of reinventing wheels, keep zero `three` imports inside `src/content/packs/**`, zero literal `matte_voxel`, zero static fluids (`water` / `oil` / `magma`), zero `ParticleProcessMaterial`, and zero static `Seed*Node` type annotations in GDScript.

### Pillar A: Multi-Dimensional Biome Worldgen, Streaming & Weather/Lighting Coupling
- **Wave 1A (`288ecb0`)**: Coupled all `12` ecological sub-biomes (`alpine_frost_ridge`, `amber_canyon_badlands`, `ancient_dense_pinewood`, `birch_sunlit_grove`, `cinder_charred_thicket`, `coastal_saltmarsh_harbor`, `dawncrest_alluvial_farmland`, `deepwell_salt_karst_darkriver`, `highland_windswept_larch`, `mistfen_willow_mire`, `steppe_windgrass_plateau`, `underdark_mycelium_cavern`) across terrain floor recipes, canopy density, lighting moods, and ecotone streaming.
- **Wave 7C-1 (`425aeab`)**: Promoted volcanic ashfall weather and `w16_volcanic_ashfall_curtain` into first-class atmosphere and lighting frames.
- **Wave 10F-1 (`cc28c64`)**: Built deterministic pack registry and biome catalog sync CLI (`scripts/export/sync-wave-packs-into-world.mjs`), outputting `godot/data/wave_expansion_biome_catalog_v1.json` without breaching `godot/data/full_catalog_registry.json`'s strict 2 MB ceiling.
- **Wave 11A-1 (`86060d0`), Wave 12A-3 (`68894c0`), Wave 12B-2 (`0bd11c2`)**: Wired `wave_expansion_biome_catalog_v1.json` directly into Godot wilderness composition (`godot/scripts/seed_wilderness_composition.gd`) and live chunk hydration/streaming services.
- **Wave 18 Wrap-Up (`359e7b9`)**: Extended `scripts/build/gallery-world-tags.mjs` and `scripts/build/showcase-index.mjs` (`includeWaveExpansion: true`) so all `1,016` Wave 2-18 assets project cleanly into the WebGL2 showcase gallery (`4,108/4,108` assets) while preserving exact `round6-showcase-tags.test.js` baseline parity.

### Pillar B: Deterministic Rust World Simulation Engines + GDExt / Godot Bridges
All new Rust modules live in `rust/seed_core/src/`, enforce strict determinism (`BTreeMap`/`BTreeSet`, FNV-1a + `xorshift64*`, non-finite float sanitization, zero panics/unsafe), and expose JSON wire entrypoints bridged via `rust/seed_gdext/src/npc_agent_node.rs` (`SeedNpcAgentNode`) to duck-typed `has_method()` wrappers + pure-GDScript deterministic fallbacks in `godot/scripts/world_services/world_society_service.gd`:

| Wave | Rust Module (`rust/seed_core/src/`) | GDExt + Godot Bridge | Coherence Gate | Subsystem Guide (`docs/subsystems/`) |
| --- | --- | --- | --- | --- |
| Wave 1C (`5a12eaf`) | `ecology_ai.rs` collective camp tactics + `daily_jobs.rs` / `formation` / `raid_planner` | `npc_agent_node.rs` + `world_society_service.gd` | Check 5 (`rust_godot_ai_bridge_coherence`) | `ecology_camps_and_ai.md` |
| Wave 4C-3 (`b000ea5`) + Wave 6B-1 (`b14e4d0`) | `npc_social_group.rs` (5 collective town crowd solvers: gossip, tavern, rain shelter, raid muster, caravan convoy) | `npc_agent_node.rs` + `world_society_service.gd` | Check 5 (`rust_godot_ai_bridge_coherence`) | `npc_social_and_crowd_ai.md` |
| Wave 9A-1 (`842a88f`) + Wave 10B-1 (`8a4f50f`) | `world_event_scheduler.rs` (7 regional events across biomes with deterministic scheduling and advancement) | `npc_agent_node.rs` + `world_society_service.gd` | Check 9 (`world_event_scheduler_bridge_coherence`) | `world_events_and_encounters.md` |
| Wave 12D-3 (`42b41b1`) + Wave 13B-2 (`6817ab1`) + Wave 13E-1 (`b740100`) | `ecosystem_migration.rs` (3 solvers: predator-prey food-chain, diurnal/weather lair shift, corridor biome migration) | `npc_agent_node.rs` + `world_society_service.gd` | Check 11 (`ecosystem_migration_bridge_coherence`) | `ecosystem_foodchain_and_migration_ai.md` |
| Wave 14A-1 (`b82e6f5`) + Wave 14F-2 (`b6149d0`) + Wave 15C-3 (`e269c18`) | `faction_economy_contracts.rs` (3 solvers: 6-polity diplomacy, 8-commodity trade routes, grounded bounty board contracts) | `npc_agent_node.rs` + `world_society_service.gd` | Check 12 (`faction_economy_bridge_coherence`) | `faction_economy_and_bounty_contracts.md` |
| Wave 15B-2 (`3e26d9f`) + Wave 16B-1 (`5c95e9b`) | `world_quests_and_delves.rs` (3 solvers: 6 delve themes DAG reachability, 3-5 stage quest chains, 12-biome mastery & waystone unlocks) | `npc_agent_node.rs` + `world_society_service.gd` | Check 13 (`world_quests_and_delves_bridge_coherence`) | `world_quests_and_delve_progression.md` |
| Wave 16E-2 (`5d2f725`) + Wave 17A-1 (`4d78cd8`) | `seasonal_weather_and_hazards.rs` (3 solvers: 3-day rolling 12-biome fronts, monotonic shelter/lantern/mantle pressure, seasonal harvest yields feeding trade routes) | `npc_agent_node.rs` + `world_society_service.gd` | Check 14 (`seasonal_weather_hazards_bridge_coherence`) | `seasonal_weather_and_hazards.md` |
| Wave 17A-3 (`b0f4fd4`) | `crafting_and_enchanting.rs` (3 solvers: 6-station recipe resolver, alchemy biome-reagent tonic brewer, `+0..+10` equipment tempering & 6-school elemental infusion) | Pure `seed_core` + `w22_crafting_and_enchanting.rs` (8/8 PASS; ready for future GDExt bridge if desired) | `seed_core` unit & JSON roundtrip verified | Future bridge candidate |

### Pillar C: Live Armory Pipeline (`190 -> 324` Weapons & Tools) + Motion / Lair Hydration
- **Wave 1B (`6ded9b2`)**: Hydrated physical T1-T3 monster lairs and mounted `armory_v1.json` weapons onto live monsters and NPCs.
- **Wave 3C-1 (`d54f11a`), Wave 5A-1 (`bb7f569`), Wave 10G-2 (`3cc0d09`), Wave 12B-2 (`0bd11c2`)**: Added 7 monster weapon-class motion variants (1:1 JS/Godot VFX & animator parity) and 13 humanoid artisan tool, bard instrument, and off-hand shield/grimoire skeletal clips mirrored across JS and GDScript (`18` item bindings).
- **Iterative Armory Live-Wiring Milestones** (all synced reproducibly via `scripts/export/sync-wave2-6-armory.mjs` and live-wired across `godot/scripts/npc_appearance_presenter.gd` and `godot/scripts/seed_npc_ecology_runtime.gd`):
  - **Wave 6F-1 (`59fd8a5`)**: `190 -> 234` (+44: 24 monster weapons + 12 regional arms + 8 arcane focuses)
  - **Wave 10A-1 (`8d6ac30`)**: `234 -> 252` (+18: 6 bard instruments + 6 artisan tools + 6 legendary boss weapons)
  - **Wave 11E-1 (`ed5d51a`)**: `252 -> 264` (+12: 6 cultural shields/off-hands + 6 regional ranged arms)
  - **Wave 13A-1 (`e3131f4`)**: `264 -> 282` (+18: 6 polearms + 6 daggers/blades + 6 two-handed greatweapons)
  - **Wave 13E-1 (`b740100`)**: `282 -> 288` (+6: off-hand enchanted lanterns, censer & arcane focus orbs)
  - **Wave 14E-3 (`92be148`)**: `288 -> 294` (+6: exotic martial flails, war-pick, chakram & katar)
  - **Wave 15E-4 (`440137c`)**: `294 -> 300` (+6: faction war-horns & rallying battle-standards, Armory 300 Milestone)
  - **Wave 17A-2 (`6668661`)**: `300 -> 312` (+12: 6 cultural skirmisher arms + 6 elemental spell-school grimoires)
  - **Wave 18B-1 (`17bf65f`)**: `312 -> 324` (+12: 6 cultural 1H swords/sabers/rapiers + 6 regional 1H maces/warhammers/scepters)

### Pillar D: Modular Character Customization & Dual-Face SSOT
- **Wave 1D (`1155035`)**: Expanded dual-face customization (`sculpted_c3` + `planar_noir`) with delta-patch studio bake (`studio_parts_v1.json` 5.62 MB < 8 MB) and authored 6 foundational subsystem architecture docs.
- **Wave 3B-1 (`6b516c0`) + Wave 3B-2 (`7eb8a8b`)**: Built and integrated 5 non-destructive modular race anatomy and ornament part suites across `CharacterAssembler` and `RaceAppearanceAdapter`.
- **Wave 5B-1 (`d69accd`)**: Expanded dual-face presets `8 -> 12` (`708` studio parts, `168/168` mark patch parity) and aligned 8-axis test suite.
- **Wave 6E-1 (`592fb7b`) + Wave 11C-1 (`fd17a9f`)**: Closed character schema parity, added 6 modular cultural NPC/player body mantles, and documented `npc_diversity_and_wardrobe_guide.md`.

### Pillar E: Wave-by-Wave Content & Engineering Progression (Waves 1 to 18)

| Wave | Primary Focus | Key Commits & Deliverables |
| --- | --- | --- |
| **Wave 1** | Core Architecture & Coupling | Multi-dimensional 12-subbiome worldgen (`288ecb0`), T1-T3 physical lair hydration & armory mounting (`6ded9b2`), Rust collective camp & civic AI (`5a12eaf`), dual-face delta-patch bake + 6 subsystem docs (`1155035`) |
| **Wave 2** | Monster Ecology Foundations | `monster_lairs_t1_t3` (16 T1-T3 lairs, `611c667`), `monster_race_arsenal` (24 weapons, `3261595`), 6 thin monster families expanded to 107 canonical looks (`6dfe8c6`) |
| **Wave 3** | Regional Landmarks, Race Parts & Motion | Abbey/cult (`0dd927e`), desert oasis (`b2984cb`), Underdark settlements & ashfall curtain (`26f5ac6`), coastal docks & pirate cove (`6f7df75`), alpine & canopy (`fd19e27`), 5 modular race anatomy sets (`6b516c0`, `7eb8a8b`), 7 monster weapon-class motion variants (`d54f11a`) |
| **Wave 4** | Factions, Ground Kits & Crowd AI | Underdark/karst/cinder seamless ground kits (`91b8c97`), volcanic/underdark critters (`44d08e2`), cultists & pirates (`c214b7f`), Drow & Sunken Bell figures (`05824a1`), 4 ecological tree species (`0c5cd24`), steppe nomad architecture (`b00d749`), polity enclaves (`c723b95`), 12 regional weapons (`256f396`), BotW camp props (`8334642`), civic living vignettes (`14634b4`), Rust collective NPC crowd AI (`b000ea5`) |
| **Wave 5** | Wildlife, Landmarks & Dual-Face 12 | Godot monster weapon combat choreography (`bb7f569`), face presets `8->12` (`d69accd`), desert/steppe/alpine/coastal critters (`c78a63a`, `3cdb49a`), faction war-beasts (`01c20eb`), understory flora (`7fc9489`), wilderness landmarks (`c859ff5`), dungeon traps (`6b8b660`), roadside waymarkers (`d912b0f`), merchant camps (`4a52920`), apex mini-bosses (`9d06224`) |
| **Wave 6** | Armory 234, Crowd Bridge & Coherence Gate | Arcane focuses (`c164d56`), mounts & pack-beasts (`3e5c8b0`), dungeon chests & shrines (`ae41270`), GDExt/Godot NPC crowd AI bridge (`b14e4d0`), aquatic fauna (`285fbd8`), artisan crafting stations (`0938349`), regional vessels (`ee38038`), bridges & observatory (`c992c95`), regional markets (`a4382a8`), homestead defenses (`69fef4f`), bard instruments (`2c0e4a0`), Armory `190->234` (`59fd8a5`), initial 8-check World Integration Coherence Gate (`6d611ac`), character/VFX docs (`592fb7b`) |
| **Wave 7** | Ashfall Weather, Monsters, Siege & Interiors | Volcanic ashfall weather & lighting coupling (`425aeab`), Underdark & coastal monsters (`87da85b`, `a279bac`), lore statues (`0876fed`), geological wonders (`cacdee2`), adventurer backpacks (`45234f4`), faction siege engines (`863c050`), bioluminescent flora (`807ff32`), heraldic banners (`2660349`), tavern hero furnishings (`d6dca06`), megafauna roamers (`39b9e30`) |
| **Wave 8** | Rural Economy, Boss Arenas & Legendary Arms | Pastoral farmland & windmill (`1e754de`), artisan tools (`6f74ac6`), T3 raider camp specialists (`40cdcfc`), capital gateways (`2be6f00`), arcane puzzle portals (`17a67fc`), boss arena thrones (`35f327f`), companion familiars (`3196530`), ancient overworld ruins (`d373044`), 6 T4 legendary boss weapons (`4b0126b`) |
| **Wave 9** | World Event Scheduler & Living Culture | Rust deterministic World Event Scheduler (`842a88f`), folk dwellings (`a36a1bf`), homestead interiors (`5ddfe72`), cultural streetlamps (`f5e2ac5`), harbor/shipyard setpieces (`8743c8e`), military command camps (`5e87471`), culinary feasts & elixirs (`6b07643`), classic dungeon monsters (`6614f81`), volcanic/subterranean chasm crossings (`89f4ed3`), world-bible quest artifacts (`23ac0b1`), tactical camp traps (`333b19a`) |
| **Wave 10** | Armory 252, World Sync CLI & Tool Motion | Armory `234->252` (`8d6ac30`), GDExt/Godot world event bridge (`8a4f50f`), elemental guardians (`7bf7fbb`), cultural shields (`039572d`), wayside shrines (`963a43a`), exotic mounts (`0a82f12`), guildhall interiors (`e2e17ae`), monumental flora (`eca4482`), civic plaza monuments (`1f6c5c3`), draconic world-bosses (`1450bbc`), campsite gear (`14f7092`), undead & giant insectoids (`712f0de`, `06d5ff8`), rural mills (`502ccd7`), **World Pack Sync CLI** (`cc28c64`, `2b65e91`), monster dens (`874d69d`), **13 tool/instrument/offhand motion clips** (`3cc0d09`), cultural helms/crowns (`afe6b60`), regional taverns (`777b833`), arcane towers (`62df1d0`), trade carts (`27838cc`), 5 legacy descriptor fixes (`a410953`) |
| **Wave 11** | Biome POI Service, Armory 264 & Regional Depth | Godot Biome/POI Expansion Service (`86060d0`), Armory `252->264` (`ed5d51a`), ranged arms (`ec6d576`), forest/fey/coastal/livestock/volcanic fauna (`3c3fa86`, `1584839`, `a9663e7`, `5bb230a`), 6 cultural body mantles + guide (`fd17a9f`), abbey crypts (`bdd07e8`), Deepwell citadel (`678dfc3`), Cinder strongholds (`48e54f4`), shipwrecks (`3631098`), royal court furnishings (`89f5e68`), town shopfronts (`44a8779`), canyon monuments (`5f2a2c4`), alpine pass bastions (`b982bef`), subterranean props (`75b380d`), Mistfen stilt-village (`cf961c6`), frontier gathering camps (`df95d06`), steppe clan landmarks (`505ef3f`) |
| **Wave 12** | Live Streaming Hydration, Check 10 & Ecosystem AI | Wire expansion catalog into worldgen + Check 10 coherence (`68894c0`), live chunk hydration & tool motion glue (`0bd11c2`), Rust Ecosystem Food-Chain & Migration AI (`42b41b1`), polearms/daggers/greatweapons (`c079fcf`, `fd02f05`, `8553313`), academy interiors (`2e6feb1`), dungeon portals (`0c5d33d`), desert/alpine/bog/elemental fauna (`8bd608c`, `1b2d5be`, `2d1ee04`, `c07f402`), monasteries (`8cb59e4`), tournament props (`2217ff4`), palace gardens (`42f80c2`), polity guards (`4a44dc3`), cultural stalls (`90b2d5a`), war-mounts (`3312487`), dungeon chambers (`01be6b4`), border outposts (`a21c081`), festivals (`46c83bf`), geological landforms (`f33b7af`) |
| **Wave 13** | Armory 282->288, Ecosystem Bridge & Check 11 | Armory `264->282` (`e3131f4`) & `282->288` + Check 11 (`b740100`), GDExt/Godot ecosystem migration bridge (`6817ab1`), sea leviathans & steppe beasts (`206c72d`, `a38ac7f`), bastion keeps & flagship guildhalls (`39d3a6c`, `e326296`), town artisan NPCs (`d9795b0`), treasure hoards (`ccd2bc2`), magical familiars (`4b71790`), overworld bridges (`497c148`), off-hand enchanted relics (`fab7135`), rural infrastructure & vineyards (`afb5d0f`, `5ebc7bc`), world sync (`dc10c70`, 249 packs) |
| **Wave 14** | Rust Faction Economy/Bounties, Armory 294 & Fleet | Rust Faction Diplomacy, Trade Route & Bounty Board engine (`b82e6f5`) + GDExt/Godot bridge (`b6149d0`), Armory `288->294` (`92be148`), maritime flagship galleons (`396bf0b`), runic megaliths (`be962c5`), noble ballrooms (`80239c8`), exotic flora (`97aa3df`), polity armor stands (`4117131`), fallen sky-ruins (`9420dc4`), adventurer hero NPCs (`18b9ddb`), exotic martial arms (`9903af2`), dungeon trap gates (`7ba0ef1`), wildlife herds & nocturnal predators & winged beasts & elite champions (`0fe54b5`, `5cf91e5`, `ed17437`, `914ca71`), economy worksites (`1f2fd84`), monster war-totems (`66f615c`), bandit forts (`f7e87fb`), crafting workbenches (`61851ec`), geological wonders (`b85b2a8`), world sync (`cdfcf10`, 266 packs) |
| **Wave 15** | Armory 300 Milestone, Rust Quests/Delves & Check 12 | **Armory `294->300` Milestone** (`440137c`), Check 12 coherence + 4 flagship showcase renders (`e269c18`), Rust Quest Chain, Dungeon Delve & Discovery engine (`3e26d9f`), cathedrals (`abb0b89`), tavern/bounty props (`b2945f6`), diegetic shop signposts (`1687fd6`), 6 hero biome trees (`dff2d01`), dry plaza fountains (`7fbcad4`), faction war-horns & standards (`09cc854`), civic public halls (`25cd515`), delve bosses & primordial titans (`9cc7371`, `df4c8dd`), fast-travel waystones (`67493d8`), ancient aqueducts (`3e26d9f`), roadside waystations (`6097e0a`), tavern kitchens (`e22e5b2`), Underdark halls (`cf5951f`), expedition camps (`4a66b19`), signal beacons (`f7487c5`), botanical ground cover (`b49aa6e`), frontier traveler NPCs (`b4db870`), cultural clocktowers/pavilions (`55f6344`), world sync (`3a447ce`, 279 packs) |
| **Wave 16** | Quests/Delves Bridge (Check 13), Rust Weather & 300+ Packs | GDExt/Godot Quests/Delves bridge + Check 13 (`5c95e9b`), Rust Seasonal Weather, Hazard/Shelter & Harvest Yields engine (`5d2f725`), maritime sea-gates (`248adc8`), colossal heroic monuments (`2d31996`), shop counters (`1e9313e`), legendary celestial mounts (`8a43eb1`), royal bedchambers (`a672f59`), BotW ancient automatons (`470f4be`), covered market halls (`ac5491d`), polity leader NPCs (`3ef4d56`), rural artisan cottages (`0cd75ef`), skirmisher blades (`44145a2`), tournament pavilions & caravan wagons (`65a328e`), village companion pets (`cec3d80`), fortress walls & gates (`bf04894`), ambient biome critters (`a959888`), plaza benches & planters (`bf42fa1`), mausoleums & barrow tombs (`50219e5`), elemental world-boss titans (`c46503d`), elemental spell grimoires (`96de579`), 4-drawcall elemental summoning altars (`2fd7616`), coastal/darkriver aquatic fauna (`f858c64`), martial dojos (`e7c4892`), ancient battlefield memorials (`7912e7b`), **300+ Registered Packs Sync** (`3f76d89`, `3e4fb20`) |
| **Wave 17** | Weather Bridge (Check 14), Armory 312, Rust Crafting & Showcases | GDExt/Godot Weather/Hazards bridge + `18/18` docs + Check 14 (`4d78cd8`), **Armory `300->312`** (`6668661`), Rust Crafting, Alchemy & Tempering/Enchanting engine (`b0f4fd4`), 6 new flagship Wave 16-17 showcase PNGs (Wave 17F-2), frontier denizen NPCs (`62afbc4`), coastal fishing hamlet (`605aff9`), Underdark bridges & mine-hoist (`ae9627b`), exotic biome wildlife (`21ee307`), guild vaults (`9363b43`), regional farmsteads & stables (`fe85ae7`), healer/infirmary props (`dc99d3c`), elemental biome foes (`c094ee5`), civic posthouse/mint/archive/harbormaster (`6cd4ff6`), regional maces & warhammers (`f7e79e5`), ranger caches (`1cfd445`), cultural 1H swords/sabers/rapiers (`2bd42d2`), coral reef flora (`fc1a865`), vertical traversal gondola/bridges (`36ba84b`), museum exhibits (`b83ee04`), outlaw bounty captains (`8111a56`), 4-drawcall boss trophy monuments (`e5d7703`), frontier exotic mounts (`8b3f5cf`), rural granaries & dairies (`7efd2dd`), world syncs (`32a849a`, `30ac9a7`) |
| **Wave 18** | Armory 324, 1,000+ Assets Milestone & Gallery Integration | **Armory `312->324`** (`17bf65f`), dungeon-delve sanctum bosses (`bb413f1`), harbor lighthouse/crane/loft/dry-dock (`b86c8a0`), guild war-room props (`fa4cb71`), alpine/cinder/steppe rare flora (`c56ec0f`), Underdark/Cinder city halls (`754da77`), **Final 332-Pack / 1,016-Asset Sync** (`ec95e95`), `AtomicSpec` canonical port fixes on Wave 3A-3 & 6C-3 (`fab8538`, `6a53d6e`), **Gallery Expansion World-Tag Projection** (`359e7b9`, `4,108/4,108` assets) |

---

## 3. Content Pack Breakdown by Domain (Wave 2 to 18 Expansion Catalog)

All `211` Wave 2-18 expansion packs (`1,016` assets) are indexed deterministically in `godot/data/wave_expansion_biome_catalog_v1.json` and `src/content/packs/manifest.json`:

| Pack Domain | Expansion Packs | Highlights |
| --- | ---: | --- |
| `furnishings` (incl. `props_civic`, `props_wilds`) | `53` | Tavern/royal/ballroom/academy/shop/kitchen interiors, crafting workbenches, guild vaults, healer infirmary, museum exhibits, street furniture, ranger caches, battlefield memorials, BotW camp props |
| `fauna` | `52` | Overworld world-boss titans, delve bosses, draconic bosses, ancient automatons, elemental foes, polity leaders/guards/artisans/adventurers/travelers/denizens/outlaws, exotic & celestial mounts, biome wildlife & critters |
| `buildings_civic` | `26` | Cathedrals, castles/keeps, guildhalls, civic baths/courthouses, covered bazaars, mausoleums, martial dojos, posthouses/mints/archives, arcane towers, taverns, shopfronts, signal beacons |
| `weapons_tools` | `19` | Monster-race arsenal, regional swords/maces/polearms/daggers/greatweapons/ranged/skirmishers/exotics/shields, arcane staves & elemental grimoires, off-hand relics, war-horns/standards, bard instruments, artisan tools, legendary boss weapons, headgear/crowns |
| `settlement_layouts` | `14` | Fortress curtain walls & gates, regional farmsteads & stables, vertical traversal lifts/bridges, tournament pavilions & wagons, bandit forts, monster nests & totems, dungeon portals, expedition camps, ancient ruins |
| `buildings_rural` | `13` | Artisan cottages (potter/tanner/glassblower/weaver), granaries/dairies/windcatchers, vineyards/greenhouses, rural mills, folk dwellings, Mistfen stilt-villages, steppe clan camps, resource worksites |
| `flora` | `12` | Ecological hero trees, sacred groves, palace gardens, coastal coral reefs & kelp, alpine/cinder/steppe rare flora, Underdark bioluminescent flora, botanical ground cover |
| `maritime` | `8` | Flagship galleons, regional vessels, coastal fishing hamlet & saltworks, spiral lighthouse & treadwheel crane, sea-gates & cliff harbors, shipwrecks, pirate cove |
| `subterranean` | `5` | Deepwell citadel, Underdark inns/forges/shrines, crystalline silk-bridges & mine-hoist, chasm crossings, delver traps & props |
| `relics_artifacts` | `4` | 4-drawcall elemental summoning altars, 4-drawcall boss trophy monuments, fast-travel waystones, runic megaliths, quest relics & dungeon mechanisms |
| `pets` | `3` | Village companion pets (collie/cat/owl/badger-hound), magical familiars, homestead critters |
| `biomes` & `labyrinth_structures` | `2` | Coastal/alpine/canyon/volcanic geological landforms, deepwell boss arenas & crystal wonders |

Canonical 12-subbiome asset density (`godot/data/wave_expansion_biome_catalog_v1.json`):
`amber_canyon_badlands` (118), `coastal_saltmarsh_harbor` (82), `alpine_frost_ridge` (71), `underdark_mycelium_cavern` (59), `cinder_charred_thicket` (55), `mistfen_willow_mire` (54), `ancient_dense_pinewood` (48), `highland_windswept_larch` (45), `deepwell_salt_karst_darkriver` (43), `dawncrest_alluvial_farmland` (42), `birch_sunlit_grove` (23), `steppe_windgrass_plateau` (18).

---

## 4. Main-Branch Review & Merge Strategy Guide

### 4.1 Risk Segmentation (Recommended Phased Review / Merge Order)

1. **Tier 1 - Zero-Conflict Purely Additive Content Packs & Unit Tests (`Low Risk`)**:
   - `src/content/packs/**` (211 new pack directories, `0` edits to `src/contracts/**`, `0` `three` imports, `0` `matte_voxel`, `0` static fluids, every pack has its own dedicated `tests/*-pack.test.js`).
   - `docs/subsystems/*.md` (17 new subsystem guides) + `rust/seed_core/ARCHITECTURE.md`.
   - New additive Rust simulation modules (`rust/seed_core/src/{npc_social_group,world_event_scheduler,ecosystem_migration,faction_economy_contracts,world_quests_and_delves,seasonal_weather_and_hazards,crafting_and_enchanting}.rs` + `rust/seed_core/tests/w15..w22*.rs`).
2. **Tier 2 - Deterministic Generated Data & Sync Scripts (`Medium Risk - Regeneratable`)**:
   - `src/content/packs/manifest.json` and `godot/data/wave_expansion_biome_catalog_v1.json`: **never resolve manually**; after merging pack directories, regenerate cleanly with `node scripts/export/sync-wave-packs-into-world.mjs --write --only-git-tracked`.
   - `godot/data/armory_v1.json`: regenerate cleanly via `node scripts/export/sync-wave2-6-armory.mjs` (backed by `--check`).
   - `data/characters/face_profiles.json` & `data/motion_library/v2/combat_sets.json` & mirrors: verified byte-identical by `eng:ssot-governance -- --strict` (`15/15` data mirrors).
3. **Tier 3 - Shared Runtime / Engine Integration Hotspots (`Review Carefully if main Advanced`)**:
   - `rust/seed_core/src/lib.rs`, `rust/seed_core/src/ecology_ai.rs`, `rust/seed_core/src/action_vocab.rs`, `rust/seed_core/src/world_life.rs`
   - `rust/seed_gdext/src/npc_agent_node.rs`, `rust/seed_gdext/src/character_motion_node.rs`
   - `godot/scripts/world_services/world_society_service.gd`
   - `godot/scripts/npc_appearance_presenter.gd`, `godot/scripts/seed_npc_ecology_runtime.gd`, `godot/scripts/seed_wilderness_composition.gd`
   - `scripts/engineering/check-world-integration-coherence.mjs` (Checks 1-14)
   - `scripts/build/gallery-world-tags.mjs`, `scripts/build/showcase-index.mjs`

### 4.2 Known Caveats & Transparent Findings for the Review Agent
1. **`check-motion-quality.mjs --all` (`515 / 615` clean, `0` crashes, `parity: ok=true`)**:
   - All `408` baseline creatures remain 100% clean with `0` regressions, and cross-engine parity is 100% green (`rust=127/127, additiveLeaks=0, godot=45/45`).
   - Among the `207` newly added Wave 4-18 articulated creatures/NPCs/bosses, `107` pass all strict thresholds while `100` trigger two shared calibration warnings in `check-motion-quality.mjs`: `idle_root_float_sink` (`64` tall 2.0-3.6m bosses/leaders whose grounded breathing bob is 4-6 mm vs the 3 mm threshold) and `preen_dead_wings_or_identical_idle` (`32` winged rigs with modest preen wing angles), plus `4` minor gait/charge bounds (`walk_root_ground_float: 3`, `walk_root_ground_sink: 2`, `idle_leg_jitter_range: 2`, `attack_scale_overflow: 2`, `attack_template_collapse: 1`). These do not crash or fail any runtime or pack contract, and were intentionally left un-tuned in `CreatureMotionDriver.js` to avoid destabilizing baseline creatures before review.
2. **Legacy `ground_surface_kits` Pack**:
   - `src/content/packs/biomes/ground_surface_kits/index.js` (Wave 4A-1 seamless terrain surface utility) intentionally exports terrain-kit helpers rather than an `AssetPackContract` descriptor and is cleanly skipped by `sync-wave-packs-into-world.mjs` (`validationErrors=1` expected telemetry).
3. **`crafting_and_enchanting.rs` (Wave 17A-3)**:
   - Fully implemented and verified in `rust/seed_core` (`w22_crafting_and_enchanting.rs`, `8/8` PASS, `0` warnings, JSON wire wrappers ready), deliberately paused before adding a 15th GDExt/Godot bridge per user stop instruction. Bridging it to `SeedNpcAgentNode` + `world_society_service.gd` + Check 15 is a clean standalone follow-up PR if desired.
4. **Local GLB / Studio Bakes**:
   - Because headless cloud VMs do not bake desktop Godot `.glb` / `.cvox` caches, 3 local-cache tests inside `tests/round5-armory.test.js` skip cleanly when desktop catalog binaries are absent; Windows local pull + Godot import regenerates local `.godot/` caches cleanly.

### 4.3 Independent Verification Commands for the `main` Review Agent

```bash
# 1. Core Governance, Coherence & Contracts
npm run eng:ssot-governance -- --strict
node scripts/engineering/check-world-integration-coherence.mjs --strict
node scripts/engineering/check-contracts.mjs

# 2. Manifest, Expansion Catalog & Armory Sync Parity
node scripts/export/sync-wave-packs-into-world.mjs --check --only-git-tracked
node scripts/export/sync-wave2-6-armory.mjs --check

# 3. Gallery Showcase Tag & Bridge Regression Suites
node --test tests/round6-showcase-tags.test.js tests/showcase-liquid-glass-ui.test.js \
  tests/world-integration-coherence.test.js tests/seasonal-weather-and-hazards-bridge.test.js \
  tests/world-quests-and-delves-bridge.test.js tests/wave18b-armory-324-wiring.test.js \
  tests/armory-v1-live-weapon-integration.test.js

# 4. Rust seed_core Unit + Wave Integration Tests & GDExt Compile Check
cargo test --offline --locked --manifest-path rust/Cargo.toml -p seed_core --lib \
  --test w15_collective_ecology_and_civic_ai --test w16_npc_social_group_ai \
  --test w17_world_event_scheduler --test w18_ecosystem_migration \
  --test w19_faction_economy_contracts --test w20_world_quests_and_delves \
  --test w21_seasonal_weather_and_hazards --test w22_crafting_and_enchanting
cargo check --offline --locked --manifest-path rust/Cargo.toml -p seed_gdext

# 5. Production WebGL2 Gallery / Pages Build
npm run build:pages
```
