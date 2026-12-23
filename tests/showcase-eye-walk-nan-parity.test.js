/**
 * @file tests/showcase-eye-walk-nan-parity.test.js
 * Comprehensive regression suite covering:
 *   1. LivingEyeController baked eye_cornea reconciliation across all 8 Bucket B creatures
 *      (0 double eyes, 0 floating offsets, 0 oversized blink shutters, solid orbital backing)
 *   2. HeroPose smooth C1 dual-leg walk gait cycle + zero-clipping Hero-V3 wardrobe clearance
 *   3. Restored c2_fauna_frost_woolly_mammoth cranium + all 13 coatFlowRelief creatures
 *   4. Automated QA parity gates (eye parity, NaN/missing-bone, seams, building contacts, vs sync)
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';

import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import {
  attachLivingEyeController,
  extractBakedCorneaClusters,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import { heroPose, HERO_POSES } from '../src/avatar/hero/HeroPose.js';
import { buildHeroBody } from '../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../src/avatar/hero/HeroOutfits.js';
import { fitHeroOutfit, auditHeroPose } from '../src/avatar/hero/HeroFit.js';
import {
  evaluateAssetQaParity,
  evaluateBoneReliefParity,
  evaluateBuildingContactParity,
  evaluateEyeParity,
  evaluateMetadataSyncParity,
} from '../scripts/engineering/lib/qa-parity-gates.mjs';

const BUCKET_B_CREATURE_IDS = Object.freeze([
  'c2_fauna_northern_grey_wolf',
  'c2_pet_golden_retriever_hound',
  'c2_pet_orange_tabby_hearth_cat',
  'c4_eb_pet_emerald_glade_fawn',
  'c6_mhe_frosthorn_stag',
  'c5_pet_hearth_ginger_cat',
  'c6_mhe_cragback_lizard',
  'c5_pet_perch_crested_parakeet',
]);

const FIXED_NAN_RELIEF_FILES = Object.freeze([
  '../src/content/packs/fauna/b6_p2_frost_woolly_mammoth.js',
  '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_donkey.js',
  '../src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_hardy_grey_pack_mule.js',
  '../src/content/packs/pets/p3f_pack_companion_burro.js',
  '../src/content/packs/pets/wow_mounts_caravans_companions/p3f_twin_hump_pack_camel.js',
  '../src/content/packs/pets/rare_color_morph_companions/p3f_greysail_twinsaddle_mule.js',
  '../src/content/packs/pets/rare_color_morph_companions/p3f_coral_bay_camel.js',
  '../src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_ironmane_splitwood_boar.js',
  '../src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_sulfur_twinhorn_bull.js',
  '../src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_redhorn_aurochs.js',
  '../src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_obsidian_boar.js',
  '../src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_icecrown_mammoth.js',
  '../src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_prismhorn_monocular.js',
  '../src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_frostbone_archmammoth.js',
]);

async function loadEntriesById(ids) {
  const want = new Set(ids);
  const found = new Map();
  for (const rec of packSources()) {
    if (found.size === want.size) break;
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries || []) {
      if (want.has(entry.id)) {
        found.set(entry.id, { entry, packId: rec.packId });
      }
    }
  }
  return found;
}

test('LivingEyeController eliminates double eyes, floating stale sockets, and oversized shutters on all 8 Bucket B creatures', async () => {
  const entries = await loadEntriesById(BUCKET_B_CREATURE_IDS);
  assert.equal(entries.size, BUCKET_B_CREATURE_IDS.length, 'all 8 Bucket B creatures must exist in catalog');

  for (const id of BUCKET_B_CREATURE_IDS) {
    const { entry } = entries.get(id);
    const handle = entry.buildVisual({ lodLevel: 0 });
    const cv = convertHandleToThreeGroup(handle, false, 0, entry);
    try {
      const runtimeVs = handle.stats.voxelSizeMeters;
      assert.ok(Number.isFinite(runtimeVs) && runtimeVs > 0, `${id}: runtime voxelSizeMeters`);

      const eyes = attachLivingEyeController(cv.group, { entry, handle });
      assert.equal(eyes.mounted, true, `${id}: controller must mount`);
      assert.equal(eyes.optionB, true, `${id}: Option 2 eye assemblies must mount`);
      assert.equal(eyes.eyeAssemblies.length, 2, `${id}: expected 2 eye assemblies`);
      assert.ok(eyes.explicitNodes.length > 0, `${id}: expected explicit baked eye_cornea`);

      // 1. ZERO double eyes: every explicit baked eye_cornea mesh MUST be hidden when replaced
      const visibleExplicit = eyes.explicitNodes.filter((n) => n.visible);
      assert.equal(visibleExplicit.length, 0, `${id}: baked eye_cornea must be hidden when Option 2 eyes mount`);

      // 2. Compare mounted assemblies directly against baked eye_cornea clusters
      const clusters = extractBakedCorneaClusters(eyes.explicitNodes, runtimeVs);
      assert.equal(clusters.length, 2, `${id}: expected 2 baked cornea clusters`);

      for (const a of eyes.eyeAssemblies) {
        // Exact runtime voxelSize (fixes frosthorn_stag 0.024->0.014 and emerald_glade_fawn 0.0115->0.009)
        assert.ok(Math.abs(a.vs - runtimeVs) <= 1e-6, `${id}: assembly vs (${a.vs}) must match runtime (${runtimeVs})`);
        // Solid orbital backing box present inside socket bounds
        assert.ok(a.backing && a.backing.visible, `${id}: solid orbital backing must exist`);
        // Match nearest cluster by side
        const cluster = clusters.find((c) => c.side === a.socket.side) || clusters[0];
        const driftV = Math.hypot(
          a.socket.center[0] - cluster.center[0],
          a.socket.center[1] - cluster.center[1],
          a.socket.center[2] - cluster.center[2]
        ) / runtimeVs;
        assert.ok(driftV <= 1.5, `${id} ${a.socket.side}: eye center drift ${driftV.toFixed(2)}v must be <= 1.5v`);

        // Tight blink shutter bounds: cols/rows <= baked cornea projected span + 1v
        const ax = a.socket.axis.replace('-', '');
        const bSpanX = Math.max(runtimeVs, cluster.max[0] - cluster.min[0]);
        const bSpanY = Math.max(runtimeVs, cluster.max[1] - cluster.min[1]);
        const bSpanZ = Math.max(runtimeVs, cluster.max[2] - cluster.min[2]);
        const [bCols, bRows] = ax === 'x'
          ? [Math.round(bSpanZ / runtimeVs), Math.round(bSpanY / runtimeVs)]
          : ax === 'y'
            ? [Math.round(bSpanX / runtimeVs), Math.round(bSpanZ / runtimeVs)]
            : [Math.round(bSpanX / runtimeVs), Math.round(bSpanY / runtimeVs)];
        assert.ok(a.cols <= bCols + 1, `${id}: shutter cols ${a.cols} must be <= baked cornea cols ${bCols} + 1`);
        assert.ok(a.rows <= bRows + 1, `${id}: shutter rows ${a.rows} must be <= baked cornea rows ${bRows} + 1`);

        // Full blink shutter stays flush inside socket & exact height = rows * vs
        eyes.update(0.2, { primitive: 'sleep', paused: false, distanceM: 1.4 });
        assert.equal(a.lid.visible, true, `${id}: sleep blink lid must be visible`);
        assert.ok(Math.abs(a.lid.scale.y - a.rows * a.vs) < 1e-6, `${id}: lid height must match cornea rows`);
        assert.ok(a.lid.position.z + a.lid.scale.z * 0.5 <= a.front + 1e-6, `${id}: lid must stay flush`);
      }

      // 3. Dispose restores original baked eye_cornea visibility cleanly
      eyes.dispose();
      assert.ok(eyes.explicitNodes.every((n) => n.visible === true), `${id}: dispose must restore baked eye_cornea visibility`);
    } finally {
      cv.dispose();
      handle.dispose?.();
    }
  }
});

test('LivingEyeController preserves baked-only eye_cornea visibility when eyeSockets are absent', () => {
  const root = new THREE.Group();
  const head = new THREE.Group();
  head.name = 'head';
  const cornea = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.02, 0.02),
    new THREE.MeshStandardMaterial({ name: 'eye_cornea', roughness: 0.4 })
  );
  cornea.userData.materialKey = 'eye_cornea';
  head.add(cornea);
  root.add(head);

  const eyes = attachLivingEyeController(root, { entry: { id: 'test_cornea_only_creature' } });
  assert.equal(eyes.mounted, true);
  assert.equal(eyes.optionB, false);
  assert.equal(eyes.eyeAssemblies.length, 0);
  assert.equal(cornea.visible, true, 'baked-only eye_cornea must stay visible');
  assert.ok(cornea.material.roughness <= 0.08);
  eyes.dispose();
  cornea.geometry.dispose();
  cornea.material.dispose();
});

test('c2_fauna_frost_woolly_mammoth restores full cranium and all 13 coatFlowRelief creatures build cleanly', async () => {
  for (const relPath of FIXED_NAN_RELIEF_FILES) {
    const mod = await import(relPath);
    const handle = mod.buildVisual({ lodLevel: 0 });
    try {
      const boneReport = evaluateBoneReliefParity(handle, mod, mod.ASSET_ENTRY || null);
      assert.equal(boneReport.emptyBoneCount, 0, `${relPath}: zero empty bones`);
      assert.equal(boneReport.nonFiniteBoneCount, 0, `${relPath}: zero non-finite vertices`);
      assert.equal(boneReport.nanReliefSuspect, false, `${relPath}: no NaN relief collapse`);
      assert.ok((handle.stats?.vertexCount || 0) > 10000, `${relPath}: substantial vertex count`);

      if (relPath.endsWith('b6_p2_frost_woolly_mammoth.js')) {
        const headMetric = boneReport.boneMetrics.find((b) => b.name === 'head');
        assert.ok(headMetric, 'mammoth must have head bone metric');
        assert.ok(headMetric.vertices > 20000, `mammoth head must have full cranium vertices (got ${headMetric.vertices})`);
        assert.ok(headMetric.min[2] < 0, `mammoth head minZ must reach behind pivot (no 31cm void; got ${headMetric.min[2]})`);
        assert.ok(headMetric.max[1] > 0.5, `mammoth domed cranium maxY must exceed 0.5m (got ${headMetric.max[1]})`);
      }
    } finally {
      handle.dispose?.();
    }
  }
});

test('HeroPose walk cycle is C1 smooth across [0, 2pi], extends trailing leg backward, bends elbows, and passes zero-clipping audits on lion and ranger', () => {
  const humanBody = buildHeroBody({ ears: 'human' });
  const { cage } = humanBody;

  const extractWorldPitchX = (matArr) => {
    // Transform downward limb vector [0, -1, 0] by matrix -> [vx, vy, vz]; pitchX = atan2(-vz, -vy)
    // Negative pitchX = forward swing (+Z); positive pitchX = backward extension (-Z).
    const vy = -matArr[5];
    const vz = -matArr[6];
    return Math.atan2(-vz, -vy);
  };
  const extractRollZ = (matArr) => Math.atan2(matArr[1], matArr[0]);
  const extractLocalRelPitchX = (parentArr, childArr) => {
    const pm = new THREE.Matrix4().fromArray(parentArr);
    const cm = new THREE.Matrix4().fromArray(childArr);
    const local = pm.clone().invert().multiply(cm);
    return extractWorldPitchX(local.elements);
  };

  const N = 64;
  const thighRWorld = [];
  const thighLWorld = [];
  const forearmRLocal = [];
  const upperArmRRoll = [];
  const pelvisBobY = [];

  for (let i = 0; i <= N; i += 1) {
    const phase = (i / N) * Math.PI * 2;
    const mats = heroPose(cage, { walkPhase: phase });
    thighRWorld.push(extractWorldPitchX(mats['thigh.R']));
    thighLWorld.push(extractWorldPitchX(mats['thigh.L']));
    forearmRLocal.push(extractLocalRelPitchX(mats['upperArm.R'], mats['forearm.R']));
    const shoulderM = new THREE.Matrix4().fromArray(mats['shoulder.R']);
    const armLocalM = shoulderM.clone().invert().multiply(new THREE.Matrix4().fromArray(mats['upperArm.R']));
    upperArmRRoll.push(extractRollZ(armLocalM.elements));
    // Pelvis vertical offset = (M * bindPelvis).y - bindPelvis.y
    const pelBone = cage.bones.find((b) => b.id === 'pelvis');
    const [px, py, pz] = pelBone.position;
    const m = mats.pelvis;
    const wy = m[1] * px + m[5] * py + m[9] * pz + m[13];
    pelvisBobY.push(wy - py);
  }

  // Periodic wrap continuity: phase 0 === phase 2*pi
  assert.ok(Math.abs(thighRWorld[0] - thighRWorld[N]) < 1e-6, 'walk cycle must be strictly 2pi periodic');

  // C1 continuity across full [0, 2pi] including phase = 0 and phase = pi (zero clamp kink!)
  let maxSecondDiff = 0;
  for (let i = 0; i < N; i += 1) {
    const prev = thighRWorld[(i - 1 + N) % N];
    const curr = thighRWorld[i];
    const next = thighRWorld[(i + 1) % N];
    const d2 = Math.abs(next - 2 * curr + prev);
    if (d2 > maxSecondDiff) maxSecondDiff = d2;
  }
  assert.ok(maxSecondDiff < 0.004, `thigh world pitch must be C1 smooth without clamp kink (max d2=${maxSecondDiff.toFixed(5)})`);

  // Both legs must reach BOTH forward swing (< -0.25 rad) AND backward extension (> +0.12 rad)
  assert.ok(Math.min(...thighRWorld) < -0.25, 'right thigh must swing forward smoothly');
  assert.ok(Math.max(...thighRWorld) > 0.12, 'trailing right thigh must extend smoothly backward (never frozen at 0)');
  assert.ok(Math.min(...thighLWorld) < -0.25, 'left thigh must swing forward smoothly');
  assert.ok(Math.max(...thighLWorld) > 0.12, 'trailing left thigh must extend smoothly backward');

  // Natural continuous elbow flexion throughout walk (never locked straight at 0)
  assert.ok(Math.max(...forearmRLocal) < -0.04, 'elbow must maintain natural anatomical flexion throughout walk');
  assert.ok(Math.min(...forearmRLocal) < -0.20, 'elbow must flex further on forward arm swing');

  // Zero chicken-wing double-frequency lateral flapping on upperArm roll
  const rollRange = Math.max(...upperArmRRoll) - Math.min(...upperArmRRoll);
  assert.ok(rollRange < 0.025, `upperArm lateral roll must not chicken-wing flap (range=${rollRange.toFixed(4)})`);

  // Subtle vertical pelvis bob (2x stride frequency)
  assert.ok(Math.max(...pelvisBobY) - Math.min(...pelvisBobY) > 0.01, 'pelvis must exhibit subtle vertical bob');

  // Verify 100% zero-clipping across all 4 static HERO_POSES AND sampled walkPhase frames on lion + ranger
  for (const [id, ears] of [['lion', 'human'], ['ranger', 'feline']]) {
    const body = buildHeroBody({ ears });
    const fitted = fitHeroOutfit(body, buildHeroOutfit(id, body));
    for (const staticPose of HERO_POSES) {
      const rep = auditHeroPose(fitted, heroPose(body.cage, staticPose));
      assert.equal(rep.passed, true, `${id} static pose ${staticPose} must pass`);
      assert.equal(rep.maxPenetrationM, 0, `${id} static pose ${staticPose} must keep 0 penetration`);
    }
    for (let k = 0; k < 12; k += 1) {
      const rep = auditHeroPose(fitted, heroPose(body.cage, { walkPhase: (k / 12) * Math.PI * 2 }));
      assert.equal(rep.passed, true, `${id} walkPhase frame ${k} must pass zero-clipping`);
      assert.equal(rep.bodyIntersections + rep.layerIntersections + rep.clothIntersections, 0, `${id} walkPhase frame ${k} must have 0 intersections`);
    }
  }
});

test('qa-parity-gates detects eye issues, missing/collapsed bones, building glass/cloth defects, and vs metadata drift', async () => {
  // 1. Eye parity gate on synced stag: verifies synced source passes vsMismatch & drift cleanly,
  //    synthetic stale socket triggers vsMismatch + drift, and live LivingEyeController has 0 doubleEyeRisk + 3 blink frames
  const stagMod = await import('../src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_frosthorn_stag.js');
  const stagHandle = stagMod.buildVisual({ lodLevel: 0 });
  try {
    const eyeRep = await evaluateEyeParity(stagHandle, stagMod, stagMod.ASSET_ENTRY || null);
    assert.equal(eyeRep.applicable, true);
    assert.equal(eyeRep.vsMismatch, false, 'synced stag EYE_SOCKETS voxelSize must match runtime 0.014');
    assert.ok(eyeRep.maxCenterDriftVoxels <= 1.5, 'synced stag EYE_SOCKETS must not drift from baked cornea');
    assert.equal(eyeRep.doubleEyeRisk, false, 'live LivingEyeController reconciliation must eliminate doubleEyeRisk');
    assert.equal(eyeRep.liveHiddenExplicitCount, 1, 'live controller must hide baked eye_cornea mesh');
    assert.equal(eyeRep.blinkFrames.length, 3, 'must evaluate 0.0 / 0.5 / 1.0 blink frames');
    assert.equal(eyeRep.blinkFrames[0].visibleLids, 0, 'open blink frame hides lids');
    assert.equal(eyeRep.blinkFrames[2].visibleLids, 2, 'closed blink frame shows both lids');

    const staleHandle = {
      ...stagHandle,
      eyeSockets: stagMod.EYE_SOCKETS.map((s) => ({
        ...s,
        voxelSize: 0.024,
        center: [s.center[0], s.center[1] + 0.12, s.center[2] + 0.12],
      })),
    };
    const staleEyeRep = await evaluateEyeParity(staleHandle, null, null, { mountLiveController: false });
    assert.equal(staleEyeRep.vsMismatch, true, 'must flag stale EYE_SOCKETS voxelSize 0.024 vs runtime 0.014');
    assert.ok(staleEyeRep.maxCenterDriftVoxels > 4, 'must flag floating socket center drift');
  } finally {
    stagHandle.dispose?.();
  }

  // 2. Missing-bone / NaN relief gate catches empty bone and collapsed head
  const badRig = {
    stats: { voxelSizeMeters: 0.02 },
    object3D: {
      name: 'root',
      children: [
        { name: 'torso', buffers: [{ positions: new Float32Array([0, 0, 0, 0.1, 0, 0, 0, 0.1, 0]), materialKey: 'fur' }], children: [] },
        { name: 'head', buffers: [], children: [] },
      ],
    },
  };
  const badBoneRep = evaluateBoneReliefParity(badRig);
  assert.equal(badBoneRep.emptyBoneCount, 1);
  assert.deepEqual(badBoneRep.emptyBones, ['head']);
  assert.equal(badBoneRep.nanReliefSuspect, true);

  // 3. Building contact gate catches occluded glass pane and floating cloth banner (> 2v gap)
  const solidWallPositions = [];
  // Build a solid wall block at x in [-1..1], y in [0..3], z in [0..0.2]
  for (let x = -1; x <= 1; x += 0.0625) {
    for (let y = 0; y <= 3; y += 0.0625) {
      solidWallPositions.push(x, y, 0.05, x + 0.05, y, 0.05, x, y + 0.05, 0.05);
    }
  }
  const testBuilding = {
    category: 'building',
    stats: { voxelSizeMeters: 0.0625 },
    object3D: {
      name: 'building_root',
      buffers: [{ positions: new Float32Array(solidWallPositions), materialKey: 'stone_wall' }],
      children: [],
    },
    glassPanes: [
      // Occluded directly inside the solid wall
      { position: [0, 1.5, 0.05], size: [0.6, 0.8], rotationY: 0 },
      // Clear window outside solid wall
      { position: [3.0, 1.5, 0.05], size: [0.6, 0.8], rotationY: 0 },
    ],
    clothParts: [
      // Floating banner 2m away from any solid support
      { position: [0, 2.0, 2.5], size: [0.5, 1.0], pin: 'top' },
      // Anchored banner pinned flush to the wall at z = 0.05
      { position: [0, 1.5, 0.05], size: [0.5, 1.0], pin: 'top' },
    ],
  };
  const bldgRep = evaluateBuildingContactParity(testBuilding);
  assert.equal(bldgRep.applicable, true);
  assert.equal(bldgRep.glassPaneCount, 2);
  assert.equal(bldgRep.occludedGlassCount, 1, 'must catch solid-occluded glass pane');
  assert.ok(bldgRep.maxGlassOcclusionRatio > 0.5);
  assert.equal(bldgRep.clothPartCount, 2);
  assert.equal(bldgRep.floatingClothCount, 1, 'must catch floating cloth banner > 2v from solid support');

  // 4. Metadata vs sync gate flags stale declaredVs (0.1 vs runtime 0.0625) and passes synced
  const staleVsRep = evaluateMetadataSyncParity(testBuilding, null, { vs: 0.1 });
  assert.equal(staleVsRep.vsSynced, false);
  const syncedVsRep = evaluateMetadataSyncParity(testBuilding, null, { vs: 0.0625 });
  assert.equal(syncedVsRep.vsSynced, true);

  // 5. Full evaluateAssetQaParity on fixed frost_woolly_mammoth passes bone & double-eye checks
  const mamMod = await import('../src/content/packs/fauna/b6_p2_frost_woolly_mammoth.js');
  const mamHandle = mamMod.buildVisual({ lodLevel: 0 });
  try {
    const mamQa = await evaluateAssetQaParity({ handle: mamHandle, mod: mamMod, entry: mamMod.ASSET_ENTRY || null });
    assert.equal(mamQa.boneRelief.nanReliefSuspect, false);
    assert.equal(mamQa.boneRelief.emptyBoneCount, 0);
    assert.equal(mamQa.eyeParity.doubleEyeRisk, false);
  } finally {
    mamHandle.dispose?.();
  }
});
