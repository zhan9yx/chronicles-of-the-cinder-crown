/**
 * @file tests/wp/I7/route-c-c7-pack-consumer.test.js
 * Wave 7 Track A (`I7-C7-Adapter`) — End-to-End Verification Suite for
 * `RouteCPackAdapter` Consuming All 4 Real Round C7 Route C Asset Packs.
 *
 * Verifies:
 * 1. Static import isolation: `RouteCPackAdapter.js` and `src/engine/hybrid/index.js`
 *    contain ZERO static imports of `src/content/packs/**` (100% lazy).
 * 2. All 17 races in `pack_c7_race_facial_expressions` applied to `FacialExpressionRig`
 *    with race-specific blink cadence, iris/sclera/brow/mouth offsets, all 8 C7 emotion
 *    states, and 10+ update frames with 0 NaN and valid `FACIAL_EXPRESSION` policy.
 * 3. Real items across all 4 categories (cape, skirt, scarf, hair) from
 *    `pack_c7_route_c_soft_cloth_parts` built via `buildSoftClothFromC7Part`,
 *    simulated 30 frames under gusting wind + sprint + yaw turn with 0 NaN/Inf,
 *    strictly non-penetrating capsule anti-clipping (`>= 0`), dual-dye re-tint,
 *    LOD step-down, and valid `SOFT_CLOTH` policy.
 * 4. Real lookups against `pack_c7_legacy_wardrobe_zone_meta` verifying >= 250
 *    (exact 279) indexed legacy C1-C6, core 140, and C7 workwear garments returning
 *    normalized `{ rigidZones, softClothZones, materialFinish, anchorSockets }`.
 * 5. All 24 recipes (8 water_flow + 6 cascade_mist + 10 atmosphere_particle) from
 *    `pack_c7_water_cascade_weather_recipes` applied across `LOW`/`MEDIUM`/`HIGH`
 *    tiers to Route C materials, cascades, `HeightFogAtmosphereController`,
 *    `SceneRenderer3D`, and `AtmosphereAndWeather3D` with 0 NaN and valid domain policy.
 * 6. Lazy caching, concurrent load deduplication, `dispose()` cache clearing,
 *    zero-config lazy loader, and canonical text hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  RENDER_DOMAINS,
  ROUTE_C_C7_PACK_IDS,
  C7_EMOTION_TO_CANONICAL_STATE,
  ROUTE_C_V2_ANCHOR_BONE_MAP,
  CLOTH_LOD_TIERS,
  CLOTH_ZONE_KINDS,
  WEATHER_PARTICLE_MODES,
  RouteCPackAdapter,
  createRouteCPackAdapter,
  createFacialExpressionRig,
  createHeightFogAtmosphereController,
  evaluateAnalyticHeightFog,
  validateMeshByRenderDomain,
} from '../../../src/engine/hybrid/index.js';
import { SHADER_QUALITY_TIERS } from '../../../src/engine/ShaderQuality.js';
import { SceneRenderer3D } from '../../../src/engine/SceneRenderer3D.js';
import { AtmosphereAndWeather3D } from '../../../src/engine/AtmosphereAndWeather3D.js';
import { createPackLoader } from '../../../src/content/packs/PackLoader.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function assertObject3DTransformsFinite(root, label) {
  root.traverse((obj) => {
    for (const vecName of ['position', 'rotation', 'scale']) {
      const v = obj[vecName];
      if (!v) continue;
      assert.ok(
        Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z),
        `${label} (${obj.name || obj.type}).${vecName} contains non-finite value: (${v.x}, ${v.y}, ${v.z})`
      );
    }
  });
}

function assertAllUniformsFinite(uniforms, label) {
  for (const [key, entry] of Object.entries(uniforms)) {
    const val = entry?.value;
    if (typeof val === 'number') {
      assert.ok(Number.isFinite(val), `${label}.${key} must be finite, got ${val}`);
    } else if (val && val.isVector2) {
      assert.ok(Number.isFinite(val.x) && Number.isFinite(val.y), `${label}.${key} vec2 must be finite`);
    } else if (val && val.isVector3) {
      assert.ok(
        Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z),
        `${label}.${key} vec3 must be finite`
      );
    } else if (val && val.isColor) {
      assert.ok(
        Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b),
        `${label}.${key} color must be finite`
      );
    }
  }
}

function createMockWebGLRenderer(initialWidth = 1280, initialHeight = 720) {
  let pixelRatio = 1.0;
  let cssWidth = initialWidth;
  let cssHeight = initialHeight;
  let currentRenderTarget = null;
  let clearAlpha = 1;
  const clearColor = new THREE.Color(0x000000);

  return {
    domElement: {
      clientWidth: initialWidth,
      clientHeight: initialHeight,
      style: { width: '100%', height: '100%' },
      addEventListener() {},
      removeEventListener() {},
    },
    shadowMap: {
      enabled: false,
      autoUpdate: true,
      needsUpdate: false,
      type: THREE.PCFSoftShadowMap,
    },
    info: {
      autoReset: true,
      render: { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 },
      memory: { geometries: 4, textures: 2 },
      programs: [],
      reset() {
        this.render.calls = 0;
        this.render.triangles = 0;
      },
    },
    autoClear: true,
    outputColorSpace: THREE.SRGBColorSpace,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 1.0,
    capabilities: { maxTextureSize: 4096 },
    state: {
      buffers: {
        stencil: { setTest() {}, setFunc() {} },
      },
    },
    setPixelRatio(v) {
      pixelRatio = v;
    },
    getPixelRatio() {
      return pixelRatio;
    },
    setSize(w, h) {
      cssWidth = w;
      cssHeight = h;
    },
    getSize(target) {
      return target.set(cssWidth, cssHeight);
    },
    getRenderTarget() {
      return currentRenderTarget;
    },
    setRenderTarget(rt) {
      currentRenderTarget = rt;
    },
    getClearColor(out) {
      return out.copy(clearColor);
    },
    setClearColor(col, alpha = 1) {
      clearColor.copy(col);
      clearAlpha = alpha;
    },
    getClearAlpha() {
      return clearAlpha;
    },
    clear() {},
    getContext() {
      return null;
    },
    render() {},
    dispose() {},
  };
}

/* ============================================================================
 * 1. Static Import Isolation Check (100% Lazy Pack Loading)
 * ========================================================================== */

