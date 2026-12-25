# Chronicles of the Cinder Crown — Authoritative Specification Index (`specs/`)

> This top-level `specs/` directory is the single authoritative navigation index for all repository-wide asset, naming, worldgen, wearable, visual, schema, and contract specifications. Historical research archives remain in [`docs/architecture_research/`](../docs/architecture_research/) so existing links, tests, and CI scripts never break.

---

## 1. Active Core Specifications (`specs/`)

| Specification | Canonical Entry Point | Machine-Readable Schema / Gate | Detailed Reference / Appendices |
|---|---|---|---|
| **Single-Version & Unified Naming** | [NAMING_AND_SINGLE_VERSION_SPEC.md](NAMING_AND_SINGLE_VERSION_SPEC.md) | [`data/asset_standards/canonical_naming.v1.json`](../data/asset_standards/canonical_naming.v1.json)<br>[`data/asset_standards/asset_id_aliases.v1.json`](../data/asset_standards/asset_id_aliases.v1.json)<br>[`data/asset_standards/single_version_merge_traits_pending.json`](../data/asset_standards/single_version_merge_traits_pending.json)<br>[`scripts/engineering/check-single-version-naming.mjs`](../scripts/engineering/check-single-version-naming.mjs) | Permanent 0-dual-variant rule, `<cat>_<scope>_<concept_snake>` ID format, ZH/EN display hygiene, alias lifecycle |
| **Full-Category Asset Pass & Drop-In** | [ASSET_PASS_AND_DROPIN_SPEC.md](ASSET_PASS_AND_DROPIN_SPEC.md) | [`data/asset_standards/pass_and_dropin.v1.json`](../data/asset_standards/pass_and_dropin.v1.json)<br>[`scripts/engineering/check-asset-standard.mjs`](../scripts/engineering/check-asset-standard.mjs)<br>[`scripts/engineering/check-asset-dropin.mjs`](../scripts/engineering/check-asset-dropin.mjs) | [ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md](../docs/architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)<br>[ASSET_PASS_EVIDENCE.md](../docs/architecture_research/ASSET_PASS_EVIDENCE.md)<br>[ASSET_DROPIN_RECEIPT.md](../docs/architecture_research/ASSET_DROPIN_RECEIPT.md) |
| **Worldgen Asset Cooperation** | [WORLDGEN_ASSET_COOPERATION_SPEC.md](WORLDGEN_ASSET_COOPERATION_SPEC.md) | [`godot/tests/headless_civil_works.gd`](../godot/tests/headless_civil_works.gd)<br>[`godot/data/world_atlas_v1.json`](../godot/data/world_atlas_v1.json) | [WORLDGEN_ASSET_COOPERATION_SPEC.md](../docs/architecture_research/WORLDGEN_ASSET_COOPERATION_SPEC.md) |
| **Visual Target & Asset Acceptance** | [VISUAL_TARGET_ASSET_STANDARDS.md](VISUAL_TARGET_ASSET_STANDARDS.md) | [`data/asset_standards/registry.v1.json`](../data/asset_standards/registry.v1.json)<br>[`docs/architecture_research/semantic_material_table.json`](../docs/architecture_research/semantic_material_table.json) | [VISUAL_TARGET_ASSET_STANDARDS.md](../docs/architecture_research/VISUAL_TARGET_ASSET_STANDARDS.md) |
| **Hero Wearable & Modular Body Cage** | [HERO_WEARABLE_STANDARD.md](HERO_WEARABLE_STANDARD.md) | [`data/characters/body_cage_8head_v1.json`](../data/characters/body_cage_8head_v1.json)<br>[`data/characters/hero_wearable.schema.json`](../data/characters/hero_wearable.schema.json)<br>[`data/characters/slot_mapping.json`](../data/characters/slot_mapping.json)<br>[`scripts/engineering/check-hero-wearable.mjs`](../scripts/engineering/check-hero-wearable.mjs) | [HERO_WEARABLE_STANDARD.md](../docs/architecture_research/HERO_WEARABLE_STANDARD.md) |
| **World Ingestion Tagging (Round 6)** | [World integration](assets/WORLD_INTEGRATION.md) and [World tags](assets/WORLD_TAGS.md) | [Sidecar schema](../data/asset_standards/world_integration.v1.schema.json), [controlled terms](../data/asset_standards/world_tag_dictionary.v1.json), [check-world-tags.mjs](../scripts/engineering/check-world-tags.mjs) | Catalog-wide prefill, review and strict acceptance |
| **Landforms and terrain stamps** | [Terrain stamps](assets/TERRAIN_STAMPS.md) | [Recipe schema](../data/worldgen/landforms/recipe.schema.json), [landform catalog](../data/worldgen/landforms/catalog.v1.json) | Seeded landforms and local components |
| **Character and wardrobe integration** | [Character and wardrobe](assets/CHARACTER_AND_WARDROBE.md) | [Slot mapping](../data/characters/slot_mapping.json), [appearance schema](../data/characters/appearance.schema.json) | Body, hair, clothing and calibration routes |

