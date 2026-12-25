# Skill 24: Local Subagent Deep-Polish Loop & Living Craft Heuristics

> **Status**: Living Engineering & Craft Standard (`v2.2`, evolved `2026-12-25` across **`108` 5-Capital flagship & top-frequency street buildings** [`88/88` flagship landmarks + `20` top-frequency capital street buildings], `17/17` standalone playable/NPC races, `16/16` facade/wall/geology texture kits, `15` Tier-S zero-pop creatures, and `4` Tier-S `59/59` zero-push garments on `main`).
> **Scope**: Governs all **local subagent** asset refinement, architectural elevation, micro-voxel texture authoring, `matte_voxel` remediation, and post-cloud secondary deep polish.
> **Core Rule**: Every local deep-polish subagent **MUST read this file before editing**, execute a closed-loop **before -> edit -> probe -> render -> visual inspect -> fix** cycle, and **append newly discovered generalizable failure modes, invariants, or craft heuristics to Section 10 (Evolution Changelog)** whenever a micro-batch uncovers a reusable lesson.

---

## 1. Zero-Overlap Cloud vs. Local Division of Labor

Local subagents and Gemini Web cloud sessions operate on strictly disjoint queues to eliminate merge conflicts and wasted rework:

1. **Cloud Queue (`qa-1225` / `builder-1225`)**: Owns the existing `408` creatures + `287` garments micro-batch sweep (`HOLD8` -> `CREATURE-DEEP-QA-W01..W17` -> `NPC-GARMENT-FIT-QA-W01..W12`).
   - Local subagents **MUST NOT** edit creatures or garments that are currently queued or in-flight on the cloud whiteboard.
   - Local secondary deep-polish on creatures or garments is allowed **only after** cloud delivers, passes zero-regression intake, and explicitly flags remaining hard cases (e.g., complex IK pops, bone-local multi-race fitting ceilings, flagship hero anatomy).
2. **Local Subagent Asset Lane (Immediate Priority)**:
   - **Hero & Street-Facing Architecture**: Elevate walls, carved reliefs, recessed ground-floor storefronts, eaves, balconies, corner dual-facades, roofs, and pure-data frontage/join sidecars (`Section 4`).
   - **Micro-Voxel Surface, Wall, Ground & Geology Texture Kits**: Author cause-driven `80x80` @ `0.05m` (`320x320` primary bake) road, plaza, building-wall, terrain, and geological texture kits aligned with `surface_binding.v2.json` and the independent facade array (`Section 5`).
   - **Non-Cloud `matte_voxel` Bake Unblockers**: Fix legacy flora, crop, prop, and biome assets failing strict catalog GLB baking due to semantic material omissions (`Section 6`), targeting `100.0%` (`3092/3092`) verified world catalog coverage.

---

## 2. Empirically Benchmarked Tiered Model Routing Matrix

Derived from the controlled 4-model A/B/C/D pilot (`cfam_horse_saddle_domestic`, `cfam_dryad_base`, `c11_wda_hum_linen_farmer_tunic`) where all 4 models ran identical briefs on identical worktrees and were visually inspected side-by-side:

| Tier | Model | Empirically Verified Strengths | Mandatory Assignments | Do NOT Assign |
|---|---|---|---|---|
| **Tier S (Flagship / Hard Math)** | `Gemini Neon (XHigh)` | Only model to achieve 0 single-step motion pops across all clips (`15/15` green Dryad, `14/15` green Horse) AND the `12/17` mathematical ceiling on sleeved multi-race garments (`mean 16-20mm`, all 4 benchmark races green). | Hard biomechanical IK/motion root-cause fixes; sleeved multi-race wardrobe bone-local fitter math; flagship hero buildings and streetwall prototype templates; Wave 5 P0 geometry/shader/CPU-PBR replay core packages. | Bulk mechanical tag fixes or simple read-only scans. |
| **Tier A (Mainstream Workhorse)** | `Gemini Neon (High)` | Catches real engine contracts (`JointConstraints.bend`, `foot_L/R` alias, superellipse tailoring), delivers strong `0.012m` craft and clean `10/17` fits at lower token cost than XHigh. | Mainstream micro-batch architectural wall/storefront/roof refinement; new micro-voxel road/wall/ground/geology texture kits; standard Wave 5 engine/tooling packages. | Hard multi-constraint IK pop debugging where XHigh solves cleanly in one loop. |
| **Tier B (Mechanical / Triage)** | `Gemini Helium (High / XHigh)` | Fast and token-efficient for clear mechanical edits, runtime-override discovery, and evidence generation; both Helium tiers misattributed solvable motion/sleep bugs to the engine and left NPC garment gaps loose (`31-34mm` orange). | Mechanical `matte_voxel` (ID 29) semantic tag remediation on flora/crops/props; straightforward relief enrichment when exact recipe rules exist in this skill; read-only audits, contact-sheet rendering, and cloud-return triage. | Deep IK/motion-pop debugging, `MotionStageV2` anchor/sleep root-cause fixes, or multi-race `fitGarmentBoneLocal` clearance optimization. |
| **Banned** | `Hydrogen` (`flash`) | Permanently retired across local and cloud stacks. | None. | Everything. |

---

## 3. Closed-Loop Deep-Polish Workflow (Per Micro-Batch)

Every local deep-polish batch MUST stay small (**3-6 assets per subagent**, strictly disjoint `writePaths`) and complete all 7 steps:

1. **Resolve Live Runtime Source First**: Verify the true runtime sculptor by tracing pack `index.js` override chains (`applyWave9cV2Entries`, `applyWave10cV2Entries`, `applyWave11cGarments`, `applyWave15bGarments`, `applyWave17aGarments`, `phase2Wire`). Never edit a shadowed legacy file.
2. **Capture Baseline Evidence**: Render before contact sheets / motion filmstrips / garment fit sheets / surface tiling previews and capture baseline metrics (vertex count, unique color count, `matte_voxel` count, draw calls, bounding footprint, clip/pop flags).
3. **Diagnose Numerically Before Sculpting**: Write a short temporary probe (deleted before commit) to print exact failing coordinates, `matte_voxel` bones, `popEvents`, or `fitGarmentBoneLocal` overlap cells. Never guess blindly.
4. **Surgical In-Place Upgrade (Single Gold Version)**: Upgrade the existing single gold version in place. Never introduce dual variants, never add `three` imports inside pure-data pack modules, never pre-bake static water inside dry fluid containers, and never weaken quality/material gates.
5. **Render After Evidence & Visually Inspect Every PNG**: Use `read_file` to inspect the rendered multi-angle / close-up / tiling PNGs yourself. Metrics alone miss LOD1 lash occlusion, lip bleed, blocky checkerboards, floating awnings, and mismatched mortar seams.
6. **Verify Zero Regressions**: Run targeted engineering gates, `node --check`, and pack/index validators. Confirm `matteVerts === 0`, zero sibling regressions, zero stray `*.uid` files, and zero `' \u00b7 '` or emoji characters.
7. **Evolve This Skill**: If the micro-batch uncovered a reusable craft technique, engine trap, or fitter invariant, append a concise, concrete entry to Section 10 of this file (or report it in `skill_learnings.md` for main-thread consolidation).

---

## 4. Domain 1: Hero & Street-Facing Architecture Deep-Polish

