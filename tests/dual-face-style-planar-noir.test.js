/**
 * @file tests/dual-face-style-planar-noir.test.js
 * Comprehensive verification suite for Wave 8-1:
 *   Parallel Dual Face Style (`faceStyle: 'sculpted_c3' | 'planar_noir'`)
 *
 * Verifies:
 *   - 100% backward compatibility when `faceStyle` is omitted (defaults to `'sculpted_c3'`)
 *   - Schema & data catalog integrity (`appearance.schema.json`, `face_profiles.json`, `race_appearance_profiles.json`)
 *   - Exports (`FACE_STYLE_IDS`, `DEFAULT_FACE_STYLE`) across HeadModule, AnatomyCore, CharacterAssembler, RaceAppearanceAdapter
 *   - Option A Planar Noir (`faceStyle: 'planar_noir'`) across:
 *       * All 17 playable races (including all 5 split species)
 *       * All 12 face presets (distinct 3D silhouettes)
 *       * All 6 eye shapes x 4 pupil styles x 3 blink states (0 closed-blink iris leak!)
 *       * All 6 nose styles & 6 mouth styles
 *       * All 17 canonical facial expressions
 *       * All 15 hairstyles (with hat/helmet coexistence), 8 eyebrows, 12 beards, 12 ear/horn attachments, 14 marks, 6 face accessories
 *   - Distinct 3D geometry between `sculpted_c3` and `planar_noir` on every race
 *   - Zero NaN / empty mesh buffers, zero matte_voxel, zero floating disconnected voxels, zero leaked scene nodes
 *   - Live runtime switching via `patchCharacterAppearance` between `sculpted_c3` and `planar_noir`
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import appearanceSchema from '../data/characters/appearance.schema.json' with { type: 'json' };
import faceProfilesData from '../data/characters/face_profiles.json' with { type: 'json' };
import raceAppearanceProfilesData from '../data/characters/race_appearance_profiles.json' with { type: 'json' };

import {
  DEFAULT_FACE_STYLE,
  EXPRESSIONS_17_ORDER,
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  FACE_PRESET_IDS,
  FACE_STYLE_IDS,
  MOUTH_STYLE_IDS,
  NOSE_STYLE_IDS,
  buildStandaloneHeadModule,
  measureClosedBlinkIrisLeak,
  resolveFaceStyle,
} from '../src/avatar/HeadModule.js';
import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  FACE_ACCESSORY_IDS,
  HAIRSTYLE_IDS,
  TATTOO_SCAR_IDS,
} from '../src/avatar/AppearanceComponents.js';
import {
  DEFAULT_FACE_STYLE as CORE_DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS as CORE_FACE_STYLE_IDS,
  analyzeConnectivity26,
  buildHumanoidCharacter,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import {
  DEFAULT_FACE_STYLE as ASSEMBLER_DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS as ASSEMBLER_FACE_STYLE_IDS,
  PLAYABLE_RACE_IDS,
  buildCharacter,
  countLiveSceneNodes,
  createStudioSceneNode,
  disposeCharacter,
  equipCharacterGarment,
  patchCharacterAppearance,
  unequipCharacterGarment,
} from '../src/avatar/CharacterAssembler.js';
import {
  DEFAULT_FACE_STYLE as ADAPTER_DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS as ADAPTER_FACE_STYLE_IDS,
  adaptRaceAppearance,
} from '../src/avatar/RaceAppearanceAdapter.js';
import {
  computeColorBlindOccupancyHash,
  extractOccupancy,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';
import { detectThreeImports, scanPackThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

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

function assertValidBuffers(assetHandle, label) {
  const buffers = assetHandle?.object3D?.buffers || [];
  assert.ok(buffers.length > 0, `${label} must emit non-empty mesh buffers`);
  let totalVerts = 0;
  for (const buf of buffers) {
    assert.ok(buf.positions && buf.positions.length > 0, `${label} buffer ${buf.materialKey} has empty positions`);
    for (let i = 0; i < buf.positions.length; i += 1) {
      assert.ok(Number.isFinite(buf.positions[i]), `${label} buffer ${buf.materialKey} has NaN/Inf position`);
    }
    totalVerts += buf.positions.length / 3;
  }
  assert.ok(totalVerts > 100, `${label} emitted unexpectedly few vertices (${totalVerts})`);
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
// 1. Schema, Exports, Hygiene & Backward Compatibility
// ============================================================================

test('Wave 8-1 files pass hygiene gates, schema backward compatibility, and dual faceStyle exports', () => {
  const ownedFiles = [
    'data/characters/appearance.schema.json',
    'data/characters/face_profiles.json',
    'data/characters/race_appearance_profiles.json',
    'src/avatar/HeadModule.js',
    'src/avatar/AppearanceComponents.js',
    'src/avatar/ReusableHumanoidAnatomyCore.js',
    'src/avatar/CharacterAssembler.js',
    'src/avatar/RaceAppearanceAdapter.js',
    'tests/dual-face-style-planar-noir.test.js',
  ];

  for (const rel of ownedFiles) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(SPACED_MIDDOT), false, `${rel} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(text), false, `${rel} must not contain Unicode emoji`);
    if (rel.endsWith('.js')) {
      assert.deepEqual(detectThreeImports(text), [], `${rel} must not import three`);
    } else if (rel.endsWith('.json')) {
      assert.doesNotThrow(() => JSON.parse(text), `${rel} must be valid JSON`);
    }
  }

  const packGate = scanPackThreeImports({ rootDir: REPO_ROOT });
  assert.equal(packGate.ok, true);
  assert.equal(packGate.violationCount, 0);

  // Schema checks: faceStyle MUST stay optional
  assert.equal(appearanceSchema.required.includes('faceStyle'), false);
  assert.ok('faceStyle' in appearanceSchema.properties);
  assert.deepEqual(appearanceSchema.$defs.FaceStyleId.enum, ['sculpted_c3', 'planar_noir']);

  // Exports parity across all 4 avatar modules
  assert.deepEqual([...FACE_STYLE_IDS], ['sculpted_c3', 'planar_noir']);
  assert.equal(DEFAULT_FACE_STYLE, 'sculpted_c3');
  assert.deepEqual([...CORE_FACE_STYLE_IDS], [...FACE_STYLE_IDS]);
  assert.equal(CORE_DEFAULT_FACE_STYLE, DEFAULT_FACE_STYLE);
  assert.deepEqual([...ASSEMBLER_FACE_STYLE_IDS], [...FACE_STYLE_IDS]);
  assert.equal(ASSEMBLER_DEFAULT_FACE_STYLE, DEFAULT_FACE_STYLE);
  assert.deepEqual([...ADAPTER_FACE_STYLE_IDS], [...FACE_STYLE_IDS]);
  assert.equal(ADAPTER_DEFAULT_FACE_STYLE, DEFAULT_FACE_STYLE);
  assert.equal(resolveFaceStyle(undefined), 'sculpted_c3');
  assert.equal(resolveFaceStyle('planar_noir'), 'planar_noir');
  assert.equal(resolveFaceStyle('sculpted_c3'), 'sculpted_c3');
  assert.equal(faceProfilesData.defaultFaceStyle, 'sculpted_c3');
  assert.ok(faceProfilesData.faceStyles.sculpted_c3);
  assert.ok(faceProfilesData.faceStyles.planar_noir);
  assert.equal(raceAppearanceProfilesData.defaultFaceStyle, 'sculpted_c3');
  assert.deepEqual(raceAppearanceProfilesData.supportedFaceStyles, ['sculpted_c3', 'planar_noir']);

  // Omitting faceStyle produces byte-for-byte identical geometry to faceStyle: 'sculpted_c3'
  const omitted = buildCharacter({ raceId: 'c2_rc_race_steppe_nomad_human' }, 'bare');
  const explicit = buildCharacter({ raceId: 'c2_rc_race_steppe_nomad_human', faceStyle: 'sculpted_c3' }, 'bare');
  assert.equal(omitted.recipe.faceStyle, 'sculpted_c3');
  assert.equal(
    computeColorBlindOccupancyHash(extractOccupancy(omitted.grid)).colorSignatureHash,
    computeColorBlindOccupancyHash(extractOccupancy(explicit.grid)).colorSignatureHash
  );
  disposeCharacter(omitted);
  disposeCharacter(explicit);

  // Fail-closed rejection on unknown faceStyle
  assert.throws(
    () => buildCharacter({ faceStyle: 'unknown_style_xyz' }, 'bare', null, { strictRecipe: true }),
    (err) => err && err.code === 'INVALID_FACE_STYLE'
  );
  const badAdapt = adaptRaceAppearance('c2_rc_race_morningstar_human', { faceStyle: 'unknown_style_xyz' });
  assert.equal(badAdapt.ok, false);
  assert.equal(badAdapt.code, 'INVALID_FACE_STYLE');
});

// ============================================================================
// 2. All 12 Face Presets in BOTH sculpted_c3 & planar_noir
// ============================================================================

test('All 12 facePresetId presets produce distinct 3D Planar Noir heads and differ from sculpted_c3', () => {
  assert.equal(FACE_PRESET_IDS.length, 12);
  const planarHashes = new Set();

  for (const facePresetId of FACE_PRESET_IDS) {
    const c3 = buildStandaloneHeadModule({ facePresetId, faceStyle: 'sculpted_c3' });
    const pn = buildStandaloneHeadModule({ facePresetId, faceStyle: 'planar_noir' });

    assert.equal(c3.meta.faceStyle, 'sculpted_c3');
    assert.equal(pn.meta.faceStyle, 'planar_noir');
    assert.equal(pn.meta.expressionValidationOk, true);

    const comp = analyzeConnectivity26(pn.grid);
    assert.equal(comp.componentCount, 1, `planar_noir ${facePresetId} disconnected (${comp.componentCount})`);
    assert.equal(comp.floatingVoxels, 0);
    assert.equal(collectUsedMaterials(pn.grid).has('matte_voxel'), false);

    const c3Sig = computeColorBlindOccupancyHash(extractOccupancy(c3.grid));
    const pnSig = computeColorBlindOccupancyHash(extractOccupancy(pn.grid));
    assert.notEqual(pnSig.relativeShapeHash, c3Sig.relativeShapeHash, `${facePresetId} planar_noir must differ from sculpted_c3`);
    planarHashes.add(pnSig.relativeShapeHash);
  }
  assert.equal(planarHashes.size, 12, 'All 12 facePresetId presets must have distinct 3D geometry in planar_noir');
});

// ============================================================================
// 3. Eye Shapes (6) x Pupil Styles (4) x Blink Closure (0 iris leak!)
// ============================================================================

test('Planar Noir supports all 6 eye shapes, all 4 pupil styles, and 3-state blink with ZERO closed-blink iris leak', () => {
  const shapeSigs = new Set();
  for (const eyeShapeId of EYE_SHAPE_IDS) {
    const openH = buildStandaloneHeadModule({ faceStyle: 'planar_noir', eyeShapeId, blinkState: 'open' });
    const halfH = buildStandaloneHeadModule({ faceStyle: 'planar_noir', eyeShapeId, blinkState: 'half' });
    const closedH = buildStandaloneHeadModule({ faceStyle: 'planar_noir', eyeShapeId, blinkState: 'closed' });

    assert.equal(measureClosedBlinkIrisLeak(openH.grid, openH.meta.faceMetrics, openH.cx, openH.cz), 16, `${eyeShapeId} open`);
    assert.equal(measureClosedBlinkIrisLeak(halfH.grid, halfH.meta.faceMetrics, halfH.cx, halfH.cz), 8, `${eyeShapeId} half`);
    assert.equal(measureClosedBlinkIrisLeak(closedH.grid, closedH.meta.faceMetrics, closedH.cx, closedH.cz), 0, `${eyeShapeId} closed leak`);
    assert.equal(closedH.meta.headCraft.closedBlinkIrisLeakVoxels, 0);

    for (const h of [openH, halfH, closedH]) {
      assert.equal(analyzeConnectivity26(h.grid).componentCount, 1);
      assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    }
    shapeSigs.add(computeColorBlindOccupancyHash(extractOccupancy(openH.grid)).colorSignatureHash);
  }
  assert.equal(shapeSigs.size, 6, 'All 6 eye shapes must produce distinct Planar Noir signatures');

  const pupilSigs = new Set();
  for (const eyePupilStyle of EYE_PUPIL_STYLES) {
    const h = buildStandaloneHeadModule({ faceStyle: 'planar_noir', eyePupilStyle, blinkState: 'open' });
    assert.equal(analyzeConnectivity26(h.grid).componentCount, 1);
    assert.equal(measureClosedBlinkIrisLeak(h.grid, h.meta.faceMetrics, h.cx, h.cz), 16);
    pupilSigs.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).colorSignatureHash);
  }
  assert.equal(pupilSigs.size, 4, 'All 4 pupil styles must produce distinct Planar Noir signatures');

  // Dragonborn planar eyes also seal cleanly to 0 iris leak on blink closed
  const dragonOpen = buildStandaloneHeadModule({
    faceStyle: 'planar_noir',
    raceId: 'c2_rc_race_ancient_dragonborn',
    blinkState: 'open',
  });
  const dragonClosed = buildStandaloneHeadModule({
    faceStyle: 'planar_noir',
    raceId: 'c2_rc_race_ancient_dragonborn',
    blinkState: 'closed',
  });
  assert.equal(measureClosedBlinkIrisLeak(dragonOpen.grid, dragonOpen.meta.faceMetrics, dragonOpen.cx, dragonOpen.cz), 16);
  assert.equal(measureClosedBlinkIrisLeak(dragonClosed.grid, dragonClosed.meta.faceMetrics, dragonClosed.cx, dragonClosed.cz), 0);
});

// ============================================================================
// 4. All 6 Noses, 6 Mouths, and All 17 Canonical Facial Expressions
// ============================================================================

test('Planar Noir supports all 6 noses, all 6 mouths, and all 17 expressions cleanly', () => {
  const noseHashes = new Set();
  for (const noseStyleId of NOSE_STYLE_IDS) {
    const h = buildStandaloneHeadModule({ faceStyle: 'planar_noir', noseStyleId });
    assert.equal(analyzeConnectivity26(h.grid).componentCount, 1);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    noseHashes.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).relativeShapeHash);
  }
  assert.equal(noseHashes.size, 6, 'All 6 nose styles must produce distinct Planar Noir silhouettes');

  const mouthSigs = new Set();
  for (const mouthStyleId of MOUTH_STYLE_IDS) {
    const h = buildStandaloneHeadModule({ faceStyle: 'planar_noir', mouthStyleId });
    assert.equal(analyzeConnectivity26(h.grid).componentCount, 1);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    if (mouthStyleId === 'fanged_orcish_05') {
      assert.equal(collectUsedMaterials(h.grid).has('bone_horn'), true);
    }
    mouthSigs.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).colorSignatureHash);
  }
  assert.equal(mouthSigs.size, 6, 'All 6 mouth styles must produce distinct Planar Noir signatures');

  assert.equal(EXPRESSIONS_17_ORDER.length, 17);
  const exprSigs = new Set();
  for (const expression of EXPRESSIONS_17_ORDER) {
    const c3 = buildCharacter({ faceStyle: 'sculpted_c3', expression }, 'bare');
    const pn = buildCharacter({ faceStyle: 'planar_noir', expression }, 'bare');
    assert.equal(c3.headMeta.expression, expression);
    assert.equal(pn.headMeta.expression, expression);
    assert.equal(pn.expressionCollision.ok, true, `Planar Noir expression ${expression} collision: ${pn.expressionCollision.issues.join(',')}`);
    assert.equal(pn.connectivity26.componentCount, 1, `Planar Noir expression ${expression} disconnected`);
    assertValidBuffers(pn.assetHandle, `planar_noir:${expression}`);
    exprSigs.add(computeColorBlindOccupancyHash(extractOccupancy(pn.grid)).colorSignatureHash);
    disposeCharacter(c3);
    disposeCharacter(pn);
  }
  assert.ok(exprSigs.size >= 10, `Expected rich distinct expression states in planar_noir, got ${exprSigs.size}`);
});

// ============================================================================
// 5. All 15 Hairstyles, 8 Eyebrows, 12 Beards, 14 Marks, 6 Face Accessories in Planar Noir
// ============================================================================

test('Planar Noir supports all 15 hairstyles (with hat coexistence), 12 beards, 14 marks, and 6 face accessories', () => {
  const hairHashes = new Set();
  for (const hairstyleId of HAIRSTYLE_IDS) {
    const h = buildHumanoidCharacter({ faceStyle: 'planar_noir', hairstyleId });
    assert.equal(h.connectivity26.componentCount, 1, `planar_noir hair ${hairstyleId} disconnected`);
    assert.equal(h.expressionCollision.ok, true, `planar_noir hair ${hairstyleId} collision: ${h.expressionCollision.issues.join(',')}`);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    hairHashes.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).relativeShapeHash);
  }
  assert.equal(hairHashes.size, HAIRSTYLE_IDS.length, `All ${HAIRSTYLE_IDS.length} hairstyles must produce distinct Planar Noir silhouettes`);

  // Verify non-mutating hat coexistence in planar_noir
  const hatHero = buildCharacter({ faceStyle: 'planar_noir', hairstyleId: 'topknot_bun_05' }, 'bare');
  const eqRes = equipCharacterGarment(hatHero, 'steppe_deel_hat_a');
  assert.equal(eqRes.ok, true);
  assert.equal(hatHero.recipe.hairstyleId, 'topknot_bun_05');
  assert.equal(hatHero.hairCoexistence.renderVariant, 'hair.under_hat');
  const unRes = unequipCharacterGarment(hatHero, 'steppe_deel_hat_a');
  assert.equal(unRes.ok, true);
  assert.equal(hatHero.hairCoexistence.renderVariant, 'hair.default');
  disposeCharacter(hatHero);

  // All 8 beards
  const beardHashes = new Set();
  for (const beardId of BEARD_IDS) {
    const h = buildHumanoidCharacter({ faceStyle: 'planar_noir', hairstyleId: 'short_crop_01', beardId });
    assert.equal(h.connectivity26.componentCount, 1, `planar_noir beard ${beardId} disconnected`);
    assert.equal(h.expressionCollision.ok, true);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    beardHashes.add(computeColorBlindOccupancyHash(extractOccupancy(h.grid)).relativeShapeHash);
  }
  assert.equal(beardHashes.size, BEARD_IDS.length, `All ${BEARD_IDS.length} beards must produce distinct Planar Noir silhouettes`);

  // All 5 eyebrows
  for (const eyebrowId of EYEBROW_IDS) {
    const h = buildHumanoidCharacter({ faceStyle: 'planar_noir', eyebrowId });
    assert.equal(h.connectivity26.componentCount, 1);
    assert.equal(h.expressionCollision.ok, true);
  }

  // All 8 surface marks
  for (const tattooScarId of TATTOO_SCAR_IDS) {
    const h = buildHumanoidCharacter({ faceStyle: 'planar_noir', hairstyleId: 'shaved_close_07', tattooScarId });
    assert.ok(h.components.tattooScar.voxelsTinted >= 2, `planar_noir mark ${tattooScarId} tinted ${h.components.tattooScar.voxelsTinted}`);
    assert.equal(h.connectivity26.componentCount, 1);
  }

  // All 4 face accessories (eyepatch covers left eye only!)
  for (const faceAccessoryId of FACE_ACCESSORY_IDS) {
    const h = buildHumanoidCharacter({ faceStyle: 'planar_noir', hairstyleId: 'short_crop_01', faceAccessoryId });
    assert.equal(h.connectivity26.componentCount, 1, `planar_noir accessory ${faceAccessoryId} disconnected`);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
    if (faceAccessoryId === 'acc_eyepatch_left_01') {
      const [leftBox, rightBox] = h.headMeta.faceMetrics.eyeBoxesV;
      assert.equal(countExposedEyeVoxels(h.grid, leftBox, h.cx, h.cz), 0, 'Left eyepatch must seal left eye in planar_noir');
      assert.equal(countExposedEyeVoxels(h.grid, rightBox, h.cx, h.cz), 8, 'Left eyepatch must leave right eye open in planar_noir');
    }
  }

  // All 12 ear/horn attachments
  for (const earHornAttachmentId of EAR_HORN_ATTACHMENT_IDS) {
    const h = buildHumanoidCharacter({ faceStyle: 'planar_noir', hairstyleId: 'short_crop_01', earHornAttachmentId });
    const expectedComps = earHornAttachmentId === 'aasimar_halo_01' ? 2 : 1;
    assert.equal(h.connectivity26.componentCount, expectedComps, `planar_noir earHorn ${earHornAttachmentId} components=${h.connectivity26.componentCount}`);
    assert.equal(collectUsedMaterials(h.grid).has('matte_voxel'), false);
  }
});

// ============================================================================
// 6. All 17 Playable Races in BOTH sculpted_c3 AND planar_noir + Live Switching
// ============================================================================

test('All 17 playable races (including all 5 split species) build cleanly in BOTH sculpted_c3 and planar_noir with distinct geometry and live switching', () => {
  assert.equal(PLAYABLE_RACE_IDS.length, 17);
  const scene = createStudioSceneNode('dual_face_style_all17_scene', 'Group');
  const handles = [];

  for (const raceId of PLAYABLE_RACE_IDS) {
    const adaptC3 = adaptRaceAppearance(raceId, { faceStyle: 'sculpted_c3' }, 'bare');
    const adaptPN = adaptRaceAppearance(raceId, { faceStyle: 'planar_noir' }, 'bare');
    assert.equal(adaptC3.ok, true, `adapt C3 failed for ${raceId}`);
    assert.equal(adaptPN.ok, true, `adapt PN failed for ${raceId}`);
    assert.equal(adaptC3.projectedRecipe.faceStyle, 'sculpted_c3');
    assert.equal(adaptPN.projectedRecipe.faceStyle, 'planar_noir');

    const hC3 = buildCharacter(adaptC3.projectedRecipe, 'bare', null, { scene, strictRecipe: true });
    const hPN = buildCharacter(adaptPN.projectedRecipe, 'bare', null, { scene, strictRecipe: true });
    handles.push(hC3, hPN);

    assert.equal(hC3.recipe.faceStyle, 'sculpted_c3');
    assert.equal(hPN.recipe.faceStyle, 'planar_noir');
    assert.equal(hPN.headMeta.faceStyle, 'planar_noir');
    assert.equal(hPN.meshHandles.head.userData.faceStyle, 'planar_noir');
    assert.equal(hPN.eyeSockets.length, 2);
    assert.equal(collectUsedMaterials(hPN.grid).has('matte_voxel'), false, `${raceId} planar_noir leaked matte_voxel`);
    assertValidBuffers(hC3.assetHandle, `${raceId}:sculpted_c3`);
    assertValidBuffers(hPN.assetHandle, `${raceId}:planar_noir`);

    const expectedComps = raceId === 'c2_rc_race_dawn_aasimar' ? 2 : 1;
    assert.equal(hC3.connectivity26.componentCount, expectedComps, `${raceId} sculpted_c3 components`);
    assert.equal(hPN.connectivity26.componentCount, expectedComps, `${raceId} planar_noir components`);
    if (expectedComps === 1) {
      assert.equal(hPN.connectivity26.floatingVoxels, 0, `${raceId} planar_noir floating voxels`);
    }

    const sigC3 = computeColorBlindOccupancyHash(extractOccupancy(hC3.grid));
    const sigPN = computeColorBlindOccupancyHash(extractOccupancy(hPN.grid));
    assert.notEqual(
      sigPN.relativeShapeHash,
      sigC3.relativeShapeHash,
      `${raceId} planar_noir must produce distinct 3D geometry from sculpted_c3`
    );
  }

  // Live switching via patchCharacterAppearance back and forth without scene node leaks
  const switcher = handles[0];
  const revBefore = switcher.revision;
  const toPN = patchCharacterAppearance(switcher, { faceStyle: 'planar_noir' }, { strict: true });
  assert.equal(toPN.ok, true);
  assert.equal(switcher.recipe.faceStyle, 'planar_noir');
  assert.equal(switcher.headMeta.faceStyle, 'planar_noir');
  assert.equal(switcher.revision, revBefore + 1);

  const toC3 = patchCharacterAppearance(switcher, { faceStyle: 'sculpted_c3' }, { strict: true });
  assert.equal(toC3.ok, true);
  assert.equal(switcher.recipe.faceStyle, 'sculpted_c3');
  assert.equal(switcher.headMeta.faceStyle, 'sculpted_c3');

  for (const h of handles) {
    const disp = disposeCharacter(h);
    assert.equal(disp.ok, true);
    assert.equal(disp.leakedNodes, 0);
  }
  assert.equal(countLiveSceneNodes(scene), 1, 'Zero leaked nodes after disposing all 34 handles');
});