---

## 2. Voxel V3 Craft & QA Skills (`docs/voxel_v3_skills/00..24`)

| # | Skill Document | Domain / Purpose |
|---:|---|---|
| 00 | [00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md](../docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) | Core Voxel V3 architecture, LODs, and admission baseline |
| 01 | [01_SKILL_BUILDINGS_AND_INTERIORS.md](../docs/voxel_v3_skills/01_SKILL_BUILDINGS_AND_INTERIORS.md) | Buildings, room proportions, doorways, and interior clearances |
| 02 | [02_SKILL_SMALL_PROPS_FOOD_AND_RELICS.md](../docs/voxel_v3_skills/02_SKILL_SMALL_PROPS_FOOD_AND_RELICS.md) | Small props, culinary tableware, and relics (`<= 0.008 m`) |
| 03 | [03_SKILL_FURNITURE_AND_DECOR.md](../docs/voxel_v3_skills/03_SKILL_FURNITURE_AND_DECOR.md) | Furnishings and interior decor (`<= 0.020 m`) |
| 04a | [04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md](../docs/voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) | Creatures, fauna, and skeletal rigging principles |
| 04b | [04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md](../docs/voxel_v3_skills/04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md) | Creature rigging and animation conventions |
| 05 | [05_SKILL_FLORA_AND_LANDFORMS.md](../docs/voxel_v3_skills/05_SKILL_FLORA_AND_LANDFORMS.md) | Flora, foliage clusters, and biome landforms |
| 06 | [06_SKILL_WEAPONS_TOOLS_AND_WARDROBE.md](../docs/voxel_v3_skills/06_SKILL_WEAPONS_TOOLS_AND_WARDROBE.md) | Weapons, tools, and wardrobe craft (`<= 0.010 m`) |
| 07 | [07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS.md](../docs/voxel_v3_skills/07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS.md) | Vessels, ships, carts, and kinetic mechanisms |
| 08 | [08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md](../docs/voxel_v3_skills/08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) | Monumental structures and multi-span landmarks |
| 09 | [09_KINETICS_CLOTH_GLASS_AND_WATER.md](../docs/voxel_v3_skills/09_KINETICS_CLOTH_GLASS_AND_WATER.md) | `kineticParts`, `clothParts`, `glassPanes`, and dry fluid containers |
| 10 | [10_INTERACTIVE_ARTICULATED_FURNITURE.md](../docs/voxel_v3_skills/10_INTERACTIVE_ARTICULATED_FURNITURE.md) | Interactive articulated furniture and sockets |
| 11 | [11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md](../docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) | Parametric creature motion, Option B eyes, and action vocabulary |
| 12 | [12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md](../docs/voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md) | Wearable equipment and avatar skeleton bindings |
| 13 | [13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md](../docs/voxel_v3_skills/13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md) | Translucent, slime, and emissive material channels |
| 14 | [14_LIVING_MONSTER_ECOLOGY_AND_AI.md](../docs/voxel_v3_skills/14_LIVING_MONSTER_ECOLOGY_AND_AI.md) | Living monster ecology and behavior hooks |
| 15 | [15_LARGE_BUILDING_DETAIL_AND_REVIEW.md](../docs/voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) | Large building detailing and relief review |
| 16 | [16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md](../docs/voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) | Pure-data `atomicSpec` (`hostSpec` / `itemSpec`) and interaction ports |
| 17 | [17_CREATURE_FAMILIES_AND_VARIANTS.md](../docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md) | Creature families and anatomical archetypes |
| 18 | [18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md](../docs/voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | Reusable components and intake routing |
| 19 | [19_COMPLEX_BUILDINGS_AND_PRECINCTS.md](../docs/voxel_v3_skills/19_COMPLEX_BUILDINGS_AND_PRECINCTS.md) | Complex buildings and multi-module precincts |
| 20 | [20_LOCAL_ASSET_REVIEW.md](../docs/voxel_v3_skills/20_LOCAL_ASSET_REVIEW.md) | Local asset review workflow |
| 21 | [21_UNIFIED_ASSET_STANDARD.md](../docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md) | **Master Unified Asset Standard** (single-version gold policy, precision, relief, `MegaFacadeCraftV2`, CI gates) |
| 22 | [22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md](../docs/voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md) | Humanoid Rev C3 facial craft, Option B eyes, and 12 expression presets |
| 23 | [23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md](../docs/voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md) | Seven-pillar multi-angle offline visual QA methodology |
| 24 | [24_LOCAL_SUBAGENT_DEEP_POLISH_LOOP.md](../docs/voxel_v3_skills/24_LOCAL_SUBAGENT_DEEP_POLISH_LOOP.md) | Living local subagent deep-polish loop, tiered model routing, architectural/texture craft, and IK/wardrobe invariants |

---

## 3. Machine-Readable JSON Standards (`data/asset_standards/`)

| File | Role |
|---|---|
| [`canonical_naming.v1.json`](../data/asset_standards/canonical_naming.v1.json) | Canonical `<cat>_<scope>_<concept_snake>` naming rules, 16 runtime `<cat>` prefixes, forbidden prefixes/version tokens, semantic allowlist, and single-version enforcement flags |
| [`asset_id_aliases.v1.json`](../data/asset_standards/asset_id_aliases.v1.json) | Retired duplicate/renamed ID to canonical ID alias map (cycle-free, validated against live catalog) |
| [`single_version_merge_traits_pending.json`](../data/asset_standards/single_version_merge_traits_pending.json) | Single-version consolidation ledger (`mergeTraitsPending: []`, all recorded merge cases resolved) |
| [`pass_and_dropin.v1.json`](../data/asset_standards/pass_and_dropin.v1.json) | Per-category measured pass checks, 16 runtime categories + 3 delivery uses, and Godot/Web consumer bindings |
| [`registry.v1.json`](../data/asset_standards/registry.v1.json) | Frozen AC31 taxonomy registry (28 categories, 47 standards, 11 domain rule files, 42 verified consumers) |
| [`common.v1.json`](../data/asset_standards/common.v1.json) | Shared cross-category thresholds, feature rules, and canonical gate definitions |
| Domain Rule Files (`*.v1.json`) | [`buildings.v1.json`](../data/asset_standards/buildings.v1.json), [`components.v1.json`](../data/asset_standards/components.v1.json), [`creatures.v1.json`](../data/asset_standards/creatures.v1.json), [`flora.v1.json`](../data/asset_standards/flora.v1.json), [`furnishings.v1.json`](../data/asset_standards/furnishings.v1.json), [`garments.v1.json`](../data/asset_standards/garments.v1.json), [`humanoids.v1.json`](../data/asset_standards/humanoids.v1.json), [`props.v1.json`](../data/asset_standards/props.v1.json), [`surfaces.v1.json`](../data/asset_standards/surfaces.v1.json), [`vehicles.v1.json`](../data/asset_standards/vehicles.v1.json), [`weapons.v1.json`](../data/asset_standards/weapons.v1.json) |

---

## 4. TypeScript & Runtime Contracts (`src/contracts/`)

Owned exclusively by the core architecture track (`Astra`); read-only for asset and tooling contributors. Verified via `npm run eng:contracts`.

- **Asset & Visual Contracts**: [`AssetPackContract.d.ts`](../src/contracts/AssetPackContract.d.ts), [`Assets.d.ts`](../src/contracts/Assets.d.ts), [`Rig.d.ts`](../src/contracts/Rig.d.ts), [`Spatial.d.ts`](../src/contracts/Spatial.d.ts)
- **World, Gameplay & Systems Contracts**: [`Character.d.ts`](../src/contracts/Character.d.ts), [`Combat.d.ts`](../src/contracts/Combat.d.ts), [`Commands.d.ts`](../src/contracts/Commands.d.ts), [`Economy.d.ts`](../src/contracts/Economy.d.ts), [`Events.d.ts`](../src/contracts/Events.d.ts), [`Features.d.ts`](../src/contracts/Features.d.ts), [`HubTopology.d.ts`](../src/contracts/HubTopology.d.ts), [`Input.d.ts`](../src/contracts/Input.d.ts), [`Interaction.d.ts`](../src/contracts/Interaction.d.ts), [`Lifecycle.d.ts`](../src/contracts/Lifecycle.d.ts), [`Multiplayer.d.ts`](../src/contracts/Multiplayer.d.ts), [`Passport.d.ts`](../src/contracts/Passport.d.ts), [`Performance.d.ts`](../src/contracts/Performance.d.ts), [`Plot.d.ts`](../src/contracts/Plot.d.ts), [`RegionDelta.d.ts`](../src/contracts/RegionDelta.d.ts), [`Rewards.d.ts`](../src/contracts/Rewards.d.ts), [`Save.d.ts`](../src/contracts/Save.d.ts), [`Time.d.ts`](../src/contracts/Time.d.ts), [`Travel.d.ts`](../src/contracts/Travel.d.ts), [`UI.d.ts`](../src/contracts/UI.d.ts), [`WorldInstance.d.ts`](../src/contracts/WorldInstance.d.ts)
- **Lock & Validators**: [`contract-lock.json`](../src/contracts/contract-lock.json), [`validators.js`](../src/contracts/validators.js)

---

## 5. Repository Governance & Workflow Entry Points

- [AGENTS.md](../AGENTS.md) — Permanent repository agent operating rules, model routing, and quality invariants
- [CLAUDE.md](../CLAUDE.md) — Companion governance, ownership locks, and session workflow rules
- [docs/PRODUCTION_WORKFLOW.md](../docs/PRODUCTION_WORKFLOW.md) — End-to-end production routing and staging procedures
