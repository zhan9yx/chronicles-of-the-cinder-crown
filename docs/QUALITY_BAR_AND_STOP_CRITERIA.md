# Project Quality Bar & Non-Negotiable Stop Criteria

Canonical acceptance standard distilled from all user directives. Every Domain Orchestrator and Independent QA Subagent MUST grade deliverables against these criteria and **loop automatically until passing** — never stop early or hand substandard work to the user.

## 0. Locked Execution Priority Order & Multi-Wave Cadence
- **Top-3 Priority Order**: (1) **Visual Craft** (micro-voxel relief, PBR roughness contrast, atmospheric 24h lighting, wilderness flora, distinct settlements & lairs), (2) **RTX 4060 1080p/1440p 60+ FPS Runtime Performance**, and (3) **4-Pillar Living World Ecology** (9-guild wildlife & anti-jitter motion, 24h living town schedules & reactions, BotW physical/chemical ecology on `SeedDestructionFireRuntime`, and live exploration landmarks/lairs).
- **Deferred Progression Tuning Contract**: Detailed XP curves, level tables, and BG3 x MMO balance numbers remain frozen behind the extensible `SeedRpgProgressionV2` contract (`godot/scripts/seed_rpg_progression_v2.gd`) until visual craft, performance, and living-world ecology hit the bar.
- **Continuous Non-Stop Multi-Wave Cadence & Zero-Orphan Ratchet**: Execute in continuous multi-wave parallel sprints guarded by independent Visual QA and the blocking `capability_index_and_reachability` gate (`0` new `ORPHAN` `.gd` scripts).

---

## 1. Worldcraft, Capitals & Procedural Settlements
- **Zero Barren Concrete Slabs**: Capitals and urban terraces must NOT exhibit large empty beige/grey flat slabs or Monopoly-scattered lone boxes.
- **Template-Block Composition Everywhere**: Both hand-crafted capitals and procedural towns, villages, hamlets, and monster lairs MUST be stamped from reusable, multi-variant enclosed architectural block templates (`sanctuary_precinct`, `residential_courtyard_compound`, `commercial_frontage_row`, `civic_plaza_enclosure`, `citadel_bailey`, `rural_farmstead_cluster`, `hamlet_green_block`, `monster_lair_camp`).
- **Multi-Dimensional Variety (Zero Homogenization)**: Every `(scale_tier x biome/region x cultural/monster faction)` cell MUST offer multiple distinct layout & architectural variants; all 5 capitals must have unmistakably distinct retaining walls, paving, foliage, and silhouettes; adjacent buildings must never copy-paste 3 identical clones in a row.
- **Clean Urban Geometry & Alignment**: Zero road-deck vertices intruding into circular/polygonal plazas; human-scale carriageways with raised furnished sidewalks; buildings aligned cleanly (`<= 5 deg`) to fronting road tangents; zero parapet/landmark/building clipping; zero floating disconnected triumphal arches or broken footpath stubs.
- **Spec-First Scale Coherence & Ecological Flora Intention**: Small hamlets/villages strictly cap building height (`<= 8.5–10.5 m`, no fortress watchtowers); dirt/stone roads render continuously without zebra striping or missing links; vegetation follows ecological intention (near-zero weeds on active carriageways/plazas, curated trees/hedges/planters in parks & courtyards, lush natural canopy/understory/groundcover in wilds scaled by biome humidity).
- **Mandatory Anti-Overfitting Visual QA Loop**: Every visual change MUST pass an independent strict Visual QA subagent reviewing **8+ randomized viewpoints** across multiple capitals, districts, towns, villages, roads, and biomes before user delivery.

