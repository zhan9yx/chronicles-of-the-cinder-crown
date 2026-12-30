# Cloud Repo Handoff — `chronicles-of-the-cinder-crown` (2026-12-30 18:55+08:00 Cutoff)

Authoritative cold-start briefing for the **remote Cloud Repo agent**. Pick up directly from `origin/main` without re-deriving architecture, history, or redlines.

- **Authoritative Docs**: [`CLAUDE.md`](CLAUDE.md) | [`AGENTS.md`](AGENTS.md) | [`docs/PROJECT_ROADMAP_AND_TODO.md`](docs/PROJECT_ROADMAP_AND_TODO.md) | [`docs/REUSE_AND_SSOT_REGISTRY.md`](docs/REUSE_AND_SSOT_REGISTRY.md)
- **Last Verified `origin/main` Baseline Prior to Final Cutoff Merge**: `757a7d7f` (`chore(governance): ratchet godot ORPHAN=0 baseline and apply Delta-2/3 polish nits`) — Cutoff integration commit `315c9620` (+ this handoff doc commit pushed at `2026-12-30 18:53+08:00`).

---

## 1. Snapshot & What Is Already Live on `origin/main`

### Core Architecture & Anti-Spaghetti Governance
- **Single-Spine Governance**: `npm run eng:ssot-governance -- --strict` passes **10/10** with `ORPHAN = 0` (`new_orphans = 0`) and capability index enforcement (`node scripts/engineering/build-capability-index.mjs --query "<domain>"`).
- **Worldgen & Content Gates**: `check-worldgen-spines.mjs --strict` (`total_violations=0`, `S1-S11 == 0`), `eng:world-tags --strict`, `check-world-semantics.mjs --strict` (`3575/3575`, 0 violations), `check-world-coverage.mjs --strict` (`3575/3575` 100.0% across all 5 stages), `check-copy-and-ip.mjs --strict`, `check-capital-masterplan.mjs`.

### Merged & Verified Waves (as of 2026-12-30 18:55+08:00)
| Wave / Workstream | Status | Notes / Verification |
| --- | --- | --- |
| **Wave Alpha R3** | `APPROVED_FOR_USER` / Merged | `ORCH-ALPHA-1..6`, `WP-ALPHA-QA-R3-LAIR` (`dcddfd02`), `WP-ALPHA-QA-R3-POSTROAD` (`30f41eb3`) |
| **Wave Beta & Wave Gamma** | Merged | Live on `origin/main` (`91a9b81b` `ORCH-BETA-1` + Gamma integration) |
| **Wave Delta** | Merged | `ORCH-DELTA-1` (`7ccc4292`, RTX 4060 `THROTTLE_HARD` 2000m convergence 102/102), `ORCH-DELTA-2` (`7cd48a22`, `SeedReflectionZones` live), `ORCH-DELTA-3` (`320832ae`, 6-shot multi-biome visual audit) |
| **Wave Epsilon-1 & Epsilon-2** | Merged | `ORCH-EPSILON-1` (commit `20db10d4`, merge `a60059c6`, multi-biome ground), `ORCH-EPSILON-2` (`f0b21c1f`, 28 restored biome flora/rock assets + `SeedModularSpanAssembler` typed-array fallback) |
| **Wave Zeta-2** | Merged | `ORCH-ZETA-2` (commit `f61005ee`, merge `54285577`, volcanic `basalt_gorge` settlements + `315c9620` basalt ground alignment) |
| **Wave Eta-1, Eta-2, Eta-3, Eta-4, Eta-HARVEST** | Merged | `ORCH-ETA-1` (`4d05e704`, merge `06fa33f2`), `ORCH-ETA-2` (`76ce3493`, merge `6b636943`), `ORCH-ETA-3` (`5ba81ca7`, merge `dab9c6a6`), `ORCH-ETA-4` (`2a9ddff6`, merge `1a94953b`, lush groundcover density 70/70, 163/163 sidecars verified, `scatter_max_batches_per_chunk=16`, `ecotone_regional.batches=257 <= 395`), `ORCH-ETA-HARVEST` (`9faa45cb`, merge `e75644b4`, 12 waves / 362 assets / 3,575 catalog) |
| **`ORCH-ZETA-1`** | **MERGED** (`6e13ec28`, merge `fb47c05e`) | Regional town diversity, frost paving & Mistfen water — independent pre-merge review `GO`, merged onto `main` |
| **`ORCH-EPSILON-3`** | **PUSHED `origin/wip/orch-epsilon-3`** (`9578f07305ca5f53553f3a357a99efb443cf75d3`) | V7 garment fit & crowd impostor (30/30 new headless test PASS, 0 orphan delta; review & merge onto `main` in Cloud Repo) |
| **`ORCH-ETA-5`** | **PUSHED `origin/wip/orch-eta-5`** (`b97594f16415d26764e6d37edfb8cdfa01e3ac9f`) | Live-world integrated micro-dioramas (3 files, `check-worldgen-spines --strict` PASS, `headless_v02_micro_landscape.gd` 74/74 PASS; review & merge onto `main` in Cloud Repo) |

### Asset Catalog & Showcase
- **Live Catalog**: **348 registered packs**, **3,575 world catalog entries**, plus **122 standalone V7 pure-human presets** (**4,713 total Showcase assets** once Gen 61 deploys).
- **Previous Deployed Showcase**: Gen 59 (`origin/gh-pages@459953c4`, 333 packs / 4,150 live assets, 60/60 `CR-01..04` compare mode).
- **Strict Demihuman Hygiene**: **0** `V7-HUM` demihuman leakage onto the V7 human rig.

### Verified Target Platforms
- **MacBook Pro M5 Pro (Native 60 FPS)**: `./scripts/run-mac-playable.sh` (MetalFX Spatial `1787×1161`, `msaa_3d=0`).
- **Windows 11 + RTX 4060 Streaming**: `headless_rtx4060_stream_convergence.gd` **102/102 PASS**, solo `headless_boot_perf_budget.gd` `<= 3400 MB` static ceiling (`orphan_delta=0`).

