/**
 * @file tests/wp/W7-A/route-c-hybrid-rendering.test.js
 * Wave 7 Track A (W7-A) — Route C Hybrid Rendering Core Modules Automated Test Suite.
 *
 * Covers:
 * 1. RenderDomainPolicy: strict VOXEL_STRUCTURE smooth-primitive rejection, whitelisted
 *    Route C domain budgets/materials/disposal tracking, CSS blur rejection, over-budget rejection.
 * 2. FacialExpressionLayer3D: all 17 canonical repo races + 53 CANONICAL_RACE_MORPHS keys,
 *    all 8 expressions + C6 tags without NaN, gaze clamping, slot masking, stochastic blink cycle,
 *    LOD hiding, and GPU disposal.
 * 3. SoftClothAttachment3D: 120-frame sprint + gusting wind + dt spike simulation with 0 NaN/Inf,
 *    strict body capsule anti-clipping clearance, max-stretch clamp, HIGH/MEDIUM/LOW LOD switching,
 *    and full real Round C6 pack (`pack_c6_route_c_cloaks_hair_expressions`) ingestion.
 * 4. WaterFlowAndCascadeUpgrade & HeightFogAndAtmosphereUpgrade: LOW/MEDIUM/HIGH construction,
 *    static #ifdef pruning & anti-whiteout clamp ceilings, deterministic uniform updates,
 *    domain policy conformance, and clean idempotent disposal.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  RENDER_DOMAINS,
  RENDER_DOMAIN_LIST,
  WHITELISTED_HYBRID_DOMAINS,
  RENDER_DOMAIN_POLICIES,
  tagRenderDomain,
  disposeRenderDomainObject,
  validateMeshByRenderDomain,
  CANONICAL_PLAYABLE_RACE_IDS,
  EXPRESSION_STATES,
  EXPRESSION_STATE_LIST,
  RACE_FACIAL_PROFILES,
  RACE_FACIAL_ALIASES,
  resolveRaceFacialProfile,
  FacialExpressionRig,
  createFacialExpressionRig,
  CLOTH_LOD_TIERS,
  SoftClothSim,
  createSoftClothAttachment,
  createSoftClothAttachmentsForEntry,
  WATER_BODY_PRESETS,
  createProceduralFlowMapTexture,
  createFlowWaterMaterial,
  createCascadeRibbonMesh,
  WEATHER_PARTICLE_MODES,
  WEATHER_PARTICLE_MODE_LIST,
  REGION_FOG_PRESETS,
  HEIGHT_FOG_GLSL_CHUNK,
  evaluateAnalyticHeightFog,
  HeightFogAtmosphereController,
  createHeightFogAtmosphereController,
} from '../../../src/engine/hybrid/index.js';

import { SHADER_QUALITY_TIERS } from '../../../src/engine/ShaderQuality.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { RACE_CARD_PRESENTATION } from '../../../src/systems/CharacterCreationAndFaceMorph3D.js';
import { CANONICAL_RACE_MORPHS } from '../../../src/world/HeroicMiniatureSculptor3D.js';
import { ROUTE_C_ENTRIES } from '../../../src/content/packs/wardrobe/route_c_cloaks_hair_expressions/index.js';

/* ============================================================================
 * 1. RenderDomainPolicy Tests
 * ========================================================================== */

test('W7-A.1 RenderDomainPolicy: rejects smooth primitives in VOXEL_STRUCTURE and accepts micro-voxel geometry', () => {
  assert.equal(RENDER_DOMAIN_LIST.length, 6);
  assert.equal(WHITELISTED_HYBRID_DOMAINS.length, 5);

  // Smooth SphereGeometry in VOXEL_STRUCTURE MUST be rejected
  const smoothSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  tagRenderDomain(smoothSphere, RENDER_DOMAINS.VOXEL_STRUCTURE);
  const sphereRes = validateMeshByRenderDomain(smoothSphere, RENDER_DOMAINS.VOXEL_STRUCTURE);
  assert.equal(sphereRes.ok, false);
  assert.ok(
    sphereRes.errors.some((e) => e.code === 'SMOOTH_PRIMITIVE_FORBIDDEN'),
    'Expected SMOOTH_PRIMITIVE_FORBIDDEN for SphereGeometry in VOXEL_STRUCTURE'
  );

  // Smooth CylinderGeometry in VOXEL_STRUCTURE MUST be rejected
  const smoothCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 1.0, 12),
    new THREE.MeshStandardMaterial({ color: 0x666666 })
  );
  const cylRes = validateMeshByRenderDomain(smoothCyl, RENDER_DOMAINS.VOXEL_STRUCTURE);
  assert.equal(cylRes.ok, false);
  assert.ok(cylRes.errors.some((e) => e.code === 'SMOOTH_PRIMITIVE_FORBIDDEN'));

  // Stepped micro-voxel BufferGeometry / BoxGeometry in VOXEL_STRUCTURE MUST pass
  const voxelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.25, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x777777 })
  );
  tagRenderDomain(voxelMesh, RENDER_DOMAINS.VOXEL_STRUCTURE);
  const voxelRes = validateMeshByRenderDomain(voxelMesh, RENDER_DOMAINS.VOXEL_STRUCTURE);
  assert.equal(voxelRes.ok, true, `Expected VOXEL_STRUCTURE box to pass: ${JSON.stringify(voxelRes.errors)}`);

  // Unknown domain MUST be rejected both at tag time and validation time
  assert.throws(() => tagRenderDomain(voxelMesh, 'UNREGISTERED_FAKE_DOMAIN'), RangeError);
  const unknownRes = validateMeshByRenderDomain(voxelMesh, 'UNREGISTERED_FAKE_DOMAIN');
  assert.equal(unknownRes.ok, false);
  assert.ok(unknownRes.errors.some((e) => e.code === 'UNKNOWN_RENDER_DOMAIN'));

  disposeRenderDomainObject(smoothSphere);
  disposeRenderDomainObject(smoothCyl);
  disposeRenderDomainObject(voxelMesh);
});

