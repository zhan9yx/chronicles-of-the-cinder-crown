# Reuse & Single Source of Truth (SSOT) Governance Registry

Authoritative index of every reusable cross-engine single-source-of-truth pipeline across JavaScript, JSON, Rust (`seed_core` / `seed_gdext`), and Godot 4.7 (`godot/`).

Every orchestrator and subagent must consult this registry before creating new helpers, shaders, data catalogs, or preview labs. When an official spine exists, reuse or extend it directly instead of writing parallel duplicates or mockups.

Automated gate: `npm run eng:ssot-governance` (`scripts/engineering/check-repo-ssot-governance.mjs`, supports `--json`, `--strict`, and `--sync`).

## Subsystem Architecture Guides

- [worldgen_and_biomes.md](subsystems/worldgen_and_biomes.md): `MultiBiomeId` <-> catalog aliases, 13 atlas belts, 12 sub-biomes, `ecology_bands.rs` <-> `seed_wilderness_composition.gd` parity, terrain/lighting coupling.
- [ecology_camps_and_ai.md](subsystems/ecology_camps_and_ai.md): `ecology_ai.rs` 35 species + collective camp coordinator, `daily_jobs.rs`, `combat_tactics.rs`, `formation.rs`, `raid_planner.rs`, `SeedNpcAgentNode`, `WorldSocietyService`, `SeedNpcEcologyRuntime` (`world_life.rs` = worksites/power).
- [ecosystem_foodchain_and_migration_ai.md](subsystems/ecosystem_foodchain_and_migration_ai.md): `rust/seed_core/src/ecosystem_migration.rs` trophic tiers, diurnal lair shifts, downwind predator-prey encounters, and connected 12-sub-biome migration waves bridged via `SeedNpcAgentNode` and `WorldSocietyService`.
- [npc_social_and_crowd_ai.md](subsystems/npc_social_and_crowd_ai.md): `npc_social_group.rs` 5 collective crowd solvers (gossip rings, tavern hearth seating, weather shelter migration, raid muster/evacuation, caravan escort convoys), `SeedNpcAgentNode` JSON bridges, `WorldSocietyService` town crowd delegation.
- [motion_and_weapons.md](subsystems/motion_and_weapons.md): `MotionProgramV2`, 39 species clip groups (546 clips), `armory_v1.json` 190 sockets, `SeedThirdArmory`, `CombatBladeRibbon`, modular VFX shaders, `CreatureAnimator`.
- [character_pipeline.md](subsystems/character_pipeline.md): Dual face styles (`sculpted_c3` / `planar_noir`), `face_profiles.json` + `race_appearance_profiles.json` + `palette_sets.json`, delta-patch marks, `package-character-data.mjs` + `compile-studio-parts.mjs`, Rust `include_str!` rebuild requirement.
- [streaming_and_lighting.md](subsystems/streaming_and_lighting.md): `SeedWorldStream`, `WorldStreamingService` camp hydration, `SeedAtmosphereWeatherV2` -> `SeedLightingFrame` (`biome_atmo`), `VfxPool` zero-`ParticleProcessMaterial` & `active_rid_holders == 0`.
- [world_events_and_encounters.md](subsystems/world_events_and_encounters.md): `rust/seed_core/src/world_event_scheduler.rs` 7 regional event kinds across 12 sub-biomes, weather/ashfall/fog triggers, Deepwell shaft anchors, lifecycle state machine, and `WorldSocietyService` alert escalation.
- [faction_economy_and_bounty_contracts.md](subsystems/faction_economy_and_bounty_contracts.md): `rust/seed_core/src/faction_economy_contracts.rs` 6 core trading polities, 8 commodities, 8 inter-polity corridors, bilateral diplomacy/tariffs, regional caravan pricing, and 3-6 guild bounty contracts bridged via `SeedNpcAgentNode` and `WorldSocietyService`.
- [world_quests_and_delve_progression.md](subsystems/world_quests_and_delve_progression.md): `rust/seed_core/src/world_quests_and_delves.rs` 5-9 chamber acyclic delve layouts, 3-5 stage regional quest chains, and 12-sub-biome discovery mastery/waystone progression bridged via `SeedNpcAgentNode` and `WorldSocietyService`.
- [seasonal_weather_and_hazards.md](subsystems/seasonal_weather_and_hazards.md): `rust/seed_core/src/seasonal_weather_and_hazards.rs` 3-day rolling regional weather fronts, monotonic shelter/lantern/mantle/hearth hazard attenuation, and 6-polity x 8-commodity harvest yields feeding `faction_economy_contracts` bridged via `SeedNpcAgentNode` and `WorldSocietyService`.
- [crafting_and_enchanting.md](subsystems/crafting_and_enchanting.md): `rust/seed_core/src/crafting_and_enchanting.rs` 6 canonical crafting stations, 12 recipes, 12 biome-harvested reagents, permutation-invariant alchemy brewing, and `+0..+10` equipment tempering/elemental rune infusion bridged via `SeedNpcAgentNode` and `WorldSocietyService`.
- [content_packs_and_craft_standards.md](subsystems/content_packs_and_craft_standards.md): `src/content/packs/**` polymorphic base classes, zero `three`/`matte_voxel`/static-fluid invariants, 6-connected `pruneFloatingVoxels` and `downsample(2)` LOD1 craft rules, headless contact-sheet QA, and `scripts/export/round5-armory.mjs` calibration.
- [combat_vfx_and_audio_pipeline.md](subsystems/combat_vfx_and_audio_pipeline.md): Fail-closed `action_seq` combat spine, 6 modular `u_local_time` cel GDShaders, `CombatBladeRibbon`, `MultiMeshInstance3D` debris banks, 9 spell schools, 14 weapon styles, 7 monster variants, procedural audio cues, and `combat-vfx-lab.html`.
- [world_catalog_and_pack_registry.md](subsystems/world_catalog_and_pack_registry.md): `src/content/packs/manifest.json` sync via `scripts/export/sync-wave-packs-into-world.mjs`, `PackRegistry`/`PackLoader`, `godot/data/wave_expansion_biome_catalog_v1.json` lookup indices, and `armory_v1.json` expansion merging.
- [humanoid_action_and_motion_v2.md](subsystems/humanoid_action_and_motion_v2.md): 68 canonical humanoid actions (`HUMANOID_ACTION_IDS`), Motion V2 10-stage pipeline (`combat_sets.json`, `joint_aliases.json`, `layer_masks.json`), and mirrored 13-clip / 18-item tool, instrument, and off-hand overlays (`src/motion/ArtisanInstrumentOffhandMotion.js` <-> `godot/scripts/motion/npc_tool_instrument_motion.gd`).
- [world_streaming_and_poi_architecture.md](subsystems/world_streaming_and_poi_architecture.md): `WorldExpansionCatalogService` multi-dimensional biome/structure/flora/fauna/lair resolution wired into `godot/scripts/seed_wilderness_composition.gd`, `godot/scripts/seed_ecotone_stream.gd`, and `godot/scripts/world_services/world_streaming_service.gd`.
- [npc_diversity_and_wardrobe_guide.md](subsystems/npc_diversity_and_wardrobe_guide.md): 17 playable races, 12 dual-style face presets, 15 hairstyles (+16 legacy bridge IDs), 12 beards, 8 eyebrows, 14 delta-patch marks, 6 face accessories, 11 modular race anatomy modules, and 6 Wave 11C-1 cultural mantles (`cultural_mantles_and_scarves.js`).
- [rust/seed_core/ARCHITECTURE.md](../rust/seed_core/ARCHITECTURE.md): Complete `seed_core/src/` module index mapped to `seed_gdext/src/` exports.

