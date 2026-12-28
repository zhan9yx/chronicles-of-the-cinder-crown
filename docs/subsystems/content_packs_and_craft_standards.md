# Content Packs and Voxel Craft Standards

Authoritative engineering handbook for building, auditing, calibrating, and visually inspecting 3D voxel content packs in `src/content/packs/**`. Consult this guide before creating or retrofitting any building, furnishing, relic, weapon, biome landform, subterranean enclave, or creature module.

---

## 1. Canonical Base Classes (`src/registry/PolymorphicBaseClasses.js`)

Every pack entry must inherit from (or conform to) the domain base class rather than inventing ad-hoc descriptor shapes:

| Domain | Canonical Base Class | Primary Pack Directories |
| --- | --- | --- |
| Buildings & civic structures | `ArchitecturalBuildingBase` | `buildings_civic/`, `buildings_rural/`, `settlement_layouts/` |
| Interior furniture & fixtures | `PlaceableInteriorFurnishingBase` | `furnishings/`, `culinary_tableware/`, `premises/` |
| Relics, chests & guild artifacts | `IsekaiRelicAndGuildArtifactBase` | `relics_artifacts/`, `loot/`, `quests_factions/` |
| Articulated creatures & monsters | `ArticulatedCreatureSculptBase` | `fauna/`, `monsters/`, `pets/` |
| Natural wildlife size tiers | `NaturalFaunaSizeTierArchetypeBase` | `fauna/` (extends `ArticulatedCreatureSculptBase`) |
| Biomes, rocks & landforms | `BiomeAndLandformBase` | `biomes/`, `flora/`, `props_wilds/` |
| Subterranean enclaves & dungeons | `SubterraneanSparseEnclaveBase` | `subterranean/`, `labyrinth_structures/` |

Shared pack loading and ID registration live in `src/content/packs/PackLoader.js`, `src/content/packs/PackRegistry.js`, and `src/content/packs/AssetIdAliases.js`.

---

## 2. Hard Pack Purity Invariants

1. **Zero `three` imports in `src/content/packs/**`**: Pack builders must stay pure data and `VoxelCraftGrid` logic so headless Node tools, exporters, and contact-sheet renderers run with zero GPU/browser dependency. Enforced by `scripts/engineering/check-no-new-pack-three.mjs`.
2. **Zero `matte_voxel`**: `VoxelCraftGrid` in `src/core/VoxelCraftKernel.js` defaults `options.materialKeys` to `['matte_voxel']` when omitted. Always initialize explicitly with semantic material keys sourced from `docs/architecture_research/semantic_material_table.json`:
   ```js
   const g = new VoxelCraftGrid(dx, dy, dz, {
     voxelSizeMeters: 0.04,
     materialKeys: ['dressed_stone', 'timber', 'forged_metal', 'brass_metal', 'tanned_leather'],
   });
   ```
   Never omit `materialKeys` and never pass `'matte_voxel'` to `set`, `box`, `ellipsoid`, or `strand`.
3. **Zero static fluids (`forbidStaticWater: true`)**: Static painted water/lava slabs are forbidden by `src/core/VoxelV3SurfaceCraft.js` (`forbidStaticWater: true`). Basins, aqueducts, wells, rimstone channels, and troughs must export dry closed-shell voxel geometry paired with declarative volumetric `fluidContainers` (empty frozen array `Object.freeze([])` when dry).
4. **No spaced middot or Unicode emoji**: Never include `' \u00b7 '` (spaced middot) or emoji in labels, comments, metadata, or docs.

---

## 3. 6-Connected Structural Integrity (`pruneFloatingVoxels`)

`VoxelCraftGrid.pruneFloatingVoxels({ policy: 'ground' })` performs a **6-connected** face-adjacent BFS (`+X`, `-X`, `+Z`, `-Z`, `+Y`, `-Y`) and keeps only components touching `y <= minY + 1` (fallback: largest component if none touch base). Diagonal (26-connected) corners are NOT sufficient.

Common causes of unintentional pruning and canonical fixes:

- **Ropes, chains, tethers, and rings**: Use `strand(g, points, color, r, mat)` from `src/core/VoxelV3SurfaceCraft.js`, which supercovers every intermediate axis step so even a 1-voxel line remains strictly 6-connected.
- **Angled timbers, trusses, and spears**: Use `drawBeam` (shared pack helper pattern, see `src/content/packs/props_wilds/monster_camp_props/campPropsA.js`) with sufficient start/end radius (`>= 0.75` for metal rods, `>= 1.3` for heavy timber) and ensure both endpoints penetrate solid anchor geometry by at least 1 voxel.
- **Cloth hems, banners, and drapes**: Use `drape(...)` in `src/core/VoxelV3SurfaceCraft.js` or continuous polar-wave functions (`r(theta, y)`) sampled densely across both warp and weft so folds remain face-connected at steep slopes.
- **Mandatory pre/post-prune diff auditing**: Capture `{ kept, pruned }` from `const stats = g.pruneFloatingVoxels({ policy: 'ground' });` and verify during authoring that `stats.pruned` is `0` (or matches only intentionally cleared stray noise). Unexpected large `pruned` counts indicate missing structural bridging.
- **Policy selection**: Use `{ policy: 'ground' }` for grounded buildings, props, and furniture; use default `'largest_component'` for handheld weapons, floating accents, or winged/flying creatures so they never grow artificial legs at `y = 0`.

---

## 4. `VoxelCraftGrid.downsample(2)` LOD1 Preservation