test('W7-A.2 RenderDomainPolicy: permits whitelisted Route C domains within budget and rejects over-budget, unwhitelisted, CSS blur, and untracked meshes', () => {
  // Valid FLUID_WATER plane within budget
  const waterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x2b6cb0, transparent: true, opacity: 0.85 })
  );
  tagRenderDomain(waterMesh, RENDER_DOMAINS.FLUID_WATER);
  const waterRes = validateMeshByRenderDomain(waterMesh, RENDER_DOMAINS.FLUID_WATER);
  assert.equal(waterRes.ok, true, JSON.stringify(waterRes.errors));
  assert.equal(waterRes.stats.triangles, 128);
  assert.equal(waterRes.stats.hasDisposalTracking, true);

  // Valid SOFT_CLOTH ribbon within budget
  const clothMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.9, 5, 7),
    new THREE.MeshStandardMaterial({ color: 0x554433 })
  );
  tagRenderDomain(clothMesh, RENDER_DOMAINS.SOFT_CLOTH);
  const clothRes = validateMeshByRenderDomain(clothMesh, RENDER_DOMAINS.SOFT_CLOTH);
  assert.equal(clothRes.ok, true, JSON.stringify(clothRes.errors));

  // Unwhitelisted SphereGeometry in SOFT_CLOTH MUST fail
  const badClothSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x554433 })
  );
  tagRenderDomain(badClothSphere, RENDER_DOMAINS.SOFT_CLOTH);
  const badClothRes = validateMeshByRenderDomain(badClothSphere, RENDER_DOMAINS.SOFT_CLOTH);
  assert.equal(badClothRes.ok, false);
  assert.ok(badClothRes.errors.some((e) => e.code === 'GEOMETRY_NOT_WHITELISTED'));

  // Over-budget SOFT_CLOTH mesh (> 1024 triangles) MUST fail
  const overBudgetCloth = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 32, 32), // 2048 triangles > 1024 cap
    new THREE.MeshStandardMaterial({ color: 0x333333 })
  );
  tagRenderDomain(overBudgetCloth, RENDER_DOMAINS.SOFT_CLOTH);
  const overBudgetRes = validateMeshByRenderDomain(overBudgetCloth, RENDER_DOMAINS.SOFT_CLOTH);
  assert.equal(overBudgetRes.ok, false);
  assert.ok(overBudgetRes.errors.some((e) => e.code === 'OVER_TRIANGLE_BUDGET'));

  // Over-budget FACIAL_EXPRESSION (> 256 triangles) MUST fail
  const overBudgetFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.2, 16, 16), // 512 triangles > 256 cap
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  tagRenderDomain(overBudgetFace, RENDER_DOMAINS.FACIAL_EXPRESSION);
  const overFaceRes = validateMeshByRenderDomain(overBudgetFace, RENDER_DOMAINS.FACIAL_EXPRESSION);
  assert.equal(overFaceRes.ok, false);
  assert.ok(overFaceRes.errors.some((e) => e.code === 'OVER_TRIANGLE_BUDGET'));

  // CSS blur violation MUST be rejected
  const blurredFog = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.MeshBasicMaterial({ color: 0xddeeff, transparent: true })
  );
  tagRenderDomain(blurredFog, RENDER_DOMAINS.ATMOSPHERE_FOG);
  blurredFog.userData.cssFilter = 'blur(8px)';
  const blurRes = validateMeshByRenderDomain(blurredFog, RENDER_DOMAINS.ATMOSPHERE_FOG);
  assert.equal(blurRes.ok, false);
  assert.ok(blurRes.errors.some((e) => e.code === 'CSS_BLUR_FORBIDDEN'));

  // Missing disposal tracking on whitelisted domain MUST be rejected
  const untrackedVfx = new THREE.Mesh(
    new THREE.RingGeometry(0.4, 0.6, 16),
    new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true })
  );
  const untrackedRes = validateMeshByRenderDomain(untrackedVfx, RENDER_DOMAINS.SPELL_VFX);
  assert.equal(untrackedRes.ok, false);
  assert.ok(untrackedRes.errors.some((e) => e.code === 'MISSING_DISPOSAL_TRACKING'));

  // After tagging with tagRenderDomain, SPELL_VFX ring passes cleanly
  tagRenderDomain(untrackedVfx, RENDER_DOMAINS.SPELL_VFX);
  const trackedRes = validateMeshByRenderDomain(untrackedVfx, RENDER_DOMAINS.SPELL_VFX);
  assert.equal(trackedRes.ok, true, JSON.stringify(trackedRes.errors));

  // Verify disposal tracking marks disposed=true
  const disposedCounts = disposeRenderDomainObject(waterMesh);
  assert.equal(disposedCounts.geometriesDisposed, 1);
  assert.equal(disposedCounts.materialsDisposed, 1);
  assert.equal(waterMesh.userData.hybridDisposal.disposed, true);

  disposeRenderDomainObject(clothMesh);
  disposeRenderDomainObject(badClothSphere);
  disposeRenderDomainObject(overBudgetCloth);
  disposeRenderDomainObject(overBudgetFace);
  disposeRenderDomainObject(blurredFog);
  disposeRenderDomainObject(untrackedVfx);
});

