/**
 * @file tests/wardrobe-export-v2.test.js
 * Comprehensive WP-AC18 test suite:
 *   1. Universal Real-Module Wearable Builder (`scripts/export/lib/wardrobe-catalog.mjs`)
 *      covering ALL 4 entry contracts: `build(options)`, `build(entryId, options)`,
 *      `buildVisual(options)`, and `LOD0` + `LOD1` builds (native & 2x fallback).
 *   2. 100% lossless wearable metadata preservation (semantic material channels,
 *      per-bone splits / rigSchema, openings, bodyMask / preserveMask, 16-field XPBD
 *      clothParts, rigid sockets, canonical hostSlot & decoupled mountSlots).
 *   3. Export-time Parametric Body Cage (`scripts/export/lib/body-cage.mjs`)
 *      across petite 0.88, standard 1.00, stout, tall 1.14, all 17 races, and L1..L4 shells.
 *   4. Upgraded `scripts/export/fit-wearables.mjs`:
 *      - 313A synthetic baseline matrix bit-exact parity (`313a.json` SHA-256).
 *      - Real Catalog Adaptation Matrix across 3 stature tiers (`0.88`, `1.00`, `1.14`)
 *        with honest legacy accounting (zero fake passes for unmigrated garments!).
 *      - Compliant v2 garment full pass across all 3 stature tiers.
 *   5. Deterministic Character Catalog Exporter (`scripts/export/export-character-catalog.mjs`):
 *      - `--dry-run` and `--check` perform ZERO disk writes.
 *      - Bit-identical SHA-256 `contentDigest` across repeated runs; tamper detection.
 *      - Full parity with `data/characters/*.json` and `src/avatar/AppearanceComponents.js`.
 *   6. Negative rejections (`scripts/export/lib/garment-validation.mjs`):
 *      - Protected-zone (`HEAD`/`NECK`/`HAND_L`/`HAND_R`) bodyMask & preserveMask violations.
 *      - 26-connected floating voxel debris.
 *      - Invalid `hostSlot`, hostSlot/garmentMeta mismatch, incompatible `mountSlots`.
 *      - Undeclared openings, incomplete XPBD `clothParts`, forbidden `three` import,
 *        and batch anti-clone duplicates.
 *   7. Copy/IP, text hygiene, and zero-`three` checks across all 6 WP-AC18 files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import {
  BODY_PROFILES,
  DEFAULT_REFERENCE_RACE_ID,
  PLAYABLE_RACE_IDS,
  SCALE_TIERS,
  buildAllRaceBodyCages,
  buildExportBodyCage,
  buildReferenceBodyCage,
  buildStatureTierBodyCages,
  evaluateSignedClearance,
  remapPointBetweenBodyCages,
  resolveLayerClearanceBand,
} from '../scripts/export/lib/body-cage.mjs';
import {
  assessGarmentV2SchemaCompleteness,
  buildWearableEntry,
  detectBuilderContract,
  discoverWearableCatalog,
  loadSlotMapping,
  loadStandaloneWearableModule,
  resolveCanonicalSlotInfo,
} from '../scripts/export/lib/wardrobe-catalog.mjs';
import {
  validateClearanceAgainstBodyCage,
  validateExportedWearable,
  validateExportedWearableBatch,
  validateHostSlotContract,
  validateOpeningsContract,
  validateProtectedZones,
  validateZeroThreeSource,
} from '../scripts/export/lib/garment-validation.mjs';
import {
  DEFAULT_OUTPUT_PATH,
  buildFixturePayload,
  fitBuiltWearableToBodyCage,
  runRealCatalogAdaptationMatrix,
} from '../scripts/export/fit-wearables.mjs';
import {
  CHARACTER_CATALOG_SCHEMA,
  buildCharacterCatalogManifest,
  exportCharacterCatalog,
  validateCharacterCatalogManifest,
} from '../scripts/export/export-character-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

// ============================================================================
// Pure-Voxel Compliant Garment V2 Fixture Helpers (0.010 m)
// ============================================================================

function makeHollowFeltHatGrid(opts = {}) {
  const matKeys = ['fabric', 'leather', 'brass', 'fur', 'emissive_rune'];
  const g = new VoxelCraftGrid(42, 30, 42, { voxelSizeMeters: 0.01, materialKeys: matKeys });
  const cx = 21;
  const cz = 21;
  const mainColor = opts.mainColor ?? 0x3b4d63;
  const bandColor = opts.bandColor ?? 0xd2a44c;
  const furColor = opts.furColor ?? 0x6f5a44;

  // Sculpted brim ring y = 6..7 (hollow head cavity inside radius < 8.4)
  for (let y = 6; y <= 7; y += 1) {
    for (let z = 6; z <= 36; z += 1) {
      for (let x = 6; x <= 36; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 14.5 && r >= 8.4) {
          g.set(x, y, z, r > 13.0 ? furColor : mainColor, r > 13.0 ? 'fur' : 'fabric');
        }
      }
    }
  }
  // Hollow contoured dome crown y = 7..22 with leather hatband, brass buckle & emissive rune pin
  for (let y = 7; y <= 22; y += 1) {
    const t = (y - 7) / 15;
    const rOut = 10.4 * Math.sqrt(Math.max(0.1, 1 - t * t * 0.84));
    const rIn = Math.max(0, rOut - 2.1);
    for (let z = 8; z <= 34; z += 1) {
      for (let x = 8; x <= 34; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= rOut && (y >= 19 || r >= rIn)) {
          let mat = 'fabric';
          let col = mainColor;
          if (y === 8) {
            mat = 'leather';
            col = 0x4c3222;
          } else if (y === 9) {
            mat = 'brass';
            col = bandColor;
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
  // Tiny front crest brooch connected solidly onto crown band (zero debris)
  g.set(cx, 9, cz + 10, 0x52d6c8, 'emissive_rune');
  g.set(cx, 10, cz + 10, bandColor, 'brass');
  return g;
}

function makeHollowCloakCollarGrid(opts = {}) {
  const matKeys = ['fabric', 'leather', 'brass', 'fur'];
  const g = new VoxelCraftGrid(44, 34, 32, { voxelSizeMeters: 0.01, materialKeys: matKeys });
  const cx = 22;
  const cz = 16;
  const colCloth = opts.clothColor ?? 0x2f5a54;
  const colTrim = opts.trimColor ?? 0xd0a24a;

  // Sculpted horseshoe shoulder mantle & clasp yoke (single connected piece, open front neck)
  for (let y = 14; y <= 26; y += 1) {
    const t = (y - 14) / 12;
    const rOut = 16.5 - t * 4.5;
    const rIn = Math.max(5.5, rOut - 3.2);
    for (let z = 4; z <= 26; z += 1) {
      for (let x = 4; x <= 40; x += 1) {
        const dx = (x - cx) / rOut;
        const dz = (z - cz) / (rOut * 0.78);
        const r = Math.hypot(dx, dz);
        const dxIn = (x - cx) / rIn;
        const dzIn = (z - cz) / (rIn * 0.78);
        const rInner = Math.hypot(dxIn, dzIn);
        // Leave clean front opening at +Z except clasp bar at y = 21..22
        const frontOpen = z > cz + 5 && Math.abs(x - cx) < 5 && (y < 21 || y > 22);
        if (r <= 1.0 && rInner >= 0.86 && !frontOpen) {
          const isTrim = y === 14 || (y >= 21 && y <= 22 && z > cz + 5);
          const isFurCollar = y >= 24 && z <= cz;
          g.set(
            x,
            y,
            z,
            isTrim ? colTrim : isFurCollar ? 0x6f5946 : colCloth,
            isTrim ? 'brass' : isFurCollar ? 'fur' : 'fabric',
          );
        }
      }
    }
  }
  // Leather shoulder straps anchored seamlessly on top of mantle
  for (const sx of [cx - 9, cx + 9]) {
    g.box(sx - 1, 20, cz - 5, sx + 1, 25, cz + 4, 0x4b3120, 'leather');
  }
  return g;
}

function makeCompliantClothPart(overrides = {}) {
  return {
    id: 'mantle_back_drape',
    socketId: 'cape.root',
    anchorBones: ['chest', 'shoulder.L', 'shoulder.R'],
    anchorOffset: [0, -0.02, -0.06],
    widthM: 0.44,
    heightM: 0.78,
    pinnedEdge: 'top',
    gridSize: [7, 11],
    thicknessM: 0.012,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0.0,
    collisionCapsules: ['torso_upper', 'torso_lower', 'pelvis'],
    stiffness: 0.82,
    damping: 0.14,
    windDrag: 0.28,
    materialId: 'fabric',
    ...overrides,
  };
}

function makeCompliantV2CloakModule(id = 'test_v2_steppe_falconer_mantle', contract = 'build(options)') {
  let receivedArgs = null;
  const makePayload = (ctx = {}) => {
    const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
    const baseGrid = makeHollowCloakCollarGrid();
    // Simulate real native LOD1 builder reducing resolution when requested
    if (isLod1) {
      const small = new VoxelCraftGrid(24, 20, 18, {
        voxelSizeMeters: 0.02,
        materialKeys: ['fabric', 'leather', 'brass', 'fur'],
      });
      small.box(5, 6, 5, 18, 13, 12, 0x2f5a54, 'fabric');
      ctx.inspectGrid?.(small, 'chest', [0, 0, 0]);
      return {
        stats: { vertexCount: 1600, triangleCount: 800 },
        bounds: { min: [-0.22, 1.15, -0.18], max: [0.22, 1.48, 0.14] },
      };
    }

    // Split across chest + shoulder.L + shoulder.R for genuine per-bone metadata preservation
    ctx.inspectGrid?.(baseGrid, 'chest', [0, 0, 0]);
    const pauldronL = new VoxelCraftGrid(12, 10, 12, { voxelSizeMeters: 0.01, materialKeys: ['leather', 'brass'] });
    pauldronL.box(2, 2, 2, 9, 7, 9, 0x4b3120, 'leather');
    ctx.inspectGrid?.(pauldronL, 'shoulder.L', [-14, 18, 0]);

    const pauldronR = new VoxelCraftGrid(12, 10, 12, { voxelSizeMeters: 0.01, materialKeys: ['leather', 'brass'] });
    pauldronR.box(2, 2, 2, 9, 7, 9, 0x4b3120, 'leather');
    ctx.inspectGrid?.(pauldronR, 'shoulder.R', [14, 18, 0]);

    return {
      stats: { vertexCount: 6400, triangleCount: 3200 },
      bounds: { min: [-0.24, 1.12, -0.2], max: [0.24, 1.48, 0.14] },
      rigSchema: {
        archetype: 'humanoid',
        rootBone: 'chest',
        bones: [
          { name: 'chest', parent: null },
          { name: 'shoulder.L', parent: 'chest' },
          { name: 'shoulder.R', parent: 'chest' },
        ],
      },
    };
  };

  const baseSpec = {
    id,
    entryId: id,
    packId: 'test_pack_v2',
    category: 'garment',
    name: 'Test Steppe Falconer Mantle',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.064,
    optTier: 'G-OPT13',
    requiredBones: ['chest', 'shoulder.L', 'shoulder.R'],
    requiredSockets: ['cape.root'],
    coverageMask: ['BACK'],
    preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
    clearanceByRegionM: { BACK: 0.064, CHEST: 0.056 },
    compatibleRigProfiles: ['*'],
    paletteSlots: ['fabric_primary', 'fabric_trim', 'leather', 'metal'],
    declaredOpenings: ['neck', 'hem'],
    boundaryOpenings: ['neck', 'hem'],
    cuffThicknessM: 0.012,
    clothParts: [makeCompliantClothPart()],
    pins: [{ vertexIndex: 0, socketId: 'cape.root', pinnedEdge: 'top' }],
    garmentMeta: {
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.064,
      bodyMask: ['BACK'],
      preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
      requiredBones: ['chest', 'shoulder.L', 'shoulder.R'],
      requiredSockets: ['cape.root'],
      clearanceByRegion: { BACK: 0.064, CHEST: 0.056 },
    },
    sourceCode: `export function build(opts) { const mantle = 'steppe_falconer_unique_v2'; return { mantle, opts }; }`,
  };

  if (contract === 'build(entryId, options)') {
    baseSpec.build = function build(entryId, options = {}) {
      receivedArgs = { entryId, options };
      return makePayload(options);
    };
  } else if (contract === 'buildVisual(options)') {
    baseSpec.buildVisual = function buildVisual(options = {}) {
      receivedArgs = { options };
      return makePayload(options);
    };
  } else {
    baseSpec.build = function build(options = {}) {
      receivedArgs = { options };
      return makePayload(options);
    };
  }

  return { spec: baseSpec, getReceivedArgs: () => receivedArgs };
}

function makeCompliantV2HatModule(id = 'test_v2_harbor_felt_hat', options = {}) {
  return {
    id,
    entryId: id,
    packId: 'test_pack_v2',
    category: 'garment',
    name: 'Test Harbor Felt Hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.023,
    optTier: 'G-OPT1',
    requiredBones: ['head'],
    requiredSockets: ['head.crown'],
    coverageMask: [],
    preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
    clearanceByRegionM: { HEAD: 0.023 },
    compatibleRigProfiles: ['*'],
    paletteSlots: ['fabric_primary', 'fabric_trim', 'leather', 'metal'],
    declaredOpenings: ['brim_base'],
    boundaryOpenings: ['brim_base'],
    cuffThicknessM: 0.014,
    requiresClosedCrown: true,
    crownClosed: true,
    garmentMeta: {
      slot: 'headwear_hat',
      shellLayer: 2,
      shellOffsetMeters: 0.023,
      bodyMask: [],
      preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
      requiredBones: ['head'],
      requiredSockets: ['head.crown'],
      clearanceByRegion: { HEAD: 0.023 },
    },
    sourceCode: `export function build(ctx) { const hatVariant = ${JSON.stringify(id)}; return { hatVariant, ctx }; }`,
    // Intentionally ignores lodLevel when options.ignoreLod1 === true to exercise 2x downsample fallback!
    build(ctx = {}) {
      const grid = makeHollowFeltHatGrid(options);
      ctx.inspectGrid?.(grid, 'head', [0, 0, 0]);
      if (options.ignoreLod1) {
        return { bounds: { min: [-0.15, 1.62, -0.15], max: [0.15, 1.84, 0.15] } };
      }
      return {
        stats: {
          vertexCount: ctx.lodLevel === 1 ? 1800 : 7200,
          triangleCount: ctx.lodLevel === 1 ? 900 : 3600,
        },
        bounds: { min: [-0.15, 1.62, -0.15], max: [0.15, 1.84, 0.15] },
      };
    },
  };
}

// ============================================================================
// 1. Universal Real-Module Builder: All 4 Entry Contracts + LOD0/LOD1 + Metadata
// ============================================================================

test('WP-AC18 Builder: supports all 4 entry contracts (build(options), build(entryId, options), buildVisual(options), LOD0/LOD1)', async () => {
  // Contract A1: Real repo standalone module exposing `build(options)` (`hero_body_standard_100.js`).
  // e4f06a96 upgraded hero templates to V7 Option-3 (`teardown_v7_option3`), which has no legacy10mm
  // branch and rasterizes segments into a single 12.5mm semantic `root` grid while preserving the
  // 27-bone articulated `rigSchema` (multi-part `boneParts` capture is verified in Contract B2).
  const heroMod = await loadStandaloneWearableModule(
    'src/content/packs/fauna/hero_avatar_exemplars/hero_body_standard_100.js',
  );
  const heroContract = detectBuilderContract(heroMod, { preferContract: 'build(options)' });
  assert.equal(heroContract.contract, 'build(options)');
  const builtHero = buildWearableEntry(heroMod, { preferContract: 'build(options)' });
  assert.equal(builtHero.buildContract, 'build(options)');
  assert.equal(heroMod.entry.styleId, 'teardown_v7_option3');
  assert.ok(builtHero.lod0.voxelCount > 10000, 'hero exemplar must capture real voxels');
  assert.ok(builtHero.lod0Verts > 0, 'hero exemplar must report positive LOD0 vertex count');
  assert.equal(builtHero.boneParts.length, 1, 'V7 Option-3 emits a single rasterized root inspectGrid');
  assert.equal(builtHero.boneParts[0].bone, 'root');
  assert.equal(builtHero.boneParts[0].voxelSizeMeters, 0.0125);
  assert.equal(builtHero.hasPerBoneSplit, true);
  assert.ok(builtHero.rigSchema && builtHero.rigSchema.boneCount === 27, 'V7 rigSchema 27-bone hierarchy must be preserved');
  assert.ok(builtHero.lod1 && builtHero.lod1Verts > 0 && builtHero.lod1Verts < builtHero.lod0Verts, 'LOD1 must reduce vertices');

  // Contract B1: Real repo standalone module exposing 2-arg `build(entryId, options)` (`p5r_amber_beetle_band.js`)
  const bandMod = await loadStandaloneWearableModule(
    'src/content/packs/wardrobe/signature_relics_and_garments/p5r_amber_beetle_band.js',
  );
  const bandContract = detectBuilderContract(bandMod);
  assert.equal(bandContract.contract, 'build(entryId, options)');
  const builtBand = buildWearableEntry(bandMod);
  assert.equal(builtBand.buildContract, 'build(entryId, options)');
  assert.ok(builtBand.lod0.voxelCount > 0, 'p5r_amber_beetle_band must capture real voxels');
  assert.ok(builtBand.lod1 && builtBand.lod1.voxelCount > 0, 'p5r_amber_beetle_band must produce LOD1');

  // Contract B2: Bespoke 2-arg `build(entryId, options)` verifying entryId propagation
  const twoArg = makeCompliantV2CloakModule('test_two_arg_cloak', 'build(entryId, options)');
  const builtTwoArg = buildWearableEntry(twoArg.spec);
  assert.equal(builtTwoArg.buildContract, 'build(entryId, options)');
  assert.equal(twoArg.getReceivedArgs().entryId, 'test_two_arg_cloak');
  assert.equal(builtTwoArg.schemaComplete, true);

  // Contract C: Real catalog entry via `loadAssetCatalog()` exposing `buildVisual(options)` + native LOD0/LOD1
  const catalogEntries = await discoverWearableCatalog({
    entryIds: ['c2_ward_hat_morningstar_plumed_beret'],
  });
  assert.equal(catalogEntries.length, 1);
  const builtCatalogHat = buildWearableEntry(catalogEntries[0]);
  assert.equal(builtCatalogHat.buildContract, 'buildVisual(options)');
  assert.equal(builtCatalogHat.hostSlot, 'headwear_hat');
  assert.deepEqual(builtCatalogHat.mountSlots, ['hat']);
  assert.ok(builtCatalogHat.lod0.voxelCount > 0, 'catalog beret must capture real LOD0 voxels');
  assert.ok(builtCatalogHat.lod0Verts > 0);
  assert.ok(builtCatalogHat.lod1, 'catalog beret must build LOD1');
  assert.equal(builtCatalogHat.lod1.source, 'native_builder');
  assert.ok(builtCatalogHat.lod1Verts < builtCatalogHat.lod0Verts, 'native LOD1 must reduce vertex count');

  // Contract D: Honest 2x downsampled LOD1 fallback when a module ignores `lodLevel: 1`
  const staticLodHat = makeCompliantV2HatModule('test_static_lod_hat', { ignoreLod1: true });
  const builtStaticLod = buildWearableEntry(staticLodHat);
  assert.equal(builtStaticLod.lod1.source, 'downsampled_fallback');
  assert.ok(builtStaticLod.lod1.voxelCount < builtStaticLod.lod0.voxelCount);
  assert.ok(Math.abs(builtStaticLod.lod1.voxelSizeMeters - builtStaticLod.lod0.voxelSizeMeters * 2) < 1e-6);
});

test('WP-AC18 Builder: preserves 100% of authentic wearable metadata without silent loss', async () => {
  // 1. Multi-material hat with fabric, leather, brass, fur, emissive_rune + openings + sockets
  const hatSpec = makeCompliantV2HatModule('test_metadata_hat');
  const builtHat = buildWearableEntry(hatSpec);
  assert.equal(builtHat.hostSlot, 'headwear_hat');
  assert.deepEqual(builtHat.mountSlots, ['hat']);
  assert.ok(builtHat.materials.channels.includes('fabric'));
  assert.ok(builtHat.materials.channels.includes('leather'));
  assert.ok(builtHat.materials.channels.includes('metal'));
  assert.ok(builtHat.materials.channels.includes('fur'));
  assert.ok(builtHat.materials.channels.includes('emissive'));
  assert.deepEqual(builtHat.declaredOpenings, ['brim_base']);
  assert.deepEqual(builtHat.preserveMask, ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  assert.deepEqual(builtHat.sockets.requiredSockets, ['head.crown']);

  // 2. Opt-13 cloak preserving boneParts, rigSchema, openings, bodyMask, XPBD clothParts, rigid sockets & pins
  const { spec: cloakSpec } = makeCompliantV2CloakModule('test_metadata_cloak', 'build(options)');
  const builtCloak = buildWearableEntry(cloakSpec);
  assert.equal(builtCloak.hostSlot, 'cloak_backpiece');
  assert.deepEqual(builtCloak.mountSlots, ['cape']);
  assert.equal(builtCloak.boneParts.length, 3);
  assert.deepEqual(builtCloak.boneParts.map((b) => b.bone), ['chest', 'shoulder.L', 'shoulder.R']);
  assert.equal(builtCloak.hasPerBoneSplit, true);
  assert.equal(builtCloak.rigSchema.bones.length, 3);
  assert.deepEqual(builtCloak.declaredOpenings, ['hem', 'neck']);
  assert.deepEqual(builtCloak.bodyMask, ['BACK']);
  assert.deepEqual(builtCloak.preserveMask, ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
  assert.equal(builtCloak.clothParts.length, 1);
  assert.equal(builtCloak.clothParts[0].socketId, 'cape.root');
  assert.equal(builtCloak.clothParts[0].minClearanceM, 0.032);
  assert.equal(builtCloak.sockets.pins.length, 1);
  assert.ok(builtCloak.sockets.rigidSockets.includes('cape.root'));

  // Saved headwear IDs migrate to the dedicated hair mount.
  const legacyHairIds = loadSlotMapping().hairVsHeadwearPolicy.misfiledWave8bHairIds;
  const misfiledHair = await discoverWearableCatalog({ entryIds: legacyHairIds });
  assert.deepEqual(misfiledHair.map((hair) => hair.entryId).sort(), [...legacyHairIds].sort());
  for (const h of misfiledHair) {
    assert.equal(h.entry.garmentMeta.slot, 'headwear_hat');
    assert.equal(h.hostSlot, 'hair');
    assert.equal(h.hostSlotValid, true);
    assert.equal(h.slotConflict, false);
    assert.deepEqual(h.mountSlots, ['hair'], `${h.entryId} must route to mountSlot ['hair']`);
  }
  const first = misfiledHair[0];
  const builtHair = buildWearableEntry(first, { skipLod1: true });
  assert.equal(builtHair.hostSlot, first.hostSlot);
  assert.equal(validateHostSlotContract(builtHair).ok, true);
  for (const schemaVersion of [2, 3]) {
    assert.equal(resolveCanonicalSlotInfo({ ...first.entry, schemaVersion, wave9cV2: undefined }).hostSlotValid, true);
  }
  for (const change of [
    { id: 'unregistered_hair' }, { schemaVersion: 1 }, { mountSlots: ['hat'] },
    { garmentMeta: { ...first.entry.garmentMeta, hostSlot: 'headwear_hat' } },
    { garmentMeta: { ...first.entry.garmentMeta, mountSlots: ['hair', 'hat'] } },
  ]) {
    const invalid = resolveCanonicalSlotInfo({ ...first.entry, ...change });
    assert.equal(invalid.slotConflict, true);
    assert.equal(invalid.hostSlotValid, false);
  }

  // 4. The exporter preserves saved cloth hints on a live XPBD cloak.
  const cloaks = await discoverWearableCatalog({ hostSlots: ['cloak_backpiece'] });
  const cloak = cloaks.find((item) => item.entry.hybridRenderHints?.softClothZones?.length > 0);
  assert.ok(cloak);
  const builtWithClothHints = buildWearableEntry(cloak, { skipLod1: true });
  assert.equal(builtWithClothHints.hostSlot, 'cloak_backpiece');
  assert.deepEqual(builtWithClothHints.legacySoftClothZones, cloak.entry.hybridRenderHints.softClothZones);
  const legacy = assessGarmentV2SchemaCompleteness({ ...builtWithClothHints, clothParts: [] });
  assert.equal(legacy.schemaComplete, false);
  assert.ok(legacy.legacyGapReasons.includes('legacy_soft_cloth_needs_xpbd_v2_cloth_parts'));
});

// ============================================================================
// 2. Export-Time Parametric Body Cage (`scripts/export/lib/body-cage.mjs`)
// ============================================================================

test('WP-AC18 BodyCage: exposes petite 0.88, standard 1.00, stout, tall 1.14, all 17 races & nested L1..L4 shells', () => {
  const refCage = buildReferenceBodyCage(DEFAULT_REFERENCE_RACE_ID);
  assert.equal(refCage.raceId, 'c2_rc_race_steppe_nomad_human');
  assert.equal(refCage.heightScale, 1.0);
  assert.ok(refCage.statureM > 1.7 && refCage.statureM < 1.85);

  // Stature tiers 0.88 / 1.00 / 1.14
  const tiers = buildStatureTierBodyCages();
  assert.equal(tiers.length, 3);
  assert.deepEqual(tiers.map((c) => c.heightScale), [...SCALE_TIERS]);
  assert.ok(tiers[0].statureM < tiers[1].statureM && tiers[1].statureM < tiers[2].statureM);

  // Explicit stout & tall builds
  const stoutCage = buildExportBodyCage('stout');
  const tallCage = buildExportBodyCage('tall');
  assert.equal(stoutCage.buildId, 'stout');
  assert.equal(tallCage.buildId, 'tall');
  assert.ok(tallCage.statureM > refCage.statureM);

  // All 17 playable races
  const allRaceCages = buildAllRaceBodyCages();
  assert.equal(allRaceCages.length, 17);
  assert.deepEqual(
    allRaceCages.map((c) => c.raceId).sort(),
    [...PLAYABLE_RACE_IDS].sort(),
  );

  // Strictly nested L1..L4 clearance bands
  const bands = [1, 2, 3, 4].map((l) => resolveLayerClearanceBand(l));
  for (let i = 1; i < bands.length; i += 1) {
    assert.ok(bands[i].minM > bands[i - 1].maxM, `${bands[i].token} must sit strictly outside ${bands[i - 1].token}`);
  }

  // Signed clearance distinguishes outside point vs penetrating point
  const chestY = refCage.landmarks.chestPeakY;
  const outsidePt = [0.0, chestY, 0.22];
  const insidePt = [0.0, chestY, 0.04];
  const outEval = evaluateSignedClearance(outsidePt, refCage, 2);
  const inEval = evaluateSignedClearance(insidePt, refCage, 2);
  assert.ok(outEval.signedDistanceM > 0 && outEval.penetrationM === 0);
  assert.ok(inEval.signedDistanceM < 0 && inEval.penetrationM > 0.01);

  // Cage remapping scales stature faithfully
  const remappedTall = remapPointBetweenBodyCages([0.2, chestY, 0.14], refCage, tiers[2]);
  assert.ok(remappedTall[1] > chestY, 'remapping to 1.14 tall cage must raise vertical landmark');
});

// ============================================================================
// 3. Upgraded `fit-wearables.mjs`: 313A Synthetic + Real Catalog Matrix
// ============================================================================

test('WP-AC18 fit-wearables: preserves 313A synthetic matrix bit-exact SHA-256 parity', () => {
  const payload = buildFixturePayload();
  const committed = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  assert.equal(payload.sha256, committed.sha256, '313A synthetic fixture SHA-256 must stay bit-exact');
  assert.equal(payload.cases[0].profileCount, 4);
  assert.equal(payload.cases[1].modifiedCount, 0);
});

test('WP-AC18 fit-wearables: real-catalog adaptation matrix fits real catalog garments across 0.88/1.00/1.14 honestly', async () => {
  const report = await runRealCatalogAdaptationMatrix({
    mode: 'sample',
    sampleSize: 7,
    statureTiers: [0.88, 1.0, 1.14],
  });

  assert.equal(report.schema, 'seed.wearable_adaptation_matrix.v2');
  const discovered = await discoverWearableCatalog();
  assert.equal(report.legacyNonModificationPolicy.totalLegacyGarments, discovered.length);
  assert.equal(report.legacyNonModificationPolicy.modifiedCount, 0);
  assert.equal(report.summary.totalCatalogGarments, discovered.length);
  assert.equal(report.summary.evaluatedGarments, 7);
  assert.equal(report.summary.builtOk, 7);
  assert.equal(report.summary.buildFailed, 0);
  assert.equal(report.summary.totalMatrixCells, 21);
  assert.deepEqual(report.summary.statureTiers, [0.88, 1.0, 1.14]);
  assert.equal(report.garments.length, 7);
  assert.equal(report.summary.legacyNeedsV2Upgrade, report.garments.filter((item) => item.legacyNeedsV2Upgrade).length);
  assert.equal(report.summary.schemaComplete, report.garments.filter((item) => item.schemaComplete).length);
  const forbiddenMaterialCount = report.garments.filter((item) => item.materials.hasForbiddenMaterial).length;
  assert.equal(report.summary.legacyGapBreakdown.forbidden_material ?? 0, forbiddenMaterialCount);

  // Every garment report preserves authentic slot, materials, bone parts, masks, LODs, and 3 stature FitReports
  for (const g of report.garments) {
    assert.equal(g.legacyNeedsV2Upgrade, !g.schemaComplete, g.entryId);
    if (g.schemaComplete) {
      assert.equal(g.materials.hasForbiddenMaterial, false, g.entryId);
      assert.deepEqual(g.missingV2Fields, [], g.entryId);
    }
    assert.ok(g.hostSlot, `${g.entryId} must report canonical hostSlot`);
    assert.ok(Array.isArray(g.mountSlots) && g.mountSlots.length > 0);
    assert.ok(g.lod0Verts > 0, `${g.entryId} must build real LOD0 geometry`);
    assert.ok(g.lod1Verts > 0, `${g.entryId} must build real LOD1 geometry`);
    assert.equal(g.fitReports.length, 3);
    assert.deepEqual(g.fitReports.map((r) => r.heightScale), [0.88, 1.0, 1.14]);
  }
});

test('WP-AC18 fit-wearables: compliant v2 garment passes full validation & fits across all 3 stature tiers', async () => {
  const hatBuilt = buildWearableEntry(makeCompliantV2HatModule('test_v2_passing_hat'));
  const report = await runRealCatalogAdaptationMatrix({
    wearables: [hatBuilt],
    statureTiers: [0.88, 1.0, 1.14],
  });

  assert.equal(report.summary.builtOk, 1);
  assert.equal(report.legacyNonModificationPolicy.totalLegacyGarments, 1);
  assert.equal(report.summary.schemaComplete, 1);
  assert.equal(report.summary.legacyNeedsV2Upgrade, 0);
  assert.equal(report.summary.validationPass, 1);
  assert.equal(report.summary.clearancePass, 3);
  assert.equal(report.summary.fittedOk, 3);
  assert.equal(report.summary.fittedGarmentsOk, 1);
  assert.equal(report.summary.errorCount, 0);
  assert.equal(report.garments[0].fitReports[1].compatibilityStatus, 'native_fit');
  assert.equal(report.garments[0].fitReports[0].compatibilityStatus, 'adapted_fit');
  assert.equal(report.garments[0].fitReports[2].compatibilityStatus, 'adapted_fit');
});

// ============================================================================
// 4. Deterministic Character Catalog Exporter (`export-character-catalog.mjs`)
// ============================================================================

test('WP-AC18 Character Catalog: deterministic SHA-256 digest, schema validity & zero writes in --dry-run / --check', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-ac18-catalog-'));
  const nonexistentOut = path.join(tmpDir, 'should_not_exist.json');

  try {
    const runA = await exportCharacterCatalog({ dryRun: true, outputPath: nonexistentOut });
    const runB = await exportCharacterCatalog({ check: true, outputPath: nonexistentOut });

    assert.equal(runA.ok, true, `unexpected errors: ${runA.errors.join('; ')}`);
    assert.equal(runB.ok, true, `unexpected errors: ${runB.errors.join('; ')}`);
    assert.equal(runA.wroteFile, false);
    assert.equal(runB.wroteFile, false);
    assert.equal(fs.existsSync(nonexistentOut), false, 'dry-run / check must perform ZERO disk writes');
    assert.equal(runA.contentDigest, runB.contentDigest, 'repeated exports must yield identical SHA-256 contentDigest');
    assert.match(runA.contentDigest, /^[0-9a-f]{64}$/);

    const m = runA.manifest;
    assert.equal(m.schema, CHARACTER_CATALOG_SCHEMA);
    assert.equal(m.stats.raceCount, 17);
    assert.equal(m.stats.buildCount, 4);
    assert.equal(m.stats.heroScalePresetCount, 3);
    assert.equal(m.stats.facePresetCount, 12);
    assert.equal(m.stats.hairstyleCount, 15);
    assert.equal(m.stats.eyebrowCount, 8);
    assert.equal(m.stats.beardCount, 12);
    assert.equal(m.stats.earHornAttachmentCount, 12);
    assert.equal(m.stats.tattooScarCount, 14);
    assert.equal(m.stats.outfitDefinitionCount, 43);
    assert.equal(m.stats.culturalPoolCount, 16);
    const discovered = await discoverWearableCatalog();
    assert.equal(m.stats.catalogGarmentCount, discovered.length);
    assert.equal(m.stats.verifiedGarmentCount, 0);
    assert.equal(m.wardrobe.summary.unverifiedCount, discovered.length);
    assert.equal(m.wardrobe.summary.misfiledHairCount, discovered.filter((item) => item.isMisfiledHair).length);
    assert.equal(Object.hasOwn(m.wardrobe, 'wave8bContract'), false);
    assert.equal(Object.values(m.wardrobe.summary.byOptTier).reduce((sum, count) => sum + count, 0), discovered.length);

    // Tampering invalidates contentDigest
    const tampered = structuredClone(m);
    tampered.stats.raceCount = 99;
    const tamperedValidation = validateCharacterCatalogManifest(tampered);
    assert.equal(tamperedValidation.ok, false);
    assert.ok(tamperedValidation.errors.some((e) => e.includes('contentDigest mismatch')));

    const fabricatedWardrobe = structuredClone(m);
    fabricatedWardrobe.wardrobe.verifiedItems.push(fabricatedWardrobe.wardrobe.items[0]);
    fabricatedWardrobe.wardrobe.summary.verifiedCount += 1;
    const fabricatedErrors = validateCharacterCatalogManifest(fabricatedWardrobe).errors;
    assert.ok(fabricatedErrors.some((e) => e.includes('verified items differ')));
    assert.ok(fabricatedErrors.some((e) => e.includes('summary or catalog statistics')));

    // Supplying a real verified v2 wearable promotes it honestly into `verifiedItems`
    const verifiedHat = buildWearableEntry(makeCompliantV2HatModule('test_catalog_verified_hat'));
    const withVerified = await buildCharacterCatalogManifest({ extraWearables: [verifiedHat] });
    const withVerifiedCheck = validateCharacterCatalogManifest(withVerified);
    assert.equal(withVerifiedCheck.ok, true);
    assert.equal(withVerified.wardrobe.summary.verifiedCount, 1);
    assert.equal(withVerified.wardrobe.verifiedItems.length, 1);
    assert.equal(withVerified.wardrobe.verifiedItems[0].entryId, 'test_catalog_verified_hat');

    // Subprocess CLI smoke test: --dry-run exits 0 with zero disk writes
    const stdout = execFileSync(
      process.execPath,
      [
        path.join(REPO_ROOT, 'scripts/export/export-character-catalog.mjs'),
        '--dry-run',
        '--out',
        nonexistentOut,
      ],
      { encoding: 'utf8' },
    );
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.wroteFile, false);
    assert.equal(parsed.contentDigest, runA.contentDigest);
    assert.equal(fs.existsSync(nonexistentOut), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 5. Negative Rejections (`scripts/export/lib/garment-validation.mjs`)
// ============================================================================

test('WP-AC18 Negative Rejections: protected-zone mask violation, floating debris, invalid hostSlot, bad openings/clothParts/three/clones', () => {
  // 5.1 Protected-zone bodyMask violation (`HEAD`, `NECK`, `HAND_L`, `HAND_R`)
  for (const region of ['HEAD', 'NECK', 'HAND_L', 'HAND_R']) {
    const badSpec = makeCompliantV2HatModule(`neg_protected_${region}`);
    badSpec.coverageMask = [region];
    badSpec.garmentMeta.bodyMask = [region];
    const built = buildWearableEntry(badSpec);
    const res = validateExportedWearable(built);
    assert.equal(res.ok, false, `must reject bodyMask culling protected region ${region}`);
    assert.ok(
      res.errors.some((e) => e.code === 'FORBIDDEN_PRESERVE_MASK_CULL'),
      `expected FORBIDDEN_PRESERVE_MASK_CULL for ${region}`,
    );
  }

  // 5.2 Protected region omitted from preserveMask
  const omitProtCheck = validateProtectedZones({
    coverageMask: ['CHEST'],
    preserveMask: ['HEAD', 'NECK', 'HAND_L'], // omits HAND_R!
  });
  assert.equal(omitProtCheck.ok, false);
  assert.ok(omitProtCheck.violations.some((v) => v.code === 'PROTECTED_REGION_OMITTED_FROM_PRESERVE_MASK'));

  // 5.3 26-connected floating voxel debris
  const debrisSpec = makeCompliantV2HatModule('neg_floating_debris_hat');
  const origBuild = debrisSpec.build;
  debrisSpec.build = function buildWithDebris(ctx = {}) {
    const grid = makeHollowFeltHatGrid();
    // Add disconnected floating voxel speck far from crown/brim
    grid.set(2, 27, 2, 0xd2a44c, 'brass');
    ctx.inspectGrid?.(grid, 'head', [0, 0, 0]);
    return { stats: { vertexCount: 7204, triangleCount: 3602 } };
  };
  void origBuild;
  const builtDebris = buildWearableEntry(debrisSpec, { skipLod1: true });
  const debrisRes = validateExportedWearable(builtDebris);
  assert.equal(debrisRes.ok, false, 'floating voxel debris must be rejected');
  assert.ok(
    debrisRes.errors.some((e) => e.rule === 'GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS'),
    `expected GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS, got ${debrisRes.errors.map((e) => e.rule).join(', ')}`,
  );

  // 5.4 Invalid hostSlot (unknown slot name, hostSlot/garmentMeta mismatch, incompatible mountSlot)
  const unknownSlot = validateHostSlotContract({
    entryId: 'neg_unknown_slot',
    hostSlot: 'shoulder_pauldrons_bogus',
    mountSlots: ['hat'],
    layer: 2,
  });
  assert.equal(unknownSlot.ok, false);
  assert.ok(unknownSlot.errors.some((e) => e.code === 'INVALID_HOST_SLOT'));

  const conflictSlot = resolveCanonicalSlotInfo({
    id: 'neg_conflict_slot',
    hostSlot: 'headwear_hat',
    garmentMeta: { slot: 'upper_outfit' },
  });
  assert.equal(conflictSlot.slotConflict, true);
  assert.equal(conflictSlot.hostSlotValid, false);
  const conflictVal = validateHostSlotContract({
    entryId: 'neg_conflict_slot',
    hostSlot: 'headwear_hat',
    garmentMeta: { slot: 'upper_outfit' },
    slotConflict: true,
    mountSlots: ['hat'],
  });
  assert.equal(conflictVal.ok, false);
  assert.ok(conflictVal.errors.some((e) => e.code === 'HOST_SLOT_MISMATCH'));

  const badMount = validateHostSlotContract({
    entryId: 'neg_bad_mount',
    hostSlot: 'headwear_hat',
    mountSlots: ['foot.L'],
    layer: 2,
  });
  assert.equal(badMount.ok, false);
  assert.ok(badMount.errors.some((e) => e.code === 'MOUNT_SLOT_INCOMPATIBLE_WITH_HOST_SLOT'));

  // 5.5 Undeclared opening & zero cuff thickness
  const badOpenings = validateOpeningsContract({
    declaredOpenings: ['neck'],
    boundaryOpenings: ['neck', 'unlisted_tear'],
    cuffThicknessM: 0.002,
  });
  assert.equal(badOpenings.ok, false);
  assert.ok(badOpenings.errors.some((e) => e.code === 'UNDECLARED_OPENING'));
  assert.ok(badOpenings.errors.some((e) => e.code === 'ZERO_CUFF_THICKNESS'));

  // 5.6 Incomplete XPBD clothParts (missing minClearanceM / widthM / heightM)
  const { spec: badClothSpec } = makeCompliantV2CloakModule('neg_incomplete_cloth');
  badClothSpec.clothParts = [{ id: 'broken_cape', socketId: 'cape.root', pinnedEdge: 'top' }];
  const builtBadCloth = buildWearableEntry(badClothSpec, { skipLod1: true });
  const badClothRes = validateExportedWearable(builtBadCloth);
  assert.equal(badClothRes.ok, false);
  assert.ok(badClothRes.errors.some((e) => e.code === 'INVALID_CLOTH_PARTS'));

  // 5.7 Forbidden three import in garment source
  const forbiddenPkg = ['th', 'ree'].join('');
  const badThreeSource = validateZeroThreeSource(
    `import * as THREE from '${forbiddenPkg}';\nexport function build() {}`,
    'bad.js',
  );
  assert.equal(badThreeSource.ok, false);
  assert.ok(badThreeSource.errors.some((e) => e.code === 'FORBIDDEN_THREE_IMPORT'));

  // 5.8 Batch anti-clone rejection on identical two-color meshes
  const hatA = buildWearableEntry(makeCompliantV2HatModule('clone_hat_a', { mainColor: 0x3b4d63 }), { skipLod1: true });
  const hatB = buildWearableEntry(makeCompliantV2HatModule('clone_hat_b', { mainColor: 0x8c2f3b }), { skipLod1: true });
  const batchRes = validateExportedWearableBatch([hatA, hatB]);
  assert.equal(batchRes.ok, false, 'two-color identical garments must be blocked by batch anti-clone');
  assert.ok(batchRes.batchFindings.length > 0);
  assert.ok(batchRes.summary.globalDuplicatePairs >= 1 || batchRes.summary.coarseClonePairs >= 1);

  // 5.9 Penetration failure when enforcing geometric penetration on deep interior sample points
  const refCage = buildReferenceBodyCage();
  const penRes = validateClearanceAgainstBodyCage(
    {
      entryId: 'neg_penetration',
      hostSlot: 'upper_outfit',
      layer: 2,
      shellOffsetMeters: 0.023,
      samplePointsM: [[0, refCage.landmarks.chestPeakY, 0.02]],
    },
    refCage,
    { enforceGeometricPenetration: true },
  );
  assert.equal(penRes.ok, false);
  assert.ok(penRes.measuredMaxPenetrationM > 0.01);
  assert.ok(penRes.errors.some((e) => e.code === 'STATIC_BODY_PENETRATION'));
});

// ============================================================================
// 6. Hygiene & Zero-Three Compliance Across All 6 WP-AC18 Files
// ============================================================================

test('WP-AC18 Hygiene: all 6 write-locked files have zero three imports, zero spaced middle-dot, zero emoji, zero copy/IP errors', () => {
  const lockedFiles = [
    'scripts/export/fit-wearables.mjs',
    'scripts/export/lib/body-cage.mjs',
    'scripts/export/lib/garment-validation.mjs',
    'scripts/export/lib/wardrobe-catalog.mjs',
    'scripts/export/export-character-catalog.mjs',
    'tests/wardrobe-export-v2.test.js',
  ];

  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  const realThreeImportRe = /\bfrom\s+['"]three(?:\/[^'"]*)?['"]|\bimport\s+['"]three(?:\/[^'"]*)?['"]/;

  for (const rel of lockedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${rel} contains forbidden spaced middle-dot`);
    assert.equal(emojiRe.test(src), false, `${rel} contains forbidden Unicode emoji`);
    assert.equal(realThreeImportRe.test(src), false, `${rel} must not import three`);
    const ipFindings = scanSourceForCopyAndIp(src, rel).filter((f) => f.severity === 'error');
    assert.equal(
      ipFindings.length,
      0,
      `${rel} copy/IP scan failed: ${ipFindings.map((f) => `${f.rule}:${f.match}`).join(', ')}`,
    );
  }
});
