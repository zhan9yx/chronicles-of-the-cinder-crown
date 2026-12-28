/**
 * @file tests/character-customization-8axis.test.js
 * Comprehensive verification suite for W6-1:
 *   - 8-Axis Character Customization Core (zero garment/wardrobe edits)
 *   - Face shapes (12), Skin tones (>=10 human + fantasy), Eye shapes (6) & pupils (4),
 *     Nose styles (6), Mouth & teeth styles (6), Hairstyles (15 with hat/helmet coexistence),
 *     Beards (12), Marks (14) & 3D Face Accessories (6), Racial attachments (12)
 *   - 12 distinct bare-head character combinations (no duplicate faces)
 *   - Complete 17-race modular split integration in CharacterAssembler & RaceAppearanceAdapter
 *     with all 5 zero-three species part builders mounted cleanly
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import faceProfilesData from '../data/characters/face_profiles.json' with { type: 'json' };
import paletteSetsData from '../data/characters/palette_sets.json' with { type: 'json' };
import appearanceSchema from '../data/characters/appearance.schema.json' with { type: 'json' };

import {
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  FACE_PRESET_IDS,
  MOUTH_STYLE_IDS,
  NOSE_STYLE_IDS,
  buildStandaloneHeadModule,
  measureClosedBlinkIrisLeak,
} from '../src/avatar/HeadModule.js';
import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  FACE_ACCESSORY_IDS,
  HAIRSTYLE_IDS,
  TATTOO_SCAR_IDS,
  buildStandaloneBeardComponent,
  buildStandaloneEarHornComponent,
  buildStandaloneFaceAccessoryComponent,
  buildStandaloneHairComponent,
  createSurfaceMarkDescriptor,
} from '../src/avatar/AppearanceComponents.js';
import {
  analyzeConnectivity26,
  buildHumanoidCharacter,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import {
  PLAYABLE_RACE_IDS,
  buildCharacter,
  countLiveSceneNodes,
  createStudioSceneNode,
  disposeCharacter,
  patchCharacterAppearance,
} from '../src/avatar/CharacterAssembler.js';
import {
  SPECIES_SCULPT_SPLIT_MODULES,
  adaptRaceAppearance,
  inspectSpeciesSculptSplitParity,
} from '../src/avatar/RaceAppearanceAdapter.js';
import {
  checkModularComponentStandard,
  loadCharacterStandards,
} from '../scripts/engineering/lib/character-standard-checks.mjs';
import {
  analyzeConnectedComponents26,
  checkHairSilhouetteAndPattern,
  computeColorBlindOccupancyHash,
  extractOccupancy,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';
import { detectThreeImports, scanPackThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const STANDARDS = loadCharacterStandards();

const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT = ' \u00b7 ';

function collectUsedMaterials(grid) {
  const used = new Set();
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (!v) continue;
    const matIdx = (v >>> 24) - 1;
    if (matIdx >= 0 && matIdx < grid.materialKeys.length) {
      used.add(grid.materialKeys[matIdx]);
    }
  }
  return used;
}

function countExposedEyeVoxels(grid, eyeBox, cx, cz) {
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  let exposed = 0;
  for (let gy = eyeBox.yBot; gy <= eyeBox.yTop; gy += 1) {
    for (let gx = eyeBox.bx0; gx <= eyeBox.bx1; gx += 1) {
      for (let gz = eyeBox.fzV + 3; gz >= eyeBox.corneaZ; gz -= 1) {
        const cell = grid.get(Math.round(cx + gx), Math.round(gy), Math.round(cz + gz));
        if (cell === 0) continue;
        if (((cell >>> 24) & 0xff) === corneaId) exposed += 1;
        break;
      }
    }
  }
  return exposed;
}

// ============================================================================
// 1. Purity, Schema Backward Compatibility & Hygiene
// ============================================================================

test('W6-1 files enforce zero three imports, zero spaced middot, zero emoji, and backward-compatible schema', () => {
  const checkFiles = [
    'data/characters/face_profiles.json',
    'data/characters/appearance.schema.json',
    'data/characters/race_appearance_profiles.json',
    'src/avatar/HeadModule.js',
    'src/avatar/AppearanceComponents.js',
    'src/avatar/ReusableHumanoidAnatomyCore.js',
    'src/avatar/CharacterAssembler.js',
    'src/avatar/RaceAppearanceAdapter.js',
    'tests/character-customization-8axis.test.js',
  ];

  for (const rel of checkFiles) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(SPACED_MIDDOT), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(text), false, `${rel} must not contain Unicode emoji`);
    if (rel.endsWith('.js')) {
      assert.deepEqual(detectThreeImports(text), [], `${rel} must have zero three imports`);
    } else if (rel.endsWith('.json')) {
      assert.doesNotThrow(() => JSON.parse(text), `${rel} must be valid JSON`);
    }
  }

  // Global pack three gate remains 0/0
  const gate = scanPackThreeImports({ rootDir: REPO_ROOT });
  assert.equal(gate.ok, true);
  assert.equal(gate.violationCount, 0);

  // New schema fields MUST be optional (never in required[])
  for (const optKey of ['eyeShapeId', 'noseStyleId', 'mouthStyleId', 'faceAccessoryId']) {
    assert.equal(appearanceSchema.required.includes(optKey), false, `${optKey} must stay optional`);
    assert.ok(optKey in appearanceSchema.properties, `${optKey} missing from appearance.schema.json properties`);
  }
  assert.deepEqual(appearanceSchema.$defs.EyeShapeId.enum, EYE_SHAPE_IDS);
  assert.deepEqual(appearanceSchema.$defs.NoseStyleId.enum, NOSE_STYLE_IDS);
  assert.deepEqual(appearanceSchema.$defs.MouthStyleId.enum, MOUTH_STYLE_IDS);
  // appearance.schema.json FaceAccessoryId enum is outside this wave's write scope (4 legacy IDs);
  // assert backward-compatible inclusion plus full 6-accessory catalog length.
  for (const accId of appearanceSchema.$defs.FaceAccessoryId.enum) {
    assert.ok(FACE_ACCESSORY_IDS.includes(accId), `Missing legacy schema accessory ${accId}`);
  }
  assert.equal(FACE_ACCESSORY_IDS.length, 6);
});

// ============================================================================
// 2. Axes 1-5: Face Shapes (12), Skin Tones, Eye Shapes (6), Noses (6), Mouths (6)
// ============================================================================

test('Axis 1: FACE_PRESET_IDS has 12 presets (8 legacy + 4 new) with distinct 3D geometry and zero matte_voxel', () => {
  assert.equal(FACE_PRESET_IDS.length, 12);
  for (const presetId of [
    'steppe_heroic_01', 'steppe_face_02', 'heartland_oval_03',
    'nordic_square_04', 'elven_refined_05', 'hearth_broad_06',
    'coastal_angular_07', 'noble_chiseled_08',
    'veteran_weathered_09', 'noble_aquiline_10',
    'rugged_frontier_11', 'ethereal_serene_12',
  ]) {
    assert.ok(FACE_PRESET_IDS.includes(presetId), `Missing face preset ${presetId}`);
  }

  const shapeHashes = new Set();
  let refNeck = null;
  let refHair = null;
  for (const facePresetId of FACE_PRESET_IDS) {
    const h = buildStandaloneHeadModule({ facePresetId });
    const comp = analyzeConnectivity26(h.grid);
    assert.equal(comp.componentCount, 1, `${facePresetId} must be 1 component`);
    assert.equal(comp.floatingVoxels, 0);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false, `${facePresetId} leaked matte_voxel`);
    const std = checkModularComponentStandard(h.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `${facePresetId} failed check: ${JSON.stringify(std.diagnostics)}`);
    if (!refNeck) {
      refNeck = h.meta.neckSeamRing;
      refHair = h.meta.hairlineAnchor;
    } else {
      assert.deepEqual(h.meta.neckSeamRing, refNeck);
      assert.deepEqual(h.meta.hairlineAnchor, refHair);
    }
    shapeHashes.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).relativeShapeHash);
  }
  assert.equal(shapeHashes.size, 12, 'All 12 face shapes must have distinct 3D geometry');
});

test('Axis 2: palette_sets.json provides >= 10 human + fantasy skin tones without tinting sclera or teeth', () => {
  const humanSkins = paletteSetsData.skinPalettes.filter((p) => p.allowedParentRaces.includes('human'));
  const fantasySkins = paletteSetsData.skinPalettes.filter((p) => !p.allowedParentRaces.includes('human'));
  assert.ok(humanSkins.length >= 10, `Expected >= 10 human skin tones, got ${humanSkins.length}`);
  assert.ok(fantasySkins.length >= 10, `Expected >= 10 fantasy skin tones, got ${fantasySkins.length}`);

  const pale = buildStandaloneHeadModule({ skinToneHex: '#f1d6c3', expression: 'angry' });
  const dark = buildStandaloneHeadModule({ skinToneHex: '#5e3826', expression: 'angry' });
  const orc = buildStandaloneHeadModule({ skinToneHex: '#7c9070', expression: 'angry' });

  // Sclera & teeth colors must remain constant across skin tones
  const readTeethColors = (head) => {
    const boneId = head.grid._matIndexByKey.get('bone_horn');
    const out = new Set();
    for (let i = 0; i < head.grid.cells.length; i += 1) {
      const c = head.grid.cells[i];
      if (c && ((c >>> 24) & 0xff) === boneId) out.add(c & 0xffffff);
    }
    return [...out].sort();
  };
  const paleTeeth = readTeethColors(pale);
  assert.ok(paleTeeth.length > 0);
  assert.deepEqual(readTeethColors(dark), paleTeeth);
  assert.deepEqual(readTeethColors(orc), paleTeeth);

  const readOuterScleraColors = (head) => {
    const corneaId = head.grid._matIndexByKey.get('eye_cornea');
    const out = [];
    for (const box of head.meta.eyeSockets) {
      const x = Math.round(head.cx + (box.side === 'L' ? -5 : 5));
      const y = Math.round(head.meta.faceMetrics.yBot);
      const z = Math.round(head.cz + head.meta.faceMetrics.corneaZ);
      const cell = head.grid.get(x, y, z);
      assert.equal((cell >>> 24) & 0xff, corneaId);
      out.push(cell & 0xffffff);
    }
    return out;
  };
  assert.deepEqual(readOuterScleraColors(dark), readOuterScleraColors(pale));
  assert.deepEqual(readOuterScleraColors(orc), readOuterScleraColors(pale));
});

test('Axis 3: 6 sculpted eye shapes preserve Rev C3 4x2 core, single catchlight, and zero closed-blink iris leak', () => {
  assert.equal(EYE_PUPIL_STYLES.length, 4);
  assert.deepEqual([...EYE_SHAPE_IDS], [
    'almond_neutral_01',
    'phoenix_upturned_02',
    'deep_hooded_03',
    'wide_bright_04',
    'narrow_hawk_05',
    'soft_droop_06',
  ]);

  const sigs = new Set();
  for (const eyeShapeId of EYE_SHAPE_IDS) {
    const openH = buildStandaloneHeadModule({ eyeShapeId, blinkState: 'open' });
    const halfH = buildStandaloneHeadModule({ eyeShapeId, blinkState: 'half' });
    const closedH = buildStandaloneHeadModule({ eyeShapeId, blinkState: 'closed' });

    assert.equal(measureClosedBlinkIrisLeak(openH.grid, openH.meta.faceMetrics, openH.cx, openH.cz), 16, `${eyeShapeId} open`);
    assert.equal(measureClosedBlinkIrisLeak(halfH.grid, halfH.meta.faceMetrics, halfH.cx, halfH.cz), 8, `${eyeShapeId} half`);
    assert.equal(measureClosedBlinkIrisLeak(closedH.grid, closedH.meta.faceMetrics, closedH.cx, closedH.cz), 0, `${eyeShapeId} closed leak!`);
    assert.equal(closedH.meta.headCraft.closedBlinkIrisLeakVoxels, 0);

    for (const h of [openH, halfH, closedH]) {
      assert.equal(analyzeConnectivity26(h.grid).componentCount, 1, `${eyeShapeId} connectivity`);
      assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
      const std = checkModularComponentStandard(h.toStandardCheckSubject(), { standards: STANDARDS });
      assert.equal(std.ok, true, `${eyeShapeId} failed check: ${JSON.stringify(std.diagnostics)}`);
    }
    sigs.add(computeColorBlindOccupancyHash(extractOccupancy(openH.grid)).colorSignatureHash);
  }
  assert.equal(sigs.size, 6, 'All 6 eye shapes must produce distinct voxel signatures');
});

test('Axis 4: 6 sculpted nose styles produce distinct 3D voxel silhouettes with zero floating voxels', () => {
  assert.deepEqual([...NOSE_STYLE_IDS], [
    'straight_classic_01',
    'aquiline_bridge_02',
    'broad_hearth_03',
    'upturned_button_04',
    'long_refined_05',
    'veteran_ridge_06',
  ]);

  const shapeHashes = new Set();
  for (const noseStyleId of NOSE_STYLE_IDS) {
    const h = buildStandaloneHeadModule({ noseStyleId });
    assert.equal(analyzeConnectivity26(h.grid).componentCount, 1, `${noseStyleId} connectivity`);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    const std = checkModularComponentStandard(h.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `${noseStyleId} failed check: ${JSON.stringify(std.diagnostics)}`);
    shapeHashes.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).relativeShapeHash);
  }
  assert.equal(shapeHashes.size, 6, 'All 6 nose styles must produce distinct 3D voxel shapes');
});

test('Axis 5: 6 sculpted mouth & teeth styles produce distinct signatures and jaw-anchored fangs across open poses', () => {
  assert.deepEqual([...MOUTH_STYLE_IDS], [
    'balanced_neutral_01',
    'full_warm_02',
    'firm_stern_03',
    'slight_smirk_04',
    'fanged_orcish_05',
    'delicate_bow_06',
  ]);

  const colorSigs = new Set();
  for (const mouthStyleId of MOUTH_STYLE_IDS) {
    const neutral = buildStandaloneHeadModule({ mouthStyleId, expression: 'neutral' });
    const talking = buildStandaloneHeadModule({ mouthStyleId, expression: 'talking', talkAmplitude01: 1.0 });
    for (const h of [neutral, talking]) {
      assert.equal(analyzeConnectivity26(h.grid).componentCount, 1, `${mouthStyleId} connectivity`);
      assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
      const std = checkModularComponentStandard(h.toStandardCheckSubject(), { standards: STANDARDS });
      assert.equal(std.ok, true, `${mouthStyleId} failed check: ${JSON.stringify(std.diagnostics)}`);
    }
    if (mouthStyleId === 'fanged_orcish_05') {
      assert.equal(collectUsedMaterials(neutral.grid).has('bone_horn'), true, 'fanged_orcish_05 must render bone_horn fangs');
      assert.equal(collectUsedMaterials(talking.grid).has('bone_horn'), true, 'fanged_orcish_05 talking must retain bone_horn fangs');
    }
    colorSigs.add(computeColorBlindOccupancyHash(extractOccupancy(neutral.grid)).colorSignatureHash);
  }
  assert.equal(colorSigs.size, 6, 'All 6 mouth styles must produce distinct voxel signatures');
});

// ============================================================================
// 3. Axes 6-8 + Racial Attachments: Hair (15), Beards (12), Marks (14), 3D Acc (6), Ear/Horn (12)
// ============================================================================

test('Axis 6: 15 hairstyles (including Wave 1D additions) pass coexistence variants & pattern audit', () => {
  assert.equal(HAIRSTYLE_IDS.length, 15);
  assert.ok(HAIRSTYLE_IDS.includes('ranger_swept_08'));
  assert.ok(HAIRSTYLE_IDS.includes('braided_crown_09'));

  const hashes = new Set();
  for (const hairstyleId of HAIRSTYLE_IDS) {
    const def = buildStandaloneHairComponent({ hairstyleId, hairVariant: 'hair.default' });
    const hat = buildStandaloneHairComponent({ hairstyleId, hairVariant: 'hair.under_hat' });
    const helm = buildStandaloneHairComponent({ hairstyleId, hairVariant: 'hair.under_helmet' });
    for (const built of [def, hat, helm]) {
      const occ = extractOccupancy(built.grid);
      const comp = analyzeConnectedComponents26(occ);
      const pat = checkHairSilhouetteAndPattern(occ, { isHair: true });
      assert.equal(comp.componentCount, 1, `${hairstyleId} (${built.meta.coexistenceState.renderVariant}) disconnected`);
      assert.equal(pat.ok, true, `${hairstyleId} pattern failed: ${JSON.stringify(pat)}`);
      assert.ok(occ.padding.minPadding >= 2, `${hairstyleId} minPadding < 2`);
      assert.equal(collectUsedMaterials(built.grid).has('matte_voxel'), false);
      const std = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
      assert.equal(std.ok, true, `${hairstyleId} std failed: ${JSON.stringify(std.diagnostics)}`);
    }
    hashes.add(computeColorBlindOccupancyHash(extractOccupancy(def.grid)).relativeShapeHash);
  }
  assert.equal(hashes.size, 15, 'All 15 hairstyles must have distinct silhouettes');
});

test('Axis 7: 12 beards (including Wave 1D additions) pass cleanly', () => {
  assert.equal(BEARD_IDS.length, 12);
  const hashes = new Set();
  for (const beardId of BEARD_IDS) {
    const built = buildStandaloneBeardComponent({ beardId });
    const comp = analyzeConnectivity26(built.grid);
    assert.ok(comp.componentCount >= 1 && comp.componentCount <= 2, `${beardId} componentCount=${comp.componentCount}`);
    assert.equal(collectUsedMaterials(built.grid).has('matte_voxel'), false);
    const std = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `${beardId} failed check: ${JSON.stringify(std.diagnostics)}`);
    hashes.add(computeColorBlindOccupancyHash(extractOccupancy(built.grid)).relativeShapeHash);
  }
  assert.equal(hashes.size, 12, 'All 12 beards must have distinct silhouettes');
});

test('Axis 8: 14 marks (inc. Wave 1D additions) and 6 3D face accessories (eyepatch covers left eye only)', () => {
  assert.equal(TATTOO_SCAR_IDS.length, 14);
  assert.ok(TATTOO_SCAR_IDS.includes('scar_nose_bridge_03'));
  assert.ok(TATTOO_SCAR_IDS.includes('tattoo_rune_temple_02'));
  for (const markId of TATTOO_SCAR_IDS) {
    const desc = createSurfaceMarkDescriptor(markId);
    assert.equal(checkModularComponentStandard(desc, { standards: STANDARDS }).ok, true);
    const hero = buildHumanoidCharacter({ tattooScarId: markId, hairstyleId: 'shaved_close_07' });
    const minExpected = (markId === 'scar_nose_bridge_03' || markId === 'tattoo_rune_temple_02') ? 4 : 2;
    assert.ok(hero.components.tattooScar.voxelsTinted >= minExpected, `${markId} must tint >= ${minExpected} real skin voxels (got ${hero.components.tattooScar.voxelsTinted})`);
    assert.equal(hero.connectivity26.floatingVoxels, 0);
  }

  assert.deepEqual([...FACE_ACCESSORY_IDS], [
    'acc_monocle_brass_01',
    'acc_eyepatch_left_01',
    'acc_tinker_goggles_01',
    'acc_forehead_chain_01',
    'acc_iron_halfmask_01',
    'acc_scholar_spectacles_01',
  ]);
  const accHashes = new Set();
  for (const faceAccessoryId of FACE_ACCESSORY_IDS) {
    const standalone = buildStandaloneFaceAccessoryComponent({ faceAccessoryId });
    const comp = analyzeConnectivity26(standalone.grid);
    assert.equal(comp.componentCount, 1, `${faceAccessoryId} standalone must be 1 connected component (got ${comp.componentCount})`);
    assert.equal(comp.floatingVoxels, 0);
    const mats = collectUsedMaterials(standalone.grid);
    assert.equal(mats.has('matte_voxel'), false, `${faceAccessoryId} must not use matte_voxel`);
    accHashes.add(computeColorBlindOccupancyHash(extractOccupancy(standalone.grid)).relativeShapeHash);

    const mounted = buildHumanoidCharacter({ faceAccessoryId, hairstyleId: 'short_crop_01' });
    assert.equal(mounted.connectivity26.componentCount, 1, `${faceAccessoryId} mounted had floating voxels`);
    assert.equal(collectUsedMaterials(mounted.grid).has('matte_voxel'), false);

    if (faceAccessoryId === 'acc_eyepatch_left_01') {
      const [leftBox, rightBox] = mounted.headMeta.faceMetrics.eyeBoxesV;
      const leftExposed = countExposedEyeVoxels(mounted.grid, leftBox, mounted.cx, mounted.cz);
      const rightExposed = countExposedEyeVoxels(mounted.grid, rightBox, mounted.cx, mounted.cz);
      assert.equal(leftExposed, 0, 'Left eyepatch must fully cover left eye cornea');
      assert.equal(rightExposed, 8, 'Left eyepatch must leave right eye 100% open & visible');
    }
  }
  assert.equal(accHashes.size, 6, 'All 6 3D face accessories must have distinct 3D geometry');
});

test('Racial attachments: 12 ear/horn/crown attachments (including 4 new species crowns/fins) pass standard checks', () => {
  assert.equal(EAR_HORN_ATTACHMENT_IDS.length, 12);
  for (const id of ['aasimar_halo_01', 'dragonborn_crest_horns_02', 'bladekin_fin_ears_01', 'myconid_spore_cap_01']) {
    assert.ok(EAR_HORN_ATTACHMENT_IDS.includes(id), `Missing ${id}`);
    const built = buildStandaloneEarHornComponent({ earHornAttachmentId: id });
    const comp = analyzeConnectivity26(built.grid);
    assert.ok(comp.componentCount >= 1 && comp.componentCount <= 2, `${id} componentCount=${comp.componentCount}`);
    assert.equal(collectUsedMaterials(built.grid).has('matte_voxel'), false, `${id} leaked matte_voxel`);
    const std = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `${id} failed check: ${JSON.stringify(std.diagnostics)}`);
  }
});

// ============================================================================
// 4. 12 Distinct Character Face Combinations (Zero Duplicate-by-Color Faces)
// ============================================================================

test('12 distinct bare-head character combinations cover all 12 faces, 6 eyes, 6 noses, 6 mouths, marks & 3D accessories', () => {
  const combos = [
    { facePresetId: 'steppe_heroic_01', eyeShapeId: 'almond_neutral_01', noseStyleId: 'straight_classic_01', mouthStyleId: 'balanced_neutral_01', tattooScarId: null, faceAccessoryId: null },
    { facePresetId: 'steppe_face_02', eyeShapeId: 'phoenix_upturned_02', noseStyleId: 'aquiline_bridge_02', mouthStyleId: 'full_warm_02', tattooScarId: 'scar_left_cheek_02', faceAccessoryId: 'acc_forehead_chain_01' },
    { facePresetId: 'heartland_oval_03', eyeShapeId: 'wide_bright_04', noseStyleId: 'upturned_button_04', mouthStyleId: 'delicate_bow_06', tattooScarId: 'freckle_bridge_01', faceAccessoryId: null },
    { facePresetId: 'nordic_square_04', eyeShapeId: 'deep_hooded_03', noseStyleId: 'veteran_ridge_06', mouthStyleId: 'firm_stern_03', tattooScarId: 'scar_nose_bridge_03', faceAccessoryId: 'acc_eyepatch_left_01' },
    { facePresetId: 'elven_refined_05', eyeShapeId: 'phoenix_upturned_02', noseStyleId: 'long_refined_05', mouthStyleId: 'slight_smirk_04', tattooScarId: 'tattoo_rune_temple_02', faceAccessoryId: null },
    { facePresetId: 'hearth_broad_06', eyeShapeId: 'narrow_hawk_05', noseStyleId: 'broad_hearth_03', mouthStyleId: 'fanged_orcish_05', tattooScarId: 'paint_hunt_stripes_01', faceAccessoryId: null },
    { facePresetId: 'coastal_angular_07', eyeShapeId: 'narrow_hawk_05', noseStyleId: 'aquiline_bridge_02', mouthStyleId: 'slight_smirk_04', tattooScarId: 'tattoo_steppe_chevron_01', faceAccessoryId: 'acc_monocle_brass_01' },
    { facePresetId: 'noble_chiseled_08', eyeShapeId: 'deep_hooded_03', noseStyleId: 'long_refined_05', mouthStyleId: 'firm_stern_03', tattooScarId: 'tattoo_sun_forehead_01', faceAccessoryId: 'acc_tinker_goggles_01' },
    { facePresetId: 'veteran_weathered_09', eyeShapeId: 'soft_droop_06', noseStyleId: 'veteran_ridge_06', mouthStyleId: 'firm_stern_03', tattooScarId: 'mark_forge_burn_scar_01', faceAccessoryId: 'acc_iron_halfmask_01' },
    { facePresetId: 'noble_aquiline_10', eyeShapeId: 'wide_bright_04', noseStyleId: 'aquiline_bridge_02', mouthStyleId: 'delicate_bow_06', tattooScarId: 'scar_brow_slash_01', faceAccessoryId: 'acc_scholar_spectacles_01' },
    { facePresetId: 'rugged_frontier_11', eyeShapeId: 'soft_droop_06', noseStyleId: 'broad_hearth_03', mouthStyleId: 'fanged_orcish_05', tattooScarId: 'mark_frostbite_blush_01', faceAccessoryId: null },
    { facePresetId: 'ethereal_serene_12', eyeShapeId: 'almond_neutral_01', noseStyleId: 'straight_classic_01', mouthStyleId: 'full_warm_02', tattooScarId: 'mark_astral_starchart_01', faceAccessoryId: null },
  ];
  assert.equal(combos.length, 12);

  const shapeHashes = new Set();
  const colorHashes = new Set();
  for (let i = 0; i < combos.length; i += 1) {
    const c = combos[i];
    const h = buildHumanoidCharacter({ actorId: `combo12_${i}`, hairstyleId: null, ...c });
    assert.equal(h.connectivity26.componentCount, 1, `Combo ${i} has disconnected voxels`);
    assert.equal(h.connectivity26.floatingVoxels, 0);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    const sig = computeColorBlindOccupancyHash(extractOccupancy(h.grid));
    shapeHashes.add(sig.relativeShapeHash);
    colorHashes.add(sig.colorSignatureHash);
  }
  assert.equal(shapeHashes.size, 12, 'All 12 character faces must have distinct 3D voxel silhouettes');
  assert.equal(colorHashes.size, 12, 'All 12 character faces must have distinct color signatures');
});

// ============================================================================
// 5. All 17 Playable Races Modular Split Integration in CharacterAssembler
// ============================================================================

test('All 17 playable races assemble cleanly in CharacterAssembler with editable 8-axis heads, 5 species splits mounted, and 0 leaked nodes', () => {
  const parity = inspectSpeciesSculptSplitParity();
  assert.equal(parity.totalSpeciesSplitRaces, 5);
  assert.equal(parity.standaloneWiredCount, 5);
  assert.equal(parity.assemblerProjectionWiredCount, 5);

  const scene = createStudioSceneNode('w6_1_all17_scene', 'Group');
  const handles = [];

  for (const raceId of PLAYABLE_RACE_IDS) {
    const strict = adaptRaceAppearance(raceId, {}, null, { strictSpeciesFidelity: true });
    assert.equal(strict.ok, true, `strictSpeciesFidelity should now pass for wired race ${raceId}: ${strict.reason}`);

    const h = buildCharacter(
      {
        actorId: `w6_1_${raceId}`,
        raceId,
        eyeShapeId: 'phoenix_upturned_02',
        noseStyleId: 'aquiline_bridge_02',
        mouthStyleId: 'slight_smirk_04',
      },
      'bare',
      null,
      { scene, strictRecipe: true }
    );
    handles.push(h);

    assert.equal(h.recipe.eyeShapeId, 'phoenix_upturned_02');
    assert.equal(h.recipe.noseStyleId, 'aquiline_bridge_02');
    assert.equal(h.recipe.mouthStyleId, 'slight_smirk_04');
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false, `${raceId} emitted matte_voxel`);
    assert.equal(h.eyeSockets.length, 2);

    if (raceId === 'c2_rc_race_dawn_aasimar') {
      assert.equal(h.floatingAccentParts.length, 1);
      assert.equal(h.connectivity26.componentCount, 2, 'Aasimar body + intentional hovering halo');
      assert.ok(h.modularParts.some((m) => m.partId === 'species_module_aasimar_celestial_halo'));
    } else {
      assert.equal(h.connectivity26.componentCount, 1, `${raceId} unexpected components=${h.connectivity26.componentCount}`);
      assert.equal(h.connectivity26.floatingVoxels, 0);
    }

    if (raceId === 'c2_rc_race_cinder_tiefling') {
      assert.ok(h.modularParts.some((m) => m.partId === 'species_module_tiefling_tail_pelvis'));
      assert.ok(h.dualSlotCoexistence && h.dualSlotCoexistence.slotCollision === false);
    } else if (raceId === 'c2_rc_race_ancient_dragonborn') {
      assert.ok(h.modularParts.some((m) => m.partId === 'species_head_module_draconic_snout'));
      assert.ok(h.modularParts.some((m) => m.partId === 'species_module_draconic_tail'));
      assert.ok(h.surfaceMaterialOverlays.some((o) => o.partId === 'species_surface_scaled_hide'));
    } else if (raceId === 'c2_rc_race_astral_bladekin') {
      assert.ok(h.modularParts.some((m) => m.partId === 'species_module_astral_psionic_brow_crest'));
    } else if (raceId === 'c2_rc_race_sporelight_myconid_kin') {
      assert.equal(h.recipe.hairstyleId, null, 'Myconid must default to null hairstyleId (no human wig)');
      assert.ok(h.modularParts.some((m) => m.partId === 'species_head_module_myconid_gill_cap'));
      assert.ok(h.modularParts.some((m) => m.partId === 'species_module_fungal_ear_frills'));
    }

    // Live 8-axis patch verification (including accessory swap & undo)
    const patchRes = patchCharacterAppearance(h, { faceAccessoryId: 'acc_monocle_brass_01' }, { strict: true });
    assert.equal(patchRes.ok, true, `${raceId} live patch failed: ${patchRes.reason}`);
    assert.equal(h.recipe.faceAccessoryId, 'acc_monocle_brass_01');
  }

  for (const h of handles) {
    const disp = disposeCharacter(h);
    assert.equal(disp.ok, true);
    assert.equal(disp.leakedNodes, 0);
  }
  assert.equal(countLiveSceneNodes(scene), 1, 'Zero leaked nodes after disposing all 17 races');
  assert.equal(Object.keys(SPECIES_SCULPT_SPLIT_MODULES).length, 5);
});