### Google Drive Whiteboard (`1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB`)
- Marked **`MERGED_ON_MAIN`**: `COMMON-11..14`, `V7-PRESET-01..04`, `INT-D01..D04`.
- Queued for **`builder-1229`**: `NAT-GC-01` (20 P0/P1 natural groundcover micro-voxel assets; itemized in Section 3 below).

---

## 2. Hard Redlines (MUST NOT VIOLATE)

1. **Demihuman Non-V7 Ban**:
   - **NEVER** conform demihumans, beastkin, draconic, reptilian, greenskin, giantkin, fey, undead, fiends, or monstrous humanoids onto the Player/NPC V7 Option-3 human rig.
   - **NEVER** merge, harvest, or QA `V7-HUM-01..05` (`REJECTED / DO NOT MERGE`) or build `V7-HUM-06` (`CANCELLED`).
2. **No Spaghetti / `ORPHAN = 0` Ratchet**:
   - **ALWAYS** run `node scripts/engineering/build-capability-index.mjs --query "<domain>"` **before** authoring new code.
   - Extend existing `LIVE` spines only. Every change must pass `npm run eng:ssot-governance -- --strict` (`ORPHAN = 0`, `new_orphans = 0`).
3. **Shader & Godot Safety**:
   - `0 FOG =` conditional writes in spatial shaders.
   - `0 ParticleProcessMaterial` (use `CombatVfxActors` MultiMesh pools).
   - `0 RenderingServer.global_shader_parameter_get()` runtime sync stalls.
   - `0` inverted `smoothstep()` calls.
   - Zero magic-number hardcoding; zero monospace / middot-soup / emoji UI clutter.
   - **NEVER** edit `src/contracts/**`.
4. **Frozen Systems & Golden Hashes**:
   - Do **NOT** hardcode final XP, class, or skill-tree balance numbers — keep them behind `SeedRpgProgressionV2` hooks until the user finalizes the BG3×MMO design.
   - Keep `world_atlas_v1.json` **byte-frozen** so Greyharbor SHA-256 golden hashes stay bit-exact.

---

## 3. Prioritized Cloud-Repo Backlog (No Local GPU / Godot GUI Required)

### P0-1: Complete & Merge Unmerged `origin/wip/*` Branches
- Run `git fetch --all && git branch -r | grep wip/`.
- Both `origin/wip/orch-epsilon-3` (`9578f073`) and `origin/wip/orch-eta-5` (`b97594f1`) are pushed cleanly with disjoint file scopes: run independent review + remaining headless/unit tests, verify `npm run eng:ssot-governance -- --strict`, and merge cleanly onto `main`.

### P0-2: Fix the 9 Broken Natural Asset Sidecars (`ORCH-ETA-4` Audit)
All 9 currently fail `bake_rejection()` and block full `--strict-materials` baking. Fix materials/bounds and re-verify (also restore the 5 previously purged IDs into `CATALOG_SCATTER_POOLS` in `godot/scripts/terrain_services/terrain_scatter_library.gd` once clean):

- **`unknown_semantic_material` (7)**:
  1. `c10_dsv_wind_honeycomb_tafoni`
  2. `c10_dsv_hematite_vein_outcrop`
  3. `lf_det_impact_impact_melt_crust_ledge`
  4. `lf_det_impact_shatter_cone_outcrop`
  5. `lf_det_impact_shocked_breccia_slab`
  6. `lf_det_impact_terraced_ejecta_boulder`
  7. `lf_det_impact_vitreous_tektite_ridge`
- **`stale_bake_bounds` (2)**:
  8. `c7_life_crevice_glow_mushroom`
  9. `c10_udk_cryst_gypsum_blossom_wall`

*(Reference: `NAT-GC-01` 20-item gap list queued for cloud `builder-1229` so the Cloud Repo agent does NOT duplicate them)*:
- **P0 Volcanic Basalt (5)**: low obsidian shard scatter (`0.7×0.4×0.7m`), charred ash-crust lichen tuft (`0.8×0.25×0.8m`), ember-vein basalt scree cobbles (`0.9×0.3×0.9m`), hardy cinder-root low scrub (`1.1×0.7×1.0m`), mini dry fumarole crust vent (`1.0×0.65×1.0m`).
- **P0 Terracotta Canyon / Desert (5)**: sun-cracked red clay plate mat (`1.2×0.15×1.2m`), prickly-pear / agave succulent rosette (`0.9×0.55×0.9m`), dry desert bunchgrass & tumbleweed tuft (`0.85×0.5×0.85m`), red sandstone pebble wash & shale shards (`1.0×0.22×0.9m`), desert sage bloom tuft (`0.8×0.5×0.8m`).
- **P0 Highland Steppe (4)**: golden steppe feathergrass tuft (`0.9×0.55×0.9m`), dry wind-bent steppe bunchgrass (`0.85×0.45×0.85m`), prairie thistle & yellow wildflower patch (`0.9×0.45×0.9m`), wind-scoured flat limestone pebble wash (`1.0×0.22×0.9m`).
- **P1 Mistfen Marsh (3)**: world-scale floating marsh lilypad mat (`1.4×0.18×1.4m`), peat-bog sphagnum moss hummock (`1.0×0.35×1.0m`), bog horsetail / marsh sedge tussock (`0.8×0.65×0.8m`).
- **P1 Temperate / Coastal / Alpine (3–5)**: pure green meadow grass tuft & flat clover mat (`<0.25m`), small mossy creek-pebble cluster (`0.75×0.25×0.75m`), coastal sea-thrift wildflower tuft (`0.75×0.4m`), tidal beach pebble & shell wash (`1.0×0.2×1.0m`), alpine frost-rimed gravel shingle patch (`0.9×0.25×0.9m`).