---

## 1. Canonical SSOT Pipelines

### 1.1 Weapon Sockets & Armory
- **Single Source of Truth**: `godot/data/armory_v1.json` (generated by `scripts/export/round5-armory.mjs`).
  - Contains calibrated `grip_m`, `tip_m`, `axis_m`, `face_m`, `secondary_m`, `bounds_min_m`, `bounds_max_m`, `combat_set`, and `glb_path` (currently **190/190** entries populated with `grip_m`, `tip_m`, and `axis_m`).
- **Canonical Consumers**:
  - `godot/scripts/seed_armory.gd` (catalog loader)
  - `godot/scripts/seed_fp_armory.gd` (first-person mount & grip socket)
  - `godot/scripts/seed_third_armory.gd` (third-person mount & grip socket)
  - `godot/scripts/seed_fp_grip.gd` (grip vector helpers)
  - `godot/scripts/combat_blade_ribbon.gd` (`CombatBladeRibbon`, blade ribbon driven by calibrated sockets)
  - `godot/scripts/combat_vfx_actors.gd` (slash arc / ribbon origin-to-tip routing)
- **Forbidden Patterns**:
  - Hardcoding weapon lengths, grip offsets, or slash radii instead of consuming `armory_v1.json` `grip_m` / `tip_m` / `axis_m`.
  - Writing a second parallel armory table inside GDScript or Rust.

