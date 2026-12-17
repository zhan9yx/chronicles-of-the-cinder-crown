/**
 * @file tests/turn23-lazy-13.test.js
 * Turn 23 A9 regression suite for:
 * 1. `pack_c9_world_event_and_estate_blueprints` (28 entries, cold-import 10 -> 0)
 * 2. `pack_c10_underdark_fungi_and_crystals` (32 entries, cold-import 8 -> 0)
 *
 * Covers offline `descriptorMetrics.json` contracts (strict ascending order,
 * self-excluded `sourceDigest`, WP-22X omitted top-level `bounds` when nominal
 * spec bounds differ from tight meshed `lod0.bounds`, extra `mastercraftMeta` /
 * `submergedMeta` payloads), pinned pre-migration dual-LOD and descriptor SHA
 * parity, fresh cold-process 0 `meshWithBakedAO` / 0 `VoxelCraftGrid.set`
 * isolation, standalone `mastercraftPart1`/`mastercraftPart2` lazy import,
 * single-entry lazy build and `contractBudget` parity, offline and runtime
 * fail-closed rejection paths, `pack.load(scope)` hygiene (never disposing a
 * borrowed scope), and `ResourceScope` ownership/refcount/rollback behavior.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  computeEntryInputDigest,
  computePackSourceSummary,
  inspectPackImports,
} from '../scripts/engineering/lib/pack-imports.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_REGISTRY_PATH = path.join(REPO_ROOT, 'src/content/packs/PackRegistry.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|icosahedron|dodecahedron|octahedron|tetrahedron|capsule|lathe|tube|ring|circle)\b/i;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

// Pinned pre-migration baselines (`e88e5f57`: C9 import=10, C10 import=8).
const C9_CONFIG = Object.freeze({
  packId: 'pack_c9_world_event_and_estate_blueprints',
  domain: 'settlement_layouts',
  packRelDir: 'src/content/packs/settlement_layouts/world_event_and_estate_blueprints',
  packRelFromPacks: 'settlement_layouts/world_event_and_estate_blueprints',
  modulePath: './settlement_layouts/world_event_and_estate_blueprints/index.js',
  expectedEntryCount: 28,
  expectedOverrideCount: 28,
  extraMetaKey: 'mastercraftMeta',
  extraMetaIds: Object.freeze([
    'c9_blp_antiquarian_tome_branch',
    'c9_blp_fountain_atrium_courtyard',
    'c9_blp_glasshouse_tea_parlor',
    'c9_blp_lantern_gala_tavern',
    'c9_blp_pennant_guild_exchange',
    'c9_blp_redredged_canal_watermill',
    'c9_blp_seaview_tavern_branch',
    'c9_blp_vineyard_estate_manor',
    'c9_blp_waterwheel_smithy_branch',
    'c9_blp_windmill_granary_estate',
  ]),
  part1ExtraId: 'c9_blp_vineyard_estate_manor',
  part2ExtraId: 'c9_blp_redredged_canal_watermill',
  nonPhase2Ids: Object.freeze([
    'c9_blp_antiquarian_tome_branch',
    'c9_blp_brickoven_bakery_branch',
    'c9_blp_corner_horology_branch',
    'c9_blp_deepwell_outpost_stockade',
    'c9_blp_fountain_atrium_courtyard',
    'c9_blp_garland_ribbon_belltower',
    'c9_blp_glasshouse_tea_parlor',
    'c9_blp_huntgear_tannery_branch',
    'c9_blp_lantern_gala_tavern',
    'c9_blp_peace_arbor_memorial_arch',
    'c9_blp_pennant_guild_exchange',
    'c9_blp_pinebough_lantern_waystation',
    'c9_blp_redredged_canal_watermill',
    'c9_blp_renewed_stone_watchtower',
    'c9_blp_riverbank_amphibious_depot',
    'c9_blp_seaview_tavern_branch',
    'c9_blp_vineyard_estate_manor',
    'c9_blp_waterwheel_smithy_branch',
    'c9_blp_wheatsheaf_festive_hall',
    'c9_blp_whitebirch_spring_villa',
    'c9_blp_windmill_granary_estate',
  ]),
  sampleIds: Object.freeze([
    'c9_blp_vineyard_estate_manor',
    'c9_blp_fountain_atrium_courtyard',
    'c9_blp_whitebirch_spring_villa',
    'c9_blp_baycliff_belvedere_villa',
    'c9_blp_redredged_canal_watermill',
    'c9_blp_twin_wagon_caravan_camp',
  ]),
  expectedIndexExports: Object.freeze([
    'ESTATE_AND_BRANCH_ENTRIES',
    'PACK_BASE_CLASSES_USED',
    'PACK_DOMAIN',
    'PACK_ID',
    'PACK_POLITY_IDS',
    'PACK_VERSION',
    'RENEWAL_AND_FESTIVAL_ENTRIES',
    'WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES',
    'countUnsupportedFloatingVoxels',
    'default',
    'entries',
    'pack',
  ]),
  expectedEngineExports: Object.freeze([
    'BLUEPRINT_FOUNDATION_VOXELS',
    'BLUEPRINT_MIN_Y',
    'BLUEPRINT_PALETTES',
    'BLUEPRINT_SHARED_MATERIAL_KEYS',
    'BLUEPRINT_VOXEL_SIZE',
    'BlueprintVoxelVolume',
    'MAT_EMISSIVE',
    'MAT_MATTE',
    'MAT_METAL',
    'buildBlueprintDescriptorMetricsIndex',
    'carveBlueprintPortal',
    'countUnsupportedFloatingVoxels',
    'createBlueprintDiscoveryMeta',
    'createEstateOrRenewalDescriptor',
    'createPortablePlotBlueprint',
    'decodeBucket',
    'decodeHex',
    'encodeCell',
    'lerpColorHex',
    'matKeyOfCell',
    'pruneToGroundConnected',
    'sculptArchway',
    'sculptBlueprintDormer',
    'sculptDeepBlueprintWindows',
    'sculptRichBlueprintHall',
    'shadeColorHex',
    'stampBlueprintCourtyardRelief',
    'stampBlueprintFoundationSkirt',
    'stampBlueprintPitchedRoof',
    'stampBlueprintShell4Facade',
    'stampBlueprintWindowsX',
    'stampBlueprintWindowsZ',
    'stampLushFoliageCluster',
    'stampThinBanner',
  ]),
  expectedPart1Exports: Object.freeze(['PART1_MASTERCRAFT_SPECS', 'upgradePart1BlueprintEntry']),
  expectedPart2Exports: Object.freeze(['PART2_BLUEPRINT_SPECS', 'upgradePart2BlueprintEntry']),
  editedJsFiles: Object.freeze([
    'index.js',
    'blueprintVoxelEngine.js',
    'mastercraftPart1.js',
    'mastercraftPart2.js',
  ]),
  localChainFiles: Object.freeze([
    'estateAndBranchBlueprints.js',
    'renewalAndFestivalVariants.js',
    'blueprintVoxelEngine.js',
    'mastercraftPart1.js',
    'mastercraftPart2.js',
  ]),
  shas: Object.freeze({
    entryIds: '2b52b6e4cb736ac206ef667232e13ea0e180f7a30c9345174830e1924e914469',
    descriptorDigests: '7332f6c060e339a8b91fa264bf6dd600d14bee6a9117f6acf93fe38915a7d032',
    baseLod0: 'fba97552e1bef1437aab3f921aa5d833395fea7f7aa93fd47df04b447fb41cae',
    baseLod1: 'b83023d995dead808fda9533a2fefca927ce1722cffa8f5aa89c271afa5f3886',
    finalLod0: '1f9550a89f8fb37340f2bd55d46ae25d3e99d8e558c71a0c62f20bef6a349d09',
    finalLod1: '98133d523d292482bc2bb4e81a1f4891398f3f845ada8120d83ca8c6ded886f3',
    finalEntries: 'f8e16990d0ee004eb7d4cc6070c5163024694ecf067e5d67f3137ece18fede0e',
    modEntries: 'fb1f0e370cf73a95196b7573758f6d7e9b9408b4f4193a925b57ff253e4ee9a9',
    baseEntries: '4f2a57c254d3c3a03413a0c79d6d1201d3d55edf0fc4c16670d9fd9d65c54125',
  }),
  fieldCounts: Object.freeze({
    bounds: 28,
    colliders: 28,
    buildingMeta: 28,
    plotBlueprint: 28,
    discoveryMeta: 28,
    iconRecipe: 28,
    budget: 28,
    shellSpec: 10,
    foundationMeta: 16,
    interiorMode: 16,
    glassPanes: 11,
    clothParts: 4,
    waterFeatures: 1,
    waterLayout: 3,
    kineticParts: 10,
    furnishingMeta: 7,
    budgetVariant: 28,
  }),
});

const C10_CONFIG = Object.freeze({
  packId: 'pack_c10_underdark_fungi_and_crystals',
  domain: 'subterranean',
  packRelDir: 'src/content/packs/subterranean/underdark_fungi_and_crystals',
  packRelFromPacks: 'subterranean/underdark_fungi_and_crystals',
  modulePath: './subterranean/underdark_fungi_and_crystals/index.js',
  expectedEntryCount: 32,
  expectedOverrideCount: 32,
  extraMetaKey: 'submergedMeta',
  extraMetaIds: Object.freeze([
    'c10_udk_cryst_amber_resin_outcrop',
    'c10_udk_cryst_amethyst_slant_cluster',
    'c10_udk_cryst_magnetite_dark_spire',
    'c10_udk_fungi_azure_moss_carpet',
    'c10_udk_fungi_mycelium_root_rock',
    'c10_udk_fungi_spiral_goldvein_shroom',
    'c10_udk_fungi_twin_violet_cap_tree',
    'c10_udk_ruin_cliff_plank_catwalk',
  ]),
  part1ExtraId: 'c10_udk_fungi_twin_violet_cap_tree',
  part2ExtraId: 'c10_udk_cryst_magnetite_dark_spire',
  sampleIds: Object.freeze([
    'c10_udk_fungi_cyan_canopy_shroom',
    'c10_udk_fungi_twin_violet_cap_tree',
    'c10_udk_cryst_amethyst_slant_cluster',
    'c10_udk_cryst_magnetite_dark_spire',
    'c10_udk_karst_echo_lotus_basin',
    'c10_udk_ruin_cliff_plank_catwalk',
    'c10_udk_ruin_natural_chasm_arch',
  ]),
  expectedIndexExports: Object.freeze([
    'BASE_CLASSES_USED',
    'CANONICAL_BIOME_TAGS',
    'CANONICAL_CLIMATE_TAGS',
    'CANONICAL_CULTURE_TAGS',
    'UDK_SHARED_MATERIAL_KEYS',
    'UNDERDARK_POLITY_IDS',
    'UNDERDARK_WONDER_ENTRIES',
    'default',
    'pack',
  ]),
  expectedMesherExports: Object.freeze([
    'MAT_EMPTY',
    'MAT_GLOW_CRYSTAL',
    'MAT_ROCK',
    'UDK_PALETTE',
    'UDK_SHARED_MATERIAL_KEYS',
    'UnderdarkVoxelGrid',
    'buildUnderdarkDescriptorMetricsIndex',
    'buildUnderdarkVisualHandle',
    'createUnderdarkWonderStamper',
  ]),
  expectedPart1Exports: Object.freeze([
    'buildAmethystSlantCluster',
    'buildAzureMossCarpet',
    'buildCalciteDrapery',
    'buildCoralJadeTuft',
    'buildCyanCanopyShroom',
    'buildDarkriverGlowAlgae',
    'buildFanWoodearReef',
    'buildFluoriteHexPrism',
    'buildHangingSporeVine',
    'buildLanternGlowCluster',
    'buildMistPuffballMound',
    'buildMyceliumRootRock',
    'buildSpeckledJellyCap',
    'buildSpiralGoldveinShroom',
    'buildStalagmitePillar',
    'buildTwinVioletCapTree',
    'upgradeSubterraneanPart1Entry',
  ]),
  expectedPart2Exports: Object.freeze([
    'PART2_SUBTERRANEAN_V3_SPECS',
    'upgradeSubterraneanPart2Entry',
  ]),
  editedJsFiles: Object.freeze([
    'index.js',
    'underdarkVoxelMesher.js',
    'mastercraftPart1.js',
    'mastercraftPart2.js',
  ]),
  localChainFiles: Object.freeze([
    'underdarkVoxelMesher.js',
    'mastercraftPart1.js',
    'mastercraftPart2.js',
  ]),
  shas: Object.freeze({
    entryIds: '16ab38264936dd1fd9c35fb4357663af498ead0a3c4aed87f96645d2b0d61f59',
    descriptorDigests: '2673fc8f04b54eefa9a6869c7f18c4ccba2dd67d413202210fbcbadaa3e399ae',
    baseLod0: '3728c9fc85f6c0540364608569468d56316bc529191e7caf6ce522fc16f681e9',
    baseLod1: 'f2f12ee3878bd041f322cdfa3e6ea0041580feffb3b210ee2c0a3d937775f617',
    finalLod0: '206e8958e1e5d9f8d002a4cc6cd0f6a07b34e402ad865e188c733f0584fa2f97',
    finalLod1: 'a4150620c129dd0bd56e3ed953154b542ba8cf59fefc324f5cc1971acedfebc9',
    finalEntries: 'ed3c5db5375f5b5932ecb91ad490744bfa139123b1b6e925d297be8fa301a959',
    baseEntries: '01cee8ab6ba2fb9e3e648eb5d6b1dc550b517a23e0c7b68f5d7b543e1263f957',
  }),
  fieldCounts: Object.freeze({
    bounds: 32,
    colliders: 32,
    discoveryMeta: 32,
    iconRecipe: 32,
    budget: 32,
    waterLayout: 1,
    spec: 1,
    facadePlan: 1,
    interiorMeta: 1,
    allowSubmergedBelowZero: 9,
    budgetVariant: 32,
  }),
});

function packDirOf(cfg) {
  return path.join(REPO_ROOT, cfg.packRelDir);
}

function readDiskMetrics(cfg) {
  return JSON.parse(fs.readFileSync(path.join(packDirOf(cfg), 'descriptorMetrics.json'), 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function maxBoundsDiff(a, b) {
  let worst = 0;
  for (const corner of ['min', 'max']) {
    for (const axis of ['x', 'y', 'z']) {
      const diff = Math.abs(a[corner][axis] - b[corner][axis]);
      if (diff > worst) worst = diff;
    }
  }
  return worst;
}

function withMeshCounter(fn) {
  const desc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const original = desc.value;
  let calls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    calls += 1;
    return original.apply(this, args);
  };
  try {
    const value = fn(() => calls);
    return { value, calls };
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', desc);
  }
}

function runIsolatedNode(code, extraArgs = [], env = {}) {
  const stdout = execFileSync(
    process.execPath,
    [...extraArgs, '--input-type=module', '-e', code],
    {
      cwd: REPO_ROOT,
      env: { ...process.env, ...env },
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  return stdout.trim();
}

function stripSuggestedBounds(doc) {
  return {
    version: doc.version,
    packId: doc.packId,
    rows: doc.rows.map((r) => {
      const m = { ...r.metrics };
      delete m.bounds;
      return { id: r.id, inputDigest: r.inputDigest, metrics: m };
    }),
  };
}

function stripExtraMeta(doc, extraKey) {
  return {
    version: doc.version,
    packId: doc.packId,
    rows: doc.rows.map((r) => {
      const m = { ...r.metrics };
      delete m[extraKey];
      return { id: r.id, inputDigest: r.inputDigest, metrics: m };
    }),
  };
}

function createFakeThree() {
  const createdGeoms = [];
  const createdMats = [];
  class BufferAttribute {
    constructor(array, itemSize) {
      this.array = array;
      this.itemSize = itemSize;
      this.count = Math.floor(array.length / itemSize);
    }
  }
  class Float32BufferAttribute extends BufferAttribute {}
  class BufferGeometry {
    constructor() {
      this.attributes = {};
      this.index = null;
      this.boundingBox = { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
      this.disposed = false;
      createdGeoms.push(this);
    }
    setAttribute(name, attr) {
      this.attributes[name] = attr;
    }
    setIndex(idx) {
      this.index = idx;
    }
    computeBoundingBox() {
      const pos = this.attributes.position?.array;
      if (!pos || pos.length < 3) return;
      let minX = Infinity;
      let minY = Infinity;
      let minZ = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let maxZ = -Infinity;
      for (let i = 0; i + 2 < pos.length; i += 3) {
        if (pos[i] < minX) minX = pos[i];
        if (pos[i] > maxX) maxX = pos[i];
        if (pos[i + 1] < minY) minY = pos[i + 1];
        if (pos[i + 1] > maxY) maxY = pos[i + 1];
        if (pos[i + 2] < minZ) minZ = pos[i + 2];
        if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
      }
      this.boundingBox = {
        min: { x: minX, y: minY, z: minZ },
        max: { x: maxX, y: maxY, z: maxZ },
      };
    }
    dispose() {
      this.disposed = true;
    }
  }
  class Color {
    constructor(hex) {
      this.hex = hex;
    }
  }
  class MeshStandardMaterial {
    constructor(opts) {
      Object.assign(this, opts);
      this.isMaterial = true;
      this.disposed = false;
      createdMats.push(this);
    }
    dispose() {
      this.disposed = true;
    }
  }
  class Mesh {
    constructor(geometry, material) {
      this.geometry = geometry;
      this.material = material;
      this.isMesh = true;
      this.userData = {};
    }
  }
  class Group {
    constructor() {
      this.children = [];
      this.isGroup = true;
      this.userData = {};
    }
    add(c) {
      this.children.push(c);
    }
    remove(c) {
      const idx = this.children.indexOf(c);
      if (idx !== -1) this.children.splice(idx, 1);
    }
  }
  class Box3 {
    constructor() {
      this.min = { x: Infinity, y: Infinity, z: Infinity };
      this.max = { x: -Infinity, y: -Infinity, z: -Infinity };
    }
    setFromObject(root) {
      for (const child of root.children || []) {
        const bb = child.geometry?.boundingBox;
        if (!bb) continue;
        this.min.x = Math.min(this.min.x, bb.min.x);
        this.min.y = Math.min(this.min.y, bb.min.y);
        this.min.z = Math.min(this.min.z, bb.min.z);
        this.max.x = Math.max(this.max.x, bb.max.x);
        this.max.y = Math.max(this.max.y, bb.max.y);
        this.max.z = Math.max(this.max.z, bb.max.z);
      }
      if (!Number.isFinite(this.min.x)) {
        this.min = { x: 0, y: 0, z: 0 };
        this.max = { x: 0, y: 0, z: 0 };
      }
      return this;
    }
  }
  return {
    THREE: { BufferAttribute, Float32BufferAttribute, BufferGeometry, Color, MeshStandardMaterial, Mesh, Group, Box3 },
    createdGeoms,
    createdMats,
  };
}

for (const cfg of [C9_CONFIG, C10_CONFIG]) {
  test(`Turn 23 A9 [${cfg.packId}] cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD parity`, () => {
    const report = inspectPackImports(cfg.packId, {
      requireMetrics: true,
      measure: true,
      timeoutMs: 120000,
    });

    assert.equal(report.ok, true, `Expected clean report, violations=${JSON.stringify(report.violations)}`);
    assert.equal(report.isolated, true);
    assert.equal(report.cold, true);
    assert.equal(report.probeRestored, true);
    assert.equal(report.countsComplete, true);
    assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
    assert.equal(report.entryCount, cfg.expectedEntryCount);
    assert.equal(report.uniqueEntryCount, cfg.expectedEntryCount);
    assert.equal(report.registeredCount, cfg.expectedEntryCount);
    assert.equal(report.loadedInstanceCount, cfg.expectedEntryCount);
    assert.equal(report.loadDisposed, true);
    assert.equal(report.contractValidation.ok, true);
    assert.deepEqual(report.structureAudit.proxyPaths, []);
    assert.deepEqual(report.structureAudit.getterPaths, []);
    assert.equal(report.overrideSummary.overriddenCount, cfg.expectedOverrideCount);
    assert.equal(report.descriptorMetrics.status, 'valid');
    assert.equal(report.descriptorMetrics.ok, true);
    assert.equal(report.descriptorMetrics.rowCount, cfg.expectedEntryCount);
    assert.deepEqual(report.descriptorMetrics.errors, []);

    const selfExcluded = report.sourceSummary.excludedFiles.some(
      (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
    );
    assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference');
    assert.equal(report.sourceSummary.unresolvedImports.length, 0);

    const diskMetrics = readDiskMetrics(cfg);
    assert.deepEqual(
      stripExtraMeta(diskMetrics, cfg.extraMetaKey),
      stripSuggestedBounds(report.suggestedDescriptorMetrics)
    );

    assert.equal(report.measureSummary.measuredEntries, cfg.expectedEntryCount);
    assert.equal(report.measureSummary.failedEntries, 0);
    assert.equal(report.measureSummary.baseMeasuredEntries, cfg.expectedEntryCount);
    assert.equal(report.measureSummary.finalMeasuredEntries, cfg.expectedEntryCount);

    assert.equal(sha256Json(report.entries.map((e) => e.id)), cfg.shas.entryIds);
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.descriptorDigest])),
      cfg.shas.descriptorDigests
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash])),
      cfg.shas.baseLod0
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash])),
      cfg.shas.baseLod1
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash])),
      cfg.shas.finalLod0
    );
    assert.equal(
      sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash])),
      cfg.shas.finalLod1
    );
  });
}

test('Turn 23 A9 fresh cold processes perform 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, scan, register, load, and PackLoader', () => {
  const c9Dir = packDirOf(C9_CONFIG);
  const c9Script = `
    import { createHash } from 'node:crypto';
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { PackLoader, registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { PackRegistry } from ${JSON.stringify(pathToFileURL(PACK_REGISTRY_PATH).href)};
    import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let meshCalls = 0;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) { meshCalls += 1; return meshDesc.value.apply(this, args); };
    VoxelCraftGrid.prototype.set = function (...args) { setCalls += 1; return setDesc.value.apply(this, args); };

    const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
    const stripFns = (v) => {
      if (v === null || v === undefined) return v;
      if (typeof v === 'function') return '<fn>';
      if (typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(stripFns);
      const out = {};
      for (const k of Object.keys(v).sort()) {
        if (k === 'budgetVariant') continue;
        out[k] = stripFns(v[k]);
      }
      return out;
    };

    const proxyPaths = [];
    const getterPaths = [];
    const scanObj = (obj, label, seen = new WeakSet()) => {
      if (obj === null || typeof obj !== 'object') return;
      if (types.isProxy(obj)) { proxyPaths.push(label); return; }
      if (seen.has(obj)) return;
      seen.add(obj);
      for (const key of Object.getOwnPropertyNames(obj)) {
        if (Array.isArray(obj) && key === 'length') continue;
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) continue;
        if (typeof d.get === 'function' || typeof d.set === 'function') {
          getterPaths.push(label + '.' + key);
          continue;
        }
        if (d.value !== null && typeof d.value === 'object') scanObj(d.value, label + '.' + key, seen);
      }
    };

    const p1 = await import(${JSON.stringify(pathToFileURL(path.join(c9Dir, 'mastercraftPart1.js')).href)});
    const p2 = await import(${JSON.stringify(pathToFileURL(path.join(c9Dir, 'mastercraftPart2.js')).href)});
    const afterParts = { meshCalls, setCalls };

    const mod = await import(${JSON.stringify(pathToFileURL(path.join(c9Dir, 'index.js')).href)});
    const eng = await import(${JSON.stringify(pathToFileURL(path.join(c9Dir, 'blueprintVoxelEngine.js')).href)});
    const afterImport = { meshCalls, setCalls };

    const courtyard = mod.pack.entries.find((e) => e.id === 'c9_blp_fountain_atrium_courtyard');
    const query = {
      id: courtyard.id,
      poolCount: courtyard.waterLayout.pools.length,
      flowCount: courtyard.waterLayout.flows.length,
      roomCount: courtyard.shellSpec.rooms.length,
      interiorMode: courtyard.interiorMode,
      skirtDepthMeters: courtyard.foundationMeta.skirtDepthMeters,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES) scanObj(e, 'modEntries[' + e.id + ']');
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('c9_cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extra = mod.pack.entries.map((e) => e.createInstance());
    const distinct = extra.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinct };

    loaded.dispose();
    const afterManualDispose = {
      meshCalls,
      setCalls,
      loadedDisposed: loaded.disposed,
      scopeDisposed: scope.disposed,
      scopeCallbacks: scope._disposeCallbacks.size,
    };
    scope.dispose();

    const rootScope = new ResourceScope('c9_cold_loader');
    const packReg = new PackRegistry({
      manifest: {
        schemaVersion: 1,
        contractVersion: 1,
        packs: [{
          packId: ${JSON.stringify(C9_CONFIG.packId)},
          domain: ${JSON.stringify(C9_CONFIG.domain)},
          modulePath: ${JSON.stringify(C9_CONFIG.modulePath)},
          enabled: true,
          loader: async () => mod,
        }],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack(${JSON.stringify(C9_CONFIG.packId)});
    const unloaded = loader.unloadPack(${JSON.stringify(C9_CONFIG.packId)});
    rootScope.dispose();

    const fieldCounts = Object.fromEntries(
      ${JSON.stringify(Object.keys(C9_CONFIG.fieldCounts))}.map((k) => [k, mod.pack.entries.filter((e) => e[k] !== undefined).length])
    );
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      engineExports: Object.keys(eng).sort(),
      part1Exports: Object.keys(p1).sort(),
      part2Exports: Object.keys(p2).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      partCounts: {
        total: mod.pack.entries.length,
        estate: mod.ESTATE_AND_BRANCH_ENTRIES.length,
        renewal: mod.RENEWAL_AND_FESTIVAL_ENTRIES.length,
      },
      query,
      fieldCounts,
      nonPhase2,
      proxyPaths,
      getterPaths,
      finalEntriesSha: sha(mod.pack.entries.map(stripFns)),
      modEntriesSha: sha(mod.WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES.map(stripFns)),
      baseEntriesSha: sha(mod.pack.entries.map((e) => stripFns(e.budgetVariant))),
      afterParts,
      afterImport,
      afterQuery,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterManualDispose,
      afterPackLoader: { meshCalls, setCalls, loadedEntries: rec.entries.length, unloaded, isLoaded: loader.isLoaded(${JSON.stringify(C9_CONFIG.packId)}) },
    }));
  `;

  const c9Out = JSON.parse(runIsolatedNode(c9Script));
  assert.deepEqual(c9Out.indexExports, [...C9_CONFIG.expectedIndexExports]);
  assert.deepEqual(c9Out.engineExports, [...C9_CONFIG.expectedEngineExports]);
  assert.deepEqual(c9Out.part1Exports, [...C9_CONFIG.expectedPart1Exports]);
  assert.deepEqual(c9Out.part2Exports, [...C9_CONFIG.expectedPart2Exports]);
  assert.equal(c9Out.defaultEqualsPack, true);
  assert.deepEqual(c9Out.partCounts, { total: 28, estate: 18, renewal: 10 });
  assert.deepEqual(c9Out.query, {
    id: 'c9_blp_fountain_atrium_courtyard',
    poolCount: 3,
    flowCount: 5,
    roomCount: 2,
    interiorMode: 'procedural',
    skirtDepthMeters: 0.875,
  });
  assert.deepEqual(c9Out.fieldCounts, { ...C9_CONFIG.fieldCounts });
  assert.deepEqual(c9Out.nonPhase2, [...C9_CONFIG.nonPhase2Ids]);
  assert.deepEqual(c9Out.proxyPaths, []);
  assert.deepEqual(c9Out.getterPaths, []);
  assert.equal(c9Out.finalEntriesSha, C9_CONFIG.shas.finalEntries);
  assert.equal(c9Out.modEntriesSha, C9_CONFIG.shas.modEntries);
  assert.equal(c9Out.baseEntriesSha, C9_CONFIG.shas.baseEntries);
  assert.deepEqual(c9Out.afterParts, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c9Out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c9Out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c9Out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c9Out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 28 });
  assert.deepEqual(c9Out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 28 });
  assert.deepEqual(c9Out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinct: 28 });
  assert.deepEqual(c9Out.afterManualDispose, {
    meshCalls: 0,
    setCalls: 0,
    loadedDisposed: true,
    scopeDisposed: false,
    scopeCallbacks: 0,
  });
  assert.deepEqual(c9Out.afterPackLoader, {
    meshCalls: 0,
    setCalls: 0,
    loadedEntries: 28,
    unloaded: true,
    isLoaded: false,
  });

  const c10Dir = packDirOf(C10_CONFIG);
  const c10Script = `
    import { createHash } from 'node:crypto';
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { PackLoader, registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { PackRegistry } from ${JSON.stringify(pathToFileURL(PACK_REGISTRY_PATH).href)};
    import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let meshCalls = 0;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) { meshCalls += 1; return meshDesc.value.apply(this, args); };
    VoxelCraftGrid.prototype.set = function (...args) { setCalls += 1; return setDesc.value.apply(this, args); };

    const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
    const stripFns = (v) => {
      if (v === null || v === undefined) return v;
      if (typeof v === 'function') return '<fn>';
      if (typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(stripFns);
      const out = {};
      for (const k of Object.keys(v).sort()) {
        if (k === 'budgetVariant') continue;
        out[k] = stripFns(v[k]);
      }
      return out;
    };

    const proxyPaths = [];
    const getterPaths = [];
    const scanObj = (obj, label, seen = new WeakSet()) => {
      if (obj === null || typeof obj !== 'object') return;
      if (types.isProxy(obj)) { proxyPaths.push(label); return; }
      if (seen.has(obj)) return;
      seen.add(obj);
      for (const key of Object.getOwnPropertyNames(obj)) {
        if (Array.isArray(obj) && key === 'length') continue;
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) continue;
        if (typeof d.get === 'function' || typeof d.set === 'function') {
          getterPaths.push(label + '.' + key);
          continue;
        }
        if (d.value !== null && typeof d.value === 'object') scanObj(d.value, label + '.' + key, seen);
      }
    };

    const p1 = await import(${JSON.stringify(pathToFileURL(path.join(c10Dir, 'mastercraftPart1.js')).href)});
    const p2 = await import(${JSON.stringify(pathToFileURL(path.join(c10Dir, 'mastercraftPart2.js')).href)});
    const afterParts = { meshCalls, setCalls };

    const mod = await import(${JSON.stringify(pathToFileURL(path.join(c10Dir, 'index.js')).href)});
    const mesher = await import(${JSON.stringify(pathToFileURL(path.join(c10Dir, 'underdarkVoxelMesher.js')).href)});
    const afterImport = { meshCalls, setCalls };

    const submerged = mod.pack.entries.find((e) => e.id === 'c10_udk_fungi_twin_violet_cap_tree');
    const query = {
      id: submerged.id,
      minY: submerged.bounds.min.y,
      maxY: submerged.bounds.max.y,
      allowSubmergedBelowZero: submerged.allowSubmergedBelowZero,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const directRegCount = mod.pack.registerInto(new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount, directRegCount };

    const scope = new ResourceScope('c10_cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extra = mod.pack.entries.map((e) => e.createInstance());
    const distinct = extra.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinct };

    loaded.dispose();
    const afterManualDispose = {
      meshCalls,
      setCalls,
      loadedDisposed: loaded.disposed,
      scopeDisposed: scope.disposed,
      scopeCallbacks: scope._disposeCallbacks.size,
    };
    scope.dispose();

    const rootScope = new ResourceScope('c10_cold_loader');
    const packReg = new PackRegistry({
      manifest: {
        schemaVersion: 1,
        contractVersion: 1,
        packs: [{
          packId: ${JSON.stringify(C10_CONFIG.packId)},
          domain: ${JSON.stringify(C10_CONFIG.domain)},
          modulePath: ${JSON.stringify(C10_CONFIG.modulePath)},
          enabled: true,
          loader: async () => mod,
        }],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack(${JSON.stringify(C10_CONFIG.packId)});
    const unloaded = loader.unloadPack(${JSON.stringify(C10_CONFIG.packId)});
    rootScope.dispose();

    const fieldCounts = Object.fromEntries(
      ${JSON.stringify(Object.keys(C10_CONFIG.fieldCounts))}.map((k) => [k, mod.pack.entries.filter((e) => e[k] !== undefined).length])
    );

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      part1Exports: Object.keys(p1).sort(),
      part2Exports: Object.keys(p2).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      entriesSameRef: mod.pack.entries === mod.UNDERDARK_WONDER_ENTRIES,
      query,
      fieldCounts,
      proxyPaths,
      getterPaths,
      finalEntriesSha: sha(mod.pack.entries.map(stripFns)),
      baseEntriesSha: sha(mod.pack.entries.map((e) => stripFns(e.budgetVariant))),
      afterParts,
      afterImport,
      afterQuery,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterManualDispose,
      afterPackLoader: { meshCalls, setCalls, loadedEntries: rec.entries.length, unloaded, isLoaded: loader.isLoaded(${JSON.stringify(C10_CONFIG.packId)}) },
    }));
  `;

  const c10Out = JSON.parse(runIsolatedNode(c10Script));
  assert.deepEqual(c10Out.indexExports, [...C10_CONFIG.expectedIndexExports]);
  assert.deepEqual(c10Out.mesherExports, [...C10_CONFIG.expectedMesherExports]);
  assert.deepEqual(c10Out.part1Exports, [...C10_CONFIG.expectedPart1Exports]);
  assert.deepEqual(c10Out.part2Exports, [...C10_CONFIG.expectedPart2Exports]);
  assert.equal(c10Out.defaultEqualsPack, true);
  assert.equal(c10Out.entriesSameRef, true);
  assert.deepEqual(c10Out.query, {
    id: 'c10_udk_fungi_twin_violet_cap_tree',
    minY: -0.384,
    maxY: 3.424,
    allowSubmergedBelowZero: true,
  });
  assert.deepEqual(c10Out.fieldCounts, { ...C10_CONFIG.fieldCounts });
  assert.deepEqual(c10Out.proxyPaths, []);
  assert.deepEqual(c10Out.getterPaths, []);
  assert.equal(c10Out.finalEntriesSha, C10_CONFIG.shas.finalEntries);
  assert.equal(c10Out.baseEntriesSha, C10_CONFIG.shas.baseEntries);
  assert.deepEqual(c10Out.afterParts, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c10Out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c10Out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c10Out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(c10Out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 32, directRegCount: 32 });
  assert.deepEqual(c10Out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 32 });
  assert.deepEqual(c10Out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinct: 32 });
  assert.deepEqual(c10Out.afterManualDispose, {
    meshCalls: 0,
    setCalls: 0,
    loadedDisposed: true,
    scopeDisposed: false,
    scopeCallbacks: 0,
  });
  assert.deepEqual(c10Out.afterPackLoader, {
    meshCalls: 0,
    setCalls: 0,
    loadedEntries: 32,
    unloaded: true,
    isLoaded: false,
  });
});

for (const cfg of [C9_CONFIG, C10_CONFIG]) {
  test(`Turn 23 A9 [${cfg.packId}] descriptorMetrics.json schema, hygiene, pack JS audit, and base budget parity`, async () => {
    const dir = packDirOf(cfg);
    const rawText = fs.readFileSync(path.join(dir, 'descriptorMetrics.json'), 'utf8');
    assert.equal(rawText.includes(' \u00b7 '), false);
    assert.equal(rawText.includes('\u00b7'), false);
    assert.equal(EMOJI_RE.test(rawText), false);
    assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);

    const doc = JSON.parse(rawText);
    assert.deepEqual(Object.keys(doc).sort(), ['packId', 'rows', 'version']);
    assert.equal(doc.version, 1);
    assert.equal(doc.packId, cfg.packId);
    assert.equal(doc.rows.length, cfg.expectedEntryCount);

    const rowById = new Map();
    const extraPresentIds = [];
    let prevId = null;
    for (const row of doc.rows) {
      assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
      assert.match(row.inputDigest, /^[0-9a-f]{64}$/);
      if (prevId !== null) assert.ok(prevId < row.id, `Expected sorted rows, got ${row.id} after ${prevId}`);
      prevId = row.id;
      assert.equal(Object.hasOwn(row.metrics, 'bounds'), false, `${row.id} must omit top-level bounds`);
      assert.ok(row.metrics.lod0?.bounds && row.metrics.lod1?.bounds);
      if (Object.hasOwn(row.metrics, cfg.extraMetaKey)) {
        extraPresentIds.push(row.id);
      }
      rowById.set(row.id, row);
    }
    assert.deepEqual(extraPresentIds, [...cfg.extraMetaIds]);

    for (const fileName of cfg.editedJsFiles) {
      const relFromPacks = `${cfg.packRelFromPacks}/${fileName}`;
      const repoRelPath = `${cfg.packRelDir}/${fileName}`;
      const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
      const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
      assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}: ${JSON.stringify(errs)}`);
      const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
      const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
      assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
      assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
      assert.equal(validateNoSmoothPrimitives(src, repoRelPath).ok, true);
      const copyIssues = scanSourceForCopyAndIp(src, repoRelPath);
      assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);
      assert.equal(src.includes(' \u00b7 '), false);
      assert.equal(EMOJI_RE.test(src), false);
    }

    const { pack } = await import(pathToFileURL(path.join(dir, 'index.js')).href);
    assert.equal(pack.entries.length, cfg.expectedEntryCount);

    const { calls } = withMeshCounter(() => {
      for (const finalEntry of pack.entries) {
        const baseEntry = finalEntry.budgetVariant;
        assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
        const row = rowById.get(finalEntry.id);
        assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
        assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
        assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
        assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
        assert.ok(Math.abs(baseEntry.budget.voxelSizeMeters - row.metrics.voxelSizeMeters) <= 1e-6);
      }
    });
    assert.equal(calls, 0);
  });

  test(`Turn 23 A9 [${cfg.packId}] single-entry lazy build isolation, dual-LOD and contractBudget parity`, async () => {
    const doc = readDiskMetrics(cfg);
    const rowById = new Map(doc.rows.map((r) => [r.id, r]));
    const { pack } = await import(pathToFileURL(path.join(packDirOf(cfg), 'index.js')).href);
    const entryById = new Map(pack.entries.map((e) => [e.id, e]));

    for (const id of cfg.sampleIds) {
      const finalEntry = entryById.get(id);
      assert.ok(finalEntry, `Missing entry ${id}`);
      const baseEntry = finalEntry.budgetVariant;
      const row = rowById.get(id);

      for (const lodLevel of [0, 1]) {
        const scope = new ResourceScope(`lazy_base_${cfg.packId}_${id}_${lodLevel}`);
        const { value: handle, calls } = withMeshCounter(() =>
          baseEntry.buildVisual({ lodLevel, scope })
        );
        assert.equal(calls, 1, `Base build for ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
        assert.equal(handle.craftTier, 'v2_sculpted');
        const expectedLod = row.metrics[`lod${lodLevel}`];
        assert.equal(maxBoundsDiff(handle.bounds, expectedLod.bounds), 0);
        assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
        assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
        assert.equal(handle.stats.quadCount, expectedLod.quadCount);
        assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
        assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
        assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
        assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);

        const report = scope.dispose();
        assert.equal(report.errors.length, 0);
        assert.equal(handle.disposed, true);
        assert.equal(scope._entries.size, 0);
        assert.equal(scope._disposeCallbacks.size, 0);
      }

      for (const lodLevel of [0, 1]) {
        const scope = new ResourceScope(`lazy_final_${cfg.packId}_${id}_${lodLevel}`);
        const { value: handle, calls } = withMeshCounter(() =>
          finalEntry.buildVisual({ lodLevel, scope })
        );
        assert.ok(calls >= 1, `Final build for ${id} LOD${lodLevel} must build real mesh geometry`);
        assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
        const report = scope.dispose();
        assert.equal(report.errors.length, 0);
        if (typeof handle.dispose === 'function' && !handle.disposed) {
          handle.dispose();
        }
        if ('disposed' in handle) {
          assert.equal(handle.disposed, true);
        }
      }

      const budgetScope = new ResourceScope(`lazy_cb_${cfg.packId}_${id}`);
      const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
        finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
      );
      assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
      assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.lod0.bounds), 0);
      assert.equal(cbHandle.stats.vertexCount, row.metrics.lod0.vertexCount);
      const cbReport = budgetScope.dispose();
      assert.equal(cbReport.errors.length, 0);
      assert.equal(cbHandle.disposed, true);
    }
  });

  test(`Turn 23 A9 [${cfg.packId}] offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-lazy13-metrics-'));
    const writeCase = (name, obj) => {
      const filePath = path.join(tmpDir, `${name}.json`);
      fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
      return filePath;
    };

    try {
      const missingDoc = cloneJson(baseDoc);
      const removed = missingDoc.rows.pop();
      const missingRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('missing_row', missingDoc) });
      assert.equal(missingRes.ok, false);
      assert.equal(missingRes.descriptorMetrics.status, 'incomplete');
      assert.deepEqual(missingRes.descriptorMetrics.missingIds, [removed.id]);

      const extraDoc = cloneJson(baseDoc);
      extraDoc.rows.push({
        id: 'zzz_nonexistent_entry',
        inputDigest: '0'.repeat(64),
        metrics: cloneJson(removed.metrics),
      });
      const extraRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra_row', extraDoc) });
      assert.equal(extraRes.ok, false);
      assert.equal(extraRes.descriptorMetrics.extraIds.includes('zzz_nonexistent_entry'), true);

      const dupDoc = cloneJson(baseDoc);
      dupDoc.rows.splice(1, 0, cloneJson(dupDoc.rows[0]));
      const dupRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('dup_row', dupDoc) });
      assert.equal(dupRes.ok, false);
      assert.equal(dupRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'), true);

      const unsortedDoc = cloneJson(baseDoc);
      [unsortedDoc.rows[0], unsortedDoc.rows[1]] = [unsortedDoc.rows[1], unsortedDoc.rows[0]];
      const unsortedRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('unsorted', unsortedDoc) });
      assert.equal(unsortedRes.ok, false);
      assert.equal(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'), true);

      const staleDoc = cloneJson(baseDoc);
      const oldHex = staleDoc.rows[0].inputDigest;
      staleDoc.rows[0].inputDigest = `${oldHex[0] === 'a' ? 'b' : 'a'}${oldHex.slice(1)}`;
      const staleRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('stale', staleDoc) });
      assert.equal(staleRes.ok, false);
      assert.equal(staleRes.descriptorMetrics.status, 'stale');
      assert.deepEqual(staleRes.descriptorMetrics.staleIds, [staleDoc.rows[0].id]);

      const wrongPackDoc = cloneJson(baseDoc);
      wrongPackDoc.packId = 'pack_wrong_id';
      const wrongPackRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('wrong_pack', wrongPackDoc) });
      assert.equal(wrongPackRes.ok, false);
      assert.equal(wrongPackRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_pack_id_mismatch'), true);

      const wrongVerDoc = cloneJson(baseDoc);
      wrongVerDoc.version = 2;
      const wrongVerRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('wrong_ver', wrongVerDoc) });
      assert.equal(wrongVerRes.ok, false);
      assert.equal(wrongVerRes.descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_version'), true);

      const extraKeyDoc = cloneJson(baseDoc);
      extraKeyDoc.unexpected = true;
      const extraKeyRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra_key', extraKeyDoc) });
      assert.equal(extraKeyRes.ok, false);
      assert.equal(extraKeyRes.descriptorMetrics.errors.some((e) => e.code === 'unexpected_metrics_key'), true);

      const budgetDriftDoc = cloneJson(baseDoc);
      budgetDriftDoc.rows[0].metrics.declaredVertices += 12;
      const budgetDriftRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('budget_drift', budgetDriftDoc) });
      assert.equal(budgetDriftRes.ok, false);
      assert.equal(budgetDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const lodDriftDoc = cloneJson(baseDoc);
      const targetId = cfg.sampleIds[0];
      const targetRow = lodDriftDoc.rows.find((r) => r.id === targetId);
      targetRow.metrics.lod0.vertexCount += 4;
      const lodDriftRes = inspectPackImports(cfg.packId, {
        metricsFile: writeCase('lod_drift', lodDriftDoc),
        measure: true,
        ids: [targetId],
      });
      assert.equal(lodDriftRes.ok, false);
      assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const absentRes = inspectPackImports(cfg.packId, {
        metricsFile: path.join(tmpDir, 'does_not_exist.json'),
        requireMetrics: true,
      });
      assert.equal(absentRes.ok, false);
      assert.equal(absentRes.descriptorMetrics.status, 'missing');

      const unknownPackRes = inspectPackImports('pack_t23_nonexistent_pack');
      assert.equal(unknownPackRes.ok, false);
      assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test(`Turn 23 A9 [${cfg.packId}] runtime index.js and mastercraft parts fail closed with 0 mesh calls on tampered descriptorMetrics.json`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const cases = {};

    const missing = cloneJson(baseDoc);
    missing.rows.pop();
    cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

    const extra = cloneJson(baseDoc);
    extra.rows.push({
      id: 'zzz_extra_entry',
      inputDigest: '1'.repeat(64),
      metrics: cloneJson(baseDoc.rows[0].metrics),
    });
    cases.extra_row = { source: JSON.stringify(extra), expect: /Unexpected descriptorMetrics\.json row count/ };

    const dup = cloneJson(baseDoc);
    dup.rows.splice(1, 0, cloneJson(dup.rows[0]));
    cases.duplicate_row = { source: JSON.stringify(dup), expect: /Duplicate descriptorMetrics\.json row/ };

    const unsorted = cloneJson(baseDoc);
    [unsorted.rows[0], unsorted.rows[1]] = [unsorted.rows[1], unsorted.rows[0]];
    cases.unsorted = { source: JSON.stringify(unsorted), expect: /Unsorted descriptorMetrics\.json rows/ };

    const badVer = cloneJson(baseDoc);
    badVer.version = 2;
    cases.bad_version = { source: JSON.stringify(badVer), expect: /Unsupported .* version/ };

    const badPack = cloneJson(baseDoc);
    badPack.packId = 'pack_other';
    cases.bad_pack = { source: JSON.stringify(badPack), expect: /Mismatched descriptorMetrics\.json packId/ };

    const badKey = cloneJson(baseDoc);
    badKey.extraField = 1;
    cases.unexpected_key = { source: JSON.stringify(badKey), expect: /Unexpected key/ };

    const badDigest = cloneJson(baseDoc);
    badDigest.rows[0].inputDigest = 'not-a-sha256';
    cases.bad_digest = { source: JSON.stringify(badDigest), expect: /Invalid inputDigest/ };

    const inverted = cloneJson(baseDoc);
    inverted.rows[0].metrics.lod0.bounds.min.y = inverted.rows[0].metrics.lod0.bounds.max.y + 1;
    cases.inverted_lod0_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

    const missingCoord = cloneJson(baseDoc);
    delete missingCoord.rows[0].metrics.lod0.bounds.max.z;
    cases.missing_lod0_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

    const vsMismatch = cloneJson(baseDoc);
    vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
    cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

    const dvMismatch = cloneJson(baseDoc);
    dvMismatch.rows[0].metrics.declaredVertices += 8;
    cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

    const dpMismatch = cloneJson(baseDoc);
    dpMismatch.rows[0].metrics.declaredPrimitives += 1;
    cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

    const ddMismatch = cloneJson(baseDoc);
    ddMismatch.rows[0].metrics.declaredDrawCalls = 9;
    cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

    cases.proto_key = {
      source: `{"__proto__":{},"version":1,"packId":${JSON.stringify(cfg.packId)},"rows":[]}`,
      expect: /Forbidden key/,
    };

    cases.missing_file = { missing: true, expect: /missing_metrics_fixture/ };

    if (cfg.packId === C9_CONFIG.packId) {
      const noMetaP1 = cloneJson(baseDoc);
      delete noMetaP1.rows.find((r) => r.id === cfg.part1ExtraId).metrics.mastercraftMeta;
      cases.missing_mastercraft_meta_p1 = {
        source: JSON.stringify(noMetaP1),
        expect: /Missing descriptorMetrics\.json mastercraftMeta/,
        targetFile: 'mastercraftPart1.js',
      };
      const noMetaP2 = cloneJson(baseDoc);
      delete noMetaP2.rows.find((r) => r.id === cfg.part2ExtraId).metrics.mastercraftMeta;
      cases.missing_mastercraft_meta_p2 = {
        source: JSON.stringify(noMetaP2),
        expect: /Missing descriptorMetrics\.json mastercraftMeta/,
        targetFile: 'mastercraftPart2.js',
      };
      const badMetaKey = cloneJson(baseDoc);
      badMetaKey.rows.find((r) => r.id === cfg.part1ExtraId).metrics.mastercraftMeta.bogus = true;
      cases.bad_mastercraft_meta_key = {
        source: JSON.stringify(badMetaKey),
        expect: /Unexpected key/,
      };
    } else {
      const noMetaP1 = cloneJson(baseDoc);
      delete noMetaP1.rows.find((r) => r.id === cfg.part1ExtraId).metrics.submergedMeta;
      cases.missing_submerged_meta_p1 = {
        source: JSON.stringify(noMetaP1),
        expect: /Missing descriptorMetrics\.json submergedMeta/,
        targetFile: 'mastercraftPart1.js',
      };
      const noMetaP2 = cloneJson(baseDoc);
      delete noMetaP2.rows.find((r) => r.id === cfg.part2ExtraId).metrics.submergedMeta;
      cases.missing_submerged_meta_p2 = {
        source: JSON.stringify(noMetaP2),
        expect: /Missing descriptorMetrics\.json submergedMeta/,
        targetFile: 'mastercraftPart2.js',
      };
      const badSpan = cloneJson(baseDoc);
      badSpan.rows.find((r) => r.id === cfg.part1ExtraId).metrics.submergedMeta.span[0] += 5;
      cases.bad_submerged_span = {
        source: JSON.stringify(badSpan),
        expect: /submergedMeta span mismatch/,
        targetFile: 'mastercraftPart1.js',
      };
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-lazy13-runtime-'));
    const casesPath = path.join(tmpDir, 'cases.json');
    const hookPath = path.join(tmpDir, 'hook.mjs');
    const registerPath = path.join(tmpDir, 'register.mjs');
    const chainSet = [...cfg.localChainFiles, 'descriptorMetrics.json'];

    fs.writeFileSync(
      casesPath,
      JSON.stringify(
        Object.fromEntries(
          Object.entries(cases).map(([k, v]) => [k, { source: v.source ?? null, missing: Boolean(v.missing) }])
        )
      ),
      'utf8'
    );
    fs.writeFileSync(
      hookPath,
      `
        import fs from 'node:fs';
        const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
        const CHAIN = new Set(${JSON.stringify(chainSet)});
        export async function resolve(specifier, context, nextResolve) {
          if (context.parentURL && context.parentURL.includes('?t23_case=') && specifier.startsWith('./')) {
            const base = specifier.slice(2);
            if (CHAIN.has(base)) {
              const tag = new URL(context.parentURL).searchParams.get('t23_case');
              const resolved = await nextResolve(specifier, context);
              const u = new URL(resolved.url);
              u.searchParams.set('t23_case', tag);
              return { ...resolved, url: u.href };
            }
          }
          return nextResolve(specifier, context);
        }
        export async function load(url, context, nextLoad) {
          if (url.includes('descriptorMetrics.json?t23_case=')) {
            const tag = new URL(url).searchParams.get('t23_case');
            const spec = CASES[tag];
            if (!spec || spec.missing) {
              throw new Error('missing_metrics_fixture:' + tag);
            }
            return { format: 'json', shortCircuit: true, source: spec.source };
          }
          return nextLoad(url, context);
        }
      `,
      'utf8'
    );
    fs.writeFileSync(
      registerPath,
      `import { register } from 'node:module'; register(${JSON.stringify(pathToFileURL(hookPath).href)});\n`,
      'utf8'
    );

    const dirUrl = pathToFileURL(packDirOf(cfg)).href.replace(/\/$/, '');
    try {
      const caseList = Object.entries(cases).map(([name, spec]) => ({
        name,
        targetFile: spec.targetFile ?? 'index.js',
      }));
      const runner = `
        import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
        const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
        const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
        let meshCalls = 0;
        let setCalls = 0;
        VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) { meshCalls += 1; return meshDesc.value.apply(this, args); };
        VoxelCraftGrid.prototype.set = function (...args) { setCalls += 1; return setDesc.value.apply(this, args); };
        const items = ${JSON.stringify(caseList)};
        const dirUrl = ${JSON.stringify(dirUrl)};
        const results = {};
        for (const item of items) {
          const m0 = meshCalls;
          const s0 = setCalls;
          try {
            await import(dirUrl + '/' + item.targetFile + '?t23_case=' + encodeURIComponent(item.name));
            results[item.name] = { threw: false, message: null, meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
          } catch (err) {
            results[item.name] = {
              threw: true,
              message: err instanceof Error ? err.message : String(err),
              meshCalls: meshCalls - m0,
              setCalls: setCalls - s0,
            };
          }
        }
        console.log(JSON.stringify(results));
      `;
      const results = JSON.parse(runIsolatedNode(runner, ['--import', pathToFileURL(registerPath).href]));
      for (const [name, spec] of Object.entries(cases)) {
        const res = results[name];
        assert.equal(res.threw, true, `Case "${name}" must reject during import`);
        assert.match(res.message, spec.expect, `Case "${name}" unexpected error: ${res.message}`);
        assert.equal(res.meshCalls, 0, `Case "${name}" must perform 0 mesh calls`);
        assert.equal(res.setCalls, 0, `Case "${name}" must perform 0 grid.set calls`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
}

test('Turn 23 A9 computePackSourceSummary excludes descriptorMetrics.json edits and changes on source edits', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-lazy13-digest-'));
  try {
    const packsCopy = path.join(tmpDir, 'packs');
    const miniDir = path.join(packsCopy, 'mini');
    fs.mkdirSync(miniDir, { recursive: true });
    fs.writeFileSync(path.join(miniDir, 'part.js'), 'import m from "./descriptorMetrics.json" with { type: "json" };\nexport const V = m.version;\n', 'utf8');
    fs.writeFileSync(
      path.join(miniDir, 'index.js'),
      'import { V } from "./part.js";\nexport const x = V;\n',
      'utf8'
    );
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1}\n', 'utf8');
    const rec = { packId: 'mini', resolvedUrl: pathToFileURL(path.join(miniDir, 'index.js')).href };
    const s1 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1,"rows":[]}\n', 'utf8');
    const s2 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    assert.equal(s1.sourceDigest, s2.sourceDigest);
    assert.equal(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s2, 'a'));
    fs.writeFileSync(path.join(miniDir, 'part.js'), 'import m from "./descriptorMetrics.json" with { type: "json" };\nexport const V = m.version + 1;\n', 'utf8');
    const s3 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    assert.notEqual(s1.sourceDigest, s3.sourceDigest);
    assert.notEqual(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s3, 'a'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Turn 23 A9 [C9] ResourceScope ownership, THREE shared-material refcount, rollback, load hygiene, and upgrade passthrough', async () => {
  const c9Dir = packDirOf(C9_CONFIG);
  const { pack } = await import(pathToFileURL(path.join(c9Dir, 'index.js')).href);
  const { BLUEPRINT_SHARED_MATERIAL_KEYS } = await import(pathToFileURL(path.join(c9Dir, 'blueprintVoxelEngine.js')).href);
  const { upgradePart1BlueprintEntry } = await import(pathToFileURL(path.join(c9Dir, 'mastercraftPart1.js')).href);
  const { upgradePart2BlueprintEntry } = await import(pathToFileURL(path.join(c9Dir, 'mastercraftPart2.js')).href);

  // Passthrough on unknown entry IDs triggers 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c9_blp_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradePart1BlueprintEntry(passthrough), passthrough);
    assert.equal(upgradePart2BlueprintEntry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load(scope) manual dispose never disposes borrowed scope and clears callbacks.
  const loadScope = new ResourceScope('c9_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(loadScope.dispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('c9_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Already-disposed scope does not throw on load.
  const deadLoadScope = new ResourceScope('c9_load_dead');
  deadLoadScope.dispose();
  const loadedDead = await pack.load(deadLoadScope);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  const sampleBase = pack.entries.find((e) => e.id === 'c9_blp_vineyard_estate_manor').budgetVariant;

  // Headless (!THREE): ResourceScope manual dispose removes active handle without disposing scope.
  const hScope = new ResourceScope('c9_headless');
  const hh = sampleBase.buildVisual({ lodLevel: 1, scope: hScope });
  assert.equal(hScope.getStats().activeHandles, 1);
  hh.dispose();
  assert.equal(hh.disposed, true);
  assert.equal(hScope.disposed, false);
  assert.equal(hScope.getStats().activeHandles, 0);
  assert.equal(hScope.dispose().errors.length, 0);

  // Headless (!THREE): throwing scope.retain rolls back craftHandle cleanly.
  const failRetainScope = {
    disposed: false,
    retain() {
      throw new Error('simulated_headless_retain_failure');
    },
  };
  assert.throws(() => sampleBase.buildVisual({ lodLevel: 1, scope: failRetainScope }), /simulated_headless_retain_failure/);

  // Headless (!THREE): already-disposed scope skips tracking; caller can dispose handle.
  const deadScope = new ResourceScope('c9_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 1, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // THREE path: duplicate visuals share materials via refcount; mid-build retain throw rolls back.
  const { THREE } = createFakeThree();
  const dupScope = new ResourceScope('c9_three_dup');
  const r1 = sampleBase.buildVisual({ THREE, lodLevel: 1, scope: dupScope });
  const r2 = sampleBase.buildVisual({ THREE, lodLevel: 1, scope: dupScope });
  assert.notEqual(r1, r2);
  const drawCalls = r1.children.length;
  assert.ok(drawCalls >= 1);
  const expectedDupEntries = drawCalls * 2 + drawCalls;
  assert.equal(dupScope._entries.size, expectedDupEntries);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const r1Geoms = r1.children.map((c) => c.geometry);
  const r2Mats = r2.children.map((c) => c.material);
  r1.dispose();
  assert.equal(r1.disposed, true);
  assert.equal(r1Geoms.every((g) => g.disposed === true), true);
  assert.equal(r2.disposed, false);
  assert.equal(r2Mats.every((m) => m.disposed === false), true);
  assert.equal(dupScope._entries.size, drawCalls * 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);

  let retainCalls = 0;
  const origRetain = dupScope.retain.bind(dupScope);
  const rejected = [];
  dupScope.retain = (resource, meta) => {
    retainCalls += 1;
    if (retainCalls === 2) {
      rejected.push(resource);
      throw new Error('simulated_three_retain_failure');
    }
    return origRetain(resource, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ THREE, lodLevel: 1, scope: dupScope }), /simulated_three_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
  }
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].disposed, true);
  assert.equal(dupScope._entries.size, drawCalls * 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(r2Mats.every((m) => m.disposed === false), true);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(r2.disposed, true);
  assert.equal(r2Mats.every((m) => m.disposed === true), true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // THREE path: throwing trackDisposable cleans up all owned fallback geoms and mats.
  const ft = createFakeThree();
  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_c9_track_error');
    },
  };
  assert.throws(
    () => sampleBase.buildVisual({ THREE: ft.THREE, lodLevel: 1, scope: throwingTrackScope }),
    /simulated_c9_track_error/
  );
  assert.equal(ft.createdGeoms.length, drawCalls);
  assert.equal(ft.createdMats.length, drawCalls);
  assert.equal(ft.createdGeoms.every((g) => g.disposed === true), true);
  assert.equal(ft.createdMats.every((m) => m.disposed === true), true);

  // THREE path: borrowed sharedMaterials are never disposed by root.dispose().
  const extMats = Object.fromEntries(
    BLUEPRINT_SHARED_MATERIAL_KEYS.map((k) => [k, { isMaterial: true, disposed: false, dispose() { this.disposed = true; } }])
  );
  const rExt = sampleBase.buildVisual({ THREE, lodLevel: 1, sharedMaterials: extMats });
  rExt.dispose();
  assert.equal(rExt.disposed, true);
  assert.equal(Object.values(extMats).every((m) => m.disposed === false), true);
});

test('Turn 23 A9 [C10] ResourceScope ownership, shared-material refcount, rollback, load hygiene, and upgrade passthrough', async () => {
  const c10Dir = packDirOf(C10_CONFIG);
  const { pack, UDK_SHARED_MATERIAL_KEYS } = await import(pathToFileURL(path.join(c10Dir, 'index.js')).href);
  const { upgradeSubterraneanPart1Entry } = await import(pathToFileURL(path.join(c10Dir, 'mastercraftPart1.js')).href);
  const { upgradeSubterraneanPart2Entry } = await import(pathToFileURL(path.join(c10Dir, 'mastercraftPart2.js')).href);

  // Passthrough on unknown entry IDs triggers 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c10_udk_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeSubterraneanPart1Entry(passthrough), passthrough);
    assert.equal(upgradeSubterraneanPart2Entry(passthrough), passthrough);
    assert.equal(upgradeSubterraneanPart1Entry(null), null);
    assert.equal(upgradeSubterraneanPart2Entry(null), null);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load(scope) manual dispose never disposes borrowed scope and clears callbacks.
  const loadScope = new ResourceScope('c10_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(loadScope.dispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('c10_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Throwing scope.onDispose rolls back cleanly and pack.dispose() stays safe.
  await assert.rejects(
    () =>
      pack.load({
        disposed: false,
        onDispose() {
          throw new Error('simulated_load_onDispose_error');
        },
      }),
    /simulated_load_onDispose_error/
  );
  pack.dispose();

  const sampleBase = pack.entries.find((e) => e.id === 'c10_udk_fungi_twin_violet_cap_tree').budgetVariant;

  // Duplicate base visuals share 2 materials via refcount while tracking 2 geometries each.
  const dupScope = new ResourceScope('c10_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  const drawCalls = h1.object3D.children.length;
  assert.equal(drawCalls, 2);
  assert.equal(dupScope._entries.size, 6);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  const h2Mats = h2.object3D.children.map((c) => c.material);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed === true), true);
  assert.equal(h2.disposed, false);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  h1.dispose();

  // Throwing scope.retain mid-build rolls back h3 without harming live h2 or leaking entries.
  let retainCalls = 0;
  const origRetain = dupScope.retain.bind(dupScope);
  const capturedRejected = [];
  dupScope.retain = (resource, meta) => {
    retainCalls += 1;
    if (retainCalls === 3) {
      capturedRejected.push(resource);
      throw new Error('simulated_c10_retain_failure');
    }
    return origRetain(resource, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_c10_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
  }
  assert.equal(capturedRejected.length, 1);
  assert.equal(capturedRejected[0].disposed, true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2Mats.every((m) => m.disposed === true), true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose and frees owned fallbacks.
  const callbacks = new Set();
  let cancels = 0;
  const miniScope = {
    disposed: false,
    onDispose(fn) {
      callbacks.add(fn);
      return () => {
        cancels += 1;
        callbacks.delete(fn);
      };
    },
  };
  const hMini = sampleBase.buildVisual({ lodLevel: 0, scope: miniScope });
  const miniGeoms = hMini.object3D.children.map((c) => c.geometry);
  const miniMats = hMini.object3D.children.map((c) => c.material);
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(miniGeoms.every((g) => g.disposed === true), true);
  assert.equal(miniMats.every((m) => m.disposed === true), true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
  const trackedMap = new Map();
  const trackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      assert.equal(trackedMap.has(meta.id), false, `Duplicate trackDisposable id: ${meta.id}`);
      trackedMap.set(meta.id, fn);
      return {
        release() {
          trackedMap.delete(meta.id);
        },
      };
    },
  };
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('c10_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadGeoms.every((g) => g.disposed === true), true);

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat0 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const extMat1 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: {
      [UDK_SHARED_MATERIAL_KEYS[0]]: extMat0,
      [UDK_SHARED_MATERIAL_KEYS[1]]: extMat1,
    },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat0.disposed, false);
  assert.equal(extMat1.disposed, false);
});
