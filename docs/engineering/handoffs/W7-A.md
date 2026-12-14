# W7-A Handoff: Route C Hybrid Rendering Core Modules

- **Work Package**: `W7-A` (Wave 7, Track A, Route C Hybrid Rendering Core Modules)
- **Contract Version**: `1` (Verified untouched against `src/contracts/contract-lock.json`)
- **Exclusive Ownership Scope**: `src/engine/hybrid/**`, `tests/wp/W7-A/**`, `docs/engineering/handoffs/W7-A.md`

---

## 1. Deliverables

| File | Purpose |
|---|---|
| `src/engine/hybrid/RenderDomainPolicy.js` | Defines `RENDER_DOMAINS` (`VOXEL_STRUCTURE`, `FLUID_WATER`, `ATMOSPHERE_FOG`, `SOFT_CLOTH`, `FACIAL_EXPRESSION`, `SPELL_VFX`), per-domain budgets/material/geometry whitelists (`RENDER_DOMAIN_POLICIES`), `tagRenderDomain(object3D, domain)`, `validateMeshByRenderDomain(object3D, domain, opts)`, `disposeRenderDomainObject()`, and `createDisposalRegistry()`. Enforces strict `validateNoSmoothPrimitives` on `VOXEL_STRUCTURE`, rejects unknown domains, forbids CSS blur, and tracks GPU disposal. |
| `src/engine/hybrid/FacialExpressionLayer3D.js` | 17-race facial anchor profile table (`RACE_FACIAL_PROFILES`) plus explicit alias coverage for all 53 `CANONICAL_RACE_MORPHS` race/subrace keys with `'human'` fallback (`resolveRaceFacialProfile`). `FacialExpressionRig` builds lightweight layered eyes/irises/catchlights/eyelids/brows/mouth (~28 triangles, tagged `FACIAL_EXPRESSION`), supports 8 expression states (`neutral`, `happy`, `angry`, `surprised`, `focused`, `tired`, `talking`, `injured`) + Round C6 `expressionBlendTags` & `expressionSlotMask`, stochastic blinking, clamped gaze offsets (`setGazeTarget`), distance LOD culling, and idempotent `dispose()`. |
| `src/engine/hybrid/SoftClothAttachment3D.js` | Constrained Verlet/spring ribbon grid solver (`SoftClothSim` + `createSoftClothAttachment` + `createSoftClothAttachmentsForEntry`) directly ingesting Round C6 `hybridRenderHints` (`softClothZones`, `anchorSockets`, `materialFinish`, dual dye colors) and flat specs. Features pinned top row(s), distance/shear/bend relaxation, wind + character sprint/turn drag, body capsule anti-clipping push-out, max-stretch clamp & dt spike substepping (0 NaN/Inf), 3-tier LOD (`HIGH` full Verlet, `MEDIUM` 2-row simplified, `LOW` rigid pendulum sway), tagged `SOFT_CLOTH`, and idempotent `dispose()`. |
| `src/engine/hybrid/WaterFlowAndCascadeUpgrade.js` | `createFlowWaterMaterial(options)`, `createProceduralFlowMapTexture(options)`, and `createCascadeRibbonMesh(options)` tagged `FLUID_WATER`. Implements Vlachos dual-phase UV Flow Map scrolling, Beer-Lambert depth absorption & shallow bed refraction blend, turbulence-modulated shore foam, clamped Fresnel sky reflection, directional specular sparkle, and curved parabolic waterfall ribbon + procedural radial splash mist sprites. Honors `ShaderQuality` tiers (`LOW`/`MEDIUM`/`HIGH`) with frozen compile-time `#ifdef` defines and WP-01-03 anti-whiteout ceilings. |
| `src/engine/hybrid/HeightFogAndAtmosphereUpgrade.js` | `HeightFogAtmosphereController` + `HEIGHT_FOG_GLSL_CHUNK` + `evaluateAnalyticHeightFog()`. Implements 3-tier analytic height fog uniforms (ground mist, valley band shelf, distant horizon aerial + Mie sun scatter), tier-gated volumetric sun-shaft cones (`0`/`3`/`6`), and GPU-wrapped instanced weather particle field (`rain`, `snow`, `ember_ash`, `pollen`, `autumn_leaves`, `none`; `160`/`420`/`900` instances across `LOW`/`MEDIUM`/`HIGH`), tagged `ATMOSPHERE_FOG`, zero CSS blur, deterministic `update()`, and idempotent `dispose()`. |
| `src/engine/hybrid/index.js` | Clean barrel export of all W7-A hybrid rendering APIs. |
| `tests/wp/W7-A/route-c-hybrid-rendering.test.js` | Automated `node:test` verification suite covering domain policy enforcement, 17-race + 53-subrace expressions, 120-frame cloth stability & real Round C6 pack ingestion, water/cascade tiers, height fog & GPU weather, and text hygiene. |