### 1.2 Combat Spine & Stylized VFX
- **Godot 4.7 Runtime Spine**:
  - `action_seq` -> `godot/scripts/combat_feedback.gd` -> `godot/scripts/effect_routes.gd` / `godot/scripts/vfx_pool.gd` -> `godot/scripts/combat_vfx_actors.gd` (`CombatVfxActors`) + `godot/shaders/seed_combat_vfx.gdshader` + `godot/scripts/seed_audio_director.gd`.
  - Zero `ParticleProcessMaterial` across `godot/scripts/` (causes RID leak / bypasses pooled custom `ShaderMaterial` pipelines).
  - Projectile/bolt/arrow ribbons must reuse the shared procedural VFX shader pipeline (avoid duplicate `StandardMaterial3D` ribbons in `godot/scripts/seed_ammunition.gd` once `godot/shaders/seed_vfx_beam_bolt.gdshader` is active).
- **WebGL2 Preview & Showcase Spine**:
  - `src/engine/KinematicCombatAndSpellVfx3D.js` (`WeaponSlashRibbon3D`, `PooledSpellVfxDirector3D`, `KinematicActionChoreographer3D`, `AdaptiveBossTelegraphDirector3D`, `PooledSpellPointLightRig3D`).
  - Real WebGL2 inspection lab: `combat-vfx-lab.html` + `src/dev/combatVfxLabApp.js` (reuses `HeroicMiniatureSculptor3D`, `WeaponSlashRibbon3D`, and `PooledSpellVfxDirector3D` with real ACES Filmic tone mapping and deterministic `?preset=...&t=...` / `?grid=all` capture).
  - Canonical 9 spell schools: `fire`, `frost`, `lightning`, `water`, `arcane`, `earth`, `nature`, `shadow`, `holy`.
  - Canonical 7 melee weapon styles: `1h_sword`, `2h_greatsword`, `2h_hammer`, `polearm`, `dual_blades`, `sword_shield_parry`, `bow`.
- **Forbidden Patterns**:
  - Writing CPU software-rasterizer mockups instead of real WebGL2 (`combat-vfx-lab.html`) or real Godot 4.7 rendering.
  - Using `ParticleProcessMaterial` in `godot/scripts/`.
  - Spawning unpooled per-hit `BufferGeometry` / `Material` allocations or duplicating `StandardMaterial3D` projectile ribbons.
  - Repeating flat glow circles instead of dual-layer cel-stepped slash ribbons, anisotropic 4-point cross-star hitsparks, and chamfered micro-voxel debris shards.

### 1.3 Motion Library & Gallery Actions
- **Single Source of Truth**: `data/motion_library/v2/*` + `data/motion_library/{archetypes_10,clade_dignity_matrix_26,motion_templates_72,rom_constraints}.json`.
- **Compiler**: `scripts/export/compile-motion-program.mjs` (`scripts/export/lib/motion-v2-compiler.mjs`).
- **Compiled Output (byte-identical SHA-256 mirror)**:
  - `public/data/motion_library/motion_program.v2.json`
  - `godot/data/motion_library/motion_program.v2.json`