/* ============================================================================
 * 2. FacialExpressionLayer3D Tests
 * ========================================================================== */

test('W7-A.3 FacialExpressionLayer3D: resolves all 17 playable races, all 53 CANONICAL_RACE_MORPHS, and fallback cleanly', () => {
  const realPlayableRaceIds = Object.keys(RACE_CARD_PRESENTATION);
  assert.equal(realPlayableRaceIds.length, 17);
  assert.deepEqual(CANONICAL_PLAYABLE_RACE_IDS, realPlayableRaceIds);

  for (const raceId of realPlayableRaceIds) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(RACE_FACIAL_PROFILES, raceId),
      `Missing direct RACE_FACIAL_PROFILES entry for canonical playable race "${raceId}"`
    );
    const p = resolveRaceFacialProfile(raceId);
    assert.equal(p.raceId, raceId);
    assert.ok(Number.isFinite(p.eyeY) && p.eyeY > 0);
    assert.ok(Number.isFinite(p.browY) && p.browY > p.eyeY);
    assert.ok(Number.isFinite(p.mouthY) && p.mouthY < p.eyeY);
    assert.ok(Number.isFinite(p.faceFrontZ) && p.faceFrontZ > 0.15);
  }

  // Every single race/subrace in HeroicMiniatureSculptor3D.CANONICAL_RACE_MORPHS resolves explicitly
  for (const morphKey of Object.keys(CANONICAL_RACE_MORPHS)) {
    const isExplicit =
      Object.prototype.hasOwnProperty.call(RACE_FACIAL_PROFILES, morphKey) ||
      Object.prototype.hasOwnProperty.call(RACE_FACIAL_ALIASES, morphKey);
    assert.equal(isExplicit, true, `CANONICAL_RACE_MORPHS key "${morphKey}" is not explicitly mapped`);
    const p = resolveRaceFacialProfile(morphKey);
    assert.ok(p && typeof p.raceId === 'string');
  }

  // Extended subraces & unknown fallback
  assert.equal(resolveRaceFacialProfile('drow').glowingEyes, true);
  assert.equal(resolveRaceFacialProfile('dragonborn').hasSnout, true);
  assert.equal(resolveRaceFacialProfile('beastkin_ambercat_scout').pupilShape, 'slit_vertical');
  assert.equal(resolveRaceFacialProfile('unknown_alien_species').raceId, 'human');
});