Untouched read-only files verified: `src/contracts/**`, `src/main.js`, `src/input/**`, `src/controllers/**`, `src/ui/**`, `src/content/**`, `src/world/HeroicMiniatureSculptor3D.js`, `src/systems/WardrobeFashionAndDyeSystem3D.js`, `src/engine/SceneRenderer3D.js`, `src/engine/AtmosphereAndWeather3D.js`.

---

## 2. Exact Integration Hooks for Wave 7 Integrator (`I7`)

### Hook 1: `src/world/HeroicMiniatureSculptor3D.js` (Facial Expression Layer & Soft Cloth Rig Attachment)

1. **Import** at top of `src/world/HeroicMiniatureSculptor3D.js`:
   ```js
   import {
     createFacialExpressionRig,
     createSoftClothAttachment,
     RENDER_DOMAINS,
     tagRenderDomain,
   } from '../engine/hybrid/index.js';
   ```
2. **Attach `FacialExpressionRig` to `headPivot`** (anchor: immediately after `headPivot.add(headMesh)` at `src/world/HeroicMiniatureSculptor3D.js:9248-9249`):
   - `FacialExpressionLayer3D` coordinates are pre-calibrated to `sculptHeroicHead` (`vs = 0.036m`, `cx = 16`, `cy = 6`, `cz = 15`, eyes at `y = 0.198m`, brows at `y = 0.270m`, mouth at `y = 0.090m`, front face plane `z = 0.220m` or extended for snouts).
   - Instantiate and attach:
     ```js
     const facialRig = createFacialExpressionRig({
       raceId: raceKey,
       subraceId: subraceKey,
       irisHex: morph?.eyeHex ?? preset.eyes,
       skinHex: morph?.skinHex ?? preset.skin,
       hairHex: morph?.hairHex ?? preset.hair,
       lodHideDistanceM: 18.0,
     });
     facialRig.attachToHead(headPivot);
     ```
   - Store `facialRig` on `rig.facialRig` and expose it on `root.facialRig`.
   - When `v19` custom face heads are swapped into `rig.headPivot` (`lines 13320-13334`, `13760-13794`), keep `rig.facialRig.root` mounted on `rig.headPivot` (or update `expressionSlotMask` from equipped `face_accessory`).
3. **Update facial expressions and soft cloth per frame** (anchor: `updateHeroicMiniatureAnimation` around `lines 10265-10321`):
   - Inside the `capePivot` block (`line 10265`), if `rig.softClothAttachments?.length > 0`, step each attachment with `(dt, { windVec, characterVelocity, angularVelocityY, cameraDistanceM })` and leave rigid `capePivot.rotation` neutral so the Verlet ribbon drives drape directly (avoid double-swinging).
   - Call `rig.facialRig?.update(dt, { cameraDistanceM })` and drive `rig.facialRig?.setExpression(...)` from actor combat/dialogue/HP state (`hpRatio < 0.3 -> 'injured'`, active dialogue -> `'talking'`, combat target -> `'angry'` / `'focused'`).
4. **Teardown**: Call `rig.facialRig?.dispose()` and `att.dispose()` for each item in `rig.softClothAttachments` when disposing an actor rig.

---

### Hook 2: `src/systems/WardrobeFashionAndDyeSystem3D.js` (Round C6 `hybridRenderHints` Soft Cloth & Expression Slot Masking)

1. **Import**:
   ```js
   import {
     createSoftClothAttachmentsForEntry,
     createSoftClothAttachment,
   } from '../engine/hybrid/index.js';
   ```
2. **Consume Round C6 `hybridRenderHints` on garment equip** (anchor: cloak attachment path around `src/systems/WardrobeFashionAndDyeSystem3D.js:1657-1775` and `cloak_backpiece` / `headwear_hat` / `face_accessory` equip dispatch):
   - When an equipped garment descriptor carries `entry.hybridRenderHints`:
     - If `entry.hybridRenderHints.softClothZones?.length > 0`, instantiate dynamic ribbons via:
       ```js
       const softAttachments = createSoftClothAttachmentsForEntry(entry, {
         colorPrimary: resolvedPrimaryHex,
         colorSecondary: resolvedSecondaryHex,
       });
       ```
     - Mount each attachment's `.mesh` onto the rig pivot matching `att.anchorBone`:
       - `'cape.root'` / `'spine'` / `'chest'` -> `rig.capePivot` (created via `ensureRigCapePivotV19(rig)` at `HeroicMiniatureSculptor3D.js:13156`)
       - `'head'` / `'neck'` -> `rig.headPivot`
       - `'pelvis'` -> `rig.torsoMesh` (at local hip anchor `y = 0`)
     - Store active attachments on `rig.softClothAttachments` and dispose previous slot attachments on unequip/swap.
   - When `entry.hybridRenderHints.expressionSlotMask` is present (e.g. `c6_rc_mask_half_carved_wood` masking `['mouth']`, `c6_rc_mask_ironmesh_guard` masking `['brow', 'eyelid']`), forward it to `rig.facialRig?.setExpressionSlotMask(entry.hybridRenderHints.expressionSlotMask)`. Reset to `['brow', 'eyelid', 'mouth']` when unequipped.