Aligned with `docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md` and `ASTRA_POST_M4_VISUAL_PARITY_PLAN.md` Section 4.2. Priority goes to buildings directly visible along commercial streets, plazas, quays, and terraced retaining walls.

### 4.1 Architectural Craft Checklist (`0.0625m` or Finer Gold Version)
- **Ground-Floor Storefront Depth**: Never leave flat flush walls at eye level. Recess doors and shop windows at least `2-4` voxels (`12.5-25 cm`) deep with dressed stone lintels, projecting sills, threshold steps (`minY === 0`), timber/canvas awnings (respecting pedestrian clearance), display crates/shelves, and bracketed side signage.
- **Upper Storeys (2F-5F)**: Establish intentional bay rhythm (fenestration cadence, mullion frames, bay/oriel windows, projecting timber beams/corbels, stringcourses/belt courses between floors, balcony balustrades, shuttered recesses).
- **Wall Masonry & Weathering**: Express real architectural construction — darker plinth/sockle at wall base (`0-0.9m`), coursed ashlar/brick/timber-frame relief, corner quoins (`alternating long-short blocks`), subtle weathering/damp banding near ground and eaves. Never apply random per-voxel confetti noise.
- **Roofs & Silhouettes**: Break box rooflines with pitched gables, overhanging eaves + exposed rafters, ridge tiles, stone chimneys, dormers, and stepped parapets.
- **Corner & Back-Alley Realism**: Corner parcels MUST author dual street-facing facades, corner entrances or chamfered bays, and continuous eaves/cornices. Rear elevations MUST include service doors, lean-to sheds, drainpipes/spouts, and storage alcoves — never blank slabs.
- **Dry Fluid Vessels & Open Doorways**: Fountains, troughs, and basins stay dry closed shells with fluid ports; doorways have unobstructed walkthrough clearance (`>= 2.2m` clear height) with zero overlapping columns or solid-filled glazing.

### 4.2 Pure-Data Modular Frontage & Join Sidecar Contract (`frontageSpec`)
`src/world/interaction/AtomicSpec.js` enforces a strict closed 3-key whitelist on `atomicSpec` (`['version', 'ports', 'item']`). NEVER attach custom keys onto `atomicSpec` directly; instead keep `atomicSpec` clean and expose the frozen pure-data `frontageSpec` (zero `three` dependency) via `export const frontageSpec`, `moduleMeta.frontageSpec`, `spec.frontageSpec`, and `handle.frontageSpec` / `handle.object3D.userData.frontageSpec`:

- `frontageWidthM`, `depthM`, `storeyHeightsM[]`
- `streetNormal`, `joinEdges[]` (left/right party-wall flush faces and corner types)
- `entranceSockets[]` (reuse existing `interactionSockets` / `atomicSpec.ports` IDs so coordinates never diverge), `foundationFootprint[]`
- `wallSurfaceBindings[]`, `fixtureSockets[]`, `awningClearanceM` (measured from actual arcade/plinth floor, `>= 2.4m` pedestrian headroom)

### 4.3 Verified Architectural Engine Traps (Batch L2-Arch)
- **`_pbDownsampleGridSmart` `materialKeys` & Emissive Voting**: Legacy `_pbDownsampleGridSmart(g, 2)` read `src._matKeys` (undefined) instead of `src.materialKeys`, corrupting `100%` of vertices to `matte_voxel`. Always clone `materialKeys: [...src.materialKeys]`, use 1-based emissive IDs (`i + 1`), require `emissiveCount >= 2 && emissiveCount >= topCount` before overriding mullions, call `ctx.inspectGrid?.(gRaw, ...)` BEFORE downsampling, and preserve `voxelSizeMeters: 0.0625` in `handle.stats`.
- **Carve Apertures *After* Outer Frames**: Draw outer timber/stone window frames first, then `clearBox` the window opening, then place 2-vox luminous panes behind 2-vox mullions so 2x downsampling never seals windows or swallows mullions.
- **Orthogonal Face-Tangent Painters**: Separate `plane: 'xy'` (front/rear), `'zy'` (side returns), and `'xz'` (horizontal paving) painters to eliminate barcode striping and 45-degree paving chevrons.

---

## 5. Domain 2: Micro-Voxel Surface, Wall, Ground & Geology Texture Kits

Aligned with `scripts/export/surface-kit/schema.mjs`, `data/asset_standards/surface_binding.v2.json` (`V5-02`), and `ASTRA_POST_M4_VISUAL_PARITY_PLAN.md` Section 4.1.

### 5.1 Hard Technical Specifications
- **Ground Tile Geometry**: `4m x 4m` physical footprint at `0.05m` voxel pitch (`80x80` grid).
- **Baked Resolution**: Primary `320x320` RGBA8 (compatible `160x160` downscale for array tiers).
- **Output Channels**:
  - `Albedo`: sRGB RGBA8.
  - `Normal`: Linear RGBA8, tangent space, re-normalized per mip.
  - `ORMH`: `R` = ambient occlusion, `G` = roughness, `B` = puddle/wetness propensity, `A` = relative height.
- **Coordinate & Seam Contracts**:
  - Ground coordinates: `road_sd`, `world_xz`, `polar_plaza`; seam modes: `tile_xz`, `strip_z`, `hub_4way`.
  - Wall coordinates: dedicated `wall_uv` and `wall_triplanar` extension contract feeding the independent facade texture array (`V5-13`) — **NEVER overwrite or crowd base road layers `0..23`**. All specialized/regional kits MUST carry `forbidBaseLayerOverwrite: true` in `extensionKits[]`.
- **Mandatory Acceptance Checks**:
  - `100%` column coverage (zero transparent holes), `>= 12` distinct effective surface colors, seamless `2x2` tiling visual inspection, and dry + wet state verification.
  - Strictly semantic materials matching the kit's physical layer (e.g., Layer 11 `gutter_iron_grate` MUST use `iron` + `stone`, zero `glaze`; Layer 19 `bridge_deck_masonry` MUST use `stone`/`ashlar`, zero `timber`).

### 5.2 Cause-Driven Surface Design Rule
Never generate surface variation by scattering random colored noise pixels. Every pattern MUST express physical cause, construction direction, and material structure:
- **Urban Roads**: Fan/arch cobbles, running-bond flagstones, wheel-rut wear polishing, recessed drainage channels, cast-iron grates, masonry bridge decks, threshold slabs.
- **Urban Plazas & Grounds**: Radial plaza medallions, colonnade paving, plinth-to-pavement transition strips, tree-pit mulch and curbing, market-stall wear and patched stones.
- **Wilderness Post Roads**: Compacted clay-earth crown, twin wheel ruts, clustered/partially buried gravel shoulders, grass-edge encroachment, rain-wash rills.
- **Building Walls**: Dressed ashlar courses, rubble masonry, weathered red brick, chipped lime plaster over stone/lath, vertical/horizontal timber planking, rising damp and moss at wall base.
- **Natural Ground & Geology**: Forest duff and leaf litter, layered meadow turf, alluvial gravel/sand, wet silt, columnar basalt strata, scoria/volcanic ash, weathered tuff, scree slopes, snow-rock interfaces.

---

## 6. Domain 3: Material Integrity & Zero `matte_voxel` (ID 29) Remediation