test('W7-A.4 FacialExpressionLayer3D: all 8 expressions update with zero NaN, blink cycle fires, gaze clamps, LOD hides, and dispose frees resources', () => {
  assert.equal(EXPRESSION_STATE_LIST.length, 8);
  const headPivot = new THREE.Group();
  const rig = createFacialExpressionRig({
    raceId: 'dragonborn',
    lodHideDistanceM: 16.0,
    seed: 2026,
  });
  rig.attachToHead(headPivot);
  assert.equal(rig.root.parent, headPivot);

  // Domain validation must pass
  const domRes = validateMeshByRenderDomain(rig.root, RENDER_DOMAINS.FACIAL_EXPRESSION);
  assert.equal(domRes.ok, true, JSON.stringify(domRes.errors));
  assert.ok(domRes.stats.triangles > 0 && domRes.stats.triangles <= RENDER_DOMAIN_POLICIES.FACIAL_EXPRESSION.maxTriangles);

  // Step through all 8 canonical expression states + Round C6 aliases
  const statesToTest = [...EXPRESSION_STATE_LIST, 'warm_smile', 'combat_glare', 'blink_soft'];
  for (const state of statesToTest) {
    rig.setExpression(state, 0.9);
    rig.setGazeTarget({ x: 3.5, y: -2.0, z: 1.0 });
    for (let f = 0; f < 10; f += 1) {
      rig.update(1 / 60, { cameraDistanceM: 3.2 });
    }
    // Verify all child mesh transforms are strictly finite
    rig.root.traverse((obj) => {
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(Number.isFinite(obj.position[axis]), `NaN position.${axis} on ${obj.name} in state ${state}`);
        assert.ok(Number.isFinite(obj.scale[axis]), `NaN scale.${axis} on ${obj.name} in state ${state}`);
        assert.ok(Number.isFinite(obj.rotation[axis]), `NaN rotation.${axis} on ${obj.name} in state ${state}`);
      }
    });
    // Gaze iris offset stays strictly clamped inside eye bounds
    assert.ok(Math.abs(rig.leftEye.iris.position.x) <= rig.profile.maxGazeOffsetX + 1e-6);
    assert.ok(Math.abs(rig.leftEye.iris.position.y) <= rig.profile.maxGazeOffsetY + 1e-6);
  }

  // Round C6 expressionSlotMask hides brows/eyelids when wearing upper half-mask
  rig.setExpressionSlotMask(['mouth']);
  assert.equal(rig.browsGroup.visible, false);
  assert.equal(rig.eyesGroup.visible, false);
  assert.equal(rig.mouthGroup.visible, true);
  rig.setExpressionSlotMask(['brow', 'eyelid', 'mouth']);
  assert.equal(rig.browsGroup.visible, true);
  assert.equal(rig.eyesGroup.visible, true);

  // Verify natural stochastic blink timer fires over 10 seconds of simulation
  let maxBlinkObserved = 0;
  for (let i = 0; i < 600; i += 1) {
    rig.update(1 / 60, { cameraDistanceM: 2.5 });
    const st = rig.getState();
    if (st.blinkAmount > maxBlinkObserved) maxBlinkObserved = st.blinkAmount;
  }
  assert.ok(maxBlinkObserved > 0.5, `Expected natural blink peak > 0.5, got ${maxBlinkObserved}`);
  assert.ok(rig.getState().blinkCount >= 1, `Expected >= 1 completed blink, got ${rig.getState().blinkCount}`);

  // LOD distance hiding
  rig.update(1 / 60, { cameraDistanceM: 22.0 });
  assert.equal(rig.root.visible, false);
  assert.equal(rig.getState().lodTier, 'HIDDEN');
  rig.update(1 / 60, { cameraDistanceM: 4.0 });
  assert.equal(rig.root.visible, true);
  assert.equal(rig.getState().lodTier, 'NEAR');

  // Verify dispose calls .dispose() on tracked geometries and materials and detaches from parent
  let geoDisposes = 0;
  let matDisposes = 0;
  const seenGeos = new Set();
  const seenMats = new Set();
  rig.root.traverse((n) => {
    if (n.geometry && !seenGeos.has(n.geometry)) {
      seenGeos.add(n.geometry);
      const orig = n.geometry.dispose.bind(n.geometry);
      n.geometry.dispose = () => {
        geoDisposes += 1;
        orig();
      };
    }
    if (n.material && !seenMats.has(n.material)) {
      seenMats.add(n.material);
      const orig = n.material.dispose.bind(n.material);
      n.material.dispose = () => {
        matDisposes += 1;
        orig();
      };
    }
  });

  rig.dispose();
  assert.equal(rig.getState().disposed, true);
  assert.equal(rig.root.parent, null);
  assert.equal(geoDisposes, seenGeos.size);
  assert.equal(matDisposes, seenMats.size);
  // Idempotent second dispose
  rig.dispose();
  assert.equal(geoDisposes, seenGeos.size);
  assert.equal(matDisposes, seenMats.size);
});

/* ============================================================================
 * 3. SoftClothAttachment3D Tests
 * ========================================================================== */