### P0-3: Expand Regional & Capital Layout Templates + World Ecology Polish
- Expand multi-scale / culture / faction layout variants in `data/worldgen/settlement_layout_variants.v1.json` (keep 1:1 dual-mirror synced to `godot/data/worldgen/settlement_layout_variants.v1.json`).
- Enrich the 4 non-Greyharbor capitals (`copperanvil`, `morningstar`, `emeraldbough`, `ironthorn`), secondary towns, and monster lair patrol/ecology interactions.
- Fix minor `lair_hearth_<id>` campfire cleanup in `seed_combat_ecology_loop.gd:1118`.

### P0-4: Clean Up Legacy Test Drift & Prep Showcase Gen 61
- Reconcile `tests/m1-world-coverage.test.js:141` (`bake-catalog.mjs --missing --dry-run` CLI `totalPendingBeforeSlice` returned `4366` vs registry `3350` after `ORCH-ETA-HARVEST` added standalone V7 preset packs; check why `bake-catalog.mjs` CLI includes non-registry standalone packs).
- Reconcile the 7 pre-existing `headless_spine_lighting_craft.gd` RTX 4060 High-tier assertions.
- Reconcile legacy golden hashes in `wp_terrain_streamer_check.gd` and `headless_m2_11_terrain_streaming.gd`.
- Build/deploy **Showcase Gen 61** (indexing 348 packs / 4,713 total assets) if `gh-pages` push access is available, otherwise leave a clean ready-to-deploy commit.

### P1-5: Gameplay Loop & UI Craft Unification ("Let the layout do the talking")
- Polish inventory, equipment, durability, vessel-filling, thermal buff, and status UI surfaces (clean visual hierarchy, matched native controls, no middot metadata soup or dense prose).
- Wire newly harvested **`V7-PRESET-01..04`** pure-human presets and **`COMMON-14`** pure-human cloaks/packs into the V7 character creator & wardrobe.
- Expand modular bridge, corridor, and wall snap-kits.
- Keep all provisional world/place/display names cleanly tokenized behind the single display-name dictionary for the user's upcoming renaming pass.

---

## 4. Deferred to Next Local Mac Session / 待本地 Mac 实机/出图验收 (Requires Local Godot 4.7.2 Metal / Offline CPU PBR)

Do **not** attempt to fake these in a headless/no-GPU cloud sandbox:
1. Rebuild native `libseed_gdext.dylib` + `round4-cpu`.
2. Run the full Godot headless gate suite plus solo `headless_boot_perf_budget.gd` (`peak_static_mb <= 3400 MB`, `orphan_delta=0`).
3. Render fresh 10-shot **Diverse Multi-Biome + Micro-Diorama + BotW-Daylight** offline CPU PBR visual showcase and inspect via vision QA.
4. Live interactive playtest on MacBook Pro M5 Pro via `./scripts/run-mac-playable.sh`.
5. **Wave C1 (`ORCH-EPSILON-3` + `ORCH-ETA-5`) Headless Re-Verification**:
   - Run `godot --headless --path godot --script res://tests/headless_epsilon3_v7_garment_fit_and_crowd.gd` (verifies CW impostor triangle winding fix, `THIGH_L/R` occlusion, and synthetic per-side closed-shin occlusion; inspect runtime `eps3_closed_puttees_tall_boots` shin coverage).
   - Run `godot --headless --path godot --script res://tests/headless_eta5_live_micro_dioramas.gd` + `headless_v02_micro_landscape.gd` (verifies `world_streaming_service.gd` `diorama_clearings` hook, quality-tier shadow/vis budget forwarding, and real `corner_gap_m <= 0.25` grounding checks).
6. **Wave C2 (9 Fixed Nature Sidecars & Restored Scatter Pools) Desktop GLB Re-Bake & Headless Verification**:
   - Re-bake the 9 fixed nature GLBs into local `godot/assets/catalog/` via `node scripts/export/export-assets.mjs --batch --ids c10_dsv_wind_honeycomb_tafoni,c10_dsv_hematite_vein_outcrop,lf_det_impact_impact_melt_crust_ledge,lf_det_impact_shatter_cone_outcrop,lf_det_impact_shocked_breccia_slab,lf_det_impact_terraced_ejecta_boulder,lf_det_impact_vitreous_tektite_ridge,c7_life_crevice_glow_mushroom,c10_udk_cryst_gypsum_blossom_wall --out godot/assets/catalog --strict-materials` and re-run `scripts/export/extract-prop-surface-index.mjs` on Mac.
   - Run `godot --headless --path godot --script res://tests/headless_eta4_lush_groundcover_density.gd` to confirm all 5 restored `CATALOG_SCATTER_POOLS` entries pass live `bake_rejection()`.
7. **Wave C3 (168 Settlements / 36 Monster Lairs / 4 Capitals / `lair_hearth_` Unbind) Headless Verification** *(Verified PASS in Round 1 `local-qa/render-feedback@ad619b52`: `headless_zeta1` 87/87, `headless_alpha2` 199/199, `headless_spine_layout_variants` 1413/1413, `orphan_delta=0`)*:
   - Remaining Round 1 visual/headless blockers (`P0-1..P0-6`, `P1-1..P1-5`) are actively being remediated in **Wave C4-QA1** for Round 2 re-render.
8. **Wave C4 (Test Drift Reconciliation, Full Rust Suite & Showcase Gen 61)**:
   - Run `godot --headless --path godot --script res://tests/headless_spine_lighting_craft.gd` and `wp_terrain_streamer_check.gd` (reconciled to RTX 4060 High tier & live 8-biome taxonomy; also verify `terrain_procedural_fallback.gd` `micro_hummock` / river `asym_bias` parity if `:191` flags drift) and regenerate `headless_m2_11_terrain_streaming.gd` golden hashes in live Godot.
   - Run `cargo test --manifest-path rust/Cargo.toml -p seed_core greyharbor_tile_packet_and_sample_support_determinism_and_perf` on Apple Silicon macOS to confirm whether `mixed_9`/`l0_9` reproduces `22df37c8...`/`2b4b17b6...` (on Linux x86_64 GLIBC 2.39, bisection back to `a9e914d6` proved `sup_25` is 100% bit-exact while raw `f32` `mixed_9`/`l0_9` deterministically yields `36b23e20...`/`f5aa7941...` due to platform `libm` rounding across 140+ transcendental ops; left untouched pending macOS/Windows confirmation).
   - Publish **Showcase Gen 61** on Mac via 1-command `npm run showcase:sync -- --deploy-gh-pages --push` (all 30/30 metric-backed packs including 4 previously stale `descriptorMetrics.json` packs are already restamped & verified clean on `main`; cloud 15 GB RAM VM exceeds RAM during Rollup bundling of 348 packs).