- **Canonical Consumers**:
  - JS runtime: `src/core/creature_motion/MotionProgramRuntime.js` (`V2_MIGRATED_ACTIVITIES`, 44 canonical actions).
  - JS vocabulary contract: `src/core/creature_motion/CreatureVocabulary.js` (`creatureVocabulary.v2MigratedActions.canonical`, must stay 1:1 with `V2_MIGRATED_ACTIVITIES`).
  - JS gallery showcase: `src/dev/showcase/MotionStageV2.js` -> deduplicated 4-group Gallery UI.
  - Rust authoritative logic: `rust/seed_core/src/action_vocab.rs` + `rust/seed_core/src/motion_v2/`.
  - Godot 4.7 runtime: `godot/scripts/creature_animator.gd`, `godot/scripts/skeleton_pose.gd`, `godot/scripts/contact_ik.gd`.
- **Forbidden Patterns**:
  - Editing `public/data/motion_library/motion_program.v2.json` or `godot/data/motion_library/motion_program.v2.json` by hand instead of recompiling via `scripts/export/compile-motion-program.mjs`.
  - Adding hardcoded per-species clip alias tables in `creature_animator.gd`, `contact_ik.gd`, or `src/content/packs/fauna/`.

### 1.4 Monster Visuals & Ecology AI
- **Visual Contract**:
  - `src/ai/ecology/FamilyProfile.js` / `FamilyCatalog.js` and `src/core/creature_motion/FamilyVisuals.js` (`look` tuple contract).
  - Zero monkey-patches, zero `_apply*BotwClip`, and zero `HIGH_TIER_VARIANTS` inside `src/content/packs/fauna/`.
- **AI Authority**:
  - Rust simulation kernel: `rust/seed_core/src/ecology_ai.rs`.
  - GDExtension bridge: `rust/seed_gdext/src/npc_agent_node.rs` (`SeedNpcAgentNode`, including `schedule_regional_world_events_json` and `advance_world_event_lifecycle_json` for `rust/seed_core/src/world_event_scheduler.rs`, `resolve_diurnal_lair_shift_json`, `resolve_predator_prey_encounter_json`, and `step_biome_ecosystem_migration_json` for `rust/seed_core/src/ecosystem_migration.rs`, `evaluate_polity_diplomacy_json`, `solve_trade_route_prices_json`, and `generate_bounty_board_contracts_json` for `rust/seed_core/src/faction_economy_contracts.rs`, `generate_dungeon_delve_plan_json`, `compose_regional_quest_chain_json`, and `evaluate_exploration_discovery_json` for `rust/seed_core/src/world_quests_and_delves.rs`, `forecast_regional_weather_front_json`, `evaluate_environmental_hazard_and_shelter_json`, and `compute_seasonal_harvest_yields_json` for `rust/seed_core/src/seasonal_weather_and_hazards.rs`, plus `resolve_crafting_recipe_json`, `brew_alchemy_tonic_json`, and `temper_and_enchant_equipment_json` for `rust/seed_core/src/crafting_and_enchanting.rs`).
  - Godot callers: `godot/scripts/seed_npc_ecology_runtime.gd`, `godot/scripts/world_services/world_society_service.gd`.
- **Forbidden Patterns**:
  - Placing monster AI state machines or combat decision trees inside `rust/seed_core/src/world_life.rs`.
  - Duplicating Rust ecology AI tables in GDScript.

### 1.5 Character Face, Body & Wardrobe Data Mirrors
- **Canonical Sources**:
  - `data/characters/{body_profiles,face_profiles,palette_sets,steppe_outfits,cultural_wardrobes,rig_profiles}.json`
  - `data/motion_library/{archetypes_10,clade_dignity_matrix_26,motion_templates_72,rom_constraints}.json`
