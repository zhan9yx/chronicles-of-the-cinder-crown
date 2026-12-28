# Visual Target & Asset Acceptance Standards (Canonical Entry Point)

> **Canonical Index**: [specs/README.md](README.md)
> **Full Authoritative Specification**: [VISUAL_TARGET_ASSET_STANDARDS.md](../docs/architecture_research/VISUAL_TARGET_ASSET_STANDARDS.md)
> **Related Standards**: [ASSET_PASS_AND_DROPIN_SPEC.md](ASSET_PASS_AND_DROPIN_SPEC.md) | [HERO_WEARABLE_STANDARD.md](HERO_WEARABLE_STANDARD.md) | [Skill 21](../docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md) | [Skill 22](../docs/voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md)

---

## Core Visual Pillars

1. **Assigned Catalog IDs Only (Single Gold Version)**:
   - Upgrade assigned `entry.id` entries in place; never coarsen voxel pitch, silently replace mastercraft geometry, or add `three` imports / eager top-level meshing / static fake water.
2. **Humanoid Proportions & 8-Axis Customization**:
   - Standard adult humanoid calibration (`adult_78_80_v1`, explicitly host-enabled): `7.8–8.0` head-to-body ratio (`1.790 m` hero cage, `0.010 m` voxel pitch for flagship/player/companion models; `0.012 m` for crowd NPCs).
   - Face & eyes locked to **Rev C3 / Option B** (`4x2` eye opening, 2-voxel opaque backing, 1-voxel recess, single specular highlight, separated `eye_cornea` and `eyelid_skin`, 12 standalone expression presets, zero duplicate eyes or smooth spheres).
   - **Dual-Style Creature Eye Standard**:
     - **Style A (Natural Biological Wildlife & Humanoids)**: `eye_cornea` (`semantic_id = 30`) + `eyelid_skin` (`31`) — glossy wet cornea, sclera/iris/pupil, and quantized blink shutter.
     - **Style B (Arcane, Glowing, Construct, Undead, Elemental & Mythic Beasts)**: `eye_luminous` (`semantic_id = 33`) — crisp glowing luminous eyes that blink cleanly through the shared `eye_blink_closed` / `eye_shutter_step` / `eye_eyelid_color` shutter pipeline (attenuating eye emission to `0.0` in the closed shutter region), while body/chest/weapon `emissive_rune` (`semantic_id = 18`) never blinks.
3. **Architecture, Materials & Lighting Separation**:
   - Regular buildings fixed at `0.0625 m` with `ArchitecturalRelief` + per-voxel `paint()` (megastructures > 16 m follow Skill 21 Section 10 `MegaFacadeCraftV2`).
   - Explicit semantic material keys from [`docs/architecture_research/semantic_material_table.json`](../docs/architecture_research/semantic_material_table.json); lighting, weather, shadows, and liquid surfaces belong strictly to the runtime engine.
   - **Zero Baked Organic Ground Baseplates (`apronOrganicAreaM2 == 0`)**: All future `building`, `complex`, and `biome_wonder` assets MUST ship with clean architectural masonry plinths and threshold steps only — flat baked exterior `foliage` lawns, `soil` pads, `sand` slabs, and `snow` baseplates are strictly banned (foliage/soil is permitted only inside elevated planter boxes, window boxes, trellises, or wall ivy).
   - **Mandatory Below-Grade Masonry Plinth Skirts (`minY <= -0.375 m`) & `doorPortals[]` Sidecars**: Extend exterior masonry foundation walls below grade to `minY <= -0.375 m` (`6–8` voxels below `y = 0`, keeping `door_threshold_y` at `0.0..0.1875 m`), and emit `doorPortals[]` sidecars (`at`, `outwardNormal`, `roomArchetype`, `interiorTier`) so worldgen fuses buildings cleanly onto sloped terrain and wires interiors automatically.
4. **Evidence & Sign-Off**:
   - Submit 6 orthographic views, closeups, before/after comparison, usage poses, and machine receipts per [Skill 23](../docs/voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md).
   - Cross-batch visual/style changes always start with 3–4 single-asset prototypes approved by the user before batch rollout.

Read the complete visual reference reading order, 17-race anatomy matrix, 8-axis customization targets, and UI palette rules in [docs/architecture_research/VISUAL_TARGET_ASSET_STANDARDS.md](../docs/architecture_research/VISUAL_TARGET_ASSET_STANDARDS.md).