9. **Mac <-> Cloud Two-Way Render-QA Bridge Protocol**:
   - Cloud Repo runs a non-mutating 3-minute watcher polling `origin/local-qa/render-feedback` (orphan branch; NEVER merged into `main`). Round 1 (`ad619b52`, auditing `814f4240`) & Wave C4 addendum (`4f8d7028`, auditing `7a63b812`: `m1-world-coverage` 5/5 PASS, `headless_spine_lighting_craft` 130/130 PASS) were automatically processed; **Wave C4-QA1 (`8af0d792`)** remediated all **6 P0 + 5 P1** defects and **Wave C5** also fixed **`P1-6`** (`terrain_procedural_fallback.gd` parity with Rust `world_gen.rs` so `wp_terrain_streamer_check.gd:191` passes `< 0.01`).
10. **Wave C5 (P1-5 + `P1-6`) Headless Verification**:
   - Rebuild `libseed_gdext.dylib` (picks up new `SeedSession` `"repair_equipment"` command arm) and run `wp_terrain_streamer_check.gd`, `headless_spine_npc_demographics.gd`, `headless_modular_span_assembler.gd`, `headless_spine_matter_fill.gd` (63 recipes), `headless_spine_gameplay_closure.gd`, and `headless_spine_ui_audit.gd` (`orphan_delta=0`).
11. **Wave C6 (Roadmap Profiles, 9-Faction Hostile Profiles & Legacy Test/Data Drift) Headless Verification**:
   - Run `headless_spine_npc_demographics.gd` (now verifies populated 25 `profession_overlays`, 25 `stat_profiles` contract hooks incl. `chancellor`, 9/9 `hostile_mob_profiles` with strict non-V7 demihuman ban & `[sentry, hearth, patrol]` roster parity, and `profession_overlay_id`/`stat_profile_hook` SoA columns), `headless_eta3_hostile_monster_ecology.gd`, `headless_alpha2_live_settlements_and_lairs.gd`, and `headless_w2_04_ecology_density.gd` (`222 >= 210` unique ecology assets after urban planter purge in `full_catalog_biome_rules.json`).
12. **Wave C7 (Procedural Town/Wetland Winding Fixes, `cfam_harpy_elite` GLB Re-Bake & Display-Name Dictionary)**:
   - Re-bake updated `cfam_harpy_elite` GLB into local `godot/assets/catalog/` (`node scripts/export/export-assets.mjs --batch --ids cfam_harpy_elite --out godot/assets/catalog --strict-materials`) and confirm improved solid Mistfen dikes (`MB-03`), Amber Canyon plaza floor (`MB-04`), and town crop slabs (`MB-01`/`MB-03`/`MB-04`) during Round 2+ renders.

---

## 5. Cloud Repo Rolling Execution Log (Autonomous Waves)

- **Wave C1 (P0-1) — DONE & PUSHED TO `origin/main` (`d37ec840`)**:
  - Independently reviewed & merged `origin/wip/orch-epsilon-3` (`9578f073`, merge `0e110f31`) and `origin/wip/orch-eta-5` (`b97594f1`, merge `309c6e2a`), then deleted both remote `wip/*` branches.
  - Fixed all review findings prior to push: inverted CCW triangle winding blocker in `npc_impostor_batch.gd:328-330` (252/252 CW triangles verified), dead `_dist` cleanup in `npc_population_runtime.gd`, populated `stripped_regions` & per-side synthetic shin check in `character_assembler.gd`, wired `diorama_clearings` vegetation-exclusion sync & `set_quality_budget` forwarding in `world_streaming_service.gd` / `seed_micro_landscape_runtime.gd`, honest `corner_gap_m` reporting & `valid_here` fallback tracking in `seed_micro_landscape_runtime.gd`, and `.is_finite()` guards + yaw-rotation/NaN unit tests in `rust/seed_core/src/micro_landscape.rs`.
  - Verified: `npm run eng:ssot-governance -- --strict` (10/10 PASS, `ORPHAN=0`), `eng:contracts` (26/26), `check-copy-and-ip --strict` (6,692 files, 0 errors), `cargo check -p seed_core -p seed_gdext`, `cargo test -p seed_core micro_landscape` (12/12 PASS).
- **Wave C2 (P0-2) — DONE & PUSHED TO `origin/main` (`742b0f4a`)**:
  - Fixed all 9 broken natural assets from the `ORCH-ETA-4` audit: purged `sandstone`/`rock_varnish`/`default`/`ash` across the 7 landform assets (`c10_dsv_wind_honeycomb_tafoni`, `c10_dsv_hematite_vein_outcrop`, `lf_det_impact_*` x5); fixed `fungus_stem` + wired `_PHASE2_OVERRIDES` + synced exact bounds for `c7_life_crevice_glow_mushroom` (`[1.575, 1.935, 1.485]`, `0.045m`) and `c10_udk_cryst_gypsum_blossom_wall` (`[5.5, 5.15, 4.25]`, `0.05m`); restamped both `descriptorMetrics.json`, recompiled `data/worldgen/landforms/catalog.v1.json`, and synced `full_catalog_registry.json`, `world_asset_pool_v1.json`, `world_tag_reviews.v1.json`, and `prop_surface_index.json`.
  - Restored all 5 previously purged scatter IDs into `CATALOG_SCATTER_POOLS` in `godot/scripts/terrain_services/terrain_scatter_library.gd` (44 pools, 0 duplicates).
  - Verified: `export-assets.mjs --batch --strict-materials` **9/9 PASS** (`0` unknown materials, `0` `matte_voxel`, `0` bounds drift), `eng:world-tags --strict` **3575/3575 PASS (`errors=0`)**, `check-world-semantics --strict` **3575/3575 PASS (`0` violations)**, `eng:ssot-governance --strict` **10/10 PASS (`ORPHAN=0`)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, Rust `m2_10_world_assets` **14/14 PASS**.