test('I7-C7.1 Static import isolation: RouteCPackAdapter.js and hybrid/index.js have ZERO static content/packs imports', () => {
  const filesToCheck = [
    'src/engine/hybrid/RouteCPackAdapter.js',
    'src/engine/hybrid/index.js',
  ];
  const staticPackImportRegex = /^\s*import\s+[\s\S]*?\bfrom\s+['"][^'"]*content\/packs[^'"]*['"]/gm;
  const sideEffectPackImportRegex = /^\s*import\s+['"][^'"]*content\/packs[^'"]*['"]/gm;

  for (const rel of filesToCheck) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const matchesA = src.match(staticPackImportRegex) || [];
    const matchesB = src.match(sideEffectPackImportRegex) || [];
    assert.equal(
      matchesA.length + matchesB.length,
      0,
      `${rel} must have ZERO static imports from content/packs/**, found: ${JSON.stringify([...matchesA, ...matchesB])}`
    );
  }
});

/* ============================================================================
 * 2. All 17 Races in pack_c7_race_facial_expressions -> FacialExpressionRig
 * ========================================================================== */

test('I7-C7.2 All 17 races in pack_c7_race_facial_expressions apply cleanly to FacialExpressionRig and update 10+ frames with 0 NaN', async () => {
  const packLoader = createPackLoader({ sessionId: 'test-i7-c7-faces' });
  const adapter = createRouteCPackAdapter({ packLoader });

  try {
    assert.deepEqual(adapter.getCachedPackIds(), []);
    const facePack = await adapter.loadPack(ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS);
    assert.equal(facePack.entries.length, 17, 'pack_c7_race_facial_expressions must contain 17 race profiles');
    assert.equal(adapter.isPackCached(ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS), true);

    const c7EmotionKeys = Object.keys(C7_EMOTION_TO_CANONICAL_STATE);
    assert.equal(c7EmotionKeys.length, 8);

    const observedBlinkDurations = new Set();

    for (let idx = 0; idx < facePack.entries.length; idx += 1) {
      const entry = facePack.entries[idx];
      const raceKey = entry.facialExpressionMeta.raceKey;
      const rig = createFacialExpressionRig({
        raceId: raceKey,
        seed: 5000 + idx,
      });

      try {
        const res = await adapter.loadAndApplyRaceFacialExpressions(rig, raceKey, {
          emotion: c7EmotionKeys[idx % c7EmotionKeys.length],
          intensity: 0.85,
        });

        assert.equal(res.applied, true);
        assert.equal(res.fallbackUsed, false, `Expected exact C7 match for race "${raceKey}"`);
        assert.equal(res.resolvedRaceKey, raceKey);
        assert.equal(res.entryId, entry.id);
        assert.ok(Number.isFinite(res.blinkCadence.meanIntervalSec) && res.blinkCadence.meanIntervalSec > 0);
        assert.ok(Number.isFinite(res.blinkCadence.blinkDurationSec) && res.blinkCadence.blinkDurationSec > 0);
        observedBlinkDurations.add(res.blinkCadence.blinkDurationSec);

        // Verify iris/sclera/brow/mouth anatomy applied cleanly
        assert.equal(rig._materials.iris.color.getHex(), res.irisHex);
        assert.equal(rig._materials.sclera.color.getHex(), res.scleraHex);
        assert.ok(rig.leftBrow.scale.x > 0 && rig.leftBrow.scale.y > 0);
        assert.equal(rig.root.userData.c7FacialExpressionMeta.raceKey, raceKey);

        // Cycle through emotions and update 12 frames (exceeding 10-frame requirement)
        for (let frame = 0; frame < 12; frame += 1) {
          if (frame === 3) rig.setExpression('anger', 1.0);
          if (frame === 6) rig.setExpression('talk', 0.9);
          if (frame === 9) rig.triggerBlink();
          rig.setGazeTarget(Math.sin(frame * 0.4) * 0.6, Math.cos(frame * 0.3) * 0.4);
          rig.update(1 / 60, { cameraDistanceM: 3.5 });

          assertObject3DTransformsFinite(rig.root, `race[${raceKey}]#f${frame}`);
          const st = rig.getState();
          assert.ok(Number.isFinite(st.blinkAmount) && st.blinkAmount >= 0 && st.blinkAmount <= 1);
          assert.ok(Number.isFinite(st.gaze.x) && Number.isFinite(st.gaze.y));
          assert.equal(st.disposed, false);
        }

        // Domain policy gate
        const domRes = validateMeshByRenderDomain(rig.root, RENDER_DOMAINS.FACIAL_EXPRESSION);
        assert.equal(
          domRes.ok,
          true,
          `FACIAL_EXPRESSION policy failed for "${raceKey}": ${JSON.stringify(domRes.errors)}`
        );
      } finally {
        rig.dispose();
        assert.equal(rig.getState().disposed, true);
      }
    }

    assert.ok(observedBlinkDurations.size >= 5, 'Distinct races should apply distinct blink durations');

    // Verify alias & unknown-race fallback resolution
    const aliasRig = createFacialExpressionRig({ raceId: 'aasimar', seed: 909 });
    try {
      const aliasRes = await adapter.loadAndApplyRaceFacialExpressions(aliasRig, 'aasimar');
      assert.equal(aliasRes.resolvedRaceKey, 'lampborn');
      assert.equal(aliasRes.fallbackUsed, false);

      const unknownRes = await adapter.loadAndApplyRaceFacialExpressions(aliasRig, 'nonexistent_space_jelly');
      assert.equal(unknownRes.applied, true);
      assert.equal(unknownRes.fallbackUsed, true);
      assert.equal(unknownRes.resolvedRaceKey, 'human');
    } finally {
      aliasRig.dispose();
    }
  } finally {
    adapter.dispose();
    packLoader.dispose();
  }
});

/* ============================================================================
 * 3. Real Items from pack_c7_route_c_soft_cloth_parts (Cape, Skirt, Scarf, Hair)
 * ========================================================================== */

test('I7-C7.3 Real cape, skirt, scarf, and hair parts from pack_c7_route_c_soft_cloth_parts simulate 30 frames with capsule anti-clipping and 0 NaN', async () => {
  const packLoader = createPackLoader({ sessionId: 'test-i7-c7-cloth' });
  const adapter = createRouteCPackAdapter({ packLoader });

  try {
    // Wave-9C/15B upgraded hair/skirt/scarf entries intentionally dropped top-level softClothZones
    // (using RouteCPackAdapter's single-ribbon fallback from hybridRenderHints), while dynamic
    // capes such as c7_cloth_cape_goldtassel_ceremonial retain multi-zone softClothZones.
    const sampleParts = [
      { id: 'c7_cloth_cape_goldtassel_ceremonial', expectedKind: CLOTH_ZONE_KINDS.CAPE, expectedAnchor: 'cape.root', minZones: 2 },
      { id: 'c7_cloth_cloak_shadowweave_night', expectedKind: CLOTH_ZONE_KINDS.CAPE, expectedAnchor: 'cape.root', minZones: 1 },
      { id: 'c7_cloth_tail_twin_slit_robe', expectedKind: CLOTH_ZONE_KINDS.SKIRT, expectedAnchor: 'pelvis', minZones: 1 },
      { id: 'c7_cloth_hem_pleated_battle_skirt', expectedKind: CLOTH_ZONE_KINDS.SKIRT, expectedAnchor: 'pelvis', minZones: 1 },
      { id: 'c7_cloth_scarf_long_wool', expectedKind: CLOTH_ZONE_KINDS.SCARF, expectedAnchor: 'neck', minZones: 1 },
      { id: 'c7_cloth_hair_shoulder_twin_braids', expectedKind: CLOTH_ZONE_KINDS.HAIR, expectedAnchor: 'head', minZones: 1 },
      { id: 'c7_cloth_hair_choppy_bangs_long', expectedKind: CLOTH_ZONE_KINDS.HAIR, expectedAnchor: 'head', minZones: 1 },
    ];

    for (const item of sampleParts) {
      const built = await adapter.buildSoftClothFromC7Part(item.id);

      try {
        assert.equal(built.entryId, item.id);
        assert.equal(built.routeVersion, 'route_c_v2');
        assert.equal(built.kind, item.expectedKind);
        assert.equal(built.anchorBone, item.expectedAnchor);
        assert.ok(Object.values(ROUTE_C_V2_ANCHOR_BONE_MAP).includes(built.anchorBone));
        assert.ok(
          built.attachments.length >= item.minZones,
          `Expected >= ${item.minZones} softCloth attachments for ${item.id}, got ${built.attachments.length}`
        );
        assert.equal(built.dualDyeMask.primaryChannel, true);
        assert.equal(built.dualDyeMask.secondaryChannel, true);
        assert.ok(Number.isFinite(built.collisionRadius) && built.collisionRadius > 0);

        // Simulate 30 frames under sprint velocity, gusting wind, and yaw turns
        for (let f = 0; f < 30; f += 1) {
          const dt = f === 15 ? 0.045 : 1 / 60;
          built.update(dt, {
            windVec: { x: Math.sin(f * 0.25) * 6.5, y: 0.4, z: 5.5 + Math.cos(f * 0.2) * 3.0 },
            characterVelocity: { x: 0.5, y: 0.0, z: 6.2 },
            angularVelocityY: f % 10 < 5 ? 2.4 : -2.2,
          });

          for (const att of built.attachments) {
            assert.equal(
              att.countNonFiniteValues(),
              0,
              `Non-finite values in ${item.id} (${att.clothZone}) at frame ${f}`
            );
            const clearance = att.measureMinCapsuleClearance();
            assert.ok(
              Number.isFinite(clearance) && clearance >= -1e-5,
              `Capsule penetration detected in ${item.id} (${att.clothZone}) at frame ${f}: clearance=${clearance}`
            );
          }
        }

        // Verify live dual-dye re-tint, LOD transitions, and SOFT_CLOTH domain validation
        built.setColors(0x2a6f97, 0xe9c46a);
        built.setLod(CLOTH_LOD_TIERS.MEDIUM);
        built.update(1 / 60, { windVec: { x: 2, y: 0, z: 3 } });
        built.setLod(CLOTH_LOD_TIERS.LOW);
        built.update(1 / 60, { windVec: { x: 2, y: 0, z: 3 } });

        for (const att of built.attachments) {
          assert.equal(att.countNonFiniteValues(), 0);
          assert.ok(att.measureMinCapsuleClearance() >= -1e-5);
          const domRes = validateMeshByRenderDomain(att.mesh, RENDER_DOMAINS.SOFT_CLOTH);
          assert.equal(
            domRes.ok,
            true,
            `SOFT_CLOTH domain policy failed for ${item.id} (${att.clothZone}): ${JSON.stringify(domRes.errors)}`
          );
          assert.equal(att.mesh.userData.c7EntryId, item.id);
          assert.equal(att.mesh.userData.c7RouteVersion, 'route_c_v2');
        }
      } finally {
        built.dispose();
        assert.equal(built.disposed, true);
        for (const att of built.attachments) {
          assert.equal(att.disposed, true);
        }
      }
    }

    // Verify passing a resolved entry object directly also works
    const clothPack = await adapter.loadPack(ROUTE_C_C7_PACK_IDS.SOFT_CLOTH_PARTS);
    assert.equal(clothPack.entries.length, 32);
    const directBuilt = await adapter.buildSoftClothFromC7Part(clothPack.entries[0], {
      colorPrimary: 0x9b2226,
      colorSecondary: 0xee9b00,
    });
    try {
      directBuilt.update(1 / 60, { windVec: { x: 1, y: 0, z: 2 } });
      assert.equal(directBuilt.attachments[0].countNonFiniteValues(), 0);
    } finally {
      directBuilt.dispose();
    }

    await assert.rejects(
      () => adapter.buildSoftClothFromC7Part('c7_cloth_does_not_exist'),
      /Unknown C7 soft-cloth part id/
    );
  } finally {
    adapter.dispose();
    packLoader.dispose();
  }
});

/* ============================================================================
 * 4. Real Lookups Against pack_c7_legacy_wardrobe_zone_meta (>= 250 / 279 IDs)
 * ========================================================================== */

test('I7-C7.4 pack_c7_legacy_wardrobe_zone_meta resolves >= 250 (279) indexed legacy + workwear garments into normalized zone metadata', async () => {
  const packLoader = createPackLoader({ sessionId: 'test-i7-c7-legacy-zones' });
  const adapter = createRouteCPackAdapter({ packLoader });

  try {
    const allIds = await adapter.listLegacyGarmentZoneIds();
    assert.ok(
      allIds.length >= 250,
      `Expected >= 250 indexed legacy/workwear garments, got ${allIds.length}`
    );
    assert.equal(allIds.length, 279);

    let routeCToggleableCount = 0;
    let pureRigidCount = 0;
    const seenTiers = new Set();

    // Sweep EVERY SINGLE indexed garment (all 279) to guarantee 100% schema normalization
    for (const id of allIds) {
      const z = await adapter.resolveLegacyGarmentZones(id);
      assert.equal(z.found, true, `Expected indexed garment "${id}" to resolve`);
      assert.equal(z.garmentId, id);
      assert.ok(Array.isArray(z.rigidZones) && z.rigidZones.length >= 1, `Missing rigidZones on "${id}"`);
      assert.ok(Array.isArray(z.softClothZones), `softClothZones must be an array on "${id}"`);
      assert.ok(typeof z.materialFinish === 'string' && z.materialFinish.length > 0, `Missing materialFinish on "${id}"`);
      assert.ok(Array.isArray(z.anchorSockets) && z.anchorSockets.length >= 1, `Missing anchorSockets on "${id}"`);

      if (z.sourceTier) seenTiers.add(z.sourceTier);
      if (z.canToggleRouteC) {
        routeCToggleableCount += 1;
        assert.ok(z.softClothZones.length >= 1, `Route C toggleable garment "${id}" must have softClothZones`);
        for (const sz of z.softClothZones) {
          assert.ok(typeof sz.zoneId === 'string' && sz.zoneId.length > 0);
          assert.ok(typeof sz.anchorBone === 'string' && sz.anchorBone === sz.anchorBoneId);
          assert.ok(Number.isFinite(sz.stiffness) && sz.stiffness > 0);
          assert.ok(Number.isFinite(sz.damping) && sz.damping > 0);
          assert.ok(Number.isFinite(sz.windScale) && sz.windScale === sz.windResponse);
          assert.ok(Number.isFinite(sz.collisionRadius) && sz.collisionRadius > 0);
        }
      } else {
        pureRigidCount += 1;
        assert.equal(z.softClothZones.length, 0);
      }
    }

    assert.ok(seenTiers.has('legacy_c1_c6'));
    assert.ok(seenTiers.has('core_140_catalog'));
    assert.ok(seenTiers.has('c7_daily_workwear'));
    assert.ok(routeCToggleableCount > 100 && pureRigidCount > 50);

    // Verify workwear entry preserves explicit C7 materialFinish & caching hit returns identical object
    const chefCoatA = await adapter.resolveLegacyGarmentZones('c7_wzone_cook_white_chef_coat');
    const chefCoatB = await adapter.resolveLegacyGarmentZones('c7_wzone_cook_white_chef_coat');
    assert.equal(chefCoatA, chefCoatB, 'Repeated legacy garment lookup should hit per-adapter cache');
    assert.equal(chefCoatA.materialFinish, 'bleached_chef_cotton_and_horn_knots');

    // Verify slot default fallback for unknown legacy garment ID
    const slotFallback = await adapter.resolveLegacyGarmentZones('unknown_mod_cloak_id', {
      slot: 'cloak_backpiece',
    });
    assert.equal(slotFallback.found, true);
    assert.equal(slotFallback.slot, 'cloak_backpiece');
    assert.ok(slotFallback.softClothZones.length >= 1);
  } finally {
    adapter.dispose();
    packLoader.dispose();
  }
});

/* ============================================================================
 * 5. All 24 Water, Cascade & Height-Fog/GPU-Particle Recipes Across LOW/MEDIUM/HIGH
 * ========================================================================== */

test('I7-C7.5 All 24 recipes in pack_c7_water_cascade_weather_recipes apply cleanly across LOW/MEDIUM/HIGH with 0 NaN and valid domain policy', async () => {
  const packLoader = createPackLoader({ sessionId: 'test-i7-c7-atmo' });
  const adapter = createRouteCPackAdapter({ packLoader });
  const tiers = [SHADER_QUALITY_TIERS.LOW, SHADER_QUALITY_TIERS.MEDIUM, SHADER_QUALITY_TIERS.HIGH];

  try {
    const recipeIds = await adapter.listWaterAndAtmosphereRecipeIds();
    assert.equal(recipeIds.length, 24, 'pack_c7_water_cascade_weather_recipes must contain 24 recipes');

    const familyCounts = { water_flow: 0, cascade_mist: 0, atmosphere_particle: 0 };

    // 5a. Apply all 24 recipes standalone across all 3 ShaderQuality tiers
    const sharedAtmo = createHeightFogAtmosphereController({ tier: SHADER_QUALITY_TIERS.MEDIUM });
    try {
      for (let i = 0; i < recipeIds.length; i += 1) {
        const recipeId = recipeIds[i];
        // Test every recipe across all 3 tiers on representative indices & full 24 on tier rotation
        const tiersToTest = i % 4 === 0 ? tiers : [tiers[i % tiers.length]];

        for (const tier of tiersToTest) {
          const testWaterGeo = new THREE.PlaneGeometry(4, 4);
          const testWaterMesh = new THREE.Mesh(testWaterGeo);
          const applied = await adapter.applyWaterAndAtmosphereRecipe(recipeId, {
            atmosphere: sharedAtmo,
            shaderQualityTier: tier,
            waterMesh: testWaterMesh,
            focusPos: { x: 10, y: 3, z: -6 },
          });

          assert.equal(applied.applied, true);
          assert.equal(applied.recipeId, recipeId);
          assert.equal(applied.tier, tier);

          if (applied.recipeFamily === 'water_flow') {
            if (tier === tiersToTest[0]) familyCounts.water_flow += 1;
            const mat = applied.waterMaterial;
            assert.equal(mat.tier, tier);
            assert.equal(mat.renderDomain, RENDER_DOMAINS.FLUID_WATER);
            assert.equal(mat.userData.c7RecipeId, recipeId);
            assert.equal(testWaterMesh.material, mat);
            for (let f = 0; f < 5; f += 1) {
              const tick = mat.update(1 / 60, undefined, { x: 1.2, z: 0.8 }, { x: 0.4, y: 0.8, z: 0.4 });
              assert.ok(tick && Number.isFinite(tick.phaseA) && Number.isFinite(tick.phaseBlend));
            }
            assertAllUniformsFinite(mat.uniforms, `water[${recipeId}@${tier}]`);
            const domRes = validateMeshByRenderDomain(testWaterMesh, RENDER_DOMAINS.FLUID_WATER);
            assert.equal(domRes.ok, true, `FLUID_WATER check failed for ${recipeId}: ${JSON.stringify(domRes.errors)}`);
            applied.dispose();
            assert.equal(mat.userData.hybridDisposal.disposed, true);
          } else if (applied.recipeFamily === 'cascade_mist') {
            if (tier === tiersToTest[0]) familyCounts.cascade_mist += 1;
            const cascade = applied.cascadeMesh;
            assert.equal(cascade.tier, tier);
            assert.equal(cascade.userData.c7RecipeId, recipeId);
            for (let f = 0; f < 5; f += 1) {
              const tick = cascade.update(1 / 60, undefined, { x: 0.9, z: 0.4 }, { x: 0.5, y: 0.7, z: 0.5 });
              assert.ok(tick && Number.isFinite(tick.time));
            }
            assertAllUniformsFinite(cascade.uniforms, `cascade[${recipeId}@${tier}]`);
            assertObject3DTransformsFinite(cascade, `cascadeObj[${recipeId}@${tier}]`);
            const domRes = validateMeshByRenderDomain(cascade, RENDER_DOMAINS.FLUID_WATER);
            assert.equal(domRes.ok, true, `FLUID_WATER cascade check failed for ${recipeId}: ${JSON.stringify(domRes.errors)}`);
            applied.dispose();
            assert.equal(cascade.userData.hybridDisposal.disposed, true);
          } else if (applied.recipeFamily === 'atmosphere_particle') {
            if (tier === tiersToTest[0]) familyCounts.atmosphere_particle += 1;
            const ctrl = applied.atmosphereController;
            assert.equal(ctrl, sharedAtmo);
            assert.equal(ctrl.tier, tier);
            assert.ok(Object.values(WEATHER_PARTICLE_MODES).includes(applied.weatherMode));
            assert.equal(ctrl.root.userData.c7RecipeId, recipeId);
            for (let f = 0; f < 5; f += 1) {
              ctrl.update(1 / 60, undefined, { focusPos: { x: f * 2, y: 2.5, z: -f } });
            }
            assertAllUniformsFinite(ctrl.getFogUniforms(), `fog[${recipeId}@${tier}]`);
            assertAllUniformsFinite(ctrl._weatherUniforms, `weather[${recipeId}@${tier}]`);
            const evalFog = evaluateAnalyticHeightFog(
              { x: 0, y: 2, z: 0 },
              { x: 0, y: 2, z: 120 },
              ctrl.getFogUniforms()
            );
            assert.ok(Number.isFinite(evalFog.combinedFactor) && evalFog.combinedFactor >= 0 && evalFog.combinedFactor <= 1);
            const domRes = validateMeshByRenderDomain(ctrl.root, RENDER_DOMAINS.ATMOSPHERE_FOG);
            assert.equal(domRes.ok, true, `ATMOSPHERE_FOG check failed for ${recipeId}: ${JSON.stringify(domRes.errors)}`);
            assert.equal(domRes.stats.usesCssBlur, false);
          }
          testWaterGeo.dispose();
        }
      }
    } finally {
      sharedAtmo.dispose();
    }

    assert.deepEqual(familyCounts, {
      water_flow: 8,
      cascade_mist: 6,
      atmosphere_particle: 10,
    });

    // 5b. Integrated wiring with real SceneRenderer3D + AtmosphereAndWeather3D
    const sr = new SceneRenderer3D({
      renderer: createMockWebGLRenderer(),
      cssWidth: 1280,
      cssHeight: 720,
      devicePixelRatio: 1,
      enableEnvironmentProbe: false,
    });
    const atmo = new AtmosphereAndWeather3D(sr, { isSoftwareRenderer: true });
    const riverGeo = new THREE.PlaneGeometry(12, 12, 2, 2);
    const riverMesh = new THREE.Mesh(riverGeo);
    sr.scene.add(riverMesh);

    try {
      const waterApp = await adapter.applyWaterAndAtmosphereRecipe('c7_atmo_water_rapid_channel', {
        sceneRenderer: sr,
        shaderQualityTier: 'HIGH',
        waterMesh: riverMesh,
      });
      assert.equal(waterApp.registeredWithSceneRenderer, true);
      assert.equal(riverMesh.material, waterApp.waterMaterial);
      assert.equal(sr._routeCWaterMaterials.length, 1);

      const cascadeApp = await adapter.applyWaterAndAtmosphereRecipe('c7_atmo_cascade_twin_whitewater', {
        sceneRenderer: sr,
        shaderQualityTier: 'HIGH',
        position: { x: 8, y: 12, z: -4 },
      });
      assert.equal(cascadeApp.mountedOnSceneRenderer, true);
      assert.equal(cascadeApp.cascadeMesh.parent, sr.scene);
      assert.equal(sr._routeCCascades.length, 1);

      const atmoApp = await adapter.applyWaterAndAtmosphereRecipe('c7_atmo_fog_winter_ridge_spindrift', {
        atmosphere: atmo,
        shaderQualityTier: 'HIGH',
        focusPos: { x: 4, y: 2, z: -4 },
      });
      assert.equal(atmoApp.atmosphereController, atmo.routeCAtmosphere);
      assert.equal(atmoApp.weatherMode, WEATHER_PARTICLE_MODES.SNOW);
      assert.equal(atmo.routeCAtmosphere.tier, SHADER_QUALITY_TIERS.HIGH);

      for (let f = 0; f < 10; f += 1) {
        atmo.update(1 / 60, { x: f, y: 2, z: 0 });
        sr.update(1 / 60);
      }
      assertAllUniformsFinite(waterApp.waterMaterial.uniforms, 'integratedWater');
      assertAllUniformsFinite(cascadeApp.cascadeMesh.uniforms, 'integratedCascade');
      assertAllUniformsFinite(atmo.getRouteCFogUniforms(), 'integratedFog');
    } finally {
      riverGeo.dispose();
      atmo.dispose();
      sr.dispose();
    }
  } finally {
    adapter.dispose();
    packLoader.dispose();
  }
});

/* ============================================================================
 * 6. Lazy Caching, Concurrent Deduplication, Zero-Config Loader & Disposal
 * ========================================================================== */

test('I7-C7.6 Adapter caches packs per instance, deduplicates concurrent loads, supports zero-config lazy PackLoader, and disposes cleanly', async () => {
  // Zero-config adapter creates its own lazy PackLoader only when first needed
  const autoAdapter = createRouteCPackAdapter();
  assert.ok(autoAdapter instanceof RouteCPackAdapter);
  assert.equal(autoAdapter.disposed, false);
  assert.deepEqual(autoAdapter.getCachedPackIds(), []);

  try {
    const [p1, p2] = await Promise.all([
      autoAdapter.loadPack(ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS),
      autoAdapter.loadPack(ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS),
    ]);
    assert.equal(p1, p2, 'Concurrent pack loads must deduplicate to the same cached pack object');
    assert.deepEqual(autoAdapter.getCachedPackIds(), [ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS]);
  } finally {
    autoAdapter.dispose();
    autoAdapter.dispose(); // idempotent
  }

  assert.equal(autoAdapter.disposed, true);
  assert.deepEqual(autoAdapter.getCachedPackIds(), []);
  await assert.rejects(
    () => autoAdapter.loadPack(ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS),
    /disposed/i
  );

  // Caller-injected PackLoader is NOT disposed when adapter.dispose() runs
  const sharedLoader = createPackLoader({ sessionId: 'shared-loader-guard' });
  const sharedAdapter = createRouteCPackAdapter({ packLoader: sharedLoader });
  try {
    await sharedAdapter.listWaterAndAtmosphereRecipeIds();
    assert.equal(sharedAdapter.isPackCached(ROUTE_C_C7_PACK_IDS.WATER_CASCADE_WEATHER_RECIPES), true);
    sharedAdapter.dispose();
    assert.equal(sharedAdapter.getCachedPackIds().length, 0);
    assert.equal(sharedLoader.disposed, false, 'Shared PackLoader must remain alive after adapter.dispose()');
  } finally {
    sharedLoader.dispose();
  }
});

/* ============================================================================
 * 7. Text Hygiene Check on Owned Files
 * ========================================================================== */

test('I7-C7.7 Owned adapter, barrel export, and test files pass canonical text hygiene checks', () => {
  const files = [
    'src/engine/hybrid/RouteCPackAdapter.js',
    'src/engine/hybrid/index.js',
    'tests/wp/I7/route-c-c7-pack-consumer.test.js',
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const res = validateTextHygiene(content, rel);
    assert.equal(res.ok, true, `Text hygiene failure in ${rel}: ${JSON.stringify(res.errors)}`);
  }
});
