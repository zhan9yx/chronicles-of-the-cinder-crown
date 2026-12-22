/**
 * @file tests/steppe-modular-outfits.test.js
 * Comprehensive verification suite for WP-AC19:
 *   - `src/avatar/SteppeNomadBody.js`
 *   - `src/avatar/SteppeNomadDeel.js` (User-Approved Plan A: Classic Steppe Deel)
 *   - `src/avatar/SteppeNomadFalconer.js` (User-Approved Plan B: Falconer Light Armor)
 *   - `data/characters/steppe_outfits.json`
 *   - `src/content/packs/races_classes/standalone/race_steppe_nomad_human.js`
 *
 * Verifies:
 *   1. Zero `three` imports, zero smooth primitives, zero emoji/middot, zero copy/IP errors.
 *   2. Exact preservation of catalog ID `c2_rc_race_steppe_nomad_human` and all legacy exports.
 *   3. Standalone build + LOD0/LOD1 + 26-connectedness + `checkGarmentStandard` & batch anti-clone
 *      for every individual Plan A & Plan B modular piece.
 *   4. Full Plan A, Plan B (headband + fur-cap modes), and bare SteppeNomadBody builds passing
 *      `checkHumanoidStandard` at LOD0 & LOD1.
 *   5. Hat removal restoring full hairstyle (`hair.default`) without mutating saved `hairstyleId`.
 *   6. Per-instance dye palette isolation across all 5 regional steppe palettes & custom channels.
 *   7. Multi-build fitting (`petite`, `standard`, `stout`, `tall`) for Plan A, Plan B, and mixed
 *      Plan A + Plan B piece loadouts with zero floating debris and zero clipping.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import steppeOutfitsData from '../data/characters/steppe_outfits.json' with { type: 'json' };
import culturalWardrobesData from '../data/characters/cultural_wardrobes.json' with { type: 'json' };
import paletteSetsData from '../data/characters/palette_sets.json' with { type: 'json' };
import slotMappingData from '../data/characters/slot_mapping.json' with { type: 'json' };

import {
  STEPPE_BODY_DEFAULTS,
  STEPPE_NOMAD_RACE_ID,
  STEPPE_SUPPORTED_BUILDS,
  buildSteppeNomadBody,
  resolveSteppeAppearanceRecipe,
} from '../src/avatar/SteppeNomadBody.js';
import {
  ALL_STEPPE_DEEL_PIECE_IDS,
  DEEL_CULTURAL_ALIAS_MAP,
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_DEEL_PIECES,
  STEPPE_DEEL_PIECE_IDS,
  assembleSteppeDeelCharacter,
  buildDeelPiece,
  resolveDeelPieceId,
} from '../src/avatar/SteppeNomadDeel.js';
import {
  FALCONER_CLOAK_XPBD_PARTS,
  FALCONER_CULTURAL_ALIAS_MAP,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_FALCONER_PIECES,
  STEPPE_FALCONER_PIECE_IDS,
  assembleSteppeFalconerCharacter,
  buildFalconerPiece,
  resolveFalconerPieceId,
} from '../src/avatar/SteppeNomadFalconer.js';
import steppeDefault, * as steppeStandalone from '../src/content/packs/races_classes/standalone/race_steppe_nomad_human.js';
import { analyzeConnectivity26 } from '../src/avatar/ReusableHumanoidAnatomyCore.js';
import { measureClosedBlinkIrisLeak } from '../src/avatar/HeadModule.js';
import {
  checkGarmentBatchStandard,
  checkGarmentStandard,
  checkHumanoidStandard,
  loadCharacterStandards,
  measureHumanoidGridAnatomy,
} from '../scripts/engineering/lib/character-standard-checks.mjs';
import {
  computeColorBlindOccupancyHash,
  extractOccupancy,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';
import { detectThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const STANDARDS = loadCharacterStandards();
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT = ' \u00b7 ';

const WP_AC19_FILES = [
  'src/avatar/SteppeNomadBody.js',
  'src/avatar/SteppeNomadDeel.js',
  'src/avatar/SteppeNomadFalconer.js',
  'data/characters/steppe_outfits.json',
  'src/content/packs/races_classes/standalone/race_steppe_nomad_human.js',
  'tests/steppe-modular-outfits.test.js',
];

// ============================================================================
// 1. Cross-Engine Purity, Zero `three` Imports & Pack Hygiene
// ============================================================================

test('WP-AC19 files enforce zero three imports, zero emoji/middot, zero copy/IP errors, and zero pack gate violations', () => {
  for (const rel of WP_AC19_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');

    assert.equal(content.includes(SPACED_MIDDLE_DOT), false, `${rel} must not contain spaced middle-dot`);
    assert.equal(EMOJI_RE.test(content), false, `${rel} must not contain Unicode emoji`);

    if (rel.endsWith('.js')) {
      const threeHits = detectThreeImports(content);
      assert.equal(threeHits.length, 0, `${rel} must have ZERO three imports, found: ${JSON.stringify(threeHits)}`);

      const copyErrors = scanSourceForCopyAndIp(content, rel).filter((x) => x.severity === 'error');
      assert.equal(copyErrors.length, 0, `${rel} copy/IP gate failed: ${JSON.stringify(copyErrors)}`);
    }

    if (rel.endsWith('.json')) {
      assert.doesNotThrow(() => JSON.parse(content), `${rel} must be valid JSON`);
    }
  }

  // Standalone pack module must pass Track C static source hygiene audit with 0 violations
  const standaloneRel = 'src/content/packs/races_classes/standalone/race_steppe_nomad_human.js';
  const standaloneSrc = fs.readFileSync(path.join(REPO_ROOT, standaloneRel), 'utf8');
  const packAuditViolations = auditPackJsSource(
    standaloneSrc,
    'races_classes/standalone/race_steppe_nomad_human.js',
    { repoRoot: REPO_ROOT, repoRelPath: standaloneRel }
  );
  assert.deepEqual(
    packAuditViolations,
    [],
    `race_steppe_nomad_human.js failed auditPackJsSource: ${JSON.stringify(packAuditViolations)}`
  );
});

// ============================================================================
// 2. Declarative Manifest (`data/characters/steppe_outfits.json`) & Cross-References
// ============================================================================

test('data/characters/steppe_outfits.json registers Plan A & Plan B loadouts, all modular pieces, and valid cross-references', () => {
  assert.equal(steppeOutfitsData.schemaVersion, 2);
  assert.equal(steppeOutfitsData.raceId, 'c2_rc_race_steppe_nomad_human');
  assert.equal(steppeOutfitsData.rigVersion, 'avatar20_face5_v2');
  assert.equal(steppeOutfitsData.voxelSizeMeters, 0.01);
  assert.deepEqual(steppeOutfitsData.supportedBodyBuilds, ['petite', 'standard', 'stout', 'tall']);

  // Both approved outfit presets present and cross-referenced in cultural_wardrobes.json
  const cwIds = new Set(culturalWardrobesData.outfitDefinitions.map((o) => o.id));
  const cwPieceIds = new Set(
    culturalWardrobesData.outfitDefinitions.flatMap((o) => o.pieces.map((p) => p.garmentId))
  );
  const validHostSlots = new Set(Object.keys(slotMappingData.hostSlotMappings));
  const regionalPaletteIds = new Set(paletteSetsData.regionalDyePalettes.map((p) => p.id));

  for (const outfitId of [STEPPE_DEEL_OUTFIT_ID, STEPPE_FALCONER_OUTFIT_ID]) {
    const preset = steppeOutfitsData.outfitPresets[outfitId];
    assert.ok(preset, `Missing outfitPreset '${outfitId}'`);
    assert.ok(cwIds.has(preset.culturalWardrobeRef), `culturalWardrobeRef '${preset.culturalWardrobeRef}' not in cultural_wardrobes.json`);
    assert.ok(regionalPaletteIds.has(preset.defaultPaletteSetId), `defaultPaletteSetId '${preset.defaultPaletteSetId}' not in palette_sets.json`);
    for (const ref of preset.culturalWardrobeCrossRefs) {
      assert.ok(cwPieceIds.has(ref), `Outfit '${outfitId}' cross-ref '${ref}' missing from cultural_wardrobes.json`);
    }
  }

  // Every required Plan A & Plan B modular piece registered with exact fields
  const requiredPieces = [...STEPPE_DEEL_PIECE_IDS, ...STEPPE_FALCONER_PIECE_IDS];
  for (const itemId of requiredPieces) {
    const piece = steppeOutfitsData.wearablePieces[itemId];
    assert.ok(piece, `Missing wearablePieces['${itemId}']`);
    assert.equal(piece.itemId, itemId);
    assert.ok(validHostSlots.has(piece.hostSlot), `Invalid hostSlot '${piece.hostSlot}' on '${itemId}'`);
    assert.ok(piece.layer >= 1 && piece.layer <= 4);
    assert.equal(piece.layerToken, `L${piece.layer}`);
    assert.ok(Array.isArray(piece.bodyMask.coverageMask));
    assert.deepEqual(piece.bodyMask.preserveMask, ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
    for (const prot of ['HEAD', 'NECK', 'HAND_L', 'HAND_R']) {
      assert.equal(piece.bodyMask.coverageMask.includes(prot), false, `'${itemId}' must never cull protected region '${prot}'`);
    }
    assert.deepEqual(piece.paletteChannels, ['primary', 'secondary', 'accent', 'metal', 'leather']);
    assert.equal(piece.hairCoexistence.mutatesRecipeHairstyleId, false);
    assert.ok(piece.culturalWardrobeCrossRefs.length >= 1);
    for (const ref of piece.culturalWardrobeCrossRefs) {
      assert.ok(cwPieceIds.has(ref), `Piece '${itemId}' cross-ref '${ref}' missing from cultural_wardrobes.json`);
    }
  }

  // Regional dye palettes match palette_sets.json
  for (const palId of Object.keys(steppeOutfitsData.regionalDyePalettes)) {
    assert.ok(regionalPaletteIds.has(palId), `Regional dye '${palId}' not in palette_sets.json`);
  }
});

// ============================================================================
// 3. Preserved Standalone Catalog Entry (`c2_rc_race_steppe_nomad_human`)
// ============================================================================

test('race_steppe_nomad_human.js preserves exact catalog ID, legacy exports, and supports Plan A/B/hat-off/bare live switching', () => {
  assert.equal(steppeStandalone.ASSET_ID, 'c2_rc_race_steppe_nomad_human');
  assert.equal(steppeStandalone.PACK_ID, 'pack_c2_races_classes_builds');
  assert.equal(steppeStandalone.VOXEL_SIZE_METERS, 0.01);
  assert.equal(steppeDefault, steppeStandalone.ASSET_ENTRY);
  assert.equal(steppeStandalone.ASSET_ENTRY.id, 'c2_rc_race_steppe_nomad_human');
  assert.equal(steppeStandalone.ENTRIES.length, 1);
  assert.equal(steppeStandalone.ENTRIES[0].id, 'c2_rc_race_steppe_nomad_human');
  assert.equal(Object.keys(steppeStandalone.BONES).length, 25);
  assert.equal(Object.keys(steppeStandalone.SOCKETS).length, 9);
  assert.equal(Object.keys(steppeStandalone.EXTENSION_ANCHORS).length, 8);
  assert.equal(Object.keys(steppeStandalone.BODY_MASK).length, 18);
  assert.equal(steppeStandalone.EYE_SOCKETS.length, 2);
  assert.equal(Object.keys(steppeStandalone.EXPRESSION_SPEC.presets).length, 17);
  assert.ok(steppeStandalone.STYLE_VARIANTS.steppe_deel_a);
  assert.ok(steppeStandalone.STYLE_VARIANTS.steppe_falconer_b);
  assert.ok(steppeStandalone.STYLE_VARIANTS.steppe_deel_a_hat_off);
  assert.ok(steppeStandalone.STYLE_VARIANTS.base_body);

  // Default buildVisual() -> Plan A LOD0 & LOD1
  const hPlanALod0 = steppeStandalone.buildVisual({ lod: 0 });
  const hPlanALod1 = steppeStandalone.buildVisual({ lod: 1 });
  assert.equal(hPlanALod0.assetId, 'c2_rc_race_steppe_nomad_human');
  assert.equal(hPlanALod0.outfitId, STEPPE_DEEL_OUTFIT_ID);
  assert.equal(hPlanALod0.bounds.min.y, 0);
  assert.ok(hPlanALod0.stats.vertexCount > 40000);
  assert.ok(hPlanALod1.stats.vertexCount > 0 && hPlanALod1.stats.vertexCount < hPlanALod0.stats.vertexCount);

  // Live switch to Plan B LOD0 & LOD1
  const hPlanBLod0 = steppeStandalone.buildVisual({ outfitId: 'steppe_falconer_b', lod: 0 });
  const hPlanBLod1 = steppeStandalone.buildVisual({ outfitId: 'steppe_falconer_b', lod: 1 });
  assert.equal(hPlanBLod0.assetId, 'c2_rc_race_steppe_nomad_human');
  assert.equal(hPlanBLod0.outfitId, STEPPE_FALCONER_OUTFIT_ID);
  assert.equal(hPlanBLod0.bounds.min.y, 0);
  assert.ok(Array.isArray(hPlanBLod0.clothParts) && hPlanBLod0.clothParts.length === 1);
  assert.ok(hPlanBLod1.stats.vertexCount > 0 && hPlanBLod1.stats.vertexCount < hPlanBLod0.stats.vertexCount);

  // Bare customizable base body via styleVariant
  const hBare = steppeStandalone.buildVisual({ styleVariant: 'base_body', lod: 0 });
  assert.equal(hBare.assetId, 'c2_rc_race_steppe_nomad_human');
  assert.equal(hBare.bounds.min.y, 0);
  assert.ok(hBare.stats.vertexCount < hPlanALod0.stats.vertexCount);
});

// ============================================================================
// 4. Clean Reusable SteppeNomadBody (Bare/Under-Tunic, Rev C3, 17 Expr, 3-State Blink)
// ============================================================================

test('SteppeNomadBody builds clean bare 0.010m body with 7.1 head ratio, 3-state blink, 17 expressions, and passes checkHumanoidStandard', () => {
  const body = buildSteppeNomadBody({
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'steppe_braid_03',
    eyebrowId: 'straight_02',
  });

  assert.equal(body.entryId, STEPPE_NOMAD_RACE_ID);
  assert.equal(body.voxelSizeMeters, 0.01);
  assert.equal(body.connectivity26.componentCount, 1);
  assert.equal(body.connectivity26.floatingVoxels, 0);
  assert.equal(body.expressionCollision.ok, true);
  assert.equal(Object.keys(body.contracts.bones).length, 25);
  assert.equal(Object.keys(body.contracts.sockets).length, 9);
  assert.equal(Object.keys(body.contracts.extensionAnchors).length, 8);
  assert.equal(Object.keys(body.contracts.bodyMask).length, 18);
  assert.equal(Object.keys(body.contracts.expressionSpec.presets).length, 17);
  assert.ok(body.bodyProfile.headRatio >= 6.8 && body.bodyProfile.headRatio <= 7.4);

  const measured = measureHumanoidGridAnatomy(body.grid);
  assert.ok(measured.statureMeters >= 1.75 && measured.statureMeters <= 1.82, `Expected ~1.78m stature, got ${measured.statureMeters}m`);
  assert.ok(measured.neckWidthMeters <= 0.12 && measured.neckWidthMeters >= 0.06);
  assert.ok(measured.crotchClearanceMeters >= 0.80);
  assert.ok(measured.torsoDepthMeters >= 0.30);

  const std = checkHumanoidStandard(body.toStandardCheckSubject(), { standards: STANDARDS });
  assert.equal(std.ok, true, `SteppeNomadBody failed checkHumanoidStandard: ${JSON.stringify(std.diagnostics)}`);

  // 3-state flush shutter blink with 0 closed iris leak
  const bodyOpen = buildSteppeNomadBody({ blinkState: 'open' });
  const bodyHalf = buildSteppeNomadBody({ blinkState: 'half' });
  const bodyClosed = buildSteppeNomadBody({ blinkState: 'closed' });
  assert.equal(measureClosedBlinkIrisLeak(bodyOpen.grid, bodyOpen.headMeta.faceMetrics, bodyOpen.cx, bodyOpen.cz), 16);
  assert.equal(measureClosedBlinkIrisLeak(bodyHalf.grid, bodyHalf.headMeta.faceMetrics, bodyHalf.cx, bodyHalf.cz), 8);
  assert.equal(measureClosedBlinkIrisLeak(bodyClosed.grid, bodyClosed.headMeta.faceMetrics, bodyClosed.cx, bodyClosed.cz), 0);

  // Swappable face / hair / brow / beard / tattoo / skin / hairColor / eyeColor
  const custom = buildSteppeNomadBody({
    facePresetId: 'nordic_square_04',
    hairstyleId: 'high_ponytail_02',
    eyebrowId: 'thick_veteran_03',
    beardId: 'steppe_mustache_goatee_02',
    tattooScarId: 'tattoo_steppe_hawk_02',
    skinToneHex: '#a96e49',
    hairColorHex: '#563725',
    eyeIrisHex: '#2fa093',
    expression: 'angry',
  });
  assert.equal(custom.connectivity26.componentCount, 1);
  assert.equal(custom.connectivity26.floatingVoxels, 0);
  const customStd = checkHumanoidStandard(custom.toStandardCheckSubject(), { standards: STANDARDS });
  assert.equal(customStd.ok, true, `Customized SteppeNomadBody failed checkHumanoidStandard: ${JSON.stringify(customStd.diagnostics)}`);
});

// ============================================================================
// 5. Standalone Modular Pieces (All Plan A + Plan B): Topology, LOD0/LOD1, checkGarmentStandard, Anti-Clone Batch
// ============================================================================

test('Every individual Plan A & Plan B modular piece builds standalone at LOD0 & LOD1 with exact 26-connectedness and passes checkGarmentStandard + batch anti-clone', () => {
  const batchDescriptors = [];

  // Plan A individual pieces (including optional quiver)
  for (const itemId of ALL_STEPPE_DEEL_PIECE_IDS) {
    const built = buildDeelPiece(itemId);
    const expectedComp = STEPPE_DEEL_PIECES[itemId].expectedConnectedComponents;
    assert.equal(
      built.connectivity26.componentCount,
      expectedComp,
      `Plan A piece '${itemId}' expected ${expectedComp} 26-connected component(s), got ${built.connectivity26.componentCount} (sizes=${JSON.stringify(built.connectivity26.componentSizes)})`
    );

    const h0 = built.toAssetHandle({ lod: 0 });
    const h1 = built.toAssetHandle({ lod: 1 });
    assert.ok(h0.stats.vertexCount > 0 && h0.stats.vertexCount <= 90000, `'${itemId}' LOD0 verts=${h0.stats.vertexCount} out of range`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `'${itemId}' LOD1 (${h1.stats.vertexCount}) must be < LOD0 (${h0.stats.vertexCount})`);

    const subj = built.toStandardCheckSubject({
      lod0Verts: h0.stats.vertexCount,
      lod1Verts: h1.stats.vertexCount,
    });
    const check = checkGarmentStandard(subj, { standards: STANDARDS });
    assert.equal(check.ok, true, `Plan A piece '${itemId}' failed checkGarmentStandard: ${JSON.stringify(check.diagnostics)}`);
    batchDescriptors.push(subj);
  }

  // Verify cultural_wardrobes.json aliases resolve cleanly for Plan A
  for (const [alias, canonical] of Object.entries(DEEL_CULTURAL_ALIAS_MAP)) {
    assert.equal(resolveDeelPieceId(alias), canonical);
    const aliasBuilt = buildDeelPiece(alias);
    assert.equal(aliasBuilt.itemId, canonical);
  }

  // Plan B individual pieces
  for (const itemId of STEPPE_FALCONER_PIECE_IDS) {
    const built = buildFalconerPiece(itemId);
    const expectedComp = STEPPE_FALCONER_PIECES[itemId].expectedConnectedComponents;
    assert.equal(
      built.connectivity26.componentCount,
      expectedComp,
      `Plan B piece '${itemId}' expected ${expectedComp} 26-connected component(s), got ${built.connectivity26.componentCount} (sizes=${JSON.stringify(built.connectivity26.componentSizes)})`
    );

    const h0 = built.toAssetHandle({ lod: 0 });
    const h1 = built.toAssetHandle({ lod: 1 });
    assert.ok(h0.stats.vertexCount > 0 && h0.stats.vertexCount <= 90000, `'${itemId}' LOD0 verts=${h0.stats.vertexCount} out of range`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `'${itemId}' LOD1 (${h1.stats.vertexCount}) must be < LOD0 (${h0.stats.vertexCount})`);

    const subj = built.toStandardCheckSubject({
      lod0Verts: h0.stats.vertexCount,
      lod1Verts: h1.stats.vertexCount,
    });
    const check = checkGarmentStandard(subj, { standards: STANDARDS });
    assert.equal(check.ok, true, `Plan B piece '${itemId}' failed checkGarmentStandard: ${JSON.stringify(check.diagnostics)}`);
    batchDescriptors.push(subj);
  }

  // Also test Plan B headwear in winter fur_cap mode (prototype dome cap)
  const furCap = buildFalconerPiece('steppe_falconer_headband_b', { headwearMode: 'fur_cap' });
  assert.equal(furCap.connectivity26.componentCount, 1);
  const furCapCheck = checkGarmentStandard(furCap.toStandardCheckSubject(), { standards: STANDARDS });
  assert.equal(furCapCheck.ok, true, `Plan B fur_cap mode failed checkGarmentStandard: ${JSON.stringify(furCapCheck.diagnostics)}`);

  // Verify Plan B cloak XPBD 16-field contract
  assert.equal(FALCONER_CLOAK_XPBD_PARTS.length, 1);
  assert.equal(FALCONER_CLOAK_XPBD_PARTS[0].pinnedEdge, 'top');
  assert.equal(FALCONER_CLOAK_XPBD_PARTS[0].maxBackwardPenetrationM, 0);

  // Verify cultural_wardrobes.json aliases resolve cleanly for Plan B
  for (const [alias, canonical] of Object.entries(FALCONER_CULTURAL_ALIAS_MAP)) {
    assert.equal(resolveFalconerPieceId(alias), canonical);
    const aliasBuilt = buildFalconerPiece(alias);
    assert.equal(aliasBuilt.itemId, canonical);
  }

  // Run full cross-piece batch anti-clone & topology gate across all 12 modular pieces!
  const batchCheck = checkGarmentBatchStandard(batchDescriptors, { standards: STANDARDS });
  assert.equal(
    batchCheck.ok,
    true,
    `Modular Steppe garment batch failed anti-clone/topology check: ${JSON.stringify(batchCheck.diagnostics)}`
  );
});

// ============================================================================
// 6. Full Plan A & Plan B Character Assemblies + checkHumanoidStandard
// ============================================================================

test('Assembled Plan A Classic Deel and Plan B Falconer Light Armor pass checkHumanoidStandard at LOD0 & LOD1 with 0 floating debris', () => {
  const planA = assembleSteppeDeelCharacter();
  assert.equal(planA.outfitId, STEPPE_DEEL_OUTFIT_ID);
  assert.equal(planA.connectivity26.componentCount, 1);
  assert.equal(planA.connectivity26.floatingVoxels, 0);

  const aLod0 = planA.toAssetHandle({ lod: 0 });
  const aLod1 = planA.toAssetHandle({ lod: 1 });
  assert.ok(aLod0.stats.vertexCount <= 135000, `Plan A LOD0 verts (${aLod0.stats.vertexCount}) exceeds Tier C budget 135,000`);
  assert.ok(aLod1.stats.vertexCount < aLod0.stats.vertexCount);
  const aStd = checkHumanoidStandard(planA.toStandardCheckSubject({ lod0Vertices: aLod0.stats.vertexCount }), { standards: STANDARDS });
  assert.equal(aStd.ok, true, `Assembled Plan A failed checkHumanoidStandard: ${JSON.stringify(aStd.diagnostics)}`);

  const planB = assembleSteppeFalconerCharacter();
  assert.equal(planB.outfitId, STEPPE_FALCONER_OUTFIT_ID);
  assert.equal(planB.connectivity26.componentCount, 1);
  assert.equal(planB.connectivity26.floatingVoxels, 0);
  assert.equal(planB.clothParts.length, 1);

  const bLod0 = planB.toAssetHandle({ lod: 0 });
  const bLod1 = planB.toAssetHandle({ lod: 1 });
  assert.ok(bLod0.stats.vertexCount <= 135000, `Plan B LOD0 verts (${bLod0.stats.vertexCount}) exceeds Tier C budget 135,000`);
  assert.ok(bLod1.stats.vertexCount < bLod0.stats.vertexCount);
  const bStd = checkHumanoidStandard(planB.toStandardCheckSubject({ lod0Vertices: bLod0.stats.vertexCount }), { standards: STANDARDS });
  assert.equal(bStd.ok, true, `Assembled Plan B failed checkHumanoidStandard: ${JSON.stringify(bStd.diagnostics)}`);

  // Plan B with winter fur cap also passes cleanly
  const planBCap = assembleSteppeFalconerCharacter({ headwearMode: 'fur_cap' });
  assert.equal(planBCap.connectivity26.componentCount, 1);
  assert.equal(planBCap.hairCoexistence.renderVariant, 'hair.under_hat');
  const bCapStd = checkHumanoidStandard(planBCap.toStandardCheckSubject(), { standards: STANDARDS });
  assert.equal(bCapStd.ok, true, `Assembled Plan B (fur_cap) failed checkHumanoidStandard: ${JSON.stringify(bCapStd.diagnostics)}`);

  // Verify Plan A and Plan B are genuinely distinct 3D silhouettes
  const hashA = computeColorBlindOccupancyHash(extractOccupancy(planA.grid)).relativeShapeHash;
  const hashB = computeColorBlindOccupancyHash(extractOccupancy(planB.grid)).relativeShapeHash;
  assert.notEqual(hashA, hashB, 'Plan A and Plan B must produce distinct 3D silhouettes');
});

// ============================================================================
// 7. Hat Removal & Hair Coexistence Without Mutating Saved `hairstyleId`
// ============================================================================

test('Removing hat restores full hairstyle (hair.default) cleanly without mutating saved appearanceRecipe.hairstyleId', () => {
  // Freeze caller's recipe so any attempted mutation would throw immediately!
  const savedRecipe = Object.freeze({
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'high_ponytail_02',
    eyebrowId: 'straight_02',
    hairColorHex: '#201916',
  });

  // 1. Plan A WITH hat -> hair.under_hat, saved hairstyleId untouched
  const withHat = assembleSteppeDeelCharacter({
    appearanceRecipe: savedRecipe,
    showHat: true,
  });
  assert.equal(savedRecipe.hairstyleId, 'high_ponytail_02');
  assert.equal(withHat.appearanceRecipe.hairstyleId, 'high_ponytail_02');
  assert.equal(withHat.hairCoexistence.activeHairstyleId, 'high_ponytail_02');
  assert.equal(withHat.hairCoexistence.renderVariant, 'hair.under_hat');
  assert.equal(withHat.hairCoexistence.mutatesRecipeHairstyleIdOnHatEquip, false);
  assert.ok(withHat.equippedPieces.includes('steppe_deel_hat_a'));
  assert.equal(withHat.connectivity26.componentCount, 1);

  // 2. Plan A WITHOUT hat -> hair.default restored, bit-identical to never equipping hat
  const hatRemoved = assembleSteppeDeelCharacter({
    appearanceRecipe: savedRecipe,
    showHat: false,
  });
  const neverWoreHat = assembleSteppeDeelCharacter({
    appearanceRecipe: savedRecipe,
    pieces: ['steppe_deel_coat_a', 'steppe_deel_sash_a', 'steppe_deel_boots_a', 'steppe_deel_bracers_a', 'steppe_deel_quiver_a'],
  });
  assert.equal(savedRecipe.hairstyleId, 'high_ponytail_02');
  assert.equal(hatRemoved.appearanceRecipe.hairstyleId, 'high_ponytail_02');
  assert.equal(hatRemoved.hairCoexistence.activeHairstyleId, 'high_ponytail_02');
  assert.equal(hatRemoved.hairCoexistence.renderVariant, 'hair.default');
  assert.equal(hatRemoved.equippedPieces.includes('steppe_deel_hat_a'), false);
  assert.equal(hatRemoved.connectivity26.componentCount, 1);

  const hashRemoved = computeColorBlindOccupancyHash(extractOccupancy(hatRemoved.grid));
  const hashNever = computeColorBlindOccupancyHash(extractOccupancy(neverWoreHat.grid));
  const hashWithHat = computeColorBlindOccupancyHash(extractOccupancy(withHat.grid));
  assert.equal(hashRemoved.relativeShapeHash, hashNever.relativeShapeHash, 'Removing hat must restore bit-identical full hairstyle geometry');
  assert.notEqual(hashWithHat.relativeShapeHash, hashRemoved.relativeShapeHash);

  // 3. Plan B headband supports hair.default (circlet) & hair.under_hat (fur_cap) without mutating hairstyleId
  const falconCirclet = assembleSteppeFalconerCharacter({ appearanceRecipe: savedRecipe, headwearMode: 'headband' });
  const falconCap = assembleSteppeFalconerCharacter({ appearanceRecipe: savedRecipe, headwearMode: 'fur_cap' });
  const falconBareHead = assembleSteppeFalconerCharacter({ appearanceRecipe: savedRecipe, showHat: false });
  assert.equal(savedRecipe.hairstyleId, 'high_ponytail_02');
  assert.equal(falconCirclet.hairCoexistence.renderVariant, 'hair.default');
  assert.equal(falconCap.hairCoexistence.renderVariant, 'hair.under_hat');
  assert.equal(falconBareHead.hairCoexistence.renderVariant, 'hair.default');
  assert.equal(falconCirclet.connectivity26.componentCount, 1);
  assert.equal(falconCap.connectivity26.componentCount, 1);
  assert.equal(falconBareHead.connectivity26.componentCount, 1);
});

// ============================================================================
// 8. Per-Instance Dye Palette Isolation (Anti-Clone NPC Tribe Variety)
// ============================================================================

test('Per-instance dye palettes produce distinct surface colors on identical 3D meshes with zero state leakage', () => {
  const regionalIds = ['steppe_blue', 'steppe_umber', 'steppe_crimson', 'steppe_jade', 'steppe_ochre'];

  // Plan A coat across all 5 regional dye sets
  const deelShapeHashes = new Set();
  const deelColorHashes = new Set();
  for (const paletteSetId of regionalIds) {
    const piece = buildDeelPiece('steppe_deel_coat_a', { paletteSetId });
    const h = computeColorBlindOccupancyHash(extractOccupancy(piece.grid));
    deelShapeHashes.add(h.relativeShapeHash);
    deelColorHashes.add(h.colorSignatureHash);
  }
  assert.equal(deelShapeHashes.size, 1, 'Dyeing Plan A coat must preserve exact 3D shape');
  assert.equal(deelColorHashes.size, 5, 'All 5 steppe regional palettes must yield distinct Plan A color signatures');

  // Plan B brigandine + cloak across custom 5-channel dye overrides
  const npc1 = assembleSteppeFalconerCharacter({
    dyePalette: { primary: '#7c4324', secondary: '#7a2722', accent: '#e7decb', metal: '#e2b14d', leather: '#2e1c12' },
  });
  const npc2 = assembleSteppeFalconerCharacter({
    dyePalette: { primary: '#2f6b5d', secondary: '#264666', accent: '#f2e8cf', metal: '#c2cbd4', leather: '#4a3220' },
  });
  const h1 = computeColorBlindOccupancyHash(extractOccupancy(npc1.grid));
  const h2 = computeColorBlindOccupancyHash(extractOccupancy(npc2.grid));
  assert.equal(h1.relativeShapeHash, h2.relativeShapeHash, 'Custom dye swap must preserve 3D silhouette');
  assert.notEqual(h1.colorSignatureHash, h2.colorSignatureHash, 'Custom dye swap must yield distinct NPC palette');
  assert.notEqual(npc1.dyePalette.primary, npc2.dyePalette.primary);
});

// ============================================================================
// 9. Multi-Build Parametric Body Cage Fitting (`petite`, `standard`, `stout`, `tall`) + Mixed Loadouts
// ============================================================================

test('Plan A, Plan B, and mixed modular loadouts equip cleanly onto petite, standard, stout, and tall body cages with 0 floating debris', () => {
  const staturesPlanA = {};
  const staturesPlanB = {};

  for (const buildId of STEPPE_SUPPORTED_BUILDS) {
    // 1. Plan A on buildId
    const a = assembleSteppeDeelCharacter({ buildId });
    assert.equal(a.connectivity26.componentCount, 1, `Plan A on ${buildId} has ${a.connectivity26.componentCount} components`);
    assert.equal(a.connectivity26.floatingVoxels, 0);
    const aHandle = a.toAssetHandle({ lod: 0 });
    assert.equal(aHandle.bounds.min.y, 0, `Plan A on ${buildId} must stay grounded at y=0`);
    staturesPlanA[buildId] = aHandle.bounds.max.y;

    // 2. Plan B on buildId
    const b = assembleSteppeFalconerCharacter({ buildId });
    assert.equal(b.connectivity26.componentCount, 1, `Plan B on ${buildId} has ${b.connectivity26.componentCount} components`);
    assert.equal(b.connectivity26.floatingVoxels, 0);
    const bHandle = b.toAssetHandle({ lod: 0 });
    assert.equal(bHandle.bounds.min.y, 0, `Plan B on ${buildId} must stay grounded at y=0`);
    staturesPlanB[buildId] = bHandle.bounds.max.y;

    // 3. Mixed loadout #1: Plan A Deel Coat + Plan B Cloak + Plan B Boots + Plan A Sash + Plan B Headband
    const mix1 = steppeStandalone.assembleModularSteppeNomad({
      buildId,
      pieces: [
        'steppe_deel_coat_a',
        'steppe_deel_sash_a',
        'steppe_falconer_cloak_b',
        'steppe_falconer_boots_b',
        'steppe_falconer_headband_b',
      ],
    });
    assert.equal(mix1.connectivity26.componentCount, 1, `Mixed loadout 1 on ${buildId} has ${mix1.connectivity26.componentCount} components`);
    assert.equal(mix1.connectivity26.floatingVoxels, 0);
    assert.equal(mix1.clothParts.length, 1);

    // 4. Mixed loadout #2: Plan B Brigandine + Plan A Sash + Plan A Boots + Plan A Bracers + Plan A Hat
    const mix2 = steppeStandalone.assembleModularSteppeNomad({
      buildId,
      pieces: [
        'steppe_falconer_brigandine_b',
        'steppe_deel_sash_a',
        'steppe_deel_boots_a',
        'steppe_deel_bracers_a',
        'steppe_deel_hat_a',
      ],
    });
    assert.equal(mix2.connectivity26.componentCount, 1, `Mixed loadout 2 on ${buildId} has ${mix2.connectivity26.componentCount} components`);
    assert.equal(mix2.connectivity26.floatingVoxels, 0);
    assert.equal(mix2.hairCoexistence.renderVariant, 'hair.under_hat');
  }

  // Strictly monotonic stature progression across Petite < Standard < Stout < Tall
  assert.ok(
    staturesPlanA.petite < staturesPlanA.standard &&
      staturesPlanA.standard < staturesPlanA.stout &&
      staturesPlanA.stout < staturesPlanA.tall,
    `Plan A stature progression invalid: ${JSON.stringify(staturesPlanA)}`
  );
  assert.ok(
    staturesPlanB.petite < staturesPlanB.standard &&
      staturesPlanB.standard < staturesPlanB.stout &&
      staturesPlanB.stout < staturesPlanB.tall,
    `Plan B stature progression invalid: ${JSON.stringify(staturesPlanB)}`
  );
});

// ============================================================================
// 10. Recipe Normalization Sanity Check
// ============================================================================

test('resolveSteppeAppearanceRecipe normalizes palette_sets aliases without mutating caller inputs', () => {
  const input = Object.freeze({
    facePresetId: 'steppe_face_01',
    hairstyleId: 'steppe_braid_01',
    eyebrowId: 'brow_arched_03',
    beardId: 'beard_steppe_mustache',
    skinPaletteId: 'skin_steppe_bronze_07',
    hairPaletteId: 'hair_chestnut_warm',
    buildId: 'stout',
  });
  const resolved = resolveSteppeAppearanceRecipe(input);
  assert.equal(resolved.facePresetId, 'steppe_heroic_01');
  assert.equal(resolved.hairstyleId, 'steppe_braid_03');
  assert.equal(resolved.eyebrowId, 'arched_refined_01');
  assert.equal(resolved.beardId, 'steppe_mustache_goatee_02');
  assert.equal(resolved.skinToneHex, '#c28a5e');
  assert.equal(resolved.hairColorHex, '#563725');
  assert.equal(resolved.buildId, 'stout');
  assert.equal(STEPPE_BODY_DEFAULTS.raceId, 'c2_rc_race_steppe_nomad_human');
});