- **Wave C3 (P0-3) — DONE & PUSHED TO `origin/main` (`814f4240`)**:
  - Cleaned all remaining historical observatory / astral-orrery / Dawncrest-sundial / grain-arcade slots across `sunstone_steppe` in `settlement_layout_variants.v1.json`, hardened `is_asset_forbidden_for_culture()` in `seed_layout_template_library.gd`, and fixed `headless_zeta1_regional_town_diversity.gd:104` (`primary_biome`).
  - Expanded multi-dimensional settlement templates `144 -> 168` (+24 regional/non-Greyharbor cultural variants across 6 tracks × 4 tiers) and 9-faction monster lair templates `27 -> 36` (4 distinct spatial variants per faction, 0 OBB overlaps, 0 socket drifts), keeping both `data/worldgen/` and `godot/data/worldgen/` mirrors 100% byte-identical and synchronized with `rust/seed_core/src/settlements/catalog.rs`.
  - Wired `lair_hearth_<id>` campfire unbind cleanup via `monster_lair_unbound` signal in `seed_npc_ecology_runtime.gd` + `unregister_campfire()` / `unbind_monster_lair()` in `seed_combat_ecology_loop.gd`, with roundtrip assertions in `headless_alpha2_live_settlements_and_lairs.gd`.
  - Enriched the 4 non-Greyharbor capital masterplans (`copperanvil` +168, `morningstar` +256, `emeraldbough` +196, `ironthorn` +145 = +765 MultiMesh-batched props, 0 singletons, 17 footprint mismatches synced) while keeping `greyharbor_masterplan.v1.json` & `world_atlas_v1.json` 100% untouched.
  - Verified: `check-capital-masterplan.mjs` **5/5 PASS (0 errors, 0 warnings)**, `eng:ssot-governance --strict` **10/10 PASS (`ORPHAN=0`, 27/27 mirrors)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, Rust `seed_core --lib settlement` **20/20 PASS**, `cargo check -p seed_gdext` PASS; subsequently confirmed PASS on Mac Round 1 (`87/87` `zeta1`, `199/199` `alpha2`, `1413/1413` `layout_variants`, `orphan_delta=0`).
- **Wave C4 (P0-4) — DONE & PUSHED TO `origin/main` (`7a63b812`)**:
  - Fixed `scripts/export/bake-catalog.mjs` (`buildBaselineCatalogRegistry` / `loadExpansionScope`) so Tier-1 world catalog baking respects the exact Tier-1/Tier-2 boundary (`3,575` entries / `3,350` `world_glb` vs `1,016` Tier-2 expansion entries in `wave_expansion_biome_catalog_v1.json`), making `tests/m1-world-coverage.test.js` pass **5/5** untouched across all mtime orders.
  - Reconciled `godot/tests/headless_spine_lighting_craft.gd` (7 RTX 4060 High-tier assertions + 5 `worldgen_tuning.v1.json` key alignments) and `godot/tests/wp_terrain_streamer_check.gd` (updated retired 5-biome list to live 8-biome taxonomy).
  - Executed **100% of Rust workspace test binaries (147/147 binaries: 1,107 PASS, 1 FAIL, 0 IGNORED)** and forensically bisected the sole failure (`greyharbor_tile_packet_and_sample_support_determinism_and_perf`) back to `a9e914d6`: `sup_25` is 100% bit-exact (`47716b37...`), zero regression in `relief/` or `world_atlas_v1.json`, and `mixed_9`/`l0_9` drift is Linux GLIBC 2.39 `libm` rounding across 140+ transcendental ops (deferred to Mac check rather than falsely overwriting golden hashes).
  - Restamped & validated all 4 stale `descriptorMetrics.json` packs (`pack_c1_flora_instanced_botany`, `pack_c9_rare_encounter_clue_sites`, `pack_c10_temperate_and_birch_forests`, `pack_c10_farmlands_pastures_and_fences`) so Showcase Gen 61 (`348` packs, `30/30` valid metrics, `0` stale) is 1-command publishable on Mac (`npm run showcase:sync -- --deploy-gh-pages --push`).
  - Verified: `tests/m1-world-coverage.test.js` **5/5 PASS**, `eng:ssot-governance --strict` **10/10 PASS (`ORPHAN=0`)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, `check-pack-imports --require-metrics` **4/4 restamped packs PASS**; subsequently confirmed live on Mac (`4f8d7028`: `headless_spine_lighting_craft` **130/130 PASS**, `wp_terrain_streamer_check:236` 8-biome PASS).