test('W7-A.5 SoftClothAttachment3D: 120-frame sprint + gusting wind + dt spikes yield 0 NaN/Inf, >=0 capsule clearance, max-stretch bound, and clean LOD transitions', () => {
  const cape = createSoftClothAttachment({
    clothZone: 'hero_travel_cape',
    kind: 'cape',
    cols: 6,
    rows: 8,
    width: 0.58,
    length: 0.90,
    stiffness: 0.42,
    damping: 0.24,
    windScale: 0.95,
    gravityScale: 1.0,
    colorPrimary: 0x3b4d63,
    colorSecondary: 0xc9a861,
  });

  // Validate SOFT_CLOTH domain policy
  const domRes = validateMeshByRenderDomain(cape.mesh, RENDER_DOMAINS.SOFT_CLOTH);
  assert.equal(domRes.ok, true, JSON.stringify(domRes.errors));

  let minClearanceAllFrames = Infinity;
  let maxEdgeRatioObserved = 0;

  for (let frame = 0; frame < 120; frame += 1) {
    // Inject extreme dt spikes and invalid dt values on select frames
    let dt = 1 / 60;
    if (frame === 30) dt = 2.5; // massive 2.5s hitch spike
    if (frame === 60) dt = Number.NaN;
    if (frame === 90) dt = 0.75;

    // Strong gusting wind blowing cape toward torso (+Z) + sprint + sharp turns
    const windVec = {
      x: Math.sin(frame * 0.14) * 14.0,
      y: Math.cos(frame * 0.09) * 3.0,
      z: frame < 60 ? 12.0 : -14.0, // first pushes INTO back capsule to stress anti-clipping!
    };
    const characterVelocity = {
      x: Math.cos(frame * 0.11) * 2.5,
      y: 0,
      z: frame < 60 ? -7.5 : 8.5,
    };

    cape.update(dt, {
      windVec,
      characterVelocity,
      angularVelocityY: Math.sin(frame * 0.2) * 5.0,
    });

    assert.equal(cape.countNonFiniteValues(), 0, `Non-finite value detected at frame ${frame}`);
    const clearance = cape.measureMinCapsuleClearance();
    if (clearance < minClearanceAllFrames) minClearanceAllFrames = clearance;
    assert.ok(
      clearance >= -1e-4,
      `Body capsule clipping at frame ${frame}: clearance=${clearance}`
    );

    // Verify vertical max-stretch clamp on every column/row
    for (let r = cape.sim.pinnedRows; r < cape.sim.rows; r += 1) {
      for (let c = 0; c < cape.sim.cols; c += 1) {
        const curO = (r * cape.sim.cols + c) * 3;
        const prevO = ((r - 1) * cape.sim.cols + c) * 3;
        const d = Math.hypot(
          cape.sim.pos[curO] - cape.sim.pos[prevO],
          cape.sim.pos[curO + 1] - cape.sim.pos[prevO + 1],
          cape.sim.pos[curO + 2] - cape.sim.pos[prevO + 2]
        );
        const ratio = d / cape.sim.restDy;
        if (ratio > maxEdgeRatioObserved) maxEdgeRatioObserved = ratio;
      }
    }
  }

  assert.ok(minClearanceAllFrames >= -1e-4, `Minimum capsule clearance must be >= 0, got ${minClearanceAllFrames}`);
  // Note: capsule push-out can locally deflect a neighbor slightly, so check bounded stretch
  assert.ok(
    maxEdgeRatioObserved < 1.65,
    `Expected bounded cloth stretch, observed ratio ${maxEdgeRatioObserved}`
  );

  // Verify LOD switching: HIGH -> MEDIUM -> LOW -> distance auto-LOD
  assert.equal(cape.setLod(CLOTH_LOD_TIERS.MEDIUM), CLOTH_LOD_TIERS.MEDIUM);
  for (let i = 0; i < 20; i += 1) {
    cape.update(1 / 60, { windVec: { x: 4, y: 0, z: 8 }, characterVelocity: { x: 0, y: 0, z: 6 } });
  }
  assert.equal(cape.countNonFiniteValues(), 0);
  assert.ok(cape.measureMinCapsuleClearance() >= -1e-4);

  assert.equal(cape.setLod(CLOTH_LOD_TIERS.LOW), CLOTH_LOD_TIERS.LOW);
  for (let i = 0; i < 20; i += 1) {
    cape.update(1 / 60, { windVec: { x: -5, y: 0, z: 10 }, characterVelocity: { x: 1, y: 0, z: 5 } });
  }
  assert.equal(cape.countNonFiniteValues(), 0);
  assert.ok(cape.measureMinCapsuleClearance() >= -1e-4);

  // Distance auto-LOD step-down
  cape.update(1 / 60, { cameraDistanceM: 4.0 });
  assert.equal(cape.lod, CLOTH_LOD_TIERS.HIGH);
  cape.update(1 / 60, { cameraDistanceM: 12.0 });
  assert.equal(cape.lod, CLOTH_LOD_TIERS.MEDIUM);
  cape.update(1 / 60, { cameraDistanceM: 24.0 });
  assert.equal(cape.lod, CLOTH_LOD_TIERS.LOW);

  cape.dispose();
  assert.equal(cape.disposed, true);
  assert.equal(cape.mesh.userData.hybridDisposal.disposed, true);
});

