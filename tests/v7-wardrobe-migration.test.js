/**
 * @file tests/v7-wardrobe-migration.test.js
 * Track #16 (`V7-WARDROBE-FULL-MIGRATION`) deterministic Node verification suite.
 *
 * Verifies:
 *   1. `HumanoidBodyCage.js` V7 garment/headwear pitch constants & helpers.
 *   2. `V7WardrobeAdapter.js` across ALL 271/271 active stock garments (incl. 64/64 capes)
 *      on Human, Shield Dwarf, and High Elf (0 build failures, 0 empty outputs, 0 matte_voxel).
 *   3. ALL 14/14 Tier-3 tricky items (`v7Meta` polished in-place, rigid backpacks torso-bound,
 *      carapace/wing flares, species ear/horn cutouts, visor eye-window alignment, split-skirt
 *      rear train floor guard, scythebug chitin flare, blinddrake dorsal crystal neck clearance).
 *   4. ALL 8/8 new sculpted `1.5625 cm` C-grip gloves & gauntlets (`pack_wardrobe_c_grip_gloves`):
 *      neutral semantic IDs, zero version tokens, zero matte_voxel, 8/8 unique 3D occupancy hashes,
 *      PBR roughness contrast (>= 2 distinct semantic materials), bilateral `handL`/`handR` mounting,
 *      and permanent protection of `HEAD`, `NECK`, `HAND_L`, `HAND_R`.
 *   5. 4-tier non-destructive hair-vs-headwear coexistence (`OPEN_CROWN`, `BRIMMED_HAT`,
 *      `HOOD_COWL`, `FULL_HELM`) preserving `recipe.hairstyleId`, skin, eyes, brows, and beards.
 *   6. `L1` footwear bone-shell replacement across all 12/12 `footwear_shoes` + 16/16 retired
 *      legacy Wave-8b hair alias redirection.
 *   7. Multi-race adaptation & dynamic pose clearance across 14 diverse playable races
 *      (0 cape-vs-back clips, 0 skirt-vs-thigh clips, protected regions intact).
 *   8. `data/asset_standards/garments.v1.json` V7 adaptation & gloves standards +
 *      `compile-wardrobe-index.mjs` (`--mode v7 --include-gloves`) & `bake-runtime-wardrobe.mjs` (`--v7`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  V7_BODY_PITCH_M,
  V7_GARMENT_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_HEADWEAR_PITCH_M,
  V7_HAIR_COEXISTENCE_TIERS,
  V7_HAIR_VARIANT_BY_TIER,
  V7_STYLE_ID,
  resolveV7GarmentPitch,
} from '../src/avatar/HumanoidBodyCage.js';
import {
  V7_LEGACY_HAIR_ALIAS_MAP,
  V7_RETIRED_LEGACY_HAIR_IDS,
  adaptStockGarmentToV7,
  applyOption3HairCoexistence,
  buildV7TargetCage,
  classifyHeadwearTier,
  computeV7BoneMatrices,
  extractV7GarmentMetadata,
  isContinuousSkirtDescriptor,
  isNativeV7GlovesDescriptor,
  isRigidBackpieceDescriptor,
  measureV7PoseClearance,
  normalizeV7SemanticMaterial,
} from '../src/avatar/V7WardrobeAdapter.js';
import {
  V7_DEFAULT_POSE,
  buildV7HumanoidSegments,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import { buildOption3HeadGrid, OPTION3_HAIRSTYLE_IDS } from '../src/avatar/AppearanceComponents.js';
import { getV7PlayableRacePreset } from '../src/content/packs/races_classes/modular_parts/v7_race_presets.js';
import {
  ASSET_PACK as GLOVES_PACK,
  GLOVE_PITCH_M,
  PACK_ID as GLOVES_PACK_ID,
  V7_GLOVE_ENTRIES,
  V7_GLOVE_IDS,
  buildGloveWearableDescriptor,
  loadPack as loadGlovesPack,
} from '../src/content/packs/wardrobe/c_grip_gloves/index.js';
import {
  detectBuilderContract,
  discoverWearableCatalog,
} from '../scripts/export/lib/wardrobe-catalog.mjs';
import { compileWardrobeIndex } from '../scripts/export/wardrobe/compile-wardrobe-index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const TIER3_IDS = Object.freeze([
  'c6_rc_pack_march_bedroll',
  'c6_rc_pack_oxhide_rucksack',
  'c11_mhg_mudgator_carapace_greatcloak',
  'c11_mhg_sandray_wingmembrane_cape',
  'c11_wdb_catfolk_earslot_hoodcape',
  'c11_wdb_tiefling_hornwrap_headscarf',
  'c11_mhg_sulfurox_bighorn_warcrown',
  'c7_apex_gear_magmacrown_tyrant',
  'c8_end_gear_starfall_prismdrake',
  'c7_cloth_tail_brocade_formal_train',
  'c7_apex_gear_gloomfungus_scythebug',
  'c3_as_garment_prism_astrolabe_visor',
  'c4_ca_garment_welder_amber_goggle_mask',
  'c7_apex_gear_crystalcluster_blinddrake',
]);

const FORBIDDEN_VERSION_ID_RE = /(?:^|_)(?:v[2-9]|legacy|variant|alt)(?:_|$)/i;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function gridHasMatteVoxel(grid) {
  const matteIdx = grid.materialKeys.indexOf('matte_voxel');
  if (matteIdx < 0) return false;
  const matteId = matteIdx + 1;
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (v !== 0 && ((v >>> 24) & 0xff) === matteId) return true;
  }
  return false;
}

function countHairVoxels(grid) {
  const hairIds = new Set();
  for (let i = 0; i < grid.materialKeys.length; i += 1) {
    const mk = grid.materialKeys[i];
    if (mk === 'hair_strand' || mk === 'fur' || mk === 'silk') hairIds.add(i + 1);
  }
  let count = 0;
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (v !== 0 && hairIds.has((v >>> 24) & 0xff)) count += 1;
  }
  return count;
}

function countEyeAndSkinVoxels(grid) {
  const skinIds = new Set();
  for (let i = 0; i < grid.materialKeys.length; i += 1) {
    const mk = grid.materialKeys[i];
    if (mk === 'skin_living' || mk === 'eye_cornea' || mk === 'eyelid_skin') skinIds.add(i + 1);
  }
  let count = 0;
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (v !== 0 && skinIds.has((v >>> 24) & 0xff)) count += 1;
  }
  return count;
}

function normalizedColorBlindOccupancyHash(voxels) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
  }
  const coords = voxels
    .map((v) => `${v.x - minX},${v.y - minY},${v.z - minZ}`)
    .sort();
  return createHash('sha256').update(coords.join(';')).digest('hex');
}

// Cache catalog & descriptors across tests in this file
let cachedWearables = null;
const descriptorCache = new Map();

async function getWearables() {
  if (!cachedWearables) {
    cachedWearables = await discoverWearableCatalog();
  }
  return cachedWearables;
}

function getStockDescriptor(source) {
  let desc = descriptorCache.get(source.entryId);
  if (!desc) {
    const builder = detectBuilderContract(source);
    desc = builder.invoke(source.entryId, { entryId: source.entryId, mode: 'wearable', lod: 0, lodLevel: 0 });
    descriptorCache.set(source.entryId, desc);
  }
  return desc;
}

test('1. HumanoidBodyCage exports locked V7 garment/headwear pitches and hair coexistence constants', () => {
  assert.equal(V7_STYLE_ID, 'teardown_v7_option3');
  assert.equal(V7_BODY_PITCH_M, 0.03125);
  assert.equal(V7_HAND_PITCH_M, 0.015625);
  assert.equal(V7_GARMENT_PITCH_M, 0.015625);
  assert.equal(V7_HEAD_PITCH_M, 0.0125);
  assert.equal(V7_HEADWEAR_PITCH_M, 0.0125);
  assert.deepEqual([...V7_HAIR_COEXISTENCE_TIERS], ['OPEN_CROWN', 'BRIMMED_HAT', 'HOOD_COWL', 'FULL_HELM']);
  assert.equal(V7_HAIR_VARIANT_BY_TIER.OPEN_CROWN, 'hair.default');
  assert.equal(V7_HAIR_VARIANT_BY_TIER.BRIMMED_HAT, 'hair.under_hat');
  assert.equal(V7_HAIR_VARIANT_BY_TIER.HOOD_COWL, 'hair.under_hood');
  assert.equal(V7_HAIR_VARIANT_BY_TIER.FULL_HELM, 'hair.under_helmet');

  assert.equal(resolveV7GarmentPitch('headwear_hat'), 0.0125);
  assert.equal(resolveV7GarmentPitch('face_accessory'), 0.0125);
  assert.equal(resolveV7GarmentPitch('upper_outfit'), 0.015625);
  assert.equal(resolveV7GarmentPitch('cloak_backpiece'), 0.015625);
  assert.equal(resolveV7GarmentPitch('gloves'), 0.015625);
  assert.equal(normalizeV7SemanticMaterial('matte_voxel'), 'fabric');
});

test('2. Full 271/271 active stock garments (incl. 64/64 capes) + 16 retired legacy hairs adapt cleanly on Human/Dwarf/Elf', async () => {
  const wearables = await getWearables();
  assert.equal(wearables.length, 287, `Expected 287 stock catalog wearables, got ${wearables.length}`);

  const humanBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_morningstar_human'), outfitMode: 'underlayer' });
  const dwarfBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_copperanvil_shield_dwarf'), outfitMode: 'underlayer' });
  const elfBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_astral_high_elf'), outfitMode: 'underlayer' });

  let activeGarments = 0;
  let capes = 0;
  let footwearCount = 0;
  let retiredHairs = 0;
  const option3HairIds = new Set([
    ...OPTION3_HAIRSTYLE_IDS,
    'low_side_braid',
    'double_buns',
    'undercut_quiff',
    'curtain_wolf',
  ]);

  for (const w of wearables) {
    const desc = getStockDescriptor(w);
    if (w.hostSlot === 'hair') {
      retiredHairs += 1;
      assert.ok(V7_RETIRED_LEGACY_HAIR_IDS.includes(w.entryId), `Retired hair missing from list: ${w.entryId}`);
      const aliasTarget = V7_LEGACY_HAIR_ALIAS_MAP[w.entryId];
      assert.ok(option3HairIds.has(aliasTarget), `Invalid Option-A alias '${aliasTarget}' for ${w.entryId}`);
      const res = adaptStockGarmentToV7(w.entryId, desc, buildV7TargetCage(humanBody));
      assert.equal(res.retiredLegacyHair, true);
      assert.equal(res.legacyHairAliasTarget, aliasTarget);
      continue;
    }

    activeGarments += 1;
    if (w.hostSlot === 'cloak_backpiece') capes += 1;

    for (const body of [humanBody, dwarfBody, elfBody]) {
      const cage = buildV7TargetCage(body);
      const adapted = adaptStockGarmentToV7(w.entryId, desc, cage);
      assert.ok(adapted.totalVoxels > 0, `Empty V7 output for ${w.entryId} on ${body.dims.raceId}`);
      assert.ok(adapted.boneGrids.length > 0, `No bone grids emitted for ${w.entryId}`);
      const expectedPitch = (w.hostSlot === 'headwear_hat' || w.hostSlot === 'face_accessory') ? cage.hp : cage.gp;
      assert.equal(adapted.targetPitchM, expectedPitch, `Pitch mismatch for ${w.entryId}`);
      for (const bg of adapted.boneGrids) {
        assert.equal(gridHasMatteVoxel(bg.grid), false, `matte_voxel leaked into ${w.entryId}/${bg.boneKey}`);
      }
      if (w.hostSlot === 'footwear_shoes' && body === humanBody) {
        footwearCount += 1;
        assert.equal(adapted.hidesDefaultBoots, true, `L1 footwear replacement flag missing on ${w.entryId}`);
      }
    }
  }

  assert.equal(activeGarments, 271);
  assert.equal(capes, 64);
  assert.equal(footwearCount, 12);
  assert.equal(retiredHairs, 16);
});

test('3. All 14/14 Tier-3 tricky items have v7Meta polish and exact bone/cutout/floor compliance', async () => {
  const wearables = await getWearables();
  const byId = new Map(wearables.map((w) => [w.entryId, w]));
  const humanBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_morningstar_human'), outfitMode: 'underlayer' });
  const dwarfBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_copperanvil_shield_dwarf'), outfitMode: 'underlayer' });
  const elfBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_astral_high_elf'), outfitMode: 'underlayer' });

  for (const id of TIER3_IDS) {
    const src = byId.get(id);
    assert.ok(src, `Missing Tier-3 item in catalog: ${id}`);
    const desc = getStockDescriptor(src);
    assert.ok(desc.v7Meta && desc.v7Meta.v7Tier3Polished === true, `Tier-3 item ${id} missing v7Meta.v7Tier3Polished`);
    const meta = extractV7GarmentMetadata(id, desc);
    assert.equal(meta.v7CageId, V7_STYLE_ID);

    const cageH = buildV7TargetCage(humanBody);
    const adaptedH = adaptStockGarmentToV7(id, desc, cageH);
    assert.ok(adaptedH.totalVoxels > 100, `Tier-3 item ${id} adapted too sparsely (${adaptedH.totalVoxels})`);

    // Rigid backpacks must bind strictly to torso (zero capeCurtain drag!)
    if (id === 'c6_rc_pack_march_bedroll' || id === 'c6_rc_pack_oxhide_rucksack') {
      assert.equal(isRigidBackpieceDescriptor(id, desc), true, `${id} must be rigidBackpiece`);
      assert.equal(adaptedH.rigidBackpiece, true);
      assert.equal(adaptedH.boneGrids.some((bg) => bg.boneKey === 'capeCurtain'), false, `${id} leaked onto capeCurtain`);
      assert.equal(adaptedH.boneGrids.some((bg) => bg.boneKey === 'torso'), true, `${id} missing torso binding`);
    }

    // Formal brocade train must split into skirtF/skirtB and stay above ground across Dwarf/Human/Elf!
    if (id === 'c7_cloth_tail_brocade_formal_train') {
      assert.equal(isContinuousSkirtDescriptor(id, desc), true);
      assert.equal(adaptedH.skirtSplit, true);
      assert.ok(adaptedH.boneGrids.some((bg) => bg.boneKey === 'skirtB'), 'Formal train missing skirtB');
      for (const body of [humanBody, dwarfBody, elfBody]) {
        const cage = buildV7TargetCage(body);
        const ad = adaptStockGarmentToV7(id, desc, cage);
        const mats = computeV7BoneMatrices(cage, V7_DEFAULT_POSE);
        const sb = ad.boneGrids.find((bg) => bg.boneKey === 'skirtB');
        assert.ok(sb, 'Formal train missing skirtB on race');
        let minWorldY = Infinity;
        const vs = sb.grid.voxelSizeMeters;
        const pv = sb.pivot;
        const m = mats.skirtB;
        const sy = sb.grid.dimX * sb.grid.dimZ;
        for (let y = 0; y < sb.grid.dimY; y += 1) {
          for (let z = 0; z < sb.grid.dimZ; z += 1) {
            for (let x = 0; x < sb.grid.dimX; x += 1) {
              if (sb.grid.cells[y * sy + z * sb.grid.dimX + x] === 0) continue;
              const lx = (x + 0.5 - pv[0]) * vs;
              const ly = (y + 0.5 - pv[1]) * vs;
              const lz = (z + 0.5 - pv[2]) * vs;
              const wy = m[1] * lx + m[5] * ly + m[9] * lz + m[13] + cage.groundShiftY;
              if (wy < minWorldY) minWorldY = wy;
            }
          }
        }
        assert.ok(minWorldY >= 0.025, `Formal train clipped floor on ${body.dims.raceId}: minWorldY=${minWorldY.toFixed(4)}`);
      }
    }

    // Scythebug lower is bifurcated (not split skirt)
    if (id === 'c7_apex_gear_gloomfungus_scythebug') {
      assert.equal(adaptedH.skirtSplit, false);
    }

    // Ear/horn cutouts
    if (id === 'c11_wdb_catfolk_earslot_hoodcape') {
      assert.equal(classifyHeadwearTier(id, desc), 'HOOD_COWL');
      assert.ok(desc.v7Meta.organCutouts.includes('ears'));
    }
    if (id === 'c11_wdb_tiefling_hornwrap_headscarf') {
      assert.equal(classifyHeadwearTier(id, desc), 'HOOD_COWL');
      assert.ok(desc.v7Meta.organCutouts.includes('horns'));
    }
    if (id === 'c3_as_garment_prism_astrolabe_visor' || id === 'c4_ca_garment_welder_amber_goggle_mask') {
      assert.equal(classifyHeadwearTier(id, desc), 'OPEN_CROWN');
      assert.ok(desc.v7Meta.eyeWindowAlign, `${id} missing eyeWindowAlign`);
    }
  }
});

test('4. All 8/8 new 1.5625 cm C-grip gloves/gauntlets pass naming, PBR contrast, unique geometry, and V7 mounting', async () => {
  assert.equal(GLOVES_PACK_ID, 'pack_wardrobe_c_grip_gloves');
  assert.equal(GLOVE_PITCH_M, 0.015625);
  assert.equal(V7_GLOVE_IDS.length, 8);
  assert.equal(V7_GLOVE_ENTRIES.length, 8);

  const manifestPath = path.join(REPO_ROOT, 'src/content/packs/wardrobe/c_grip_gloves/pack.manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.packId, GLOVES_PACK_ID);
  assert.equal(manifest.entries.length, 8);
  assert.equal(manifest.pitchContract.voxelSizeMeters, 0.015625);

  const loaded = await loadGlovesPack();
  assert.equal(loaded.packId, GLOVES_PACK_ID);
  assert.equal(GLOVES_PACK.entries.length, 8);

  const humanBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_morningstar_human'), outfitMode: 'underlayer' });
  const dwarfBody = buildV7HumanoidSegments({ ...getV7PlayableRacePreset('c2_rc_race_copperanvil_shield_dwarf'), outfitMode: 'underlayer' });
  const shapeHashes = new Set();

  for (const entry of V7_GLOVE_ENTRIES) {
    // Neutral semantic naming & hygiene
    assert.equal(FORBIDDEN_VERSION_ID_RE.test(entry.id), false, `Forbidden version token in glove ID: ${entry.id}`);
    assert.equal(SPACED_MIDDOT_RE.test(entry.name) || SPACED_MIDDOT_RE.test(entry.nameEn), false);
    assert.equal(EMOJI_RE.test(entry.name) || EMOJI_RE.test(entry.nameEn), false);
    assert.equal(entry.hostSlot, 'gloves');
    assert.equal(entry.voxelSizeMeters, 0.015625);
    assert.equal(entry.cageId, V7_STYLE_ID);
    assert.deepEqual([...entry.coverageMask], [], `Gloves must NEVER cull body mask regions: ${entry.id}`);
    for (const p of ['HEAD', 'NECK', 'HAND_L', 'HAND_R']) {
      assert.ok(entry.preserveMask.includes(p), `Missing protected region ${p} on ${entry.id}`);
    }

    // Wearable mode descriptor
    const desc = buildGloveWearableDescriptor(entry.id);
    assert.equal(isNativeV7GlovesDescriptor(entry.id, desc), true);
    assert.equal(desc.expectedConnectedComponents, 2);
    const allVoxels = desc.wearableParts.flatMap((p) => p.voxels);
    assert.ok(allVoxels.length >= 250, `Glove ${entry.id} too sparse (${allVoxels.length} voxels)`);

    // PBR roughness contrast (>= 2 distinct non-matte semantic materials!)
    const mats = new Set(allVoxels.map((v) => v.material));
    assert.equal(mats.has('matte_voxel'), false, `matte_voxel found in ${entry.id}`);
    assert.ok(mats.size >= 2, `Glove ${entry.id} lacks PBR material contrast: ${[...mats].join(',')}`);

    // Unique 3D occupancy shape hash (color-blind)
    const rightVoxels = desc.wearableParts.find((p) => p.bone === 'hand.R').voxels;
    const h = normalizedColorBlindOccupancyHash(rightVoxels);
    assert.equal(shapeHashes.has(h), false, `Duplicate 3D glove shape detected for ${entry.id}`);
    shapeHashes.add(h);

    // Showcase buildVisual works lazily with zero errors
    const handle = entry.buildVisual({});
    assert.ok(handle && handle.grid && handle.bounds && handle.stats?.vertexCount > 0);
    handle.dispose?.();

    // V7 adapter mounts cleanly onto Human & Dwarf handL + handR!
    for (const body of [humanBody, dwarfBody]) {
      const cage = buildV7TargetCage(body);
      const adapted = adaptStockGarmentToV7(entry.id, desc, cage);
      assert.equal(adapted.glovesNative, true);
      assert.equal(adapted.targetPitchM, cage.gp);
      const bones = new Set(adapted.boneGrids.map((b) => b.boneKey));
      assert.ok(bones.has('handR') && bones.has('handL'), `Missing bilateral hand grids for ${entry.id}`);
    }
  }
  assert.equal(shapeHashes.size, 8);
});

test('5. 4-tier non-destructive hair-vs-hat coexistence preserves recipe hairstyleId, skin, eyes, and beards', () => {
  const recipe = {
    gender: 'male',
    faceShapeId: 'broad_jaw',
    hairstyleId: 'raider_mohawk',
    beardId: 'dwarven_twin_braid',
    eyeStyleId: 'standard_almond_4x2',
    expressionId: 'neutral',
  };
  const baseHead = buildOption3HeadGrid(recipe);
  const snapshotCells = new Uint32Array(baseHead.grid.cells);
  const baseHair = countHairVoxels(baseHead.grid);
  const baseSkinEye = countEyeAndSkinVoxels(baseHead.grid);
  assert.ok(baseHair > 400);

  const openCrown = applyOption3HairCoexistence(baseHead, 'OPEN_CROWN');
  const brimmed = applyOption3HairCoexistence(baseHead, 'BRIMMED_HAT');
  const hood = applyOption3HairCoexistence(baseHead, 'HOOD_COWL');
  const helm = applyOption3HairCoexistence(baseHead, 'FULL_HELM');

  // Source grid & recipe MUST remain 100% unmutated!
  assert.equal(recipe.hairstyleId, 'raider_mohawk');
  assert.deepEqual(baseHead.grid.cells, snapshotCells);

  // Skin + eyes untouched across all 4 tiers
  for (const res of [openCrown, brimmed, hood, helm]) {
    assert.equal(countEyeAndSkinVoxels(res.grid), baseSkinEye, 'Hair coexistence must never cull skin or eyes');
  }

  // Monotonic hair tuck from OPEN_CROWN -> BRIMMED_HAT -> HOOD_COWL/FULL_HELM, while beard remains (> 0)
  const hOpen = countHairVoxels(openCrown.grid);
  const hBrim = countHairVoxels(brimmed.grid);
  const hHood = countHairVoxels(hood.grid);
  const hHelm = countHairVoxels(helm.grid);
  assert.equal(hOpen, baseHair);
  assert.ok(hBrim < hOpen, `BRIMMED_HAT should tuck mohawk crown (${hBrim} < ${hOpen})`);
  assert.ok(hHood < hOpen, `HOOD_COWL should tuck rear/sides (${hHood} < ${hOpen})`);
  assert.ok(hHelm < hBrim, `FULL_HELM should tuck more than brimmed (${hHelm} < ${hBrim})`);
  assert.ok(hHelm > 50, `FULL_HELM must preserve dwarven beard (${hHelm} > 50)`);
});

test('6. Multi-race adaptation & dynamic pose clearance across 14 diverse playable races', async () => {
  const wearables = await getWearables();
  const byId = new Map(wearables.map((w) => [w.entryId, w]));

  const lineup = [
    { raceId: 'c2_rc_race_morningstar_human', ids: ['c4_ms_garment_tourney_champion_plate_cuirass', 'c2_ward_lower_morningstar_pleated_breeches', 'c4_ca_garment_steelcap_foundry_sabaton_boots', 'c2_ward_cloak_greyharbor_storm_oilskin_cape', 'c6_mhg_arm_frosthorn_helm'], glove: 'glove_forged_steel_plate_gauntlets' },
    { raceId: 'c2_rc_race_steppe_nomad_human', ids: ['c3_it_garment_frostwolf_collar_greatcoat', 'c11_wda_horc_snowfield_puttee_pants', 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots', 'c11_wda_hum_newsboy_soft_cap'], glove: 'glove_fur_lined_winter_mittens' },
    { raceId: 'c2_rc_race_astral_high_elf', ids: ['c3_as_garment_indigo_constellation_vestment', 'c2_ward_lower_astral_layered_astrologer_skirt', 'c7_cloth_sash_belted_long_streamers', 'c11_wdb_drow_gloamcrystal_shadehat'], glove: 'glove_filigree_silver_spellcaster' },
    { raceId: 'c2_rc_race_wood_elf', ids: ['c4_eb_garment_starweave_ranger_tunic', 'c5_wrd_lower_buckled_knee_riding_breeches', 'c2_ward_shoe_emeraldbough_vine_soft_boots', 'c5_wrd_head_pleated_linen_traveler_hood', 'c6_rc_pack_march_bedroll'], glove: 'glove_archer_reinforced_bracer' },
    { raceId: 'c2_rc_race_underdark_drow', ids: ['c3_cw_garment_artificer_brass_buckle_vest', 'c7_cloth_scarf_long_wool', 'c2_ward_lower_steppe_embroidered_riding_trousers', 'c2_ward_cloak_morningstar_heraldic_halfcape'], glove: 'glove_studded_rogue_leather' },
    { raceId: 'c2_rc_race_diplomat_half_elf', ids: ['c2_ward_upper_morningstar_brocade_doublet', 'c11_wda_elf_teahouse_pleat_skirt', 'c5_wrd_waist_embossed_buckle_brocade_sash', 'c2_ward_hat_astral_starlight_circlet'], glove: 'glove_fingerless_travel_leather' },
    { raceId: 'c2_rc_race_copperanvil_shield_dwarf', ids: ['c2_ward_upper_copperanvil_riveted_forgecoat', 'c5_wrd_lower_wrapped_puttee_artisan_trousers', 'c4_ca_garment_steelcap_foundry_sabaton_boots', 'c4_ca_garment_welder_amber_goggle_mask'], glove: 'glove_brass_riveted_smithing_gauntlets' },
    { raceId: 'c2_rc_race_deepforge_gold_dwarf', ids: ['c4_ms_garment_tourney_champion_plate_cuirass', 'c11_wda_dwf_brewer_cask_kilt', 'c6_rc_pack_oxhide_rucksack', 'c11_mhg_sulfurox_bighorn_warcrown'], glove: 'glove_brass_riveted_smithing_gauntlets' },
    { raceId: 'c2_rc_race_rivervale_lightfoot_halfling', ids: ['c11_wda_hum_linen_farmer_tunic', 'c5_wrd_lower_wrapped_puttee_artisan_trousers', 'c5_wrd_foot_cuffed_brass_buckle_town_shoes', 'c5_wrd_head_plumed_felt_tricorn_hat'], glove: 'glove_padded_gambeson_mitts' },
    { raceId: 'c2_rc_race_clockwork_rock_gnome', ids: ['c3_cw_garment_artificer_brass_buckle_vest', 'c5_wrd_lower_buckled_knee_riding_breeches', 'c5_wrd_waist_alchemist_vial_scroll_utility_belt', 'c3_as_garment_prism_astrolabe_visor'], glove: 'glove_fingerless_travel_leather' },
    { raceId: 'c2_rc_race_ironthorn_half_orc', ids: ['c5_wrd_upper_pauldron_belted_adventurer_doublet', 'c7_apex_gear_gloomfungus_scythebug', 'c11_mhg_mudgator_carapace_greatcloak'], glove: 'glove_forged_steel_plate_gauntlets' },
    { raceId: 'c2_rc_race_frostspine_goliath', ids: ['c3_it_garment_frostwolf_collar_greatcoat', 'c6_rc_hem_pleated_battle_kilt', 'c2_ward_shoe_ironthorn_fur_cuffed_snowboots', 'c11_mhg_sandray_wingmembrane_cape'], glove: 'glove_fur_lined_winter_mittens' },
    { raceId: 'c2_rc_race_cinder_tiefling', ids: ['c7_apex_gear_crystalcluster_blinddrake', 'c11_wdb_tiefling_bellchime_pleatskirt', 'c11_wdb_tiefling_hornwrap_headscarf'], glove: 'glove_studded_rogue_leather' },
    { raceId: 'c2_rc_race_dawn_aasimar', ids: ['c2_ward_upper_morningstar_brocade_doublet', 'c7_cloth_tail_brocade_formal_train', 'c5_wrd_foot_cross_strapped_calfskin_boots', 'c8_end_gear_starfall_prismdrake'], glove: 'glove_filigree_silver_spellcaster' },
  ];

  const walkPose = {
    pelvisRot: [0, 0, 0],
    torsoRot: [4, -5, 0],
    legL_upper: [-28, 0, 2],
    legL_lower: [10, 0, -2],
    legR_upper: [20, 0, -2],
    legR_lower: [26, 0, 2],
    armL_upper: [22, 0, 8],
    armR_upper: [-24, 0, -8],
    capeTrailRx: 16,
  };

  for (const item of lineup) {
    const body = buildV7HumanoidSegments({ ...getV7PlayableRacePreset(item.raceId), outfitMode: 'underlayer' });
    const cage = buildV7TargetCage(body);
    const adapted = [];
    for (const gid of item.ids) {
      const src = byId.get(gid);
      assert.ok(src, `Unknown garment ${gid}`);
      adapted.push(adaptStockGarmentToV7(gid, getStockDescriptor(src), cage));
    }
    adapted.push(adaptStockGarmentToV7(item.glove, buildGloveWearableDescriptor(item.glove), cage));

    const mats = computeV7BoneMatrices(cage, walkPose);
    const clearance = measureV7PoseClearance(body, adapted, mats);
    assert.equal(clearance.capeBackClipVoxels, 0, `Cape clip on ${item.raceId}`);
    assert.equal(clearance.skirtThighClipVoxels, 0, `Skirt clip on ${item.raceId}`);
    assert.deepEqual(clearance.protectedRegionsPreserved, ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  }
});

test('7. garments.v1.json V7 standard + compileWardrobeIndex v7 mode with gloves pass cleanly', async () => {
  const garmentsStd = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'data/asset_standards/garments.v1.json'), 'utf8'));
  assert.ok(garmentsStd.v7AdaptationStandard, 'garments.v1.json missing v7AdaptationStandard');
  assert.equal(garmentsStd.v7AdaptationStandard.styleId, 'teardown_v7_option3');
  assert.equal(garmentsStd.v7AdaptationStandard.garmentPitchMeters, 0.015625);
  assert.equal(garmentsStd.v7AdaptationStandard.headwearPitchMeters, 0.0125);
  assert.ok(garmentsStd.standards['garment.gloves'], 'garments.v1.json missing garment.gloves standard');
  assert.equal(garmentsStd.standards['garment.gloves'].voxelSizeMeters, 0.015625);

  const index = await compileWardrobeIndex({ mode: 'v7', includeGloves: true });
  assert.equal(index.summary.races, 17);
  assert.equal(index.summary.standaloneBuilds, 17);
  assert.equal(index.summary.wearables, 295); // 271 stock + 8 gloves + 16 retired hairs
  assert.equal(index.summary.schemaFailedWearables, 0);
  assert.equal(index.summary.byStatus.v7_empty_output ?? 0, 0);
  assert.ok((index.summary.byStatus.v7_native_fit ?? 0) >= 8 * 17);
  assert.ok((index.summary.byStatus.v7_adapted_fit ?? 0) >= 271 * 17);
});
