/**
 * @file tests/humanoid-components-v2.test.js
 * Comprehensive verification suite for WP-AC13:
 *   - data/characters/body_profiles.json (Petite/Standard/Stout/Tall + all 17 playable races)
 *   - data/characters/face_profiles.json (6 face shapes, 7 hairstyles, 5 eyebrows, 5 beards,
 *     8 racial ear/horn attachments, 6 tattoo/scar surface marks, 17 facial expressions)
 *   - src/avatar/HumanoidBodyCage.js (sampleTorsoProfile, height/build morphs 0.88..1.14,
 *     18-zone bodyMask with permanent HEAD/NECK/HAND_L/HAND_R protection, 4-layer concentric cage,
 *     20+5 bones, 9 base + 8 head extension sockets, linear-space per-instance palette isolation)
 *   - src/avatar/HeadModule.js (approved Rev C3 0.010m head, dual-exponent cheeks, recessDepthV=1
 *     4x2 Option B eye_cornea=30 + eyelid_skin=31 + skin_living=32, 3-state flush shutter blink
 *     with 0 closed iris leak, 17 validated canonical facial expressions, 6 distinct facePresetId shapes)
 *   - src/avatar/AppearanceComponents.js (swappable pure-voxel hair with 4 coexistence states,
 *     eyebrows, beards, 8 racial ear/horn attachments, surface marks, 0 waffle/checkerboard/debris)
 *   - src/avatar/ReusableHumanoidAnatomyCore.js (approved 0.010m 7.1 head-ratio Steppe Nomad
 *     productization via Wave 1 VoxelCraftKernel/SpineProfileSweep, <= 0.12m sculpted neck,
 *     >= 0.80m crotch, >= 0.30m torso depth, 0 floating 26-connected voxels, independent swapping,
 *     and full character-standard-checks.mjs validation)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BODY_BUILD_IDS,
  CANONICAL_BASE_SOCKETS,
  CANONICAL_BODY_BONES,
  CANONICAL_BODY_REGION_IDS,
  CANONICAL_EXTENSION_ANCHORS,
  CANONICAL_FACIAL_BONES,
  CONCENTRIC_SHELL_LAYERS,
  PER_INSTANCE_PALETTE_CHANNEL_KEYS,
  PLAYABLE_RACE_IDS,
  PROTECTED_BODY_REGIONS,
  RIG_VERSION,
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  classifyPointToBodyRegion,
  computeScaledLandmarks,
  createPerInstancePaletteChannels,
  getBodyProfilesCatalog,
  resolveBodyMaskCulling,
  resolveBodyProfile,
  sampleConcentricGarmentShell,
  sampleTorsoProfile,
} from '../src/avatar/HumanoidBodyCage.js';
import {
  ALL_17_EXPRESSION_PRESETS,
  BLINK_STATES,
  EXPRESSION_ALIASES_TO_17,
  EXPRESSIONS_17_ORDER,
  EYE_PUPIL_STYLES,
  FACE_PRESET_IDS,
  REV_C3_EYE_SPEC,
  buildStandaloneHeadModule,
  checkExpressionCollision,
  createHumanoid17ExpressionSpec,
  measureClosedBlinkIrisLeak,
  resolveHeadExpressionState,
} from '../src/avatar/HeadModule.js';
import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  HAIR_RENDER_VARIANTS,
  HAIRSTYLE_IDS,
  TATTOO_SCAR_IDS,
  buildStandaloneBeardComponent,
  buildStandaloneEarHornComponent,
  buildStandaloneEyebrowComponent,
  buildStandaloneHairComponent,
  createSurfaceMarkDescriptor,
  resolveHairCoexistenceState,
} from '../src/avatar/AppearanceComponents.js';
import {
  HUMANOID_MATERIAL_KEYS,
  analyzeConnectivity26,
  buildHumanoidCharacter,
} from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import { validateExpressionSpec } from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  checkHumanoidStandard,
  checkModularComponentStandard,
  loadCharacterStandards,
  measureHumanoidGridAnatomy,
} from '../scripts/engineering/lib/character-standard-checks.mjs';
import {
  analyzeConnectedComponents26,
  checkHairSilhouetteAndPattern,
  computeColorBlindOccupancyHash,
  extractOccupancy,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';
import { detectThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const STANDARDS = loadCharacterStandards();
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT = ' \u00b7 ';

const WP_AC13_FILES = [
  'src/avatar/ReusableHumanoidAnatomyCore.js',
  'src/avatar/HumanoidBodyCage.js',
  'src/avatar/HeadModule.js',
  'src/avatar/AppearanceComponents.js',
  'data/characters/body_profiles.json',
  'data/characters/face_profiles.json',
  'tests/humanoid-components-v2.test.js',
];

// ============================================================================
// 1. Cross-Engine Purity, Zero `three` Imports & Copy/IP/Character Hygiene
// ============================================================================

test('WP-AC13 files enforce zero three imports, zero spaced middle-dot, zero emoji, and zero copy/IP errors', () => {
  for (const rel of WP_AC13_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');

    assert.equal(
      content.includes(SPACED_MIDDLE_DOT),
      false,
      `${rel} must not contain spaced middle-dot`
    );
    assert.equal(
      EMOJI_RE.test(content),
      false,
      `${rel} must not contain Unicode emoji`
    );

    if (rel.endsWith('.js')) {
      const threeHits = detectThreeImports(content);
      assert.equal(
        threeHits.length,
        0,
        `${rel} must have ZERO three imports, found: ${JSON.stringify(threeHits)}`
      );
      const copyIssues = scanSourceForCopyAndIp(content, rel).filter((x) => x.severity === 'error');
      assert.equal(
        copyIssues.length,
        0,
        `${rel} failed copy/IP gate: ${JSON.stringify(copyIssues)}`
      );
    }
    if (rel.endsWith('.json')) {
      assert.doesNotThrow(() => JSON.parse(content), `${rel} must be valid JSON`);
    }
  }
});

// ============================================================================
// 2. Body Profiles JSON & HumanoidBodyCage (4 Builds, 17 Races, 20+5, 9+8, 18 Zones, 4 Shell Layers)
// ============================================================================

test('body_profiles.json covers Petite/Standard/Stout/Tall builds and all 17 playable races on shared avatar20_face5_v2 skeleton', () => {
  const catalog = getBodyProfilesCatalog();
  const rigProfiles = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'data/characters/rig_profiles.json'), 'utf8')
  );

  assert.equal(catalog.schemaVersion, 2);
  assert.equal(catalog.rigVersion, 'avatar20_face5_v2');
  assert.deepEqual(BODY_BUILD_IDS, ['petite', 'standard', 'stout', 'tall']);
  assert.equal(PLAYABLE_RACE_IDS.length, 17);

  // Exact 1-to-1 parity with rig_profiles.json playableRaces
  const expectedRaceIds = rigProfiles.playableRaces.map((r) => r.raceId).sort();
  assert.deepEqual([...PLAYABLE_RACE_IDS].sort(), expectedRaceIds);

  for (const raceId of PLAYABLE_RACE_IDS) {
    const entry = catalog.raceProfiles[raceId];
    assert.equal(entry.sharedSkeletonVersion, RIG_VERSION);
    const resolved = resolveBodyProfile({ raceId });
    assert.equal(resolved.raceId, raceId);
    assert.equal(resolved.sharedSkeletonVersion, 'avatar20_face5_v2');
    assert.ok(resolved.heightScale >= 0.88 && resolved.heightScale <= 1.14);
    assert.ok(resolved.statureM >= 0.85 && resolved.statureM <= 2.55);
  }
});

test('HumanoidBodyCage provides 20+5 bones, 9 base + 8 extension sockets, 18 bodyMask zones with permanent 4-zone protection, and 4 nested concentric garment layers', () => {
  assert.equal(CANONICAL_BODY_BONES.length, 20);
  assert.equal(CANONICAL_FACIAL_BONES.length, 5);
  assert.equal(CANONICAL_BASE_SOCKETS.length, 9);
  assert.equal(CANONICAL_EXTENSION_ANCHORS.length, 8);
  assert.equal(CANONICAL_BODY_REGION_IDS.length, 18);
  assert.deepEqual([...PROTECTED_BODY_REGIONS], ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

  const cage = buildBodyCage({ raceId: 'c2_rc_race_steppe_nomad_human', heightScale: 1.0 });
  assert.equal(Object.keys(cage.skeletonBind).length, 25);
  assert.equal(Object.keys(cage.sockets).length, 9);
  assert.equal(Object.keys(cage.extensionAnchors).length, 8);
  assert.equal(Object.keys(cage.bodyMask).length, 18);

  // Verify permanent protection cannot be bypassed during culling
  const cullAttempt = resolveBodyMaskCulling(['CHEST', 'ABDOMEN', 'HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  assert.equal(cullAttempt.ok, false);
  assert.deepEqual([...cullAttempt.blockedProtectedRegions], ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  assert.deepEqual([...cullAttempt.culledRegions], ['CHEST', 'ABDOMEN']);
  for (const prot of PROTECTED_BODY_REGIONS) {
    assert.ok(cullAttempt.visibleRegions.includes(prot), `Protected region ${prot} must stay visible`);
  }
  assert.throws(() => resolveBodyMaskCulling(['HEAD'], { strict: true }));

  // Valid cull of non-protected torso zones passes cleanly
  const validCull = resolveBodyMaskCulling(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS']);
  assert.equal(validCull.ok, true);
  assert.equal(validCull.visibleRegions.length, 14);

  // Point classification into canonical zones
  assert.equal(classifyPointToBodyRegion(0, 1.62, 0.05, cage), 'HEAD');
  assert.equal(classifyPointToBodyRegion(0, 1.46, 0.0, cage), 'NECK');
  assert.equal(classifyPointToBodyRegion(0, 1.25, 0.08, cage), 'CHEST');
  assert.equal(classifyPointToBodyRegion(0, 1.25, -0.08, cage), 'BACK');
  assert.equal(classifyPointToBodyRegion(-0.29, 0.80, 0.06, cage), 'HAND_L');
  assert.equal(classifyPointToBodyRegion(0.29, 0.80, 0.06, cage), 'HAND_R');

  // Verify 4 concentric garment cage layers are strictly nested at every torso height
  const testHeights = [0.88, 1.02, 1.24, 1.38];
  for (const yM of testHeights) {
    const base = sampleTorsoProfile(yM, cage.bodyProfile);
    assert.ok(base, `Expected torso profile at y=${yM}`);
    const s1 = sampleConcentricGarmentShell(yM, 1, cage.bodyProfile);
    const s2 = sampleConcentricGarmentShell(yM, 2, cage.bodyProfile);
    const s3 = sampleConcentricGarmentShell(yM, 3, cage.bodyProfile);
    const s4 = sampleConcentricGarmentShell(yM, 4, cage.bodyProfile);

    assert.ok(base.rx < s1.rx && s1.rx < s2.rx && s2.rx < s3.rx && s3.rx < s4.rx);
    assert.ok(base.rzF < s1.rzF && s1.rzF < s2.rzF && s2.rzF < s3.rzF && s3.rzF < s4.rzF);
    assert.ok(base.rzB < s1.rzB && s1.rzB < s2.rzB && s2.rzB < s3.rzB && s3.rzB < s4.rzB);
  }
  assert.equal(CONCENTRIC_SHELL_LAYERS[1].minClearanceM, 0.008);
  assert.equal(CONCENTRIC_SHELL_LAYERS[4].maxClearanceM, 0.09);

  // Height morphing 0.88..1.14 clamps out-of-range inputs and keeps footPlaneY === 0
  const petite = computeScaledLandmarks(resolveBodyProfile({ heightScale: 0.70 }));
  const standard = computeScaledLandmarks(resolveBodyProfile({ heightScale: 1.00 }));
  const tall = computeScaledLandmarks(resolveBodyProfile({ heightScale: 1.50 }));
  assert.equal(petite.soleY, 0);
  assert.equal(standard.soleY, 0);
  assert.equal(tall.soleY, 0);
  assert.ok(petite.statureM < standard.statureM && standard.statureM < tall.statureM);
  assert.equal(petite.statureM, Number((1.76 * 0.88).toFixed(4)));
  assert.equal(tall.statureM, Number((1.76 * 1.14).toFixed(4)));

  // Per-instance 15-channel palette isolation
  const palA = createPerInstancePaletteChannels({ skinToneHex: '#e2b08a', hairColorHex: '#1c1816' });
  const palB = createPerInstancePaletteChannels({ skinToneHex: '#8d5d42', hairColorHex: '#c68a3e' });
  assert.equal(Object.keys(palA).length, 15);
  assert.deepEqual(Object.keys(palA), [...PER_INSTANCE_PALETTE_CHANNEL_KEYS]);
  assert.notEqual(palA.skin_base, palB.skin_base);
  assert.notEqual(palA.hair_base, palB.hair_base);
  assert.ok(Object.isFrozen(palA) && Object.isFrozen(palB));
});

// ============================================================================
// 3. HeadModule (Rev C3, 3-State Flush Shutter Blink, 17 Expressions, 6 Face Presets)
// ============================================================================

test('HeadModule enforces Rev C3 4x2 Option B eyes, 3-state flush shutter blink with 0 closed iris leak, and 17 validated facial expressions', () => {
  assert.equal(REV_C3_EYE_SPEC.recessDepthV, 1);
  assert.equal(REV_C3_EYE_SPEC.eyeWidthV, 4);
  assert.equal(REV_C3_EYE_SPEC.eyeHeightV, 2);
  assert.equal(REV_C3_EYE_SPEC.eyeCorneaMaterialId, 30);
  assert.equal(REV_C3_EYE_SPEC.eyelidSkinMaterialId, 31);
  assert.equal(REV_C3_EYE_SPEC.skinLivingMaterialId, 32);
  assert.deepEqual([...BLINK_STATES], ['open', 'half', 'closed']);
  assert.equal(EXPRESSIONS_17_ORDER.length, 17);
  assert.equal(Object.keys(ALL_17_EXPRESSION_PRESETS).length, 17);

  // All 17 expressions pass validateExpressionSpec() with zero errors and zero warnings
  const spec17 = createHumanoid17ExpressionSpec();
  const validation = validateExpressionSpec(spec17);
  assert.equal(validation.ok, true, `17-expression validation errors: ${JSON.stringify(validation.errors)}`);
  assert.equal(validation.errors.length, 0);
  assert.equal(validation.warnings.length, 0);
  assert.equal(Object.keys(spec17.presets).length, 17);

  for (const exprKey of EXPRESSIONS_17_ORDER) {
    const state = resolveHeadExpressionState(spec17, { preset: exprKey, blend01: 1.0 });
    assert.equal(state.preset, exprKey);
    assert.equal(state.fallbackUsed, false);
  }
  // Godot/RPG aliases resolve without fallback error
  for (const [alias, target] of Object.entries(EXPRESSION_ALIASES_TO_17)) {
    const state = resolveHeadExpressionState(spec17, { preset: alias });
    assert.equal(state.preset, target);
    assert.equal(state.fallbackUsed, false);
  }

  // 3-state flush shutter blink verification on real carved 0.010m voxel head grids
  const openHead = buildStandaloneHeadModule({ blinkState: 'open' });
  const halfHead = buildStandaloneHeadModule({ blinkState: 'half' });
  const closedHead = buildStandaloneHeadModule({ blinkState: 'closed' });

  const openExposed = measureClosedBlinkIrisLeak(openHead.grid, openHead.meta.faceMetrics, openHead.cx, openHead.cz);
  const halfExposed = measureClosedBlinkIrisLeak(halfHead.grid, halfHead.meta.faceMetrics, halfHead.cx, halfHead.cz);
  const closedExposed = measureClosedBlinkIrisLeak(closedHead.grid, closedHead.meta.faceMetrics, closedHead.cx, closedHead.cz);

  assert.equal(openExposed, 16, 'Open 4x2 bilateral eyes should expose all 16 front eye_cornea voxels');
  assert.equal(halfExposed, 8, 'Half-closed shutter should seal top row and expose 8 lower eye_cornea voxels');
  assert.equal(closedExposed, 0, 'Closed shutter MUST leak 0 iris/eye_cornea voxels');
  assert.equal(closedHead.meta.headCraft.closedBlinkIrisLeakVoxels, 0);

  // All 3 blink states keep single 26-connected solid head volume & pass character-standard-checks
  for (const h of [openHead, halfHead, closedHead]) {
    const comp = analyzeConnectivity26(h.grid);
    assert.equal(comp.componentCount, 1, `Head blink=${h.meta.blinkState} must be 1 connected volume`);
    assert.equal(comp.floatingVoxels, 0);
    const check = checkModularComponentStandard(h.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(check.ok, true, `Head blink=${h.meta.blinkState} failed standard check: ${JSON.stringify(check.diagnostics)}`);
  }

  // All 4 eyePupilStyle modes render distinct patterns inside the 4x2 cornea socket
  const pupilHashes = new Set();
  for (const style of EYE_PUPIL_STYLES) {
    const h = buildStandaloneHeadModule({ eyePupilStyle: style, eyeIrisHex: '#2f9978' });
    const occ = extractOccupancy(h.grid);
    pupilHashes.add(computeColorBlindOccupancyHash(occ).colorSignatureHash);
    const check = checkModularComponentStandard(h.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(check.ok, true, `Pupil style ${style} failed: ${JSON.stringify(check.diagnostics)}`);
  }
  assert.equal(pupilHashes.size, 4, 'All 4 eyePupilStyle modes must produce distinct cornea patterns');
});

test('HeadModule provides 6 distinct swappable facePresetId shapes sharing canonical neckSeamRing and hairlineAnchor', () => {
  assert.equal(FACE_PRESET_IDS.length, 6);
  const shapeHashes = new Set();
  let refNeck = null;
  let refHairline = null;

  for (const facePresetId of FACE_PRESET_IDS) {
    const head = buildStandaloneHeadModule({ facePresetId });
    const comp = analyzeConnectivity26(head.grid);
    assert.equal(comp.componentCount, 1, `Face preset ${facePresetId} must have 1 connected component`);
    assert.equal(comp.floatingVoxels, 0);

    const check = checkModularComponentStandard(head.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(check.ok, true, `Face preset ${facePresetId} failed check: ${JSON.stringify(check.diagnostics)}`);

    if (!refNeck) {
      refNeck = head.meta.neckSeamRing;
      refHairline = head.meta.hairlineAnchor;
    } else {
      assert.deepEqual(head.meta.neckSeamRing, refNeck, `${facePresetId} must share canonical neckSeamRing`);
      assert.deepEqual(head.meta.hairlineAnchor, refHairline, `${facePresetId} must share canonical hairlineAnchor`);
    }

    const occ = extractOccupancy(head.grid);
    shapeHashes.add(computeColorBlindOccupancyHash(occ).relativeShapeHash);
  }

  assert.equal(shapeHashes.size, 6, 'All 6 facePresetId head shapes must have distinct 3D geometry');
});

// ============================================================================
// 4. AppearanceComponents (Hair Coexistence, Eyebrows, Beards, 8 Ear/Horn, 6 Marks)
// ============================================================================

test('AppearanceComponents hairstyles pass zero-waffle, zero-checkerboard, 1-component, >=2v padding, and 4 coexistence states without mutating hairstyleId', () => {
  assert.ok(HAIRSTYLE_IDS.length >= 6);
  assert.deepEqual([...HAIR_RENDER_VARIANTS], [
    'hair.default',
    'hair.under_hat',
    'hair.under_helmet',
    'hair.hidden_regions',
  ]);

  const shapeHashes = new Set();
  for (const hairstyleId of HAIRSTYLE_IDS) {
    const built = buildStandaloneHairComponent({ hairstyleId });
    const occ = extractOccupancy(built.grid);
    const comp = analyzeConnectedComponents26(occ);
    const pat = checkHairSilhouetteAndPattern(occ, { isHair: true });

    assert.equal(comp.componentCount, 1, `Hair ${hairstyleId} must be 1 connected component (got ${comp.componentCount})`);
    assert.equal(comp.debrisVoxelCount, 0);
    assert.equal(pat.ok, true, `Hair ${hairstyleId} pattern audit failed: ${JSON.stringify(pat)}`);
    assert.ok(occ.padding.minPadding >= 2, `Hair ${hairstyleId} minPadding=${occ.padding.minPadding} < 2`);

    const stdCheck = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(stdCheck.ok, true, `Hair ${hairstyleId} failed component check: ${JSON.stringify(stdCheck.diagnostics)}`);

    shapeHashes.add(computeColorBlindOccupancyHash(occ).relativeShapeHash);
  }
  assert.equal(shapeHashes.size, HAIRSTYLE_IDS.length, 'Every hairstyle must have a distinct 3D silhouette');

  // Coexistence states: default vs under_hat vs under_helmet on steppe_braid_03
  const savedRecipe = Object.freeze({ hairstyleId: 'steppe_braid_03' });
  const stateDefault = resolveHairCoexistenceState({ hairstyleId: savedRecipe.hairstyleId, headwearMountSlot: null });
  const stateHat = resolveHairCoexistenceState({ hairstyleId: savedRecipe.hairstyleId, headwearMountSlot: 'hat', activeHeadwearItemId: 'steppe_fur_felt_hat' });
  const stateHelm = resolveHairCoexistenceState({ hairstyleId: savedRecipe.hairstyleId, headwearMountSlot: 'helmet', activeHeadwearItemId: 'iron_barbute_helm' });

  assert.equal(stateDefault.renderVariant, 'hair.default');
  assert.equal(stateHat.renderVariant, 'hair.under_hat');
  assert.equal(stateHelm.renderVariant, 'hair.under_helmet');
  assert.equal(stateHat.activeHairstyleId, savedRecipe.hairstyleId);
  assert.equal(stateHelm.activeHairstyleId, savedRecipe.hairstyleId);
  assert.equal(savedRecipe.hairstyleId, 'steppe_braid_03');

  const hDef = buildStandaloneHairComponent({ hairstyleId: 'steppe_braid_03', hairVariant: 'hair.default' });
  const hHat = buildStandaloneHairComponent({ hairstyleId: 'steppe_braid_03', hairVariant: 'hair.under_hat' });
  const hHelm = buildStandaloneHairComponent({ hairstyleId: 'steppe_braid_03', hairVariant: 'hair.under_helmet' });
  for (const variantBuilt of [hDef, hHat, hHelm]) {
    const std = checkModularComponentStandard(variantBuilt.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `Variant ${variantBuilt.meta.coexistenceState.renderVariant} failed: ${JSON.stringify(std.diagnostics)}`);
  }
  // Under-hat and under-helmet progressively clip upper crown height without breaking connectivity
  assert.ok(extractOccupancy(hHat.grid).bbox.maxY < extractOccupancy(hDef.grid).bbox.maxY);
  assert.ok(extractOccupancy(hHelm.grid).bbox.maxY <= extractOccupancy(hHat.grid).bbox.maxY);
});

test('AppearanceComponents eyebrows, beards, 8 racial ear/horn attachments, and 6 tattoo/scar marks pass all modular component contracts', () => {
  // Eyebrows
  assert.ok(EYEBROW_IDS.length >= 5);
  for (const eyebrowId of EYEBROW_IDS) {
    const built = buildStandaloneEyebrowComponent({ eyebrowId });
    const comp = analyzeConnectivity26(built.grid);
    assert.equal(comp.componentCount, 2, `Eyebrow ${eyebrowId} standalone must have 2 bilateral components`);
    assert.ok(built.meta.maxAdjacentDy <= 1);
    assert.ok(built.meta.reliefZ >= 0 && built.meta.reliefZ <= 2);
    const std = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `Eyebrow ${eyebrowId} failed: ${JSON.stringify(std.diagnostics)}`);
  }

  // Beards
  assert.ok(BEARD_IDS.length >= 5);
  for (const beardId of BEARD_IDS) {
    const built = buildStandaloneBeardComponent({ beardId });
    const comp = analyzeConnectivity26(built.grid);
    assert.ok(comp.componentCount >= 1 && comp.componentCount <= 2, `Beard ${beardId} must have 1-2 clean components (got ${comp.componentCount})`);
    const std = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `Beard ${beardId} failed: ${JSON.stringify(std.diagnostics)}`);
  }

  // Racial Ear & Horn Attachments (human, elf pointed, dwarf sturdy, orc tusk/ear, tiefling horn, draconic horn, cat ear, fox ear)
  const requiredRacialTypes = [
    'human_default',
    'elf_pointed_01',
    'dwarf_sturdy_01',
    'orc_tusk_ear_01',
    'tiefling_swept_horns_01',
    'draconic_crest_horns_01',
    'beastkin_cat_ear_01',
    'beastkin_fox_ear_01',
  ];
  for (const id of requiredRacialTypes) {
    assert.ok(EAR_HORN_ATTACHMENT_IDS.includes(id), `Missing racial attachment ${id}`);
    const built = buildStandaloneEarHornComponent({ earHornAttachmentId: id });
    const comp = analyzeConnectivity26(built.grid);
    assert.equal(comp.componentCount, 2, `Attachment ${id} standalone must have 2 bilateral components (got ${comp.componentCount})`);
    const std = checkModularComponentStandard(built.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `Attachment ${id} failed: ${JSON.stringify(std.diagnostics)}`);
  }

  // Tattoo & Scar surface mark overlays
  assert.ok(TATTOO_SCAR_IDS.length >= 6);
  for (const markId of TATTOO_SCAR_IDS) {
    const desc = createSurfaceMarkDescriptor(markId);
    const std = checkModularComponentStandard(desc, { standards: STANDARDS });
    assert.equal(std.ok, true, `Mark ${markId} failed: ${JSON.stringify(std.diagnostics)}`);
  }
});

// ============================================================================
// 5. Full Productized ReusableHumanoidAnatomyCore + Independent Swapping + character-standard-checks
// ============================================================================

test('Approved 0.010m 7.1 head-ratio Steppe Nomad base passes character-standard-checks with <=0.12m neck, >=0.80m crotch, >=0.30m torso depth, and 0 floating 26-connected voxels', () => {
  const hero = buildHumanoidCharacter({
    actorId: 'c2_rc_race_steppe_nomad_human',
    raceId: 'c2_rc_race_steppe_nomad_human',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'steppe_braid_03',
    eyebrowId: 'straight_02',
    beardId: null,
    earHornAttachmentId: 'human_default',
    tattooScarId: null,
    heightScale: 1.0,
  });

  assert.equal(hero.voxelSizeMeters, VOXEL_SIZE_METERS);
  assert.equal(HUMANOID_MATERIAL_KEYS[29], 'eye_cornea');
  assert.equal(HUMANOID_MATERIAL_KEYS[30], 'eyelid_skin');
  assert.equal(HUMANOID_MATERIAL_KEYS[31], 'skin_living');

  // Verify exact measured geometry directly from VoxelCraftGrid
  const measured = measureHumanoidGridAnatomy(hero.grid);
  assert.ok(measured.neckWidthMeters <= 0.12, `Neck width ${measured.neckWidthMeters}m > 0.12m`);
  assert.ok(measured.neckWidthMeters >= 0.06, `Neck width ${measured.neckWidthMeters}m < 0.06m`);
  assert.ok(measured.crotchClearanceMeters >= 0.80, `Crotch clearance ${measured.crotchClearanceMeters}m < 0.80m`);
  assert.ok(measured.torsoDepthMeters >= 0.30, `Torso depth ${measured.torsoDepthMeters}m < 0.30m`);
  assert.equal(measured.connectedComponents, 1, `Expected 1 26-connected component, got ${measured.connectedComponents}`);
  assert.equal(hero.connectivity26.floatingVoxels, 0);
  assert.ok(measured.eyeCorneaVoxels >= 16);
  assert.ok(measured.eyelidSkinVoxels >= 16);
  assert.ok(measured.skinLivingVoxels > 1000);
  assert.ok(hero.bodyProfile.headRatio >= 6.4 && hero.bodyProfile.headRatio <= 7.8);

  // Also test hairless bare body directly to verify torso depth >= 0.30m without relying on rear braid!
  const bareHero = buildHumanoidCharacter({
    actorId: 'steppe_bare_check',
    raceId: 'c2_rc_race_steppe_nomad_human',
    hairstyleId: null,
    eyebrowId: 'straight_02',
    earHornAttachmentId: 'human_default',
  });
  const bareMeasured = measureHumanoidGridAnatomy(bareHero.grid);
  assert.ok(bareMeasured.neckWidthMeters <= 0.12, `Bare neck width ${bareMeasured.neckWidthMeters}m > 0.12m`);
  assert.ok(bareMeasured.crotchClearanceMeters >= 0.80, `Bare crotch ${bareMeasured.crotchClearanceMeters}m < 0.80m`);
  assert.ok(bareMeasured.torsoDepthMeters >= 0.30, `Bare torso depth ${bareMeasured.torsoDepthMeters}m < 0.30m`);
  assert.equal(bareMeasured.connectedComponents, 1);

  // Full frozen standard validation via character-standard-checks.mjs
  const report = checkHumanoidStandard(hero.toStandardCheckSubject(), { standards: STANDARDS });
  assert.equal(report.ok, true, `Steppe hero failed checkHumanoidStandard: ${JSON.stringify(report.diagnostics)}`);
  assert.equal(report.status, 'passed');

  const bareReport = checkHumanoidStandard(bareHero.toStandardCheckSubject(), { standards: STANDARDS });
  assert.equal(bareReport.ok, true, `Bare hero failed checkHumanoidStandard: ${JSON.stringify(bareReport.diagnostics)}`);

  // Verify contracts: 20+5 bones, 9 base + 8 extension sockets, 18 bodyMask zones, 17 expressions, 0 collisions
  assert.equal(Object.keys(hero.contracts.bones).length, 25);
  assert.equal(Object.keys(hero.contracts.sockets).length, 9);
  assert.equal(Object.keys(hero.contracts.extensionAnchors).length, 8);
  assert.equal(Object.keys(hero.contracts.bodyMask).length, 18);
  assert.equal(Object.keys(hero.contracts.expressionSpec.presets).length, 17);
  assert.equal(hero.expressionCollision.ok, true);
});

test('Independent swapping of face, hair, eyebrow, beard, ear/horn, tattoo, skin, hairColor, eyeColor, and height produces zero geometry leak and zero floating debris', () => {
  const baseRecipe = {
    actorId: 'modular_swap_actor',
    raceId: 'c2_rc_race_steppe_nomad_human',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'steppe_braid_03',
    eyebrowId: 'straight_02',
    beardId: null,
    earHornAttachmentId: 'human_default',
    tattooScarId: null,
    skinToneHex: '#dca57c',
    hairColorHex: '#201916',
    eyeIrisHex: '#a16220',
    heightScale: 1.0,
  };

  const baseline = buildHumanoidCharacter(baseRecipe);
  const baseHashes = computeColorBlindOccupancyHash(extractOccupancy(baseline.grid));
  assert.equal(baseline.connectivity26.componentCount, 1);

  const independentSwaps = [
    { label: 'face', patch: { facePresetId: 'nordic_square_04' }, expectShapeDelta: true },
    { label: 'hair', patch: { hairstyleId: 'topknot_bun_05' }, expectShapeDelta: true },
    { label: 'hair_under_hat', patch: { hairVariant: 'hair.under_hat' }, expectShapeDelta: true },
    { label: 'eyebrow', patch: { eyebrowId: 'thick_veteran_03' }, expectShapeDelta: true },
    { label: 'beard', patch: { beardId: 'dwarf_braided_beard_01' }, expectShapeDelta: true },
    { label: 'ear_horn_tiefling', patch: { earHornAttachmentId: 'tiefling_swept_horns_01' }, expectShapeDelta: true },
    { label: 'ear_horn_orc', patch: { earHornAttachmentId: 'orc_tusk_ear_01' }, expectShapeDelta: true },
    { label: 'ear_horn_fox', patch: { earHornAttachmentId: 'beastkin_fox_ear_01' }, expectShapeDelta: true },
    { label: 'tattoo_scar', patch: { tattooScarId: 'scar_left_cheek_02' }, expectShapeDelta: false, expectColorDelta: true },
    { label: 'skinTone', patch: { skinToneHex: '#9d6b4c' }, expectShapeDelta: false, expectColorDelta: true },
    { label: 'hairColor', patch: { hairColorHex: '#b44f28' }, expectShapeDelta: false, expectColorDelta: true },
    { label: 'eyeColor', patch: { eyeIrisHex: '#33a38c' }, expectShapeDelta: false, expectColorDelta: true },
    { label: 'height_petite', patch: { heightScale: 0.88 }, expectShapeDelta: true },
    { label: 'height_tall', patch: { heightScale: 1.14 }, expectShapeDelta: true },
  ];

  for (const sw of independentSwaps) {
    const swapped = buildHumanoidCharacter({ ...baseRecipe, ...sw.patch });
    const comp = analyzeConnectivity26(swapped.grid);
    assert.equal(
      comp.componentCount,
      1,
      `Swap '${sw.label}' introduced floating debris: components=${comp.componentCount}, sizes=${JSON.stringify(comp.componentSizes)}`
    );
    assert.equal(comp.floatingVoxels, 0);
    assert.equal(swapped.expressionCollision.ok, true, `Swap '${sw.label}' broke expression collision: ${JSON.stringify(swapped.expressionCollision.issues)}`);

    const occ = extractOccupancy(swapped.grid);
    const hashes = computeColorBlindOccupancyHash(occ);

    if (sw.expectShapeDelta) {
      assert.notEqual(hashes.relativeShapeHash, baseHashes.relativeShapeHash, `Swap '${sw.label}' must change 3D shape`);
    } else {
      assert.equal(hashes.relativeShapeHash, baseHashes.relativeShapeHash, `Surface/palette swap '${sw.label}' must NOT alter head/body geometry`);
      if (sw.expectColorDelta) {
        assert.notEqual(hashes.colorSignatureHash, baseHashes.colorSignatureHash, `Swap '${sw.label}' must alter surface color signature`);
      }
    }

    // Verify surface mark tinted actual voxels without replacing head geometry
    if (sw.label === 'tattoo_scar') {
      assert.ok(swapped.components.tattooScar.voxelsTinted > 0);
    }

    // Verify standard check passes on swapped character
    const std = checkHumanoidStandard(swapped.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `Swap '${sw.label}' failed checkHumanoidStandard: ${JSON.stringify(std.diagnostics)}`);
  }

  // Round-trip swap A -> B -> A guarantees ZERO geometry leak (bit-identical shape & color hash!)
  const restored = buildHumanoidCharacter(baseRecipe);
  const restoredHashes = computeColorBlindOccupancyHash(extractOccupancy(restored.grid));
  assert.equal(restoredHashes.relativeShapeHash, baseHashes.relativeShapeHash);
  assert.equal(restoredHashes.colorSignatureHash, baseHashes.colorSignatureHash);
});

test('All 17 playable races build cleanly on the shared 20+5 bone skeleton with zero floating 26-connected debris', () => {
  for (const raceId of PLAYABLE_RACE_IDS) {
    const actor = buildHumanoidCharacter({
      actorId: `race_check_${raceId}`,
      raceId,
      hairstyleId: 'short_crop_01',
      eyebrowId: 'straight_02',
    });

    assert.equal(actor.connectivity26.componentCount, 1, `Race ${raceId} has ${actor.connectivity26.componentCount} components`);
    assert.equal(actor.connectivity26.floatingVoxels, 0);
    assert.equal(Object.keys(actor.contracts.bones).length, 25);
    assert.equal(Object.keys(actor.contracts.sockets).length, 9);
    assert.equal(Object.keys(actor.contracts.extensionAnchors).length, 8);
    assert.equal(Object.keys(actor.contracts.bodyMask).length, 18);
    assert.equal(actor.expressionCollision.ok, true);

    const std = checkHumanoidStandard(actor.toStandardCheckSubject(), { standards: STANDARDS });
    assert.equal(std.ok, true, `Race ${raceId} failed checkHumanoidStandard: ${JSON.stringify(std.diagnostics)}`);
  }
});