test('W7-A.6 SoftClothAttachment3D: ingests real hybridRenderHints from pack_c6_route_c_cloaks_hair_expressions', () => {
  assert.equal(ROUTE_C_ENTRIES.length, 36);
  // Post Wave-9C/10C/15A/15B/15C/17B modular v2 upgrades, rigid/skinned garments intentionally
  // drop top-level hybridRenderHints.softClothZones while dynamic cloaks/packs retain them
  // (9 active entries / 10 zones) and pre-migration variants live on entry.budgetVariant (28 / 32).
  const activeSoftEntries = ROUTE_C_ENTRIES.filter(
    (e) => Array.isArray(e.hybridRenderHints?.softClothZones) && e.hybridRenderHints.softClothZones.length > 0
  );
  assert.equal(activeSoftEntries.length, 9, `Expected 9 active soft-cloth entries in C6 pack, got ${activeSoftEntries.length}`);
  for (const e of ROUTE_C_ENTRIES) {
    const hasActiveZones = Array.isArray(e.hybridRenderHints?.softClothZones) && e.hybridRenderHints.softClothZones.length > 0;
    if (!hasActiveZones && e.id !== 'c6_rc_pack_march_bedroll') {
      assert.notEqual(
        e.hasDynamicCloth,
        true,
        `Dynamic-cloth entry ${e.id} unexpectedly missing top-level softClothZones`
      );
    }
  }

  const legacySoftEntries = ROUTE_C_ENTRIES.map((e) => e.budgetVariant || e).filter(
    (e) => Array.isArray(e.hybridRenderHints?.softClothZones) && e.hybridRenderHints.softClothZones.length > 0
  );
  assert.ok(legacySoftEntries.length >= 20, `Expected >= 20 legacy soft-cloth entries in C6 budgetVariants, got ${legacySoftEntries.length}`);

  const validateEntries = (entries, label) => {
    let built = 0;
    for (const entry of entries) {
      const attachments = createSoftClothAttachmentsForEntry(entry);
      assert.equal(attachments.length, entry.hybridRenderHints.softClothZones.length);

      for (let i = 0; i < attachments.length; i += 1) {
        const att = attachments[i];
        const zone = entry.hybridRenderHints.softClothZones[i];
        built += 1;

        assert.equal(att.clothZone, zone.zoneId);
        assert.equal(att.anchorBone, zone.anchorBoneId);
        assert.equal(att.spec.stiffness, zone.stiffness);
        assert.equal(att.spec.windScale, zone.windResponse);

        // Step 15 frames and validate domain budget + stability + anti-clipping
        for (let f = 0; f < 15; f += 1) {
          att.update(1 / 60, {
            windVec: { x: 5.0, y: 0.0, z: 6.0 },
            characterVelocity: { x: 0.0, y: 0.0, z: 4.5 },
          });
        }
        assert.equal(att.countNonFiniteValues(), 0, `NaN in C6 ${label} entry ${entry.id}/${zone.zoneId}`);
        assert.ok(
          att.measureMinCapsuleClearance() >= -1e-4,
          `Capsule clipping in C6 ${label} entry ${entry.id}/${zone.zoneId}`
        );
        const domRes = validateMeshByRenderDomain(att.mesh, RENDER_DOMAINS.SOFT_CLOTH);
        assert.equal(domRes.ok, true, `Domain validation failed for ${label} ${entry.id}: ${JSON.stringify(domRes.errors)}`);

        att.dispose();
        assert.equal(att.disposed, true);
      }
    }
    return built;
  };

  const activeZonesBuilt = validateEntries(activeSoftEntries, 'active');
  assert.equal(activeZonesBuilt, 10, `Expected 10 active C6 cloth zones built, got ${activeZonesBuilt}`);

  const legacyZonesBuilt = validateEntries(legacySoftEntries, 'budgetVariant');
  assert.ok(legacyZonesBuilt >= 25, `Expected >= 25 total C6 budgetVariant cloth zones built, got ${legacyZonesBuilt}`);
});

/* ============================================================================
 * 4. WaterFlowAndCascadeUpgrade & HeightFogAndAtmosphereUpgrade Tests
 * ========================================================================== */