- **Wave C4-QA1 (Mac Round 1 Render QA Full Remediation for `ad619b52`) — DONE & PUSHED TO `origin/main` (`8af0d792`)**:
  - **P0-1 (`MB-06` Ghost Town)**: Guarded `npc_population_runtime.gd` against stale viewport cameras `>40m` from `player_pos` (falling back to `player_pos`), and mounted `Delta3StreetNpcCamera` + called `set_camera_view()` BEFORE `classify()` in `headless_delta3_multibiome_living_audit.gd`.
  - **P0-2 (`headless_epsilon3` leak & GLB spam)**: Replaced real catalog GLB with `"nonexistent_missing_armory_glb_xyz"` + empty role and unconditionally freed returned nodes in `headless_epsilon3_v7_garment_fit_and_crowd.gd`; replaced `ResourceLoader.load(glb_path)` with `GLTFDocument`/`GLTFState` buffer loading in `seed_npc_ecology_runtime.gd`.
  - **P0-3 (`DIO-02`/`DIO-04` oak canopy & coastal ecology)**: Banned white/ancient oak and low-elevation (`y <= 5.0m`) coastal saltpan dune canopy across `rust/seed_core/src/relief/habitat.rs` (new unit test) and `godot/scripts/seed_flora_policy.gd`; upgraded `headless_eta5_live_micro_dioramas.gd` camera search to reject camera eyes/sightlines within `2.5m` of exact transformed `L0/L1` MultiMesh AABBs.
  - **P0-4 (`headless_eta5` overhang gaps & 3 boot probe fallbacks)**: Added batched 3-tier micro-voxel conformal plinth aprons (`PropPlinthAprons_<id>`, `-0.45m` skirt, honest `raw_corner_gap_m` + `missing_plinth_mesh` audit) and 3-pass deterministic `_probe_boot_diorama_site` (up to `1220m` + coastal east/west flank sweeps) in `seed_micro_landscape_runtime.gd`.
  - **P0-5 (Biome scatter de-leakage + Forest Gate canopy)**: Purged `lf_det_coastal_*` from non-coastal pools and `c6_home_lush_tea_ridge`/`c9_har_violet_vanilla_orchid` from wild meadow/forest bands in `seed_flora_policy.gd`, `seed_ecotone_stream.gd`, and `terrain_scatter_library.gd`; enriched `forest_sunken_stone_gate` with an 11-tree `c10_bir_*` canopy crescent + 9 forest understory props synced across GDScript & `rust/seed_core/src/micro_landscape.rs`.
  - **P0-6 (`MB-02` volcanic basalt slash-bars + circular camp pad)**: Extended gentle-slope contour-dash suppression, `bed_crease` slope gating, and shadow normal beveling to all natural non-masonry kits (including volcanic basalt/ash/sandstone/snow) with 1:1 parity across `godot/shaders/seed_terrain_triplanar_pbr.gdshader` and `scripts/engineering/lib/round4-cpu.cpp`; modulated & feathered the volcanic lair camp clearing rim in `seed_regional_stream.gd`.
  - **P1-1..P1-5**: Guarded dynamic `.normalized()` calls in `horizon.gd`; replaced `MB-01` dark winter crop stripes with bright snow-capped raised cold-frames; excluded center+4-corner flooded marsh cells from `MB-03` crop plots; added warm roof filtering, carved turquoise oasis spring pool (fixed CW outward winding per adversarial review), and 16 perimeter canyon boulders/scrub for `MB-04`; added 12-azimuth near-field step-avoidance camera probe for `MB-05`.
  - **Verified**: Independent adversarial code review (fixed 2 blockers: oasis basin quad winding & redline comment); `round4-cpu.cpp --self-test` PASS; Rust `micro_landscape` 11/11 + `habitat` 6/6 + `cargo check -p seed_gdext` PASS; `eng:ssot-governance --strict` **10/10 PASS (`ORPHAN=0`)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, `node --test tests/godot-humanoid-actions-parity.test.js tests/godot-monster-weapon-choreography.test.js` **10/10 PASS**.
- **Wave C5 (P1-5 + Mac QA `P1-6`) — DONE & PUSHED TO `origin/main` (`29fc8708`)**:
  - **C5-A (`V7-PRESET-01..04` + `COMMON-14` Pure-Human Wiring)**: Fixed all 52 stale paths in `common_14_routing_manifest.json`; wired all 147 pure-human presets (38 hair + 36 face + 24 child + 24 elder + 25 `COMMON-14` wearables) into `{data,godot/data}/characters/npc_demographic_rules.v1.json`, `npc_population_registry.gd`, `npc_appearance_presenter.gd`, `studio_stage_cosmetics.gd`, `character_customizer.gd`, `src/avatar/RaceAppearanceAdapter.js`, and `headless_spine_npc_demographics.gd` enforcing strict `allowed_races: ["human"]` + `sex x age_cohort` isolation (0 demihuman leakage, 0 child/elder cross-cohort leakage).
  - **C5-B (Survival Rust Sync, Status Tests, Vessel Recipes & UI Hygiene)**: Wired `"repair_equipment"` end-to-end across `world_combat_service.gd` -> `rust/seed_core/src/seed_session.rs` -> `StatusStore::repair_equipment` (+ `session_degrade_and_repair_equipment_roundtrip` test); added 5 unit tests in `rust/seed_core/src/status.rs` (`9/9` PASS: `flash_freeze`, `web_ignite`, `repair_equipment`, `OnWear`, ambient-relative thermal `OnTick`); expanded `{data,godot/data}/matter/vessel_recipes.v1.json` `45 -> 63` regional recipes; eliminated all 3 monospace declarations in `src/dev/materialLab.css` and added `"steamed"` badge in `seed_hud.gd`.
  - **C5-C (Modular Snap-Kits & Slim Stone Mid-Stream Pier)**: Wired Tier-1 `bld_univ_slim_stone_bridge_pier` (with `sw_conn_arcade_corner_pier_chamfer` fallback) for `ironvein` & steel truss bridges in `{data/worldgen,godot/data}/span_catalog.v1.json` and `measure-span-catalog.mjs`; authored 60 multi-culture modular snap kits / 294 pieces across all 6 families × 6 cultures × 10 canonical profiles in `{data/worldgen,godot/data}/modular_snap_kits.v1.json` (ratcheted into SSOT governance **28/28** mirrors), wired into `SeedModularSpanAssembler`, and added `tests/modular-snap-kits.test.js` + `headless_modular_span_assembler.gd` coverage.
  - **`P1-6` (`wp_terrain_streamer_check.gd:191`)**: Restored exact height & river-carve parity in `godot/scripts/terrain_services/terrain_procedural_fallback.gd` with `rust/seed_core/src/world_gen.rs:1020-1046`.
  - **Verified**: Independent adversarial code review verdict **`GO` (0 blockers)**; Rust `status` 9/9 + `session_degrade_and_repair_equipment_roundtrip` PASS + `cargo check -p seed_gdext` PASS; `eng:ssot-governance --strict` **10/10 PASS (28/28 mirrors, `ORPHAN=0`)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, `modular-snap-kits` + UI + status + adapter + char-creation Node tests **100% PASS**.
