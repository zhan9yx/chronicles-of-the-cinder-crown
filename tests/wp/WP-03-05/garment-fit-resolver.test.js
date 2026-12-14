/**
 * @file tests/wp/WP-03-05/garment-fit-resolver.test.js
 * T(03-05) Automated Verification Suite for GarmentFitResolver and
 * 140-Garment 4-Layer Shell Offset + 18-Partition Body Mask Culling.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  BODY_REGIONS,
  FASHION_SLOTS,
  validateBodyProfile,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';

import {
  ALL_18_BODY_PARTITIONS,
  GARMENT_SHELL_LAYERS,
  JOINT_OVERLAP_RING_MAX_M,
  JOINT_OVERLAP_RING_MIN_M,
  MAX_STATIC_VISIBLE_PENETRATION_M,
  PLAYABLE_17_RACE_IDS,
  STATURE_SLIDER_TIERS,
  buildGarmentFitCacheKey,
  createContractCharacterRig3D,
  createGarmentFitResolver,
  measureOutfitPenetration,
  resolveCanonicalBodyProfile,
  resolveMonotonicSlotOffsets,
} from '../../../src/physics/GarmentFitResolver.js';

import WardrobeDefault, {
  FASHION_DYE_IDS,
  FASHION_GARMENTS_140_CATALOG,
  FASHION_GARMENTS_140_LIST,
  FASHION_SLOTS_7,
  FASHION_SLOT_IDS,
  HEROIC_RIG_VOXEL_M,
  WardrobeFashionAndDyeSystem3D,
  applyDualChannelGarmentDye,
  compileFashionGarmentMesh3D,
  getFashionGarmentById,
  getGarmentDescriptor,
  listAll140GarmentDescriptors,
  mountOutfitOnHeroicRig3D,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function countSceneNodes(rootObj) {
  let count = 0;
  rootObj.traverse(() => {
    count += 1;
  });
  return count;
}

function createMulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('T(03-05)-01: All 140 garments across 7 slots expose complete canonical shell/mask/dye/silhouette metadata and preserve original exports', () => {
  const all140 = listAll140GarmentDescriptors();
  assert.equal(all140.length, 140);
  assert.equal(FASHION_GARMENTS_140_LIST.length, 140);
  assert.equal(Object.keys(FASHION_GARMENTS_140_CATALOG).length, 140);
  assert.equal(ALL_18_BODY_PARTITIONS.length, 18);

  const countsBySlot = Object.fromEntries(FASHION_SLOTS.map((s) => [s, 0]));
  const seenLayers = new Set();

  for (const desc of all140) {
    assert.equal(typeof desc.garmentId, 'string');
    assert.equal(desc.garmentId, desc.id);
    assert.equal(getGarmentDescriptor(desc.garmentId), desc);
    assert.equal(getFashionGarmentById(desc.id), desc);

    assert.ok(FASHION_SLOTS.includes(desc.slotId), `Invalid slotId ${desc.slotId}`);
    assert.equal(desc.slotId, desc.slot);
    countsBySlot[desc.slotId] += 1;

    assert.ok(['L1', 'L2', 'L3', 'L4'].includes(desc.shellLayer), `Invalid shellLayer on ${desc.garmentId}`);
    seenLayers.add(desc.shellLayer);

    const band = GARMENT_SHELL_LAYERS[desc.shellLayer];
    assert.equal(desc.shellLayerIndex, band.index);
    assert.ok(
      desc.shellOffsetMeters >= band.minMeters && desc.shellOffsetMeters <= band.maxMeters,
      `Garment ${desc.garmentId} offset ${desc.shellOffsetMeters}m outside ${desc.shellLayer} [${band.minMeters}, ${band.maxMeters}]`
    );

    assert.ok(
      desc.jointOverlapRingMeters >= JOINT_OVERLAP_RING_MIN_M &&
        desc.jointOverlapRingMeters <= JOINT_OVERLAP_RING_MAX_M
    );

    assert.ok(Array.isArray(desc.coverageMask));
    assert.ok(Array.isArray(desc.preserveMask));
    const covSet = new Set(desc.coverageMask);
    for (const r of desc.coverageMask) {
      assert.ok(BODY_REGIONS.includes(r), `Unknown coverage BodyRegionId "${r}" on ${desc.garmentId}`);
    }
    for (const r of desc.preserveMask) {
      assert.ok(BODY_REGIONS.includes(r), `Unknown preserve BodyRegionId "${r}" on ${desc.garmentId}`);
      assert.equal(covSet.has(r), false, `Region "${r}" cannot be in both coverageMask and preserveMask`);
    }

    assert.equal(typeof desc.silhouetteArchetypeId, 'string');
    assert.ok(desc.silhouetteArchetypeId.length >= 4);
    assert.equal(desc.primaryDyeChannel.channelId, 'primary');
    assert.equal(desc.primaryDyeChannel.dyeable, true);
    assert.equal(desc.secondaryDyeChannel.channelId, 'secondary');
    assert.equal(desc.secondaryDyeChannel.dyeable, true);
    assert.equal(desc.hardwareFixedChannel.dyeable, false);
    assert.equal(desc.iconRecipe.assetId, desc.garmentId);
    assert.equal(desc.iconRecipe.projection, 'orthographic');
  }

  // Strictly 20 garments per slot across all 7 slots = 140
  for (const slotId of FASHION_SLOTS) {
    assert.equal(countsBySlot[slotId], 20, `Expected 20 garments in slot "${slotId}"`);
  }
  assert.deepEqual([...seenLayers].sort(), ['L1', 'L2', 'L3', 'L4']);

  // Verify default export bundle preserves legacy and new symbols
  assert.equal(typeof WardrobeDefault.mountOutfitOnHeroicRig3D, 'function');
  assert.equal(typeof WardrobeDefault.getGarmentDescriptor, 'function');
  assert.equal(typeof WardrobeDefault.listAll140GarmentDescriptors, 'function');
  assert.equal(WardrobeDefault.FASHION_SLOTS_7, FASHION_SLOTS_7);
  assert.equal(WardrobeDefault.FASHION_SLOT_IDS, FASHION_SLOT_IDS);
});

test('T(03-05)-02: Penetration detector catches unfitted .030m raw mesh clipping and verifies monotonic L1 < L2 < L3 < L4 7-slot outfits', () => {
  // 1. Prove measureOutfitPenetration catches raw unfitted .030m coat on broad Dwarf .036m rig
  const dwarfRig = createContractCharacterRig3D({
    raceId: 'dwarf',
    heightScale: 1.0,
    bodyBuildId: 'broad',
  });
  const rawGroup = compileFashionGarmentMesh3D('upper_sunspire_velvet_tailcoat');
  const rawTorsoCoat = rawGroup.userData.partMeshes.find(
    (m) => m.userData.targetPivot === 'torsoMesh'
  );
  rawTorsoCoat.userData.isMountedFashionPart = true;
  dwarfRig.torsoMesh.add(rawTorsoCoat);
  dwarfRig.root.userData.mountedFashionBySlot = {
    upper_outfit: {
      garmentId: 'upper_sunspire_velvet_tailcoat',
      shellLayer: 'L2',
      shellLayerIndex: 2,
      shellOffsetMeters: 0.027,
      partMeshes: [rawTorsoCoat],
    },
  };

  const unfittedAudit = measureOutfitPenetration(dwarfRig);
  assert.equal(unfittedAudit.ok, false, 'Unfitted .030m raw coat on broad .036m Dwarf must fail <=3mm penetration gate');
  assert.ok(unfittedAudit.maxVisiblePenetrationMeters > MAX_STATIC_VISIBLE_PENETRATION_M);

  // Clean up raw mesh and mount properly via mountOutfitOnHeroicRig3D + GarmentFitResolver
  dwarfRig.torsoMesh.remove(rawTorsoCoat);
  dwarfRig.root.userData.mountedFashionBySlot = {};

  const resolver = createGarmentFitResolver();
  const full7SlotOutfits = [
    {
      headwear_hat: 'hat_sunspire_velvet_cavalier',          // L4
      face_accessory: 'face_sunspire_noble_gold_monocle',    // L1
      upper_outfit: 'upper_sunspire_velvet_tailcoat',        // L2
      lower_outfit: 'lower_sunspire_court_riding_breeches',  // L1
      footwear_shoes: 'shoe_sunspire_cavalier_riding_boots', // L3
      cloak_backpiece: 'cloak_sunspire_ermine_winter_greatcape', // L4
      waist_ornament: 'waist_sunspire_heraldic_brass_belt',  // L3
    },
    {
      headwear_hat: 'hat_nomad_sable_ushanka',               // L3
      face_accessory: 'face_nomad_glacier_snow_goggles',     // L1
      upper_outfit: 'upper_nomad_steppe_falconer_jacket',    // L3
      lower_outfit: 'lower_nomad_festival_pleated_skirt',    // L2
      footwear_shoes: 'shoe_nomad_felt_lined_riding_boots',  // L3
      cloak_backpiece: 'cloak_nomad_wolffur_blizzard_greatcape', // L4
      waist_ornament: 'waist_nomad_kumis_silver_flask',      // L3
    },
    {
      headwear_hat: 'hat_common_bamboo_rain_kasa',           // L4
      face_accessory: 'face_common_tortoiseshell_glasses',   // L1
      upper_outfit: 'upper_common_patchwork_hemp_smock',     // L1
      lower_outfit: 'lower_common_patched_rolled_hemp_pants',// L1
      footwear_shoes: 'shoe_common_straw_wayfarer_sandals',  // L1
      cloak_backpiece: 'cloak_common_herbalist_bamboo_creel',// L4
      waist_ornament: 'waist_common_shopkeeper_abacus_pendant', // L3
    },
  ];

  const extremeBuilds = [
    { raceId: 'gnome', heightScale: 0.88, bodyBuildId: 'slender' },
    { raceId: 'dwarf', heightScale: 0.88, bodyBuildId: 'broad' },
    { raceId: 'human', heightScale: 1.0, bodyBuildId: 'balanced' },
    { raceId: 'dragonborn', heightScale: 1.14, bodyBuildId: 'broad' },
    { raceId: 'goliath', heightScale: 1.14, bodyBuildId: 'broad' },
  ];

  for (const build of extremeBuilds) {
    const rig = createContractCharacterRig3D(build);
    assert.equal(validateBodyProfile(rig.bodyProfile).ok, true);

    for (const outfit of full7SlotOutfits) {
      const descriptors = Object.values(outfit).map((id) => getGarmentDescriptor(id));
      const monoMap = resolveMonotonicSlotOffsets(descriptors);
      const byLayer = { 1: [], 2: [], 3: [], 4: [] };
      for (const info of monoMap.values()) {
        byLayer[info.shellLayerIndex].push(info.offsetMeters);
      }
      // Verify offset(L1) < offset(L2) < offset(L3) < offset(L4)
      for (const [low, high] of [[1, 2], [2, 3], [3, 4]]) {
        if (byLayer[low].length > 0 && byLayer[high].length > 0) {
          assert.ok(Math.max(...byLayer[low]) < Math.min(...byLayer[high]));
        }
      }

      mountOutfitOnHeroicRig3D(rig, outfit, { fitResolver: resolver });
      const audit = measureOutfitPenetration(rig);
      assert.equal(
        audit.ok,
        true,
        `7-slot outfit failed on ${build.raceId}@${build.heightScale}: ${JSON.stringify(audit)}`
      );
      assert.equal(audit.monotonicOffsetsVerified, true);
      assert.ok(audit.maxVisiblePenetrationMeters <= MAX_STATIC_VISIBLE_PENETRATION_M);
    }
  }
});

test('T(03-05)-03: Exhaustive 17 races x 3 stature scales (0.88 / 1.00 / 1.14) x 140 garments = 7,140 combinations satisfy static visible penetration <= 0.003m (3mm)', () => {
  assert.equal(PLAYABLE_17_RACE_IDS.length, 17);
  assert.deepEqual(STATURE_SLIDER_TIERS, [0.88, 1.0, 1.14]);
  const all140 = listAll140GarmentDescriptors();
  assert.equal(all140.length, 140);

  const resolver = createGarmentFitResolver({ maxCacheEntries: 512 });
  let verifiedCombinations = 0;
  let globalMaxPenetrationMeters = 0;

  for (const raceId of PLAYABLE_17_RACE_IDS) {
    for (const heightScale of STATURE_SLIDER_TIERS) {
      const rig = createContractCharacterRig3D({
        raceId,
        heightScale,
        bodyBuildId: 'balanced',
      });

      for (const desc of all140) {
        mountOutfitOnHeroicRig3D(
          rig,
          { [desc.slotId]: desc.garmentId },
          { fitResolver: resolver }
        );
        const audit = measureOutfitPenetration(rig);
        verifiedCombinations += 1;

        if (audit.maxVisiblePenetrationMeters > globalMaxPenetrationMeters) {
          globalMaxPenetrationMeters = audit.maxVisiblePenetrationMeters;
        }

        assert.equal(
          audit.invalidMatrixCount,
          0,
          `Invalid matrix/vertex on ${raceId}@${heightScale} wearing ${desc.garmentId}`
        );
        assert.ok(
          audit.maxVisiblePenetrationMeters <= MAX_STATIC_VISIBLE_PENETRATION_M,
          `Penetration ${audit.maxVisiblePenetrationMeters}m > 0.003m on ${raceId}@${heightScale} wearing ${desc.garmentId}`
        );
        assert.equal(audit.ok, true);
      }

      // Restore rig to naked at end of 140-item sweep and confirm 18/18 partitions visible
      mountOutfitOnHeroicRig3D(rig, {}, { fitResolver: resolver });
      assert.equal(rig.root.userData.activeBodyRegionMask.visiblePartitions.length, 18);
      assert.equal(rig.root.userData.activeBodyRegionMask.culledPartitions.length, 0);
    }
  }

  assert.equal(verifiedCombinations, 7140);
  assert.ok(globalMaxPenetrationMeters <= MAX_STATIC_VISIBLE_PENETRATION_M);
  // Body SDF pre-baked strictly once per (raceId, heightScale) = 51 times across 7,140 fits
  assert.equal(resolver.getStats().sdfEvaluations, 51);
});

test('T(03-05)-04: Combined monolithic-mesh rig (HeroicMiniatureSculptor3D topology) preserves child pivots, 8mm-15mm joint overlap rings, and base cape visibility', () => {
  const vs = HEROIC_RIG_VOXEL_M;
  const mat = new THREE.MeshStandardMaterial();

  // Build dense stepped Y-stacked quad bands on a single combined torsoMesh (PELVIS..NECK)
  function buildStackedBandGeometry(yStartVox, yEndVox, halfXVox, halfZVox) {
    const positions = [];
    const normals = [];
    const indices = [];
    let q = 0;
    for (let yv = yStartVox; yv < yEndVox; yv += 1) {
      const y0 = yv * vs;
      const y1 = (yv + 1) * vs;
      const hx = halfXVox * vs;
      const hz = halfZVox * vs;
      // Front (+Z) and Back (-Z) stepped quads per voxel slice
      positions.push(-hx, y0, hz, hx, y0, hz, hx, y1, hz, -hx, y1, hz);
      normals.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1);
      indices.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
      q += 1;

      positions.push(hx, y0, -hz, -hx, y0, -hz, -hx, y1, -hz, hx, y1, -hz);
      normals.push(0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1);
      indices.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
      q += 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normals), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(indices), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  const root = new THREE.Group();
  const baseTorsoGeom = buildStackedBandGeometry(-2, 18, 6.2, 4.0);
  const torsoMesh = new THREE.Mesh(baseTorsoGeom, mat);
  torsoMesh.name = 'torsoMesh';
  torsoMesh.position.set(0, 19 * vs, 0);
  root.add(torsoMesh);

  const capePivot = new THREE.Group();
  capePivot.name = 'capePivot';
  capePivot.position.set(0, 14 * vs, -3.8 * vs);
  const capeMesh = new THREE.Mesh(buildStackedBandGeometry(-12, 0, 5.0, 0.8), mat);
  capeMesh.name = 'capeMesh';
  capePivot.add(capeMesh);
  torsoMesh.add(capePivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.name = 'leftArmPivot';
  leftArmPivot.position.set(-8.75 * vs, 33 * vs, 0);
  const baseLArmGeom = buildStackedBandGeometry(-15, 2, 2.1, 2.1);
  const leftArmMesh = new THREE.Mesh(baseLArmGeom, mat);
  leftArmMesh.name = 'leftArmMesh';
  leftArmPivot.add(leftArmMesh);
  root.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.name = 'rightArmPivot';
  rightArmPivot.position.set(8.75 * vs, 33 * vs, 0);
  const rightArmMesh = new THREE.Mesh(baseLArmGeom, mat);
  rightArmMesh.name = 'rightArmMesh';
  rightArmPivot.add(rightArmMesh);
  root.add(rightArmPivot);

  const headPivot = new THREE.Group();
  headPivot.name = 'headPivot';
  headPivot.position.set(0, 35 * vs, 0);
  const headMesh = new THREE.Mesh(buildStackedBandGeometry(0, 10, 4.8, 5.0), mat);
  headMesh.name = 'headMesh';
  headPivot.add(headMesh);
  root.add(headPivot);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.name = 'leftLegPivot';
  leftLegPivot.position.set(-3.45 * vs, 19 * vs, 0);
  const baseLegGeom = buildStackedBandGeometry(-19, 0, 2.5, 2.6);
  const leftLegMesh = new THREE.Mesh(baseLegGeom, mat);
  leftLegMesh.name = 'leftLegMesh';
  leftLegPivot.add(leftLegMesh);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.name = 'rightLegPivot';
  rightLegPivot.position.set(3.45 * vs, 19 * vs, 0);
  const rightLegMesh = new THREE.Mesh(baseLegGeom, mat);
  rightLegMesh.name = 'rightLegMesh';
  rightLegPivot.add(rightLegMesh);
  root.add(rightLegPivot);

  root.userData.raceId = 'tiefling';
  root.userData.heightScale = 1.0;
  root.userData.bodyProfile = resolveCanonicalBodyProfile('tiefling', { heightScale: 1.0 });

  const resolver = createGarmentFitResolver();

  // Equip short-sleeved smock + wardrobe cloak
  mountOutfitOnHeroicRig3D(
    root,
    {
      upper_outfit: 'upper_common_patchwork_hemp_smock',
      cloak_backpiece: 'cloak_sunspire_heraldic_swallowtail',
    },
    { fitResolver: resolver }
  );

  // torsoMesh MUST remain visible so child capePivot & torsoCoatMesh remain visible!
  assert.equal(torsoMesh.visible, true);
  assert.notEqual(torsoMesh.geometry, baseTorsoGeom);
  assert.equal(torsoMesh.geometry.userData.__isBodyMaskFilteredView, true);
  assert.ok(torsoMesh.geometry.userData.__culledTriangles > 0);
  // 8mm-15mm joint overlap ring preserved at collar (CHEST<->NECK) and waist (ABDOMEN<->PELVIS)!
  assert.ok(torsoMesh.geometry.userData.__preservedOverlapRingTriangles > 0);
  // Short-sleeved smock culls UPPER_ARM while preserving FOREARM + elbow overlap ring!
  assert.ok(leftArmMesh.geometry.userData.__preservedOverlapRingTriangles > 0);
  // Built-in capeMesh hidden while custom cloak_backpiece is worn
  assert.equal(capeMesh.visible, false);

  const audit = measureOutfitPenetration(root);
  assert.equal(audit.ok, true);

  // Unequip all -> 100% bit-exact restoration of base geometries & built-in capeMesh
  mountOutfitOnHeroicRig3D(root, {}, { fitResolver: resolver });
  assert.equal(torsoMesh.geometry, baseTorsoGeom);
  assert.equal(leftArmMesh.geometry, baseLArmGeom);
  assert.equal(capeMesh.visible, true);
  assert.equal(root.userData.activeBodyRegionMask.visiblePartitions.length, 18);
});

test('T(03-05)-05: 500 consecutive random equip & unequip swaps keep scene node count bounded with 0 leaks and restore 18/18 body partitions', () => {
  const rig = createContractCharacterRig3D({
    raceId: 'beastkin_silverwolf_vanguard',
    heightScale: 1.08,
    bodyBuildId: 'balanced',
  });
  const resolver = createGarmentFitResolver({ maxCacheEntries: 160 });
  const all140 = listAll140GarmentDescriptors();
  const bySlot = {};
  for (const s of FASHION_SLOTS) {
    bySlot[s] = all140.filter((g) => g.slotId === s);
  }

  // Establish baseline naked node count
  mountOutfitOnHeroicRig3D(rig, {}, { fitResolver: resolver });
  const baselineNakedNodes = countSceneNodes(rig.root);

  const rng = createMulberry32(0x190305);
  const currentLoadout = {};
  let peakNodes = baselineNakedNodes;

  for (let step = 0; step < 500; step += 1) {
    if (step % 45 === 44) {
      // Periodically strip all 7 slots completely
      for (const s of FASHION_SLOTS) delete currentLoadout[s];
    } else {
      // Randomly equip, swap, or unequip 1-3 slots with random dyes
      const mutations = 1 + Math.floor(rng() * 3);
      for (let m = 0; m < mutations; m += 1) {
        const slotId = FASHION_SLOTS[Math.floor(rng() * FASHION_SLOTS.length)];
        if (rng() < 0.28) {
          delete currentLoadout[slotId];
        } else {
          const pool = bySlot[slotId];
          const picked = pool[Math.floor(rng() * pool.length)];
          const priDye = FASHION_DYE_IDS[Math.floor(rng() * FASHION_DYE_IDS.length)];
          const accDye = FASHION_DYE_IDS[Math.floor(rng() * FASHION_DYE_IDS.length)];
          currentLoadout[slotId] = {
            garmentId: picked.garmentId,
            primaryDyeId: priDye,
            accentDyeId: accDye,
          };
        }
      }
    }

    mountOutfitOnHeroicRig3D(rig, currentLoadout, { fitResolver: resolver });
    const nowNodes = countSceneNodes(rig.root);
    if (nowNodes > peakNodes) peakNodes = nowNodes;

    // Maximum possible mounted meshes across all 7 slots is 1+1+3+3+2+1+1 = 12 meshes
    assert.ok(
      nowNodes <= baselineNakedNodes + 12,
      `Node leak at step ${step}: expected <= ${baselineNakedNodes + 12}, got ${nowNodes}`
    );
  }

  // Final full unequip -> exact baseline node count and 18/18 body partitions visible!
  mountOutfitOnHeroicRig3D(rig, {}, { fitResolver: resolver });
  assert.equal(countSceneNodes(rig.root), baselineNakedNodes);
  assert.equal(rig.root.userData.activeBodyRegionMask.visiblePartitions.length, 18);
  assert.equal(rig.root.userData.activeBodyRegionMask.culledPartitions.length, 0);
  for (const partId of ALL_18_BODY_PARTITIONS) {
    assert.equal(rig.regionNodes[partId].visible, true, `Expected partition ${partId} restored to visible`);
  }
  assert.ok(resolver.getStats().fitCacheSize <= 160);
});

test('T(03-05)-06: Exact cache key format, 50 dye changes with 0 geometry rebuilds, and 0 SDF rebuilds during animation ticks', () => {
  // 1. Exact cache key contract check
  const key = buildGarmentFitCacheKey({
    raceId: 'elf',
    morphHash: 'm1234abcd',
    garmentId: 'upper_elven_leafvein_embroidered_tunic',
    shellLayer: 'L2',
    rigVersion: 1,
  });
  assert.equal(key, 'elf|m1234abcd|upper_elven_leafvein_embroidered_tunic|L2|v1');

  // 2. 50 consecutive dye changes via both mountOutfitOnHeroicRig3D and WardrobeFashionAndDyeSystem3D.dyeOwnedGarment
  const resolver = createGarmentFitResolver({ maxCacheEntries: 64 });
  const wardrobe = new WardrobeFashionAndDyeSystem3D({
    seedStarterHumbleOutfit: true,
    fitResolver: resolver,
  });
  const rig = createContractCharacterRig3D({
    raceId: 'elf',
    heightScale: 1.0,
    bodyBuildId: 'slender',
  });
  wardrobe.bindActorRig3D('player', rig);

  const statsAfterInitialMount = resolver.getStats();
  const initialRebuilds = statsAfterInitialMount.geometryRebuilds;
  const initialSdfEvals = statsAfterInitialMount.sdfEvaluations;
  const upperSlotBefore = rig.root.userData.mountedFashionBySlot.upper_outfit;
  const torsoCoatGeometryBefore = upperSlotBefore.partMeshes[0].geometry;

  const equippedSummary = wardrobe.getActorOutfitSummary('player');
  const upperUid = equippedSummary.slots.upper_outfit.uid;

  // 25 dye changes via wardrobe.dyeOwnedGarment + 25 dye changes via mountOutfitOnHeroicRig3D = 50 dye changes
  for (let i = 0; i < 25; i += 1) {
    const pri = FASHION_DYE_IDS[i % FASHION_DYE_IDS.length];
    const acc = FASHION_DYE_IDS[(i * 7 + 3) % FASHION_DYE_IDS.length];
    const res = wardrobe.dyeOwnedGarment(upperUid, {
      primaryDyeId: pri,
      accentDyeId: acc,
      consumeDyePouches: false,
    });
    assert.equal(res.ok, true);
  }

  const currentLoadout = {};
  for (const s of FASHION_SLOTS) {
    if (equippedSummary.slots[s]) {
      currentLoadout[s] = {
        garmentId: equippedSummary.slots[s].garmentId,
        primaryDyeId: equippedSummary.slots[s].primaryDyeId,
        accentDyeId: equippedSummary.slots[s].accentDyeId,
      };
    }
  }

  for (let i = 0; i < 25; i += 1) {
    currentLoadout.upper_outfit = {
      garmentId: currentLoadout.upper_outfit.garmentId,
      primaryDyeId: FASHION_DYE_IDS[(i + 11) % FASHION_DYE_IDS.length],
      accentDyeId: FASHION_DYE_IDS[(i * 5 + 1) % FASHION_DYE_IDS.length],
    };
    mountOutfitOnHeroicRig3D(rig, currentLoadout, { fitResolver: resolver });
  }

  const statsAfter50Dyes = resolver.getStats();
  assert.equal(
    statsAfter50Dyes.geometryRebuilds - initialRebuilds,
    0,
    'Pure dye changes must execute strictly 0 geometry rebuilds'
  );
  assert.equal(
    statsAfter50Dyes.sdfEvaluations - initialSdfEvals,
    0,
    'Pure dye changes must execute strictly 0 SDF evaluations'
  );
  assert.equal(
    rig.root.userData.mountedFashionBySlot.upper_outfit.partMeshes[0].geometry,
    torsoCoatGeometryBefore,
    'Mounted BufferGeometry instance must be reused 100% in-place across 50 dye changes'
  );

  // Also verify applyDualChannelGarmentDye protects hardwareFixedChannel vertices
  const beltMesh = rig.root.userData.mountedFashionBySlot.waist_ornament.partMeshes[0];
  const dyeBakeReport = applyDualChannelGarmentDye(beltMesh, {
    primaryDyeId: 'dye_lapis_royal_blue',
    accentDyeId: 'dye_cochineal_scarlet',
  });
  assert.ok(dyeBakeReport.hardwareProtectedVertices > 0);

  // 3. 120 skeletal animation frame ticks -> strictly 0 SDF rebuilds!
  const sdfBeforeAnim = resolver.getStats().sdfEvaluations;
  const rebuildsBeforeAnim = resolver.getStats().geometryRebuilds;
  for (let frame = 0; frame < 120; frame += 1) {
    const phase = frame * 0.1;
    rig.leftArmPivot.rotation.x = Math.sin(phase) * 0.55;
    rig.rightArmPivot.rotation.x = -Math.sin(phase) * 0.55;
    rig.leftLegPivot.rotation.x = -Math.sin(phase) * 0.45;
    rig.rightLegPivot.rotation.x = Math.sin(phase) * 0.45;
    rig.headPivot.rotation.y = Math.cos(phase * 0.5) * 0.25;
    rig.capePivot.rotation.x = 0.08 + Math.abs(Math.sin(phase)) * 0.14;
    resolver.onAnimationTick(rig, 1 / 60);
  }

  const statsAfterAnim = resolver.getStats();
  assert.equal(statsAfterAnim.animationTicks, 120);
  assert.equal(statsAfterAnim.sdfRebuildsDuringAnimation, 0);
  assert.equal(statsAfterAnim.sdfEvaluations - sdfBeforeAnim, 0);
  assert.equal(statsAfterAnim.geometryRebuilds - rebuildsBeforeAnim, 0);

  // Attempting an uncached SDF fit inside beginAnimationFrame() is explicitly rejected
  resolver.beginAnimationFrame();
  try {
    assert.throws(
      () =>
        mountOutfitOnHeroicRig3D(
          rig,
          { headwear_hat: 'hat_sunspire_velvet_cavalier' },
          { fitResolver: resolver }
        ),
      (err) => err && err.code === 'SDF_REBUILD_IN_ANIMATION_FORBIDDEN'
    );
  } finally {
    resolver.endAnimationFrame();
  }
});

test('T(03-05)-07: Zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive hygiene across all WP-03-05 deliverables', () => {
  const wpFiles = [
    'src/physics/GarmentFitResolver.js',
    'src/systems/WardrobeFashionAndDyeSystem3D.js',
    'tests/wp/WP-03-05/garment-fit-resolver.test.js',
    'docs/engineering/handoffs/WP-03-05.md',
  ];

  for (const relPath of wpFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      if (relPath.endsWith('WP-03-05.md')) continue;
      assert.fail(`Missing WP-03-05 deliverable: ${relPath}`);
    }
    const content = fs.readFileSync(absPath, 'utf8');
    const textCheck = validateTextHygiene(content, relPath);
    assert.equal(
      textCheck.ok,
      true,
      `Text hygiene error in ${relPath}: ${JSON.stringify(textCheck.errors)}`
    );
    if (relPath.endsWith('.js')) {
      const smoothCheck = validateNoSmoothPrimitives(content, relPath);
      assert.equal(
        smoothCheck.ok,
        true,
        `Smooth primitive violation in ${relPath}: ${JSON.stringify(smoothCheck.errors)}`
      );
    }
  }
});