test('W7-A.7 WaterFlowAndCascadeUpgrade: constructs across LOW/MEDIUM/HIGH, updates deterministically, obeys FLUID_WATER policy, and disposes cleanly', () => {
  const tiers = [SHADER_QUALITY_TIERS.LOW, SHADER_QUALITY_TIERS.MEDIUM, SHADER_QUALITY_TIERS.HIGH];

  // Procedural flow map check
  const flowTex = createProceduralFlowMapTexture({ size: 16, flowDir: { x: 1, z: 0 } });
  assert.equal(flowTex.isDataTexture, true);
  assert.equal(flowTex.image.data.length, 16 * 16 * 4);
  flowTex.dispose();

  for (const tier of tiers) {
    const waterMat = createFlowWaterMaterial({
      tier,
      waterPreset: 'mountain_stream',
    });
    assert.equal(waterMat.isShaderMaterial, true);
    assert.equal(waterMat.tier, tier);
    assert.equal(waterMat.userData.renderDomain, RENDER_DOMAINS.FLUID_WATER);
    assert.equal(Object.isFrozen(waterMat.defines), true, 'Static defines must be frozen');

    // Static #ifdef branch verification per tier
    if (tier === SHADER_QUALITY_TIERS.LOW) {
      assert.equal(waterMat.defines.FLOW_WATER_DUAL_PHASE, undefined);
      assert.equal(waterMat.defines.FLOW_WATER_CAUSTICS, undefined);
    } else if (tier === SHADER_QUALITY_TIERS.MEDIUM) {
      assert.equal(waterMat.defines.FLOW_WATER_DUAL_PHASE, 1);
      assert.equal(waterMat.defines.FLOW_WATER_SHORE_FOAM, 1);
      assert.equal(waterMat.defines.FLOW_WATER_CAUSTICS, undefined);
    } else {
      assert.equal(waterMat.defines.FLOW_WATER_DUAL_PHASE, 1);
      assert.equal(waterMat.defines.FLOW_WATER_CAUSTICS, 1);
    }

    // Deterministic update check
    const u1 = waterMat.update(1 / 60, 4.25, { x: 2.0, z: -1.5 }, { x: 0.4, y: 0.8, z: 0.4 });
    const u2 = waterMat.update(1 / 60, 4.25, { x: 2.0, z: -1.5 }, { x: 0.4, y: 0.8, z: 0.4 });
    assert.deepEqual(u1, u2);
    assert.ok(Number.isFinite(waterMat.uniforms.uFlowPhaseA.value));
    assert.ok(Number.isFinite(waterMat.uniforms.uFlowPhaseB.value));
    assert.ok(waterMat.uniforms.uFlowPhaseBlend.value >= 0 && waterMat.uniforms.uFlowPhaseBlend.value <= 1);

    const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(12, 12, 8, 8), waterMat);
    tagRenderDomain(waterMesh, RENDER_DOMAINS.FLUID_WATER);
    const waterDom = validateMeshByRenderDomain(waterMesh, RENDER_DOMAINS.FLUID_WATER);
    assert.equal(waterDom.ok, true, JSON.stringify(waterDom.errors));

    waterMesh.geometry.dispose();
    waterMat.dispose();
    assert.equal(waterMat.userData.hybridDisposal.disposed, true);

    // Cascade ribbon + base splash mist sprites
    const cascade = createCascadeRibbonMesh({
      tier,
      widthM: 3.2,
      heightM: 7.5,
    });
    assert.equal(cascade.userData.renderDomain, RENDER_DOMAINS.FLUID_WATER);
    assert.equal(cascade.tier, tier);
    assert.ok(cascade.splashSprites.length >= 2);

    const c1 = cascade.update(1 / 60, 2.5, { x: 1.5, z: 0.5 }, { x: 0.3, y: 0.85, z: 0.4 });
    const c2 = cascade.update(1 / 60, 2.5, { x: 1.5, z: 0.5 }, { x: 0.3, y: 0.85, z: 0.4 });
    assert.deepEqual(c1, c2);
    for (const sp of cascade.splashSprites) {
      assert.ok(Number.isFinite(sp.position.x) && Number.isFinite(sp.position.y) && Number.isFinite(sp.position.z));
    }

    const cascDom = validateMeshByRenderDomain(cascade, RENDER_DOMAINS.FLUID_WATER);
    assert.equal(cascDom.ok, true, `Cascade failed FLUID_WATER validation on ${tier}: ${JSON.stringify(cascDom.errors)}`);

    cascade.dispose();
    assert.equal(cascade.userData.hybridDisposal.disposed, true);
  }

  assert.ok(Object.keys(WATER_BODY_PRESETS).length >= 6);
});