1. **Ban Silent `matte_voxel` Fallbacks**: Never globally map `matte` to `stone` in exporters. Fix the true semantic source in the asset sculptor.
2. **Audit Shared Helpers**: Legacy/shared helpers (`draw.point(x, y, z, color)` without a 5th `matKey`, `AnatomyLoft.hoof()`, `sculptHoofCapsule()`, `sculptOptionBLateralEyes()`) silently emit `matte_voxel` (ID 29). Always wrap `point` with an explicit semantic fallback:
   ```js
   const safePoint = (x, y, z, col, mat = 'foliage') => point(x, y, z, col, mat);
   ```
3. **Shader Style vs. Semantic Tag Separation**: `paint()` in `VoxelV3SurfaceCraft.js` takes shader styles (`'plaster' | 'timber' | 'fur' | 'silk' | 'ashlar' | 'metal' | 'leather'`), NOT `'foliage'`. Voxel semantic tags (`g.set(..., matKey)`) take semantic keys (`'foliage'`, `'bark'`, `'soil'`, `'skin_living'`, `'eye_cornea'`, `'eyelid_skin'`, `'hide'`, `'horn'`, `'stone'`, `'ashlar'`, `'timber'`, `'metal'`, `'silk'`, `'cloth'`).
4. **Watch Draw-Call Budget (`<= 36` per creature / prop tier)**: Grouping per-bone materials cleanly (e.g., hoof wall/coronet/sole on `hide` or `horn`, forged shoe on `metal`, fetlock tuft on `fur`) avoids multiplying draw calls unnecessarily.
5. **Mandatory Verification Probe**: After every sculpt edit, assert `matteVerts === 0` across all exported mesh buffers before rendering.

---

## 7. Domain 4: Creature Anatomy, LOD1 Survival & Motion/IK Continuity

*(Apply ONLY after cloud delivers & validates, or on approved non-cloud flagship specimens.)*

### 7.1 Anatomy, Hooves & LOD1 (`step = 2`) Survival
- **True Multi-Zone Ungulate Hooves**: Never author flat dark cylinders. Sculpt 5 distinct anatomical zones: (1) sloped pastern (`fur`) + rear fetlock tuft, (2) raised coronet band (`hide`), (3) conical flared striated keratin wall (`ashlar`/`horn`, 50-55 deg front slope, steeper heel), (4) rear heel cleft + concave frog sole (`hide`), (5) ground-flush forged iron U-shoe (`metal`, `y = 0`).
- **2-Voxel Grounded Soles**: Author feet/hooves 2 voxels thick at `y = 0..1` so `LOD1` (`downsample(2)`) preserves `minY === 0.0000`.
- **LOD1 Facial & Option B Eye Survival**:
  - `render-creature-motion-filmstrip.mjs` renders close-ups at `lodLevel = 1` (`2x2x2` pooling).
  - Author luminous `eye_cornea` (iris + crisp catchlight) **2 voxels deep in Z** (`front + backing`, with `socketBack` strictly behind both) and **mirror eye columns radially across left/right** so `downsample(2)` produces symmetric, vivid eyes on both sides rather than one black eye and one cyan eye.
  - Keep upper lashes flush with the front eye plane (never overhanging `+1` Z over the iris) and keep bangs/foliage `>= +2` vox above brows.
  - On `0.012m` humanoid faces, keep rose lips `1` voxel tall (`y = 130`) with explicit clean skin rows (`y = 128..129`) below to prevent red chin bleed at LOD1; on `0.014m` faces, verify lip survival directly on `anatomy_closeups.png`.
- **Helical / Organic Patterns over Checkerboards**: Use continuous polar waves (`Math.sin(y * k + Math.atan2(z, x))`) for living vines, bark wraps, and cloth lacing rather than `(x + y + z) % 4` checkerboards.
- **Vertex Budget (`<= 80,000` LOD0 for Medium Humanoids)**: Trim thick 3-voxel decorative hair curtains to 2-voxel sculpted shells on `0.012m` grids to stay under budget while sharpening silhouettes.
- **Canonical Root Init**: Always call `sculptor(kernel)` before custom `partMat(...)` calls so `VoxelV3RigKernel` initializes the canonical `'root'` bone.

### 7.2 Motion, IK & `MotionStageV2` Pitfalls
1. **`motionProfile` Bypasses `options.solve`**: In `VoxelV3RigKernel.js`, passing `motionProfile` replaces `handle.animate` with `CreatureMotionDriver.update`, skipping `options.solve`. Species-specific polish for legacy clips MUST wrap `handle.animate` post-driver (updating both `joint.rotation`/`joint.position` and `joint.object3D`).
2. **`JointConstraints.js` Hidden `bend` Clamping**: Overriding `{ rx: [-0.36, 0.92] }` on `neck` or `head` still inherits default `bend = 0.36` / `0.45` (`hypot(rx, ry) <= limits.bend`), silently clamping wide pitch ranges unless `bend` is also explicitly widened.
3. **Eliminating `ShowcaseSoftIk` Binary `stanceBand` (`3.5 cm`) Pops**:
   - *Quadrupeds*: Keep grounded stance legs continuously inside `stanceBand` during `attack`/`stagger`/`backstep`, and unbend swing legs before crossing `3.5 cm`. Keep `l1 ≈ l2` with explicit `1.5-2.5` vox anatomical knee (`+Z`) / hock (`-Z`) offsets to prevent collinear IK polarity flips.
   - *Bipeds*: Compute exact analytic forward-kinematics sole height `legSoleMinYRel(pRx, hip, knee, foot)` **including parent `pelvis.rx`**, setting `pelvisDy = -(pelvisPivotY + Math.min(soleL, soleR))` and flat ankle `foot = -(pRx + hip + knee)` on `crouch`.
4. **Ungulate `graze` Ground Penetration (`ForagePose` Conflict)**:
   - `ForagePose.js` drives `['neck_0', 'neck_1', 'head']`. Always author a 2-segment neck (`neck_0`, `neck_1`) with widened `limits.bend`, and keep `torso` pitch tightly clamped (`rx` near `0`) and at `restY` (otherwise `ShowcaseAnatomicalStabilizer` straightens legs without resetting `torso.y`/`torso.rx`, plunging hooves `-23 cm` underground). Alternatively, follow `b6_p2_dapple_saddle_horse.js` (`saddle` anchor + clean grazing bow in `solve` / post-driver).
5. **Humanoid `MotionStageV2` `sleep` Contract**:
   - Name foot bones `foot_L` and `foot_R` (matching `motion_program.v2.json` `topologyScopedAliases.humanoid`, NOT `leg_L_foot`/`leg_R_foot`).
   - Declare `back` (`torso`), `seat` (`pelvis`), and `muzzle`/`snout` (`head`) in `MOTION_FIT.anchors` to prevent `MissingRequiredAnchor` static freezes.
   - Sculpt head-parented long hair (`hair_0`/`hair_1`) to hug close to the dorsal back (`z >= -10` vox at `12 mm`) and end above the lower hem; otherwise `humanoid_bed_sleep` detects head-descendant ground penetration when supine and snaps `head` + `neck_0` by `45 deg` in a single frame.

---

## 8. Domain 5: Multi-Race Wardrobe Tailoring & Bone-Local Fitter Invariants

*(Apply ONLY after cloud delivers & validates, or on approved flagship garments.)*

