/**
 * @file tests/royal-chambers-and-scholar-studies-pack.test.js
 * Contract, hygiene, grounding, zero-pruned-voxels (LOD0 & downsampled LOD1),
 * zero-matte_voxel, zero-static-fluids, dryShell fluidContainers,
 * ROYAL_FURNISHING_LINKS, drawCalls<=12, bounds drift <=2%, and PackLoader
 * verification for `pack_royal_chambers_and_scholar_studies`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPE_LIST,
  PlaceableInteriorFurnishingBase,
} from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/props_civic/royal_chambers_and_scholar_studies/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/royal_chambers_and_scholar_studies');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);

const EXPECTED_IDS = [
  'roy_morningstar_sovereign_fourposter_bed',
  'roy_silver_spire_grand_bookcase_alcove',
  'roy_emerald_carved_vanity_and_mirror',
  'roy_ironthorn_tactician_relief_war_table',
  'roy_noble_hound_hearth_velvet_pet_bed',
];

const EXPECTED_SLOTS = {
  roy_morningstar_sovereign_fourposter_bed: 'bed_rest',
  roy_silver_spire_grand_bookcase_alcove: 'display_shelf',
  roy_emerald_carved_vanity_and_mirror: 'decor',
  roy_ironthorn_tactician_relief_war_table: 'dining_table',
  roy_noble_hound_hearth_velvet_pet_bed: 'pet_bed',
};

const EXPECTED_POLITIES = [
  'kingdom_morningstar',
  'silver_spire_academy',
  'concord_emerald_bough',
  'marches_ironthorn',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const BAD_PAINT_RE = /paint\s*\(\s*['"](?:fabric|foliage|stone|wood|iron|brass)['"]/;

function assertFiniteBuffers(label, handle) {
  assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
  const emitted = new Set();
  for (const buf of handle.object3D.buffers) {
    assert.notEqual(buf.materialKey, 'matte_voxel', `${label} emitted matte_voxel`);
    assert.ok(!FLUID_KEYS.has(buf.materialKey), `${label} emitted static fluid "${buf.materialKey}"`);
    assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${label} emitted non-canonical material "${buf.materialKey}"`);
    emitted.add(buf.materialKey);
    assert.ok(buf.vertexCount > 0, `${label} empty vertexCount in ${buf.materialKey}`);
    assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0, `${label} invalid index buffer`);
    for (const arr of [buf.positions, buf.normals, buf.colors]) {
      for (let i = 0; i < arr.length; i += 1) {
        assert.ok(Number.isFinite(arr[i]), `${label} non-finite float in ${buf.materialKey}`);
      }
    }
  }
  return emitted;
}

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero bad paint() args, zero matte_voxel or fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['craftCommon.js', 'index.js', 'royalA.js', 'royalB.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${file}`);
    assert.ok(!BAD_PAINT_RE.test(content), `forbidden invalid paint() preset in ${file}`);
    for (const banned of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${banned}'`), `forbidden '${banned}' literal in ${file}`);
      assert.ok(!content.includes(`"${banned}"`), `forbidden "${banned}" literal in ${file}`);
    }
  }
});

test('pack descriptor, ROYAL_FURNISHING_LINKS, dryShell bowls, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_royal_chambers_and_scholar_studies');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.deepEqual(packMod.PACK_POLITY_IDS, EXPECTED_POLITIES);
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['PlaceableInteriorFurnishingBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const links = packMod.ROYAL_FURNISHING_LINKS;
  assert.deepEqual(Object.keys(links).sort(), [...EXPECTED_IDS].sort());
  for (const id of EXPECTED_IDS) {
    assert.ok(EXPECTED_POLITIES.includes(links[id].polityId), `unexpected polityId in ${id}`);
    assert.ok(links[id].recommendedRadiusM >= 2.0, `expected generous clearance on ${id}`);
    assert.ok(typeof links[id].chamberRole === 'string' && links[id].chamberRole.length > 0);
  }

  const petBed = packMod.ENTRIES.find((e) => e.id === 'roy_noble_hound_hearth_velvet_pet_bed');
  assert.ok(Array.isArray(petBed.fluidContainers) && petBed.fluidContainers.length === 2);
  for (const fc of petBed.fluidContainers) {
    assert.equal(fc.closedShell, true);
    assert.equal(fc.dry, true);
    assert.equal(fc.dryShell, true);
    assert.equal(fc.forbidStaticWater, true);
    assert.equal(fc.initialVolumeLiters, 0);
    assert.equal(fc.initialMass, 0);
    assert.equal(fc.material, 'glaze');
  }
});

test('PackLoader lazy loads and registers all 5 royal chamber and scholar study furnishings cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/royal_chambers_and_scholar_studies/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.PACK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_royal_chambers_and_scholar_studies');
  assert.equal(record.entries.length, 5);

  const registered = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      registered.push(item.id);
    },
  };

  const summary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(summary.registeredCount, 5);
  assert.deepEqual(registered.sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 royal furnishings pass LOD0 & LOD1: minY===0, rawPruned===0, <=2% drift, drawCalls<=12, zero matte/fluids', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.025);
    assert.equal(entry.furnishingMeta.functionalSlotType, EXPECTED_SLOTS[entry.id]);
    assert.ok(
      INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType),
      `${entry.id} non-canonical functionalSlotType "${entry.furnishingMeta.functionalSlotType}"`
    );
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.ok(EXPECTED_POLITIES.includes(entry.polityId), `${entry.id} unexpected polityId`);
    assert.ok(Array.isArray(entry.furnishingMeta.interactionSockets) && entry.furnishingMeta.interactionSockets.length >= 2);
    assert.deepEqual(entry.furnishingMeta.interactionSockets, entry.interactionSockets);

    let capturedGrid = null;
    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({
      lodLevel: 0,
      scope,
      inspectGrid: (g, tag) => {
        if (tag === 'root') capturedGrid = g;
      },
    });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h0.forbidStaticWater, true);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned=${h0.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} LOD0 droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);
    assert.ok(h0.stats.vertexCount > 0 && h0.stats.triangleCount > 0);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${entry.id} LOD0 drawCalls=${h0.stats.drawCalls}`);

    // True 6-connected grounding check AFTER step=2 LOD1 downsampling
    assert.ok(capturedGrid !== null, `${entry.id} did not expose root grid to inspectGrid`);
    const lod1Grid = capturedGrid.downsample(2);
    const lod1Prune = lod1Grid.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(lod1Prune.pruned, 0, `${entry.id} downsampled LOD1 grid pruned=${lod1Prune.pruned}`);

    const builtW = h0.bounds.max.x - h0.bounds.min.x;
    const builtH = h0.bounds.max.y - h0.bounds.min.y;
    const builtD = h0.bounds.max.z - h0.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} declared-vs-LOD0 drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)} built=[${builtW.toFixed(3)},${builtH.toFixed(3)},${builtD.toFixed(3)}] decl=[${entry.dimensions.widthM},${entry.dimensions.heightM},${entry.dimensions.depthM}]`
    );
    assert.ok(['small', 'medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    const mats0 = assertFiniteBuffers(`${entry.id}:LOD0`, h0);
    if (entry.royalLink.hasEmissive) {
      assert.ok(mats0.has('emissive_rune'), `${entry.id} missing emissive_rune glow`);
    }
    assert.deepEqual(
      [...mats0].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} sharedMaterialKeys mismatch`
    );

    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    assert.equal(h1.droppedVoxels, 0, `${entry.id} LOD1 droppedVoxels=${h1.droppedVoxels}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    const mats1 = assertFiniteBuffers(`${entry.id}:LOD1`, h1);
    if (entry.royalLink.hasEmissive) {
      assert.ok(mats1.has('emissive_rune'), `${entry.id} LOD1 dropped emissive_rune glow!`);
    }

    // Verify LOD0-to-LOD1 bounds drift <= 2.0%
    const l1W = h1.bounds.max.x - h1.bounds.min.x;
    const l1H = h1.bounds.max.y - h1.bounds.min.y;
    const l1D = h1.bounds.max.z - h1.bounds.min.z;
    const ldW = Math.abs(l1W - builtW) / Math.max(0.1, builtW);
    const ldH = Math.abs(l1H - builtH) / Math.max(0.1, builtH);
    const ldD = Math.abs(l1D - builtD) / Math.max(0.1, builtD);
    assert.ok(
      ldW <= 0.02 && ldH <= 0.02 && ldD <= 0.02,
      `${entry.id} LOD0-to-LOD1 bounds drift > 2%: w=${ldW.toFixed(4)} h=${ldH.toFixed(4)} d=${ldD.toFixed(4)} l0=[${builtW.toFixed(3)},${builtH.toFixed(3)},${builtD.toFixed(3)}] l1=[${l1W.toFixed(3)},${l1H.toFixed(3)},${l1D.toFixed(3)}]`
    );

    h1.dispose();
    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});