test('W7-A.8 HeightFogAndAtmosphereUpgrade: 3-tier height fog, sun shafts, and 5 GPU weather presets work across LOW/MEDIUM/HIGH with zero CSS blur and clean disposal', () => {
  assert.ok(HEIGHT_FOG_GLSL_CHUNK.includes('applyRouteCHeightFog'));
  assert.equal(WEATHER_PARTICLE_MODE_LIST.length, 6); // none + 5 weather fields
  assert.ok(Object.keys(REGION_FOG_PRESETS).length >= 5);

  const tiers = [SHADER_QUALITY_TIERS.LOW, SHADER_QUALITY_TIERS.MEDIUM, SHADER_QUALITY_TIERS.HIGH];

  for (const tier of tiers) {
    const ctrl = createHeightFogAtmosphereController({
      tier,
      regionPreset: 'morningstar_valley',
      weatherMode: WEATHER_PARTICLE_MODES.RAIN,
      seed: 1234,
    });

    assert.equal(ctrl.root.userData.renderDomain, RENDER_DOMAINS.ATMOSPHERE_FOG);
    const domRes = validateMeshByRenderDomain(ctrl.root, RENDER_DOMAINS.ATMOSPHERE_FOG);
    assert.equal(domRes.ok, true, `Atmosphere failed domain policy on ${tier}: ${JSON.stringify(domRes.errors)}`);
    assert.equal(domRes.stats.usesCssBlur, false);

    // Verify tier scaling of sun shafts and weather particle counts
    const stateBefore = ctrl.getState();
    if (tier === SHADER_QUALITY_TIERS.LOW) {
      assert.equal(stateBefore.activeSunShafts, 0);
      assert.equal(stateBefore.activeWeatherInstances, 160);
    } else if (tier === SHADER_QUALITY_TIERS.MEDIUM) {
      assert.equal(stateBefore.activeSunShafts, 3);
      assert.equal(stateBefore.activeWeatherInstances, 420);
    } else {
      assert.equal(stateBefore.activeSunShafts, 6);
      assert.equal(stateBefore.activeWeatherInstances, 900);
    }

    // Cycle all 5 GPU weather particle modes + none
    for (const mode of WEATHER_PARTICLE_MODE_LIST) {
      ctrl.setWeatherMode(mode, 0.85);
      const r1 = ctrl.update(1 / 60, 10.0, {
        focusPos: { x: 12, y: 4, z: -8 },
        windVec: { x: 3.0, y: 0.0, z: -2.0 },
        sunDir: { x: 0.4, y: 0.65, z: 0.5 },
        cloudCover: 0.2,
      });
      const r2 = ctrl.update(1 / 60, 10.0, {
        focusPos: { x: 12, y: 4, z: -8 },
        windVec: { x: 3.0, y: 0.0, z: -2.0 },
        sunDir: { x: 0.4, y: 0.65, z: 0.5 },
        cloudCover: 0.2,
      });
      assert.deepEqual(r1, r2, `Deterministic update mismatch for mode=${mode}`);
      if (mode === WEATHER_PARTICLE_MODES.NONE) {
        assert.equal(ctrl.weatherFieldMesh.visible, false);
      } else {
        assert.equal(ctrl.weatherFieldMesh.visible, true);
      }
    }

    // Verify 3-tier analytic height fog physics:
    // (a) denser at low ground elevation than high mountain elevation at equal distance
    // (b) monotonically increases with distance
    ctrl.setRegionFogPreset('morningstar_valley');
    const fogUniforms = ctrl.getFogUniforms();
    const lowFog = evaluateAnalyticHeightFog({ x: 0, y: 2, z: 0 }, { x: 0, y: 2, z: 60 }, fogUniforms);
    const highFog = evaluateAnalyticHeightFog({ x: 0, y: 45, z: 0 }, { x: 0, y: 45, z: 60 }, fogUniforms);
    const farFog = evaluateAnalyticHeightFog({ x: 0, y: 2, z: 0 }, { x: 0, y: 2, z: 220 }, fogUniforms);
    assert.ok(lowFog.groundFog > highFog.groundFog, 'Ground mist must decay with altitude');
    assert.ok(farFog.combinedFactor > lowFog.combinedFactor, 'Fog factor must increase with distance');
    assert.ok(farFog.horizonFog > lowFog.horizonFog, 'Horizon aerial scatter must engage at distance');
    assert.ok(farFog.combinedFactor >= 0 && farFog.combinedFactor <= 1);

    // Cycle all regional presets cleanly
    for (const presetId of Object.keys(REGION_FOG_PRESETS)) {
      ctrl.setRegionFogPreset(presetId);
      const evalRes = ctrl.evaluateHeightFogFactor({ x: 0, y: 3, z: 0 }, { x: 0, y: 3, z: 80 });
      assert.ok(Number.isFinite(evalRes.combinedFactor));
    }

    ctrl.dispose();
    assert.equal(ctrl.getState().disposed, true);
    assert.equal(ctrl.root.userData.hybridDisposal.disposed, true);
    // Idempotent second dispose
    ctrl.dispose();
  }
});

test('W7-A.9 Hygiene: Route C policy metadata and presets pass canonical zero-emoji / zero-spaced-dot text hygiene', () => {
  const hygiene = validateTextHygiene(
    {
      domains: RENDER_DOMAINS,
      policies: RENDER_DOMAIN_POLICIES,
      expressions: EXPRESSION_STATES,
      weatherModes: WEATHER_PARTICLE_MODES,
      waterPresets: Object.keys(WATER_BODY_PRESETS),
      regionFogPresets: Object.keys(REGION_FOG_PRESETS),
    },
    'routeC'
  );
  assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
});