## 2. Visual Craft, Micro-Voxel Relief, Water, Terrain & Lighting
- **Micro-Voxel Relief & PBR Contrast**: Align to *Teardown* / *Shadows of Doubt* / Godot 4 *Peeper* craft — real micro-voxel steps, chamfers, mortar joints, and wide PBR roughness contrast (`0 matte_voxel`), zero smooth flat planes or dark contour-stripe artifacts on stepped terrain risers.
- **Physical Water & Optical Depth**: Zero flat `StandardMaterial3D` mirror water; Beer-Lambert depth tint, Nyquist pixel-footprint waves extending past 115 m, shoreline foam, honest 3+ canonical water-shader classification (`--strict-water`, `water_missing_shore == 0`).
- **Lighting & Atmosphere**: Crisp voxel contact shadows, 16x anisotropic filtering, C++ mipmaps on `albedo_ao` only (bit-exact `mat_rg8_ba`/`ao4`), indoor `VoxelGI` + `ReflectionProbe` + bounded `FogVolume`, `SCREEN` multi-level glow, readable combat/spell VFX ladder (grounded Tier 1 -> anime/BG3 Tier 3, `0 ParticleProcessMaterial`).

## 3. Character, NPC & Wardrobe Unification
- **Single Approved Character Standard (V7 Option-3 Only)**: 100% of in-game humanoids (player, Character Studio, 1P viewmodel, named society NPCs, crowd NPCs) MUST render exclusively on the approved V7 sculpted body + fuller layered hair + orthogonal 16x16 blinking Option-B eyes + warm chin/neck AO + fitted 8-slot V7 wardrobe. Zero legacy non-V7 body fallbacks.
- **Multi-Dimensional Demographics**: Controlled `sex x age_cohort (child/young_adult/adult/middle_aged/elder) x race` population ratios with **0** forbidden cross-cohort combinations (no beards on children, no mismatched adult/child attire), plus clean data hooks for future professions, stats, and hostile humanoid variants.
- **Asset Grounding & Common Everyday Ratios**: Expand everyday/commoner/rough starter gear, food, footwear, tools, and empty containers (`fluidContainers` + semantic `defaultRecipe`) alongside ongoing polish of the 3,000+ stock catalog; rebuild legacy humanoid creatures onto V7.

## 4. UI & UX Craft ("Let the Layout Do the Talking")
- **Zero Visual Noise**: Strip redundant secondary labels, eyebrows, helper prose paragraphs, raw internal snake_case IDs, and middle-dot metadata soup (`' \u00b7 '`).
- **Zero Monospace in Player/Showcase UI**: Proportional serif display + clean sans-serif UI typography across all menus, HUD, Character Studio, Journal, Map, Dialogue, Save/Load, and Web Showcase.
- **Cohesive Polish**: Matched control heights, border radii, padding, optical alignment, crisp iconography/status badges, responsive layouts across all desktop viewports.

## 5. End-to-End Playable RPG Gameplay Closure (BotW x BG3/Fantasy Anime)
- **Single-Spine, Live-Reachable Systems Only**: Every system MUST be reachable from live `seed_world_main.gd` (`S7`) and verified by `headless_spine_census.gd` across all applicable world entities — zero disconnected prototypes or dead code.
- **Closed Core Loop**: Seamless start-to-finish playability across Exploration -> Quest Discovery/Journal/Tracking -> Grounded 12-Biome Creature AI (9/9 guilds + ecological respawn) -> Combat (melee/ranged/spells + unified 23-status Rust chemistry/ambient `Delta-T` thermal VFX + equipment durability) -> Gathering/Crafting/Composable Vessel Matter Fill -> Loot/Equipment/Trade/Repair -> Quest Turn-in & Save/Load persistence.

## 6. RTX 4060 (8 GB VRAM, 1080p/1440p 60+ FPS) Runtime Performance
- **Target Budgets**: 1080p High steady `p95 <= 16.67 ms` (`60+ FPS`), `p99 <= 22 ms`, `VRAM <= 4.5 GB` (with albedo-only BC7 compression & LRU caps), `0` MSAA+TAA stacking, `<= 1,500` total draw calls, bounded Rust worker pools (`<= 6`), `0` orphan/RID leaks, cold interactive Frame-1 boot `<= 3.5 s`.
- **Real Desktop Ground Truth**: Treat Windows RTX 4060 live playtest telemetry and visual reports as authoritative; prioritize real GPU/visual defects reported from RTX 4060 immediately.
