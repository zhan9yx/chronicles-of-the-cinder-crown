/**
 * @file tests/town-shop-interiors-and-counters-pack.test.js
 * Contract, hygiene, grounding, zero-pruned-voxels (LOD0 & LOD1 downsampled grid),
 * zero-matte_voxel, zero-static-fluids, SHOP_INTERIOR_LINKS, drawCalls<=12,
 * bounds drift <=2%, glassPanes alignment, and PackLoader verification for
 * `pack_town_shop_interiors_and_counters`.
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
import * as packMod from '../src/content/packs/props_civic/town_shop_interiors_and_counters/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/town_shop_interiors_and_counters');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);

const ALLOWED_PAINT_KINDS = new Set([
  'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch',
  'metal', 'silk', 'fur', 'feather', 'scale', 'glaze',
]);

const EXPECTED_IDS = [
  'shp_morningstar_bakery_pastry_counter',
  'shp_silverwoods_silk_tailor_display_counter',
  'shp_silver_spire_bookshop_scroll_carousel',
  'shp_greyharbor_jeweler_velvet_showcase',
  'shp_ironthorn_general_store_drygoods_counter',
];

const EXPECTED_SLOTS = {
  shp_morningstar_bakery_pastry_counter: 'counter',
  shp_silverwoods_silk_tailor_display_counter: 'counter',
  shp_silver_spire_bookshop_scroll_carousel: 'display_shelf',
  shp_greyharbor_jeweler_velvet_showcase: 'display_shelf',
  shp_ironthorn_general_store_drygoods_counter: 'counter',
};

const EXPECTED_ITEM_POLITIES = {
  shp_morningstar_bakery_pastry_counter: 'kingdom_morningstar',
  shp_silverwoods_silk_tailor_display_counter: 'concord_emerald_bough',
  shp_silver_spire_bookshop_scroll_carousel: 'silver_spire_academy',
  shp_greyharbor_jeweler_velvet_showcase: 'kingdom_greyharbor_south',
  shp_ironthorn_general_store_drygoods_counter: 'marches_ironthorn',
};

const EXPECTED_POLITIES = [
  'kingdom_morningstar',
  'concord_emerald_bough',
  'silver_spire_academy',
  'kingdom_greyharbor_south',
  'marches_ironthorn',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const PAINT_CALL_RE = /paint\s*\(\s*['"]([^'"]+)['"]/g;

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

test('source hygiene: zero three imports, zero spaced middots, zero emoji, strictly valid paint() kinds, zero matte_voxel or fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['index.js', 'shared.js', 'shopCountersA.js', 'shopCountersB.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${file}`);
    for (const match of content.matchAll(PAINT_CALL_RE)) {
      assert.ok(ALLOWED_PAINT_KINDS.has(match[1]), `invalid paint() kind "${match[1]}" in ${file}`);
    }
    for (const banned of ['matte_voxel', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${banned}'`), `forbidden '${banned}' literal in ${file}`);
      assert.ok(!content.includes(`"${banned}"`), `forbidden "${banned}" literal in ${file}`);
    }
  }
});

test('pack descriptor, SHOP_INTERIOR_LINKS, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_town_shop_interiors_and_counters');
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

  const links = packMod.SHOP_INTERIOR_LINKS;
  assert.deepEqual(Object.keys(links).sort(), [...EXPECTED_IDS].sort());
  for (const id of EXPECTED_IDS) {
    assert.equal(links[id].polityId, EXPECTED_ITEM_POLITIES[id], `unexpected polityId in ${id}`);
    assert.equal(links[id].hasEmissive, true, `expected emissive lighting on ${id}`);
    assert.ok(links[id].recommendedRadiusM >= 2.0, `expected generous clearance on ${id}`);
  }
});

test('PackLoader lazy loads and registers all 5 shop interior counters & displays cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/town_shop_interiors_and_counters/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.PACK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_town_shop_interiors_and_counters');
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

test('all 5 shop counters pass LOD0 & LOD1: yMin===0, rawPruned===0, <=2% drift, drawCalls<=12, emissive present, zero matte/fluids', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.025);
    assert.equal(entry.furnishingMeta.functionalSlotType, EXPECTED_SLOTS[entry.id]);
    assert.equal(entry.polityId, EXPECTED_ITEM_POLITIES[entry.id]);
    assert.ok(
      INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType),
      `${entry.id} non-canonical functionalSlotType "${entry.furnishingMeta.functionalSlotType}"`
    );
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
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

    if (entry.shopLink.hasGlassPanes) {
      assert.ok(Array.isArray(h0.glassPanes) && h0.glassPanes.length > 0, `${entry.id} missing translucent glassPanes`);
    }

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
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    const mats0 = assertFiniteBuffers(`${entry.id}:LOD0`, h0);
    assert.ok(mats0.has('emissive_rune'), `${entry.id} missing emissive_rune glow`);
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
    assert.ok(mats1.has('emissive_rune'), `${entry.id} LOD1 dropped emissive_rune glow!`);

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