1. **Check `slot_mapping.json` Bindings First**: `outer_top` **forbids binding any voxel to `pelvis`** (`MOUNT_BONE_BINDING` -> `schemaFailedWearables: 1`, `0/17` admission). Bind lower waist/hem voxels (`y = 99..118`) to `spine` (`region: 'ABDOMEN'`) and omit `'pelvis'` from `requiredBones` / `'PELVIS'` from `coverageMask`.
2. **Match `HeroBody` Superellipse Cross-Sections**: `HeroBody` uses `torsoPow ≈ 2.40-2.42` and `armPow ≈ 2.25` (rounded rectangles, NOT circles `p = 2.0`). Matching superellipse cross-sections prevents diagonal scapula/pectoral clipping without inflating cardinal axes.
3. **Prevent the `fitGarmentBoneLocal` `pushX` Outward-Balloon Cascade**:
   - In `scripts/export/wardrobe/bind-fit.mjs`, even 1-4 colliding voxels trigger outward bone push (`pushX / pushZF / pushZB` up to `65 mm`).
   - Because `mapBoneCells` pushes `fx` symmetrically away from `centerM[0]`, **any `pushX > 0` on `chest`/`spine` splits the chest center seam open**, and **any medial voxel on `shoulder.L/R` or `upperArm.L/R` gets pushed inward into the ribcage**, causing runaway `60 mm` ballooning (`90-160 mm` gaps / `FITFAIL`).
   - **Four-Part Structural Cure**:
     1. Eliminate solid `shoulder.L/R` voxel bricks (bind yoke cleanly to `chest` + lateral `upperArm.L/R`, or keep `shoulder.L/R` strictly lateral `|x| >= 20`).
     2. Bind lower ribcage `y = 99..118` to `spine` so slender races (`wood_elf`, `underdark_drow`, `spine.rxScale ≈ 0.854`) taper cleanly inside hanging arms.
     3. Carve clean elliptical armholes on `chest` (`y = 119..145`) AND open the medial axilla/underarm strip on `upperArm.L/R` sleeves so sleeves never cross into the torso cylinder; add localized rear hem tail vents (`y <= 93`) for tailed races.
     4. Account for standalone NPC shoulder slope (`y ≈ 136`, deeper `coreZ`) vs `HeroBody` (`y = 141..144`) via a trimmed anterior-upper shoulder bevel and localized rear-outer elbow easing.
   - **Verified Ceiling**: Achieving `push = [0, 0, 0]`, `0` clipping, `mean 16-20 mm`, `p90 30-37 mm`, and **`12/17` runtime admission** is the exact mathematical ceiling for a single sleeved `outer_top` sculpt under `RADIAL_SCALE_MAX = 1.65` (the 5 bulky races `shield_dwarf`, `gold_dwarf`, `half_orc`, `dragonborn`, `goliath` require dedicated stout-race variants).
4. **Fast 5-Second Probe Before Full Compile**: Test `fitGarmentBoneLocal()` directly on all 17 races to print exact colliding `[bone, x, y, z]` and per-bone `push` vectors before running `compile-wardrobe-index.mjs --mode legacy` + `bake-runtime-wardrobe.mjs` + `render-garment-fit-sheet.mjs`.

---

## 9. Worktree & Commit Hygiene Checklist

- **Isolated `share` Worktrees**: If a worktree lacks `node_modules/`, temporarily symlink the main repo's gitignored `node_modules` to run Three.js / Playwright / render scripts, and **remove the symlink before exiting**.
- **Clean Generated Outputs**: `bake-runtime-wardrobe.mjs` modifies `godot/data/wardrobe_{index,runtime}_v1.json` and writes `godot/assets/wardrobe_r6/<id>.json`. Source-only subagent branches MUST revert `godot/data/` and delete temporary `godot/assets/wardrobe_r6/<id>.json` before committing; the serial integrator regenerates compiled outputs once on `main`.
- **Character & Artifact Hygiene**: Zero `' \u00b7 '` spaced middots, zero Unicode emoji, zero stray `*.uid` files, zero committed `artifacts/` or `scratch/` outputs.

---

## 10. Evolution Changelog

