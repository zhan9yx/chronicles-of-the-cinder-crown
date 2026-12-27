/**
 * @file tests/coastal-fishing-hamlet-and-saltworks-pack.test.js
 * Contract, grounding (LOD0 & LOD1), rawPruned === 0 (LOD0 & LOD1), <= 2.0% bounds drift,
 * drawCalls <= 12, AO >= 0.25, honest unobstructed doorways/promenades, walkable SurfaceSpans,
 * dry fluidContainers (initialMass === 0, forbidStaticWater === true), canonical semantic
 * materials (zero matte_voxel, zero static fluids), and strict static hygiene tests for
 * `pack_coastal_fishing_hamlet_and_saltworks`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  ASSET_PACK_DOMAINS,
  CONTRACT_VERSION,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import semanticTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import {
  ArchitecturalBuildingBase,
  WorldContentRegistry,
} from '../src/registry/PolymorphicBaseClasses.js';
import pack, {
  COASTAL_HAMLET_LINKS,
  ENTRIES,
  PACK_BASE_CLASSES_USED,
  PACK_BUDGET,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  buildAtomicBuffers,
} from '../src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/maritime/coastal_fishing_hamlet_and_saltworks'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');

const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const CANONICAL_MAT_KEYS = new Set(semanticTable.materials.map((m) => m.key));
CANONICAL_MAT_KEYS.delete(FORBIDDEN_MATTE_KEY);
const FORBIDDEN_FLUID_KEYS = new Set([
  'water',
  'water_surface',
  'water_surface_jet',
  'brine',
  'oil',
  'quenching_oil',
  'tar',
  'magma',
  'lava',
  'molten',
]);
const VALID_PAINT_PRESETS = new Set([
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'silk',
  'fur',
  'feather',
  'scale',
  'glaze',
]);

const EXPECTED_LANDMARKS = Object.freeze([
  {
    id: 'mrt_greyharbor_netmaker_stilt_cottage',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'eastmere_lowlands',
    polity: 'kingdom_greyharbor_south',
    rarityTier: 1,
    settlementRole: 'netmaker_stilt_cottage',
    minClearWM: 1.4,
    minClearHM: 1.85,
    minVerts: 80000,
    minSpans: 3,
    minDryContainers: 1,
    requiredMaterials: ['stone', 'ashlar', 'sand', 'timber', 'endgrain', 'tile', 'thatch', 'fabric', 'silk', 'brass', 'iron', 'emissive_rune'],
  },
  {
    id: 'mrt_saltmarsh_solar_evaporation_salthouse',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'eastmere_lowlands',
    polity: 'kingdom_greyharbor_south',
    rarityTier: 2,
    settlementRole: 'solar_evaporation_salthouse',
    minClearWM: 1.4,
    minClearHM: 1.9,
    minVerts: 80000,
    minSpans: 3,
    minDryContainers: 2,
    requiredMaterials: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'snow', 'glaze', 'fabric', 'thatch', 'iron', 'emissive_rune'],
  },
  {
    id: 'mrt_coast_smokehouse_and_herring_rack',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'eastmere_lowlands',
    polity: 'kingdom_greyharbor_south',
    rarityTier: 2,
    settlementRole: 'coast_smokehouse_and_herring_rack',
    minClearWM: 1.4,
    minClearHM: 1.9,
    minVerts: 80000,
    minSpans: 3,
    minDryContainers: 1,
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'scale', 'iron', 'brass', 'thatch', 'fabric', 'foliage', 'emissive_rune'],
  },
  {
    id: 'mrt_tidewater_shell_diver_shrine_pavilion',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'eastmere_lowlands',
    polity: 'kingdom_greyharbor_south',
    rarityTier: 3,
    settlementRole: 'tidewater_shell_diver_shrine_pavilion',
    minClearWM: 1.6,
    minClearHM: 1.95,
    minVerts: 80000,
    minSpans: 3,
    minDryContainers: 1,
    checkCardinalArches: true,
    requiredMaterials: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'glaze', 'tile', 'brass', 'iron', 'silk', 'foliage', 'emissive_rune'],
  },
]);

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const PAINT_CALL_RE = /\bpaint\(\s*['"]([^'"]+)['"]/g;

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('pack metadata, COASTAL_HAMLET_LINKS, validateAssetPackDescriptor, load, and registerInto pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_coastal_fishing_hamlet_and_saltworks');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'maritime');
  assert.equal(PACK_BUDGET, 'complex');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN));
  assert.deepEqual(ASSET_BUDGETS[PACK_BUDGET], {
    maxPrimitives: 640,
    maxVertices: 48000,
    maxDrawCalls: 12,
  });
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, 'maritime');
  assert.equal(pack.packBudget, 'complex');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.forbidStaticWater, true);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_LANDMARKS.map((l) => l.id));

  for (const cls of PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `Unknown baseClass: ${cls}`);
  }

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  for (const lm of EXPECTED_LANDMARKS) {
    const link = COASTAL_HAMLET_LINKS[lm.id];
    assert.ok(link, `missing COASTAL_HAMLET_LINKS.${lm.id}`);
    assert.equal(link.subBiome, lm.subBiome);
    assert.equal(link.polity, lm.polity);
    assert.equal(link.belt, lm.belt);
    assert.equal(link.rarityTier, lm.rarityTier);
    assert.ok(Number.isInteger(link.rarityTier) && link.rarityTier >= 1 && link.rarityTier <= 3);
    assert.equal(link.settlementRole, lm.settlementRole);
    assert.ok(link.footprintMeters && link.footprintMeters.widthM > 0 && link.footprintMeters.depthM > 0);
    assert.equal(link.biomeId, lm.subBiome);
    assert.equal(link.canonicalSubBiomeId, lm.subBiome);
    assert.equal(link.atlasBeltId, lm.belt);
    assert.equal(link.polityId, lm.polity);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(rules.sub_biomes[link.subBiome], `sub_biome "${link.subBiome}" missing`);
    assert.ok(beltIds.has(link.belt), `belt "${link.belt}" missing`);
    for (const b of link.beltIds) assert.ok(beltIds.has(b), `beltId "${b}" missing`);
    for (const sb of link.subBiomeIds) assert.ok(rules.sub_biomes[sb], `subBiomeId "${sb}" missing`);
  }

  const report = validateAssetPackDescriptor(pack);
  assert.equal(report.ok, true, `validateAssetPackDescriptor errors: ${JSON.stringify(report.errors, null, 2)}`);
  assert.equal(report.errors.length, 0);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
    assert.equal(inst.forbidStaticWater, true);
  }
  loaded.dispose();
  assert.equal(loaded.disposed, true);

  const registry = new WorldContentRegistry();
  const count = pack.registerInto(registry);
  assert.equal(count, 4);
});

test('all 4 coastal hamlet structures pass grounding, rawPruned===0 at LOD0/LOD1, <=2% drift, drawCalls<=12, AO>=0.25, honest doorways/arches, walkable SurfaceSpans, dry containers, and canonical materials', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let pruneEvents = [];
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    pruneEvents.push({ dims: [this.dimX, this.dimY, this.dimZ], pruned: res.pruned, kept: res.kept });
    return res;
  };

  try {
    for (const lm of EXPECTED_LANDMARKS) {
      const entry = ENTRIES.find((e) => e.id === lm.id);
      assert.ok(entry, `missing entry ${lm.id}`);
      assert.equal(entry.category, 'complex');
      assert.equal(entry.domain, 'maritime');
      assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
      assert.equal(entry.voxelSizeMeters, 0.05);
      assert.ok(Number.isInteger(entry.rarityTier) && entry.rarityTier >= 1 && entry.rarityTier <= 3);
      assert.equal(entry.forbidStaticWater, true);
      assert.equal(entry.buildingMeta.forbidStaticWater, true);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
      assert.ok(entry.buildingMeta.doorClearWidthM >= lm.minClearWM, `${lm.id} doorClearWidthM < ${lm.minClearWM}`);
      assert.ok(entry.buildingMeta.doorClearHeightM >= lm.minClearHM, `${lm.id} doorClearHeightM < ${lm.minClearHM}`);
      assert.equal(entry.budget.maxDrawCalls, 12);

      assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= lm.minSpans);
      assert.equal(entry.buildingMeta.walkableSurfaces.length, entry.surfaceSpans.length);
      for (const span of entry.surfaceSpans) {
        const norm = normalizeSurfaceSpan(span);
        assert.ok(Number.isFinite(norm.topY), `${lm.id} span topY finite`);
        assert.equal(span.walkable, true, `${lm.id} span must be walkable`);
      }

      assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length >= lm.minDryContainers);
      for (const fc of entry.fluidContainers) {
        assert.equal(fc.initialMass, 0, `${lm.id}:${fc.id} must have initialMass === 0`);
        assert.equal(fc.dryShell, true, `${lm.id}:${fc.id} must have dryShell === true`);
        assert.equal(fc.closedShell, true, `${lm.id}:${fc.id} must have closedShell === true`);
        assert.equal(fc.forbidStaticWater, true, `${lm.id}:${fc.id} must have forbidStaticWater === true`);
      }
      assert.ok(Array.isArray(entry.fluidSources) && entry.fluidSources.length === 0);

      if (entry.atomicSpec) {
        const allowed = new Set(['version', 'ports', 'item']);
        for (const k of Object.keys(entry.atomicSpec)) {
          assert.ok(allowed.has(k), `${lm.id} atomicSpec has disallowed key: ${k}`);
        }
      }

      pruneEvents = [];
      let capturedGrid = null;
      const h0 = entry.buildVisual({
        lodLevel: 0,
        inspectGrid: (g) => { capturedGrid = g; },
      });
      assert.ok(h0 && h0.object3D, `${lm.id} handle missing object3D`);
      assert.ok(capturedGrid, `${lm.id} must pass root grid to inspectGrid`);
      assert.equal(h0.forbidStaticWater, true);
      assert.equal(h0.lod0PrunedFloatingVoxels, 0, `${lm.id} LOD0 pruned ${h0.lod0PrunedFloatingVoxels}`);
      assert.equal(h0.lod1PrunedFloatingVoxels, 0, `${lm.id} LOD1 pruned ${h0.lod1PrunedFloatingVoxels}`);
      assert.ok(pruneEvents.length >= 2, `${lm.id} should prune-verify both LOD0 and LOD1`);
      for (const ev of pruneEvents) {
        assert.equal(ev.pruned, 0, `${lm.id} rawPruned != 0 for dims ${JSON.stringify(ev.dims)}: ${ev.pruned}`);
      }

      // Honest unobstructed doorway / promenade clearance check inside raw voxel grid
      const pc = entry.passageCheck;
      const vs = entry.voxelSizeMeters;
      let blockedCells = 0;
      for (let z = pc.z0; z <= pc.z1; z += 1) {
        for (let y = pc.y0; y <= pc.y1; y += 1) {
          for (let x = pc.x0; x <= pc.x1; x += 1) {
            if (capturedGrid.inBounds(x, y, z) && capturedGrid.isSolid(x, y, z)) {
              blockedCells += 1;
            }
          }
        }
      }
      assert.equal(blockedCells, 0, `${lm.id} doorway passage blocked by ${blockedCells} voxels`);
      assert.ok((pc.x1 - pc.x0 + 1) * vs >= lm.minClearWM, `${lm.id} passage width < ${lm.minClearWM}m`);
      assert.ok((pc.y1 - pc.y0 + 1) * vs >= lm.minClearHM, `${lm.id} passage height < ${lm.minClearHM}m`);

      if (lm.checkCardinalArches) {
        assert.ok(Array.isArray(entry.cardinalArchChecks) && entry.cardinalArchChecks.length === 4);
        for (const ac of entry.cardinalArchChecks) {
          let archBlocked = 0;
          for (let z = ac.z0; z <= ac.z1; z += 1) {
            for (let y = ac.y0; y <= ac.y1; y += 1) {
              for (let x = ac.x0; x <= ac.x1; x += 1) {
                if (capturedGrid.inBounds(x, y, z) && capturedGrid.isSolid(x, y, z)) {
                  archBlocked += 1;
                }
              }
            }
          }
          assert.equal(archBlocked, 0, `${lm.id} ${ac.side} promenade arch blocked by ${archBlocked} voxels`);
          const spanW = ac.xAxis ? (ac.z1 - ac.z0 + 1) * vs : (ac.x1 - ac.x0 + 1) * vs;
          assert.ok(spanW >= 1.6, `${lm.id} ${ac.side} arch width ${spanW} < 1.60m`);
          assert.ok((ac.y1 - ac.y0 + 1) * vs >= 1.95, `${lm.id} ${ac.side} arch height < 1.95m`);
        }
      }

      const buffers0 = h0.object3D.buffers;
      assert.ok(Array.isArray(buffers0) && buffers0.length > 0 && buffers0.length <= 12);
      assert.equal(h0.stats.drawCalls, buffers0.length);
      assert.ok(h0.stats.vertexCount >= lm.minVerts, `${lm.id} verts ${h0.stats.vertexCount} < ${lm.minVerts}`);
      assert.ok(h0.stats.distinctColorCount >= 40, `${lm.id} distinctColorCount ${h0.stats.distinctColorCount} < 40`);
      assert.ok(h0.stats.aoModulatedVertexRatio >= 0.25, `${lm.id} aoModulatedVertexRatio ${h0.stats.aoModulatedVertexRatio} < 0.25`);

      const emittedKeys = new Set();
      let minY = Infinity;
      let maxY = -Infinity;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const buf of buffers0) {
        emittedKeys.add(buf.materialKey);
        assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY, `${lm.id} emitted forbidden matte key`);
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${lm.id} non-canonical material "${buf.materialKey}"`);
        assert.equal(FORBIDDEN_FLUID_KEYS.has(buf.materialKey), false, `${lm.id} emitted fluid key "${buf.materialKey}"`);
        assertFiniteArray(buf.positions, `${lm.id}:${buf.materialKey}.positions`);
        assertFiniteArray(buf.normals, `${lm.id}:${buf.materialKey}.normals`);
        assertFiniteArray(buf.colors, `${lm.id}:${buf.materialKey}.colors`);
        assert.ok(buf.indices && buf.indices.length > 0 && buf.indices.length % 3 === 0);
        const maxVert = buf.positions.length / 3;
        for (let i = 0; i < buf.indices.length; i += 1) {
          assert.ok(Number.isInteger(buf.indices[i]) && buf.indices[i] >= 0 && buf.indices[i] < maxVert);
        }
        for (let i = 0; i < buf.positions.length; i += 3) {
          const x = buf.positions[i];
          const y = buf.positions[i + 1];
          const z = buf.positions[i + 2];
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
      for (const reqKey of lm.requiredMaterials) {
        assert.ok(emittedKeys.has(reqKey), `${lm.id} missing required material "${reqKey}"`);
      }

      assert.equal(minY, 0, `${lm.id} LOD0 minY=${minY} must sit at 0.0`);
      const w0 = maxX - minX;
      const ht0 = maxY - minY;
      const d0 = maxZ - minZ;
      const dw = entry.bounds.max.x - entry.bounds.min.x;
      const dh = entry.bounds.max.y - entry.bounds.min.y;
      const dd = entry.bounds.max.z - entry.bounds.min.z;
      assert.ok(Math.abs(w0 - dw) / dw <= 0.02, `${lm.id} LOD0 width drift vs declared (${w0} vs ${dw})`);
      assert.ok(Math.abs(ht0 - dh) / dh <= 0.02, `${lm.id} LOD0 height drift vs declared (${ht0} vs ${dh})`);
      assert.ok(Math.abs(d0 - dd) / dd <= 0.02, `${lm.id} LOD0 depth drift vs declared (${d0} vs ${dd})`);
      h0.dispose();
      assert.equal(h0.disposed, true);

      const h1 = entry.build(lm.id, { lodLevel: 1 });
      assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount);
      assert.equal(h1.bounds.min.y, 0, `${lm.id} LOD1 minY=${h1.bounds.min.y} must sit at 0.0`);
      assert.equal(h1.prunedFloatingVoxels, 0, `${lm.id} LOD1 pruned ${h1.prunedFloatingVoxels}`);
      assert.ok(h1.object3D.buffers.length <= 12, `${lm.id} LOD1 drawCalls > 12`);
      const w1 = h1.bounds.max.x - h1.bounds.min.x;
      const ht1 = h1.bounds.max.y - h1.bounds.min.y;
      const d1 = h1.bounds.max.z - h1.bounds.min.z;
      assert.ok(Math.abs(w1 - w0) / w0 <= 0.02, `${lm.id} LOD0->LOD1 width drift > 2% (${w1} vs ${w0})`);
      assert.ok(Math.abs(ht1 - ht0) / ht0 <= 0.02, `${lm.id} LOD0->LOD1 height drift > 2% (${ht1} vs ${ht0})`);
      assert.ok(Math.abs(d1 - d0) / d0 <= 0.02, `${lm.id} LOD0->LOD1 depth drift > 2% (${d1} vs ${d0})`);
      h1.dispose();

      const ab = buildAtomicBuffers(lm.id, { lodLevel: 1 });
      assert.ok(ab.buffers.length > 0 && ab.buffers.length <= 12);
      assert.equal(ab.bounds.min.y, 0);
    }
  } finally {
    VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
  }
});

test('source files obey zero three imports, zero matte fallback, valid paint presets only, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 6);
  const forbiddenMatteRe = new RegExp(`\\b${FORBIDDEN_MATTE_KEY}\\b`);

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(forbiddenMatteRe.test(src), false, `Forbidden matte key in ${filePath}`);
      for (const m of src.matchAll(PAINT_CALL_RE)) {
        assert.ok(VALID_PAINT_PRESETS.has(m[1]), `Invalid paint() preset "${m[1]}" in ${filePath}`);
      }
    }
    assert.equal(src.includes(SPACED_MIDDOT), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