LOD1 (`step = 2`) and LOD2 (`step = 4`) are produced by `VoxelCraftGrid.downsample(step)` in `src/core/VoxelCraftKernel.js`. Each output voxel requires at least `Math.max(1, Math.floor(s * s * s * 0.28))` occupied input voxels:

- At `step = 2` (`2 x 2 x 2 = 8` input cells), the threshold is **`2` solid voxels** per output block.
- At `step = 4` (`4 x 4 x 4 = 64` input cells), the threshold is **`17` solid voxels** per output block.

Design rules so hero silhouettes and details survive LOD1 cleanly:

1. **2-voxel-thick feet at even `y = 0..1`**: A 1-voxel-thick sole placed at `y = 0` or straddling an odd/even cell boundary can drop below the 2-voxel threshold in a `2 x 2 x 2` bucket. Anchor legs, pedestals, and boots with at least 2 contiguous vertical layers spanning `y = 0..1`.
2. **2-voxel-deep proud glyphs, inlays, and parchment**: Recessed or flush 1-voxel runes/sigils risk being averaged away during `dy === 0 && dz === 0` modal sampling. Extrude proud signage, relief trims, and mounted plaques at least 2 voxels deep.
3. **Symmetric inner/outer eye X-layers**: Keep facial eye sockets aligned symmetrically across the centerline so both eyes occupy matching parity buckets and neither side collapses independently at `step = 2`.
4. **Macro-block surface coloring**: Quantize dressed-stone courses (`8 x 4` minimum block quantum, see `VoxelV3SurfaceCraft.js`) instead of per-voxel noise to cut greedy-mesh vertex counts 30% to 50% and eliminate diagonal stripes on flat decks.

---

## 5. Closed-Loop Visual QA (`render-voxel-contact-sheet.mjs`)

Every new or edited content pack asset must pass offline visual verification before handoff using `scripts/engineering/render-voxel-contact-sheet.mjs` (100% pure Node CPU rasterizer, zero browser/Playwright/GPU required):

```bash
# 6-panel 3x2 multi-angle contact sheet (LOD0 and LOD1 check)
node scripts/engineering/render-voxel-contact-sheet.mjs \
  --file src/content/packs/<domain>/<pack>/<asset>.js \
  --out /tmp/qa_<asset>_lod0.png \
  --label "<asset> LOD0" \
  --closeup auto \
  --size 384 \
  --lod 0

# Side-by-side blind A/B comparison sheet (before vs after)
node scripts/engineering/render-voxel-contact-sheet.mjs \
  --compare-a <fileA> \
  --compare-b <fileB> \
  --out /tmp/qa_compare.png \
  --label-a "Before" \
  --label-b "After" \
  --closeup eyes \
  --size 384
```

Checklist when inspecting contact sheets:
- Grounded flush at `y = 0` with zero hover gaps and zero sunk bases.
- Clean 6-connected silhouettes with zero orphan floating bits.
- Crisp material separation (zero flat single-color blobs or `matte_voxel` fallback grey).
- Legible silhouette and feet intact at `--lod 1`.
- Never commit temporary `/tmp/*.png` or untracked scratch renders into the repo.

---

## 6. Weapon & Tool Socket Calibration (`round5-armory.mjs`)

All `weapon_tool` catalog entries are indexed and socket-calibrated into `godot/data/armory_v1.json` (234 entries, `gltf_local_meters`) by `scripts/export/round5-armory.mjs` and `scripts/export/round5-armory-geometry.mjs`:

- **`classifyArmoryEntry(entry)`** determines `{ kind, combat_set, hand, primary_side }` from live catalog declarations and `atomicSpec.item.tags`. Exact item-use tags (`musical_instrument`, `artisan_tool`) take precedence over generic weapon words, and `atomicTags` resolve sculpted mismatches (for example a maul shaped like a shield).
- **`calibrateArmoryGrip(entry, category, geometry)`** computes model-space `grip_m`, `tip_m`, `axis_m`, `face_m`, `secondary_m`, `bounds_min_m`, and `bounds_max_m` consumed directly by `seed_armory.gd`, `seed_fp_armory.gd`, `seed_third_armory.gd`, `combat_blade_ribbon.gd`, and `combat_vfx_actors.gd`.
- Verify after any `weapon_tool` pack or GLB export change:
  ```bash
  node scripts/export/round5-armory.mjs --check
  npm run eng:ssot-governance -- --strict
  ```

---

## 7. Do NOT Reinvent

| Need | Reuse This SSOT | Do Not Build |
| --- | --- | --- |
| Voxel grid & greedy mesher | `VoxelCraftGrid` (`src/core/VoxelCraftKernel.js`) | Per-pack custom voxel arrays or Three.js box soups |
| Rope/chain/cloth bridging | `strand()`, `drape()`, `finish()` (`src/core/VoxelV3SurfaceCraft.js`) | Unbridged diagonal voxel loops |
| Material definitions | `docs/architecture_research/semantic_material_table.json` | Omitting `materialKeys` or using `matte_voxel` |
| Static water / basin visuals | Dry closed-shell basins + `fluidContainers` | Solid blue static water slabs |
| Weapon socket positions | `godot/data/armory_v1.json` via `round5-armory.mjs` | Hardcoded blade lengths or grip offsets |
| Visual asset inspection | `scripts/engineering/render-voxel-contact-sheet.mjs` | Unverified blind edits or committed PNG scratch files |