3. **Dual-channel dye live re-tint**: On dye change in wardrobe preview/runtime, call `att.setColors(primaryHex, secondaryHex)` to update ribbon vertex colors without rebuilding geometry.

---

### Hook 3: `src/engine/SceneRenderer3D.js` (Flow-Map Water, Cascade Ribbons & Shared Height Fog Uniforms)

1. **Import**:
   ```js
   import {
     createFlowWaterMaterial,
     createCascadeRibbonMesh,
     HEIGHT_FOG_GLSL_CHUNK,
     RENDER_DOMAINS,
     validateMeshByRenderDomain,
   } from './hybrid/index.js';
   ```
2. **Flow-Map water & cascades**:
   - Where `SceneRenderer3D` / `MicroVoxelDioramaBuilder` binds river/lake water materials (`WaterShaderFactory.js`), instantiate per-water-body `createFlowWaterMaterial({ tier: shaderTier, waterPreset, flowDir })` and mount waterfall cliffs with `createCascadeRibbonMesh({ tier: shaderTier, widthM, heightM })`.
   - Maintain a lightweight array `this._routeCWaterMaterials` and `this._routeCCascades` on `SceneRenderer3D`.
3. **Per-frame update** (anchor: `SceneRenderer3D.update(dt)` around `src/engine/SceneRenderer3D.js:8328-8405` and fog sync at `lines 8544-8573`):
   - Advance every active flow water material & cascade ribbon with shared wind and sun direction:
     ```js
     for (const mat of this._routeCWaterMaterials) {
       mat.update(worldDt, this._elapsedSec, windVec, sunDir);
     }
     for (const cascade of this._routeCCascades) {
       cascade.update(worldDt, this._elapsedSec, windVec, sunDir);
     }
     ```
   - Optionally inject `HEIGHT_FOG_GLSL_CHUNK` and bind `heightFogController.getFogUniforms()` into terrain/world PBR `onBeforeCompile` shader uniforms so distant hills, valley shelves, and water share one analytic 3-tier height fog curve.
4. **Quality tier switch & disposal**: On tier switch (`LOW` / `MEDIUM` / `HIGH`), recreate tiered water/cascade materials between frames (outside `shaderSystem.beginFrame()`..`endFrame()`) and call `.dispose()` on superseded instances.

---

### Hook 4: `src/engine/AtmosphereAndWeather3D.js` (3-Tier Height Fog, Sun Shafts & Instanced GPU Weather Field)

1. **Import**:
   ```js
   import {
     HeightFogAtmosphereController,
     WEATHER_PARTICLE_MODES,
   } from './hybrid/index.js';
   ```
2. **Instantiate controller** (anchor: `AtmosphereAndWeather3D` constructor around `src/engine/AtmosphereAndWeather3D.js:860-870`, alongside `this.volumetricCurtain`):
   ```js
   this.routeCAtmosphere = new HeightFogAtmosphereController({
     tier: options.shaderQualityTier ?? 'MEDIUM',
     regionPreset: 'morningstar_valley',
     weatherMode: WEATHER_PARTICLE_MODES.NONE,
     parentScene: this.scene,
   });
   ```
3. **Sync weather & regional presets** (anchor: `setWeather` at `line 1629` and `update(dt, focusPos)` at `lines 1945-2040`):
   - Map `this.weatherKind` into `this.routeCAtmosphere.setWeatherMode(...)` (`rain`/`storm` -> `'rain'`, `snow`/`blizzard` -> `'snow'`, `volcanic_ash_rain` -> `'ember_ash'`, spring meadow -> `'pollen'`, autumn forest -> `'autumn_leaves'`, clear -> `'none'`).
   - Map regional/subterranean context into `setRegionFogPreset('morningstar_valley' | 'copperanvil_forge' | 'emeraldbough_glade' | 'ironthorn_frostpass' | 'subterranean_mist')`.
   - Call `this.routeCAtmosphere.update(clampedDt, undefined, { focusPos, windVec, sunDir, sunColor, cloudCover, fogDensityScale, weatherIntensity })` inside `update(dt, focusPos)`.
4. **Teardown**: Call `this.routeCAtmosphere?.dispose()` inside `AtmosphereAndWeather3D.dispose()`.

---

## 3. Verification Matrix

| Gate / Command | Result |
|---|---|
| `node --test tests/wp/W7-A/*.test.js` | PASS (`9/9` tests in `tests/wp/W7-A/route-c-hybrid-rendering.test.js`, 0 failures) |
| `npm run eng:contracts` | PASS (`contractVersion=1`, `19/19` locked contract files verified via SHA-256, `26` polymorphic base classes aligned) |
| `npm run build` | PASS (`vite build` succeeded with 0 errors, `257` modules transformed) |