- **`v2.2` (`2026-12-25`, Batch L2-Wardrobe #1 `ceb85304`, Tier-S 17-Race Fit & Clearance — `4/4 PASS_VISUAL_CHECK`, `59/59` Zero-Push)**:
  - **Single-Bone `pelvis` Seam Continuity for `waist_ornament`/`belt`**: Splitting a narrow waist sash (`y = 90..105`) across `pelvis` and `spine` creates a `1-2 cm` horizontal gap on standalone NPCs even at `push = [0,0,0]`. Bind narrow waist belts solely to `pelvis` (`requiredBones: ['pelvis']`, `y <= 101`) and seat hip scabbard frogs on the rear-lateral hip (`z <= -5`, clearing hanging dwarf/halfling/gnome hands) to hit the `15/17` zero-push ceiling.
  - **Standalone NPC Anterior Forearm Sweep (`y < 107`)**: Standalone NPC forearms flex farther forward (`+Z`) below `y = 107` than `HeroBody` (`+5..+12 cm` anterior offset), causing `+40..60 mm` `forearm.L/R` `pushZF` blowouts on straight cuffs extending to `y = 95`. End `outer_top` forearm cuffs at `y = 104..112` with progressive anterior sweep easing (`npcAntSweep = tLow^2 * 1.1 + tLow * 0.9`) for `12/12` zero-push sleeved fit.
  - **Cape `shoulders_axilla` Curvature, Over-Trapezius Continuity & Vertical-Hang Anti-Pendulum Rule**: Curve upper back capelets (`y = 118..142`) conformally along `torsoBackSurfaceZ(x, y)` (pulling `collar_neck`/`shoulders_axilla` into `20-36 mm` green), route 6-connected over-trapezius straps over `ax = 8, y = 148, z = -5..+1` tapering down `ax = 5..6` into a flush sternum clasp (`z = 10`, clearing HeroBody + halfling/gnome jaw flares + overhead arm swings), and hang long cloth capes near-vertically (`z = -15..-18`, flaring only below `y = 58`) with a tightly sized center-back tail-vent keyhole (`y <= 98`, preserving `isOpenSheet`) so XPBD gravity/wind doesn't pendulum-swing cloth into thighs/shins (`16/17` static, `1/14 -> 8/16` live 10-pose motion PASS).
  - **Garment `±8%` Bounds & Collar-Ceiling Discipline**: Preserve baseline `[sizeX, sizeY, sizeZ]` within `±8%` when tightening air gaps (`check-asset-quality-regression.mjs --strict`), and cap sleeveless neck wraps at `y = 148` (below halfling/gnome jaw flares at `y = 149..150`) for `16/16` zero-push admission.

- **`v2.1` (`2026-12-25`, Batch L2-Arch #27 `ff8b3313`, crossing `108` Single-Gold `0.0625m` 5-Capital Buildings — `1.05M` `matte_voxel` -> `0`)**:
  - **Asymmetric `Math.floor()` Glazing Offset on `rear`/`left` (`sign === -1`) Faces**: Because `VoxelCraftKernel` maps voxel `i` to `[i - cx, i + 1 - cx] * VS`, omitting the `+0.5` voxel-center offset (`plane + sign * d`) makes `rear`/`left` panes at `d = -2.8` floor into the same negative integer cell as `d = -1` exterior mullions (false occlusion on `100%` of rear/left windows while front/right pass). Always place glazing at `plane + 0.5 + sign * d` (`d = -3.0`), mullions at `d = -1..0`, and luminous backing at `d = -5`.
  - **Greedy-Meshed Crossbar Pin Collar Law (`maxClothPinGapVoxels: 0.00`)**: A single-material greedy-meshed crossbar emits vertices only at its endpoints/midpoint, leaving `t = ±0.4` cloth pins `~1.0-1.41 vox` from the nearest occupancy vertex. Stamp contrasting `brass`/`forged_metal` collars directly at `t = -0.4, 0, +0.4` on every mounting bar (including forge-apron racks and porch valances), with `gy = rodY + 0.5 - (h * 0.5) / VS` and `gz = barFront + 0.5`.
  - **Undefined Palette Keys & Shutter/Apse/Turret Banner Clearance**: Audit every `P.*` reference against `buildPalette()` (missing `P.pRoofDark` silently broke dormer tiles on `la07_council_chamber`), and visually confirm in 6-view contact sheets that banners sit strictly on solid window-free corner piers or below-window masonry belts (`y <= windowBase - 12`), never draping across shutters, octagonal turret windows, or projecting rear apse lancets.

- **`v2.0` (`2026-12-25`, Batches L2-Arch #24-#26 `e21f7056` / `23472e7e` / `533219f1`, crossing `104` Single-Gold `0.0625m` 5-Capital Buildings)**:
  - **Legacy 6-Arg `g.clear()` & Un-Invoked `paint()` Closures**: Legacy `la*` scripts frequently contain 6-arg `g.clear(x0,y0,z0,x1,y1,z1)` calls (which silently ignore args 4-6 and seal doors, dormers, basins, and chimney flues solid) and helpers returning un-invoked `paint()` closures `(x,y,z) => color` (rendering slate roofs flat grey-beige). Always convert multi-voxel clears to `g.clearBox(...)` and confirm color helpers return numeric `0xRRGGBB` values.
  - **Asymmetric Wall-Clear Sign, Flower-Box Sills & Clockface Recesses**: On `rear`/`left` walls (`outDir = -1`), clear window cavities via `plane + sign * -8 .. plane + sign * 2` (never `Math.min(plane - 4, plane + outDir * 2)` which clears outside the wall); keep window flower-box foliage `<= vBottom - 1`; clear dormer cavities strictly *after* pitched roof loops; on projecting clock dials, recess dial face to `d = -1`, clear `d = 0..+5`, place inscribed crystal lens at `d = +1.5`, hands at `d = +4..+5` (`0` occluded glass).
  - **Cloth-on-Rafter Separation, Rear Banners & Free-Standing Flagstaff Pin `0.00`**: Never drape sloped `clothParts` across solid awning rafters (author sloped striped awnings as semantic `tile` courses over rafters and reserve `clothParts` with `kind: 'awning'` for unobstructed vertical eave valances `>= 2.8m` headroom); pass explicit signed `outDir` (`+1`/`-1`) on rear banners (never test `bz > 0`); anchor NE/turret flagstaff pennants (`pin: 'left'`, `kind: 'bunting'`) at `poleX + 1.5` for exact `maxClothPinGapVoxels: 0.00`.
  - **Curved Dome Apex Ground-Connectivity & Medium-Building Quantization**: Thicken the top 4 courses of curved octagonal/conical cupola domes (`dy >= domeRise - 4 || dist >= r - 3.0`) so `pruneFloatingVoxels({ policy: 'ground' })` never severs rooftop spires/finials. On medium `100k-175k` buildings, avoid coarse `stepU = 6, stepV = 4` painter quantization (which drops LOD0 retention below `85%`); use `stepU = 1, stepV = 1` (quantizing thickness axis `z & ~3`) or `step = 2`.
  - **Canonical Kinetic Modes, Shader vs. Material Separation & `await evaluateAssetQaParity`**: Replace legacy `mode: 'hinge'` with valid `SurfaceSpec` modes (`'oscillate'`, `'wind'`, `'rotate'`, `'clock'`, `'gear'`, `'actuator'`, omitting `amplitude` on `'rotate'`); keep `paint(style, hex)` shader brushes (`ashlar`/`plaster`/`timber`/`fur`/`silk`/`metal`/`leather`/`tile`/`glaze`) strictly distinct from semantic voxel tags (`MAT_STONE`, `MAT_SOIL`, `MAT_FOLIAGE`, `MAT_SNOW`, etc.); always `await evaluateAssetQaParity(...)` since it is `async`.

- **`v1.9` (`2026-12-25`, Batch L2-Arch #23 `f174d15a`, Top-4 Capital Street Buildings = 23 Live Placements)**:
  - **Cloth Sanitizer `kind` & `pin: 'left'` Flagpole Formula**: Always tag vertical porch valances with `kind: 'awning'` and free-standing clothesline/flagpole cloths with `kind: 'bunting'` so `clothPlacementSanitizer.js` does not reclassify them as wall banners and shift them off openings (`shiftedOffOpening: 0`). For `pin: 'left'` pennants at `rotation: [0, rotY, 0]`, offset the center by `+(w / 2) * (cos(rotY), 0, -sin(rotY))` from the `2x2` pole center and stamp brass halyard rings along the vertical pin line.
  - **Semantic Roof Loops & Post-Sculpt `measureOccupied(g)`**: Replace legacy `lockRoof()` (which omits semantic material keys and overwrites attic windows) with explicit semantic pitched roof loops (`tile`/`ashlar`/`timber`) carving attic gable windows *after* roof assembly; always compute `occ = measureOccupied(g)` strictly after asymmetric chimneys/porches/cranes are stamped so glass/cloth coordinates match `finish()` to `0.00 vox`.

- **`v1.8` (`2026-12-25`, Batches L2-Arch #19-#22, completing **`88/88` 5-Capital Hero Landmarks** on `main`)**:
  - **Milestone**: Completed **`24/24` (`100%`) `grand_capital_core_plazas`** across Dawncrest, Whitebirch, Ironvein, and Frostgate -> **`88/88` flagship capital landmarks** (`20/20` Megacity + `20/20` Civic + `24/24` Freeport + `24/24` 4-Capitals) unified at single-gold `0.0625m` with `0` `matte_voxel`, `0` occluded glass, `0` floating cloth, `0` static water, and full 10-field `frontageSpec`.
  - **Architecture & Integration Invariants (`L2-Arch #19-#22`)**:
    1. **Banner Rod-to-Top-Edge & Pier Clearance Formula**: Compute banner vertical center strictly as `gy = rodY - banH * 0.5` directly from the iron crossbar `rodY` + brass collar coordinates (`t = -0.4, 0, +0.4`), mount vertical banners flush against solid stepped piers (`d = 4..5`), bounded strictly above 2F balcony rails (`y > railTop`) and strictly below upper wall lanterns (`rodY <= lanternBottom - 4`) with `banW <= pierWidth` (`0` shifts, `0.00 vox` pin gap).
    2. **Dormer, Clerestory & Interior Stair Glazing Clearance**: Dormers stamped after `semanticLockRoof` inherit solid roof-slope voxels unless `clearBox` extends `>= 2` vox past the dormer rear wall; keep projecting horizontal belt courses strictly between window tiers, clear window apertures `>= 3` vox proud of outer wall faces, and inset interior staircases `>= 2-3` vox behind recessed window cavities (`0/54` occluded glass).
    3. **Multi-Storage-Port Union Sum Law & Open-Bridge Watertightness**: `AtomicSpec.js` sums `slots` across ALL `kind: 'storage'` ports and demands exact equality with `furnishingMeta.storageProfile.slots` — when forming `la* + p4s2/p4b` socket unions, update `storageProfile.slots` to the exact sum (e.g., `20+12=32`). Never copy a legacy `p4s2` closed-tank `fluidContainers` entry onto an open-underside arched bridge (`export-assets.mjs` validates 3D BFS watertightness).
    4. **Quantized Surface Craft on `1.25x` Tiled & `>300k` Industrial Complexes + Multi-Tile `inspectGrid` Offset Law**: Pair broad orthogonal ashlar (`courseH: 18, blockW: 36`) / 2x2x2-quantized trim with separable compact `VoxelCraftGrid` kinetic waterwheels to stay cleanly `<= 335k` LOD0 and `<= 5 MB` Atlas GLB. Whenever a multi-tile building (`2x2` tiled grids like `la05_twin_arch_rivergate.js`) calls `ctx.inspectGrid()`, **ALWAYS pass the 3rd voxel-offset argument `[t.ox, t.oy, t.oz]`** — omitting it causes `mergeCapturedGrids()` to stack all tiles on `[0, 0, 0]` and slice the exported GLB in half!
    5. **Catalog Pool Bounds Sync Law**: Whenever deep-polished assets alter `boundsM` in `godot/data/full_catalog_registry.json`, ALWAYS run `node scripts/export/export-world-pool.mjs` to synchronize `godot/data/world_asset_pool_v1.json` (checked strictly by Rust `round6_world_assets::real_world_tag_prefill_routes_agree_with_the_bake_registry`).

- **`v1.7` (`2026-12-25`, Batches L2-Arch #11-#18 + L2-Creatures #4-#5 + `export-assets.mjs@25f79d09`, merged on `main`)**:
  - **Milestone**: Completed **`24/24` (`100%`) `grand_freeport_landmarks` -> `64/64` Greyharbor flagship buildings** plus the first **`8/24` 4-Capital hero landmarks** (Dawncrest, Whitebirch, Ironvein, Frostgate), **`15` Tier-S zero-pop creatures** (`+6`: Harpy, Vampire, Griffin, Domestic Cat, Domestic Dog, Wild Boar — `100%` ALL-GREEN actions, `0` pops, `0` anatomy flags, `0` `matte_voxel`), and fixed the monumental Group LOD1 scale-shrink exporter defect (`25f79d09`, verified visually on Greyharbor `Cam 01` & `Cam 08`).
  - **Exporter & Capital Hydration (`export-assets.mjs@25f79d09`)**:
    1. **Preserve Physical LOD0 Meter Bounds on Multi-Part Group LOD1/LOD2 Fallback**: Never alter `VoxelCraftKernel.js`'s `<= 0.25m` voxel clamp (locked by `tests/turn22-cx-w.test.js`). Instead, `preserveInstancedGroupLodScale()` in `scripts/export/export-assets.mjs` rescales any LOD1/LOD2 sub-mesh AABB back onto its exact `LOD0` physical meter bounds so monumental multi-part buildings (`mc01`, `mc17`, `mc18`) stay `<= 5 MB` with zero floating upper towers or shrunken turrets.
  - **Architecture (`L2-Arch #11-#18`)**:
    1. **Zero-Occlusion Glazing (Mullion Separation, Arched `springY`, & Circular Clockfaces)**: Stamp exterior mullions flush at the outer wall face, clear the full recess `>= 2` vox past the inner wall face, seat rectangular `glassPanes` at `d = -3.0..-3.6` strictly below `springY - 1` on arched windows, and size circular-dial `glassPanes` to the inscribed square (`~1.25 * cr * VS`, lens at `d = +0.8`, separable rotating clock hands at `d = +2.5`).
    2. **Zero-Floating / 100%-Kept Cloth Banners**: Stamp horizontal iron rods FIRST and contrasting `brass` suspension collars LAST at exact pin coordinates (`t = -0.4, 0, +0.4`), anchor vertical banners onto solid masonry piers/turrets (never thin terrace poles or open-colonnade air), and ALWAYS emit explicit `rotation: [0, rotY, 0]` (`0`, `PI`, `±PI/2`) on 4-face pavilions (`droppedBlocked: 0`, `floatingClothCount: 0`).
    3. **Silent `pruneFloatingVoxels` Disconnection on Clerestory/Monitor Roofs**: Extend pier/column tops `>= 2-3` voxels into overhanging pitched monitor or cupola roof slabs so `pruneFloatingVoxels({ policy: 'ground' })` never deletes the roof cap beneath rooftop kinetic vanes.
    4. **`col === 0` Clear Rule, `AtomicSpec.storageProfile` Parity, & `310k+` Multi-Material Budget**: Route `col === 0` in wall/frame helpers to `g.clearBox(...)` (never `box(..., 0)` black plugs) and replace 6-arg `g.clear(...)` with `g.clearBox(...)`; only declare `furnishingMeta.storageProfile` when `atomicSpec.ports` has matching `kind: 'storage'` slots; on `310k+` landmarks migrating to `9-10` semantic materials, use calm `16x32` block-course ashlar (no 1-vox mortar grooves) and `step = 12` balusters to stay cleanly `<= 335k` LOD0; apply slope-ready `yShift` to `handle.object3D.buffers` (never `handle.buffers`) and center kinetic pivots with `(pivotGX - occ.cx) * VS`.
  - **Creatures (`L2-Creatures #4-#5`: Harpy, Vampire, Griffin, Cat, Dog, Wild Boar)**:
    1. **V2 `death_terminal` Lateral Roll Rescue Pop Fix**: Tuck lateral ears and tusks inside the muscular `torso` shoulder-shield width on heavy quadrupeds (`fam_boar_wild`) so the `torso` contacts `y = 0` first during lateral death roll (eliminates `20.4 cm` head-rescue pops).
    2. **Carnivore `mismatch = 0` + `v3-measure` + `turn17-motion` Triple Parity**: Set `h.special = 'prowl'` and omit `'graze'` from `AVAILABLE_ACTIONS`, while keeping `'graze'` fallback in `h.clips` (so `v3-measure` reports `rig.errors = []`) and preserving `restPos.root` + `params.alertYaw` (for `turn17-motion` sound-response tests).

- **`v1.6` (`2026-12-25`, Batches L2-Arch #4-#10 + L2-HeroChar #1-#4 + L2-Creatures #1-#2, merged on `main`)**:
  - **Milestone**: Completed **`20/20` `megacity_pilot_kit`** + **`20/20` `la02/la04` flagship civic landmarks** (`40/40` buildings, **`8.5M+` `matte_voxel` -> `0`**, `100%` strict GLB bake & `frontageSpec` complete), **`17/17` (`100%`) standalone playable/NPC races** (`0` `matte_voxel`, `100%` LOD0/LOD1 symmetric Option B eyes, **`+16` net four-layer / `+13` net runtime wardrobe compatibility gains**, `0` regressions), and **6 flagship creatures** (`deer`, `donkey`, `cattle`, `dryad_elite`, `wind_sprite`, `bear_mossback_wild` — **`0` `popActions`**, `0` anatomy flags, `0` `matte_voxel`).
  - **Architecture (`L2-Arch #4-#10`)**:
    1. **`la* + p3b/r18` Unified Single-Gold Delegation**: In `buildings_civic/index.js` (`isDualVariantLaPrimary = true`), default runtime + strict GLB bake + regression probe invoke `la02/la04_*`, while `{ layout }` invokes `p3b_*/r18_*`. Always upgrade `la*` in-place and delegate `p3b/r18` cleanly to it, exporting the union `[...PRIMARY_SOCKETS, ...LEGACY_V1_SOCKETS]` so both `atomicSpec.ports` and baseline `interactionSocketIds` pass simultaneously.
    2. **Zero Hidden `matte_voxel` & Kinetic Submesh Hygiene**: Wrap `wallFrame` (`semanticWallFrame`), `lockRoof` (`semanticLockRoof`), and pass the 5th canonical key to `strand()`; normalize `(x0..x1, y0..y1, z0..z1)` and route `color === 0` to `clearBox()` (preventing `VoxelCraftGrid.box(..., 0)` solid-black window plugs). Build separable kinetic submeshes in compact `VoxelCraftGrid`s using ONLY canonical keys (`forged_metal`/`brass`/`timber`/`silk`/`emissive_lamp`), attach as pure-data named child groups (`zero three imports`), and **omit `amplitude`** on continuous `'rotate'` parts (`SurfaceSpec` flags `amplitude >= Math.PI`).
    3. **Zero-Occlusion Glazing, Post-Carve `measureOccupiedCenter`, & Dome LOD0 Budget**: Separate mullions (`d = -1..0`), `glassPanes` (`d = -2.5..-3`), and warm interior `emissive_lamp` (`d = -5`); run `measureOccupiedCenter(g)` strictly *after* all carvings/hoods/dormers so `glassPanes`, `clothParts`, and kinetic pivots match `finish()` to `0.0000m`; on curved octagonal domes, use solid `'tile'` with contrasting `'forged_metal'` ribs + `'brass'` bands and `courseH: 6..10, blockW: 14..22` orthogonal masonry to balance `>= 85%` retention against the `<= 335k` LOD0 ceiling; preserve slope-ready `GRADE = 14` plinths under `8%` bounds drift; keep all drydocks, sluice vaults, and fountain basins `100%` dry closed-shell (`0` water voxels, co-exported `fluidContainers` + `fluidSources`).
  - **Standalone Playable & Capital NPC Races (`L2-HeroChar #1-#4`)**:
    1. **Complete `downsample(2)` Eye & Lip Parity Law**: `downsample(2)` picks `(odd_x, even_y, even_z)` in every `2x2x2` bin. Set `extraHalfXM` / `extraHalfZM` so BOTH **`cx` AND `corneaZ` are EVEN** (`fz = corneaZ + 1` ODD — eliminates vanished blind-square LOD1 eyes on Goliath/Dwarf/Myconid!), mirror columns radially (`gx = ±5` sclera, `gx = ±3` innerIris) with 2-vox luminous backing at `corneaZ - 1` guarded by `matId === eye_cornea` (`0` blink leaks), place subtle lips on **ODD** `mouthY` (`0` chin bleed), and place small-race brow crowns on even `yTop + 3` (`0` vanished gnome brows).
    2. **Canonical Semantic Material Remap & `extractAasimar` Guard**: Remap legacy `HEAD_MATERIAL_KEYS` slots `1..12` in-place inside `sculptSpeciesParts()` while preserving exact 1-based slots `30/31/32` (`eye_cornea`/`eyelid_skin`/`skin_living`) and registering domain keys (`stone`/`ashlar`/`ice`/`glaze`/`foliage`/`timber`) in slots `13..20`; on `race_dawn_aasimar.js`, keep `extractAasimar`'s 198-cell halo untouched on `!showHat` (`hat_off`/`base_body`) while canonicalizing `100%` on showcase (`showHat === true`).
    3. **Species Silhouette & Wardrobe-Safe Envelope Gains (`+16` Pairs, `0` Regressions)**: Remove mismatched human hair wigs (`hairstyleId: ''`) on Dragonborn, Goliath, and Myconid; harmonize hardcoded warm-orange `HeadModule` lips/blush on cool fantasy skins and recolor exposed brown inner boot vamps; gate shoulder saddle-fills and custom head/ear/horn overrides to `!isBaseBody` (trim-only shoulders on `base_body`), route proximal tails through the centered low rear tail-vent corridor (`y < 0.85m`, `x ≈ 0` for `t < 0.35`), and keep mushroom cap margins `rimBotM >= 0`.
  - **Creatures & Motion (`L2-Creatures #1-#3`: Deer, Donkey, Cattle, Dryad Elite, Wind Sprite, Mossback Bear, Woolly Mammoth, Darkmagnet Armor-Rhino, Pack Wolf — 100% ALL-GREEN, 0 Pops, `0.0000m` Grounding)**:
    1. **Hoof, Pillar Feet, `loftSocketPlug`, & Declared Key Guards**: Never rely on `colors.hoofDark` (undefined on donkey/cattle silently skipped `y = 0..hoofHeight-1`); guard custom `loft` helpers with `typeof defaultMat === 'string' ? defaultMat : 'fur'` against `loftSocketPlug` forwarding an options object as 5th arg; use canonical `'scale'` / `'ashlar'` (NOT `'hoof'` or `'horn'`) for keratin hooves, horns, claws, toenails, and tusks; sculpt genuine wide 3/4-toenail pachyderm pillar feet (`distalFootWidthRatio >= 1.11`, eliminating `pachyderm_toothpick_feet`) and flush 2-vox soles (`y = 0..1`).
    2. **Zero-Pop Motion Across 4 Clades (`3-Mode handle.motionState` + Quadruped `bendSign`)**: Always drive quadruped leg flexion with explicit per-pair `bendSign` (`FL/FR: +1`, `BL/BR: -1`, matching `ShowcaseAnatomicalStabilizer`) and use the 3-mode `handle.motionState` getter bridge (`'pass'` on `idle`/`graze`, `'verified'` exact sagittal FK on `prowl`/`backstep`, `'null'` on braced combat clips) to eliminate `ShowcaseSoftIk` snaps (`minPawY = 0.0000m`). Route quadruped rotary gallop from `root -> torso`; curl mammoth rest trunks above belly keel (`y >= 38`), keep dryad dorsal hair `z >= -10` / waist sash `y >= 68, z >= -26`, and sculpt deep grizzly briskets (`bellyKeelRestYM ~ 0.27m`) to eliminate V2 `sleep` snaps; override `h.special = 'prowl'` on carnivores (`0` herbivore mismatch), keep cross-clade `attack` vectors distinct (`cos < 0.90`), emit strictly cardinal `eyeSockets[].facing` (`[0,0,1]` or `[±1,0,0]`, never oblique!), keep brow shelves flush (`z <= EYE_Z+1`), and quantize `paint()` coords (`x & ~1, y & ~3, z & ~1`) to stay `<= 80k` verts & `<= 32-36` drawCalls (`0 P0, 0 P1` in `v3-measure`).
- **`v1.5` (`2026-12-25`, Batch L2-Arch #3 `96765849`, Neon High)**:
  - Elevated `mc01/05/17/18` (`+2%..+37.8%` verts, `657k -> 0` `matte_voxel`, `4/4` strict bake & quality regression PASS; cumulative `12` flagship Greyharbor buildings now upgraded with `1.88M+` untagged `matte_voxel` verts eliminated!).
  - Added 4 skyline/waterfront architectural invariants: (1) inset instanced curtain-wall hoarding `>= 16` vox from bastion joins and keep inside stone parapet envelope (`z = 10..13`) so overlapping corner bastions never get side-window clipping; (2) author `factor = 3` spire cones `r >= 3.4` + brass collars `r >= 4.0` + `3x3->2x2` finial shafts and astrolabe medallions with `3`-vox bezels / `2`-vox hands / `3x3` cardinal markers so exact peak height (`44.0m`) and dials survive `factor = 3` downsampling; (3) replace flat horizontal `wetBase` waterlines with sin/cos-modulated undulating damp/algae/barnacle tidal bands (`+/-3` vox); (4) tune orthogonal `plane: 'xy'|'zy'|'xz'` masonry pitch by downsample factor (`courseH: 6, blockW: 14..16` for `factor = 3`; `courseH: 12, blockW: 28` for `factor = 4` citadels; `blockW: 10, blockD: 7` for full-res `xz` bridge decks).
- **`v1.4` (`2026-12-25`, Batch L2-Arch #2 `03aebf09`, Neon High)**:
  - Proved `Gemini Neon (High)` matches Tier-S architectural craft once Skill 24 rules are encoded (`mc14/15/16/07`, `+8.9%..+34.5%` verts, `0` `matte_voxel` across `828k` previously untagged vertices, `4/4` strict GLB bake & quality regression PASS).
  - Added 4 monumental/factor-4 downsample architectural invariants: (1) under `factor = 4` downsampling on circular drums (`mc16`), separate recessed `emissive_rune` backing from exterior dark iron mullions by a `>= 4`-vox empty air reveal and scale `emissiveMin = factor >= 4 ? 4 : 2` to prevent polar-angle asymmetry; (2) keep pitched pediment roof tiles strictly behind `tympanumBackZ` so sculpted tympanum reliefs never get buried; (3) anchor hipped roof ridge finials strictly inside `[z0 + halfSpanX + 6, z1 - halfSpanX - 6]` seated `1-2` vox into `plate + rise`, and author `factor = 4` summit spires with `r >= 3.2` so nominal peak height survives `minFill = 16`; (4) balance orthogonal `paint()` `courseH: 8, blockW: 18..20` on massive `~310k` structures to stay under `335k` warn while using `variance: 0.075..0.095` on medium/paving surfaces for tonal richness.
- **`v1.3` (`2026-12-25`, Batch L2-Arch `71eac410`)**:
  - Encoded Tier-S architectural craft invariants proven across `mc08`, `mc11`, `mc12`, `mc13` (`+22%..+37%` verts, `+20%..+40%` colors, `0` `matte_voxel`, `4/4` strict GLB bake & quality regression PASS): fixed `_pbDownsampleGridSmart` (`src.materialKeys` cloning + 1-based `emissiveCount >= 2` voting preserving mullions); locked `frontageSpec` sidecar export pattern outside `AtomicSpec.js`'s 3-key whitelist; enforced carving window apertures after outer timber frames, aligning arcade bays directly onto portal sockets, measuring `awningClearanceM` from plinth floor, `4.0m` retaining-wall sub-buttress + drainage scupper damp/moss weathering, and separating orthogonal `plane: 'xy'|'zy'|'xz'` painters.
- **`v1.2` (`2026-12-25`, Batch L2-Tex `f5dbf7bf`)**:
  - Added 3 micro-voxel surface/wall/geology texture kit craft invariants proven across `16/16` `320x320` facade & geology kits (`facade_binding.v1.json`): (1) apply half-course toroidal phase shifting (`sz = mod(z + courseH/2, 80)`, `sx = mod(x + blockW/2, 80)`) so `x=0`/`x=79` and `z=0`/`z=79` land symmetrically inside interior stone/brick/plank faces instead of recessed mortar edges; (2) decouple quantized integer voxel `topY` (`<= 2` vox step) from continuous sub-voxel `heightDeltaMm` (`-80..+75mm`) to satisfy strict wrap validation while baking deep sculpted barrel tiles, rusticated pillows, and weep-slots into `320x320` Normal/ORMH maps; (3) never drive geological strata or basalt columns with a single synchronized `sin()` wave (use independent stepped block-offset hashes + Voronoi rock cleavage, rigid prismatic basalt columns, connected diagonal half-timber braces, and split dry/wet lit preview verification).
- **`v1.1` (`2026-12-25`, Batch L1 `3dffc872`)**:
  - Encoded all 4 non-cloud `matte_voxel` root causes uncovered across 83 legacy flora/biome/rural blockers: (1) undeclared alias-less keys (`sand_dune`, `soil_loam`, `crop_grain`, `fungus*`, `bamboo`, `rope*`, `foliage_reed`, `metal_voxel`, `sandstone`, `crystal`, `coral`, `bone`) mapped strictly to canonical keys in `semantic_material_table.json`; (2) raw integer slot IDs (`g.set(..., 2|3|4)`) bypass semantic key registration and leave slot 1 as `matte_voxel` — always pass explicit string keys; (3) guard shared `finish*` helpers with explicit target-ID `Set`s when a module mixes flora with props; (4) check for secondary in-file override wrappers (`buildW02*`/`buildW04*`) calling `finish()` directly.
  - Clarified Round 6 dry-port contract: never strip legitimate dry `fluidContainers` (`closedShell: true, initialMass: 0, strippedStaticWaterVoxels: 0`) or `biome_wonder` XPBD wind-sail `clothParts`; remove legacy flat `waterFeatures` sheets in favor of native dry `fluidContainers`.
- **`v1.0` (`2026-12-25`, baseline `553cb95c`)**:
  - Initialized from the 4-Model Local Deep-Polish Benchmark (`Pilot A` Neon XHigh `b8dba0ec` winner, `Pilot B` Neon High, `Pilot C` Helium XHigh, `Pilot D` Helium High) across `cfam_horse_saddle_domestic`, `cfam_dryad_base`, and `c11_wda_hum_linen_farmer_tunic`, plus Wave 5 Visual Parity contracts (`ASTRA_POST_M4_VISUAL_PARITY_PLAN.md`, `V5-02` `surface_binding.v2.json`).
  - Locked Tiered Model Routing Matrix (`Neon XHigh` flagship/hard-math, `Neon High` mainstream building/texture/engine workhorse, `Helium High` mechanical `matte_voxel` & triage, `Hydrogen` banned).
  - Encoded first-generation wardrobe `pushX` anti-balloon rules (`12/17` ceiling), `matte_voxel` wrapper rules, LOD1 eye/lip survival rules, `ShowcaseSoftIk` analytic FK `pelvisDy`, `JointConstraints.bend` clamp, and `MotionStageV2` humanoid `foot_L/R` + dorsal-hair sleep fixes.