- **Wave C6 (Roadmap Profiles, 9-Faction Hostile Profiles, Legacy Test/Data Drift & Roadmap Sync) — DONE & PUSHED TO `origin/main` (`2dad22be`)**:
  - **C6-A (NPC Profession Overlays, Stat Hooks & 9-Faction Hostile Profiles)**: Populated 25 `profession_overlays` (incl. `chancellor`), 25 extensible `SeedRpgProgressionV2` contract `stat_profiles` (0 hardcoded XP/balance values), and all 9/9 monster lair `hostile_mob_profiles` (8 non-human factions locked to `rig_domain: "creature_bespoke"` / `allow_v7_human_rig: false`, `squad_roles` aligned 1:1 with `HOSTILE_FACTION_PROFILES.default_roster` `[sentry, hearth, patrol]`) in `{data,godot/data}/characters/npc_demographic_rules.v1.json`; wired into `NpcPopulationRegistry`, `SeedNpcEcologyRuntime` (incl. `offhand_weapon_id`), `SeedWildernessComposition`, `headless_spine_npc_demographics.gd`, and new `tests/npc-demographics-profiles.test.js`.
  - **C6-B (Legacy Drift & Data Cleanup)**: Updated `tests/m1-world-semantics.test.js` (`3575` dynamic floor), synced `data/worldgen/capitals/capitals_registry.v1.json` across all 5 capitals (`12/12` semantics + capital-masterplan JS tests PASS, Rust `capital_masterplan` `3/3` PASS), fixed `tests/seed-403a.test.js:151` cache-sort bug (L198 kept honest citing `eye_luminous` ID 33 table update), and purged `c9_har_violet_vanilla_orchid` & `c6_home_lush_tea_ridge` from wild `layer3_groundcover` in `godot/data/full_catalog_biome_rules.json` (`222 >= 210`).
  - **C6-C (Roadmap §3 Verification & Sync)**: Verified `crow`/`wind_sprite` registration (`ExpansionFamilies.js`), humanoid `attack_scale_overflow` normalization (`tests/seed-w500a.test.js` 5/5, `check-motion-quality --self-check` 6/6), audited `Compound` pupil shape read-only, and brought `docs/PROJECT_ROADMAP_AND_TODO.md` 100% up-to-date through Wave C6.
  - **Verified**: Independent adversarial code review (fixed both blockers: `squad_roles` `[sentry, hearth, patrol]` roster order + `chancellor` role + all 5 nits); `eng:ssot-governance --strict` **10/10 PASS (28/28 mirrors, `ORPHAN=0`)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, `check-world-semantics --strict` **3575/3575 PASS**, `check-capital-masterplan.mjs` **5/5 PASS**, Rust `capital_masterplan` **3/3 PASS**, `test:delivery` **24/24 PASS**.
- **Wave C7 (Procedural Town/Wetland Winding Audit, `cfam_harpy_elite` & Prop Placement Rules Fix, Display-Name Dictionary) — DONE & PUSHED TO `origin/main` (`a5ecd07e`)**:
  - **C7-A (`seed_regional_stream.gd` Winding Audit)**: Mathematically audited all procedural quads/tris across `seed_regional_stream.gd` (1,112 vector-math checks, 0 failures) and fixed 5 inside-out surfaces under `cull_back`: `_v2_push_box` (`L3727-3731`), `_v2_push_pebble` (`L3772-3776`), Mistfen wetland inner bank / mossy dike crest / outer peat slope (`L5000-5002`), Amber Canyon caravanserai plaza grid (`L5946`), and town agricultural crop soil slab (`L8806`), plus removed undeclared water uniforms & guarded normalizations.
  - **C7-B (`cfam_harpy_elite` P0 Blocker, `turn21` 33/33 & Bathhouse Prop Placement)**: Removed oversized head slab rod in `src/content/packs/fauna/creature_families_expansion/fam_harpy_elite.js` clearing `posed_joint_split_gap` (`check-motion-quality --entry cfam_harpy_elite` 0 issues); preserved array/pack identity in `bucket1CloudRepoDelegate.js` and updated live catalog totals in `tests/turn21-expansion-admission.test.js` (**33/33 PASS**); fixed `bathhouse_courtyard.washbasin_vanity_dry` (`surface_clutter_profile: null`) in `godot/data/prop_placement_rules.json` (`verify-prop-placement-rules.mjs` **0 errors**, `--self-check` **10/10**, Rust `prop_placement_tests` **16/16 PASS**).
  - **C7-C (Single Display-Name Dictionary)**: Added **164** tokenized `<domain>.<id>` entries (**75** `provisional: true`) covering all 5 capitals, 9 towns, 8 biomes, 12 sub-biomes, 7 region biomes, 6+6 cultures, 9 polities, 9 lair factions, 25 NPC roles, 43 settlement layouts, and 6+10 snap-kit families/profiles in `data/asset_standards/canonical_naming.v1.json` + `tests/canonical-naming-coverage.test.js` (**3/3 PASS** + **25/25** lexicon/IP tests PASS).
  - **Verified**: Independent adversarial review `GO` (0 blockers); Mac live Godot 4.7.2 confirmed Waves C5+C6 (`1a1975df`: **7/7 PASS, 1,104/1,104 checks, 0 leaks, `P1-6` FIXED**) + Wave C7 (`e5ff1fca`: **4/4 PASS**, `headless_round4_regional` 19/19, `headless_alpha2` 199/199, `canonical-naming`+`turn21` 11/11).