- **Official Mirror Scripts**:
  - `scripts/export/wardrobe/package-character-data.mjs` -> `godot/data/characters/*.json` (supports `--check`).
  - `scripts/engineering/check-repo-ssot-governance.mjs --sync` -> verifies & syncs both character mirrors and motion library mirrors (`public/data/motion_library/` and `godot/data/motion_library/`).
- **Forbidden Patterns**:
  - Editing `godot/data/characters/*.json` or `public/data/motion_library/*.json` directly without updating `data/` and syncing.

### 1.6 Other Proven Reusable Spines (Do Not Reinvent)
- **Godot 4.7 Built-Ins**: `MultiMeshInstance3D`, `Decal`, `NavigationServer3D`, `GridMap`, `VolumetricFog`, `Jolt` Physics 3D, `Shader` / `Texture2DArray`, `GPUParticles3D` with custom `ShaderMaterial`.
- **WebGL2 Hero & Weapon Sculptor**: `src/world/HeroicMiniatureSculptor3D.js` (zero `src/content/packs/**` imports).
- **WebGL2 Water & Materials Labs**: `water-lab.html` (`src/dev/waterLabApp.js`), `material-lab.html` (`src/dev/materialLabApp.js`).
- **Debt Reconciliation**: `scripts/engineering/check-production-debt.mjs` (`npm run eng:debt -- --scan <scan.json> --atoms <atoms.json>`).

---

## 2. Mandatory Pre-Edit Reuse Checklist

Every orchestrator and subagent MUST execute this 5-step check before writing code:

1. **Check this registry** (`docs/REUSE_AND_SSOT_REGISTRY.md`) to identify the canonical SSOT data file, compiler, runtime class, and shader for your domain.
2. **Grep the existing implementation** across `src/`, `godot/`, `rust/`, and `scripts/` before drafting a new helper, shader, or JSON schema.
3. **Reuse or extend the official spine** directly — wire missing fields (like `tip_m`) or add a new mode/preset rather than cloning a parallel file or mockup renderer.
4. **Sync mirrors via scripts, never by hand** (`package-character-data.mjs`, `compile-motion-program.mjs`, or `check-repo-ssot-governance.mjs --sync`).
5. **Run the governance gate before handoff / commit**:
   ```bash
   npm run eng:ssot-governance
   ```
   Use `--json` for CI/orchestrator inspection and `--strict` when verifying zero blocking drift after serial integration.

---

## 3. Tracked Governance Gaps & Monolith Telemetry (Baseline)

These items are detected truthfully by `npm run eng:ssot-governance` without crashing; owners resolve them on their assigned tracks:

| Area | Current Gap / Telemetry | Owner Track |
| --- | --- | --- |
| Character mirror parity | Synced in Wave 1D via `scripts/export/wardrobe/package-character-data.mjs` (`godot/data/characters/cultural_wardrobes.json` matches `data/characters/cultural_wardrobes.json`); studio parts baked at ~5.1 MB (`556` parts with delta-patch marks) | Wave 1D (verified) |
| Armory `tip_m` wiring | Now passing (`armory_v1.json` 190/190 entries, `grip_m` 7 refs and `tip_m` 11 refs) | Track 2 (verified) |
| Projectile ribbon material | `godot/scripts/seed_ammunition.gd` still uses `StandardMaterial3D` ribbons while `godot/shaders/seed_vfx_beam_bolt.gdshader` exists | Track 2 (Godot VFX) |
| Legacy `ParticleProcessMaterial` | 3 references in `godot/scripts/spike_main.gd` | Track 2 / Godot spike cleanup |
| Monolith files (> 3,000 LOC) | Reported as non-blocking warnings (41 files > 3,000 LOC, 453 duplicate helper names; e.g. `src/dev/showcase/Turn24ShowcaseExtensions.js`, `godot/scripts/seed_combat_ecology_loop.gd`, `godot/scripts/creature_animator.gd`, `src/engine/KinematicCombatAndSpellVfx3D.js`) | Incremental refactor backlog |