- **Wave C8-QA2 (Mac Round 2 Render QA Full Remediation for `7ad383fc`/`e5ff1fca` — ALL 3 P0s + ALL 5 P1s + `megacity_hlod.gd` Pyramids) — DONE & PUSHED TO `origin/main`**:
  - **P0-1 (`zeta1` Godot 4.7 typed-array ternary crash)**: Replaced all 5 untyped ternary assignments (`Array -> Array[String]`) in `godot/scripts/seed_wilderness_composition.gd:847-875` with explicit `if/else` + `.assign(...)`, plus fixed 4 additional global typed-array ternary landmines across `seed_shoreline_mesh.gd`, `world_society_service.gd`, `world_diagnostics.gd`, and `horizon.gd`.
  - **P0-2 (`DIO-03` Giant Pyramids & Coastal Landforms in Canyon — Dual Root Cause)**: (1) Suppressed spurious pre-relief `coastal_bay` weight inside inland belts (`red_mesa` at `(-3904, -1984)`) in `seed_ecotone_layout.gd` and enforced fail-closed `biome == coastal && elevation_m <= 12.0` across `seed_flora_policy.gd`, `seed_ecotone_stream.gd`, `terrain_scatter_library.gd`, `rust/seed_core/src/relief/habitat.rs`, and `rust/seed_core/src/ecology_bands.rs`; (2) Visual inspection proved the giant 52-102m flat-shaded 6-sided pyramids & 3 black needle cones behind `DIO-03` (and coarse hill in `DIO-02`) were `megacity_hlod.gd` Ironvein outer-ring `"volcanic_caldera"` peaks (`k=13,14`) & `_build_charred_snag_mesh()` — sculpted into 5-tiered flat-topped BotW volcanic canyon mesas (`34-64m`, shifted `>=220.9m` clear of `DIO-03`), 12-sided smooth travertine `sandstone_mesa` benches, and windswept sage/ochre canyon junipers (preserving all 15 mesas & 195 flora).
  - **P0-3 (`MB-02` Volcanic Basalt Slash-Bars + Star-Burst Flat Grey Camp Disc)**: (1) Fixed 1:1 across `godot/shaders/seed_terrain_triplanar_pbr.gdshader` & `scripts/engineering/lib/round4-cpu.cpp`: ignored V1 vertical-riser `macro_slope >= 0.985` sentinel leak on natural/volcanic kits, widened volcanic slope draping `(0.52, 0.72)`, calmed glassy volcanic clearcoat backlit navy glare, and tagged `ShadowCascade::is_terrain` (`category == 2`) to attenuate only sub-meter `<0.95m` terrain-on-terrain step-lip self-occlusion while preserving 100% crisp shadows on buildings/trees/props/ridges `>=0.95m`; (2) Fixed `_build_lair_camp_earthworks_job` in `seed_regional_stream.gd` to emit volcanic `lith_id=1/7`, 4-zone live `sample_ground` terrain-conforming radial pad (`DISC_SEGS=48`, outer skirt buried `-0.35m`, zero `cos(7a)` star-burst lobes) + 22 scoria pebbles.
  - **P1-1 (`horizon.gd` 24 non-finite normals)**: Added `_sanitize_surface_normals` / `_sanitize_surface_positions` before all 5 `add_surface_from_arrays` call sites + guarded upstream normal accumulators.
  - **P1-2 (`DIO-04` intertidal oaks/willows & dark mudflat orange risers)**: Excluded all broadleaf oaks/birches/beeches/maples/willows in coastal/intertidal `y < 5.0m` across GDScript + Rust `habitat.rs` (removed weeping willow from `tree_coastal`); overrode warm kit-14 orange root-loam seams on wet coastal mudflat risers (`y <= 5.5, wetness >= 0.55`) with dark damp coastal silt & skyward-beveled normals in exact 1:1 GLSL/CPU parity (including V1 `alpha1_apply_v1_lush_turf_parity` & steep-strata guards caught by independent adversarial review).
  - **P1-3 (`DIO-01/02/03`)**: Replaced crude procedural obelisk (`DIO-01`) & 3-spike crystal (`DIO-03`) interactable fixtures with verified voxel catalog GLBs (`c6_homeland_elf_moss_waystone` / `c10_dsv_hematite_vein_outcrop`, synced into `rust/seed_core/src/micro_landscape.rs`) and replaced flat beige `PropPlinthAprons` in `DIO-02` with tight biome-matched sloped mossy-turf frustum shoulders (`corner_gap_m == 0.0`).
  - **P1-4 (`MB-01` & `MB-03` crop plots)**: Replaced `MB-01` alpine dark-grey vertical crop boxes/curbs with seamless domed snowdrifts (`n.y >= 0.96`, `town_summer_crop_beds == 0`); fixed town LIFO queue reversal in `seed_regional_stream.gd` so `town_wetland_water` & `town_market_square` always populate `wetland_water_pools` / `oasis_water_pools` before `town_agricultural_belt` & `town_backdrop_foliage`, plus 9-point water/wetness rejection.
  - **P1-5 (`MB-06` tilted street NPC & `MB-04` oasis/roofs)**: Remapped un-anchored street crouch/gather clips (`harvest_gather`, `mine_pickaxe`, `inspect_clue`, `sit_chair`, etc.) in `npc_population_runtime.gd`, enforced upright Y-only root rotation, made `apply_demographic_posture` idempotent; enlarged sunlit turquoise oasis spring pool (`rx=5.4, rz=2.85`) and remapped cool slate/teal canyon roofs in `MB-04` to warm terracotta/brick/thatch catalog buildings.
  - **Verified**: Independent adversarial review caught & resolved 1 GLSL V1 wet-mudflat turf re-tint blocker + 2 nits; `eng:ssot-governance --strict` **10/10 PASS (28/28 mirrors, `ORPHAN=0`)**, `eng:contracts` **26/26**, `check-copy-and-ip --strict` **0 errors**, `check-worldgen-spines` **0 violations**, Rust `habitat` **8/8** + `ecology_bands` **2/2** + `micro_landscape` **11/11** + `m2_09_ecology_bands` **9/9** + `cargo check -p seed_gdext` **PASS**, `g++ -Wall -Wextra -Werror round4-cpu.cpp --self-test` **PASS**, `test:delivery` **24/24 PASS**. Ready for Mac Round 3 visual QA (`origin/local-qa/render-feedback`).
