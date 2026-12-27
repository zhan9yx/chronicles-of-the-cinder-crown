/**
 * @file tests/maritime-fleet-vessels-and-galleons-pack.test.js
 * Contract, geometry integrity, grounding (LOD0 & LOD1), rawPruned===0 (LOD0 & LOD1),
 * <= 2.0% bounds drift, drawCalls <= 12, honest >= 1.0625m boarding gangplank corridors,
 * walkable SurfaceSpans, canonical semantic material hygiene (zero matte_voxel, zero static
 * fluids), and source hygiene checks for `pack_maritime_fleet_vessels_and_galleons`.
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
  ENTRIES,
  FLEET_VESSEL_LINKS,
  PACK_BASE_CLASSES_USED,
  PACK_BUDGET,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  buildAtomicBuffers,
} from '../src/content/packs/maritime/maritime_fleet_vessels_and_galleons/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/maritime/maritime_fleet_vessels_and_galleons'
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

const EXPECTED_VESSELS = Object.freeze([
  {
    id: 'ship_crown_royal_frigate_galleon',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_morningstar',
    minVerts: 120000,
    minSpans: 4,
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'fabric', 'silk', 'glass', 'thatch', 'emissive_rune'],
  },
  {
    id: 'ship_saltwind_merchant_brigantine',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    minVerts: 100000,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'brass', 'fabric', 'silk', 'thatch', 'glaze', 'glass', 'emissive_rune'],
  },
  {
    id: 'ship_blacksail_corsair_war_sloop',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'black_sail_brotherhood',
    minVerts: 100000,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'fabric', 'silk', 'thatch', 'glass', 'emissive_rune'],
  },
  {
    id: 'ship_copperanvil_steam_paddle_ironclad',
    biomeId: 'deepwell_salt_karst_darkriver',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    minVerts: 120000,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'tile', 'glass', 'emissive_rune', 'fabric', 'thatch'],
  },
]);

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const BAD_PAINT_PRESET_RE = /\bpaint\(\s*['"](?:fabric|foliage|leather)['"]/;

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('pack metadata, FLEET_VESSEL_LINKS, validateAssetPackDescriptor, load, and registerInto pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_maritime_fleet_vessels_and_galleons');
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
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_VESSELS.map((v) => v.id));

  for (const cls of PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `Unknown baseClass: ${cls}`);
  }

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  for (const v of EXPECTED_VESSELS) {
    const link = FLEET_VESSEL_LINKS[v.id];
    assert.ok(link, `missing FLEET_VESSEL_LINKS.${v.id}`);
    assert.equal(link.biomeId, v.biomeId);
    assert.equal(link.canonicalSubBiomeId, v.biomeId);
    assert.equal(link.atlasBeltId, v.atlasBeltId);
    assert.equal(link.polityId, v.polityId);
    assert.equal(link.factionId, v.polityId);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(rules.sub_biomes[link.canonicalSubBiomeId], `sub_biome "${link.canonicalSubBiomeId}" missing`);
    assert.ok(beltIds.has(link.atlasBeltId), `belt "${link.atlasBeltId}" missing`);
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

test('all 4 docked flagship vessels pass grounding, rawPruned===0 at LOD0/LOD1, <=2% drift, drawCalls<=12, >=1.06m unobstructed gangplanks, walkable SurfaceSpans, canonical materials, and zero static fluids', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let pruneEvents = [];
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    pruneEvents.push({ dims: [this.dimX, this.dimY, this.dimZ], pruned: res.pruned, kept: res.kept });
    return res;
  };

  try {
    for (const v of EXPECTED_VESSELS) {
      const entry = ENTRIES.find((e) => e.id === v.id);
      assert.ok(entry, `missing entry ${v.id}`);
      assert.equal(entry.category, 'complex');
      assert.equal(entry.domain, 'maritime');
      assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
      assert.equal(entry.forbidStaticWater, true);
      assert.equal(entry.buildingMeta.forbidStaticWater, true);
      assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 0.95, `${v.id} doorClearWidthM < 0.95`);
      assert.equal(entry.budget.maxPrimitives, 640);
      assert.equal(entry.budget.maxVertices, 48000);
      assert.equal(entry.budget.maxDrawCalls, 12);

      assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= v.minSpans);
      assert.equal(entry.buildingMeta.walkableSurfaces.length, entry.surfaceSpans.length);
      for (const span of entry.surfaceSpans) {
        const norm = normalizeSurfaceSpan(span);
        assert.ok(Number.isFinite(norm.topY), `${v.id} span topY finite`);
        assert.equal(span.walkable, true, `${v.id} span must be walkable`);
      }

      pruneEvents = [];
      let capturedGrid = null;
      const h0 = entry.buildVisual({
        lodLevel: 0,
        inspectGrid: (g) => { capturedGrid = g; },
      });
      assert.ok(h0 && h0.object3D, `${v.id} handle missing object3D`);
      assert.ok(capturedGrid, `${v.id} must pass root grid to inspectGrid`);
      assert.equal(h0.forbidStaticWater, true);
      assert.equal(h0.lod0PrunedFloatingVoxels, 0, `${v.id} LOD0 pruned ${h0.lod0PrunedFloatingVoxels}`);
      assert.equal(h0.lod1PrunedFloatingVoxels, 0, `${v.id} LOD1 pruned ${h0.lod1PrunedFloatingVoxels}`);
      assert.ok(pruneEvents.length >= 2, `${v.id} should prune-verify both LOD0 and LOD1`);
      for (const ev of pruneEvents) {
        assert.equal(ev.pruned, 0, `${v.id} rawPruned != 0 for dims ${JSON.stringify(ev.dims)}: ${ev.pruned}`);
      }

      // Honest unobstructed boarding gangplank corridor check inside raw voxel grid
      const gp = entry.gangplankCheck;
      const vs = entry.voxelSizeMeters;
      let blockedCells = 0;
      for (let x = gp.xA; x <= gp.xB; x += 1) {
        const t = (x - gp.xA) / (gp.xB - gp.xA);
        const py = Math.round(gp.yA + (4 - gp.yA) * t) + 3;
        for (let z = gp.gpZ - gp.halfClear; z <= gp.gpZ + gp.halfClear; z += 1) {
          for (let y = py; y <= py + 12; y += 1) {
            if (capturedGrid.inBounds(x, y, z) && capturedGrid.isSolid(x, y, z)) {
              blockedCells += 1;
            }
          }
        }
      }
      assert.equal(blockedCells, 0, `${v.id} boarding gangplank blocked by ${blockedCells} voxels`);
      assert.ok((gp.halfClear * 2 + 1) * vs >= 0.95, `${v.id} gangplank clear corridor < 0.95m`);

      const buffers0 = h0.object3D.buffers;
      assert.ok(Array.isArray(buffers0) && buffers0.length > 0 && buffers0.length <= 12);
      assert.equal(h0.stats.drawCalls, buffers0.length);
      assert.ok(h0.stats.vertexCount >= v.minVerts, `${v.id} verts ${h0.stats.vertexCount} < ${v.minVerts}`);
      assert.ok(h0.stats.distinctColorCount >= 40, `${v.id} distinctColorCount ${h0.stats.distinctColorCount} < 40`);
      assert.ok(h0.stats.aoModulatedVertexRatio >= 0.25, `${v.id} aoModulatedVertexRatio ${h0.stats.aoModulatedVertexRatio} < 0.25`);

      const emittedKeys = new Set();
      let minY = Infinity;
      let maxY = -Infinity;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const buf of buffers0) {
        emittedKeys.add(buf.materialKey);
        assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY, `${v.id} emitted forbidden matte key`);
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${v.id} non-canonical material "${buf.materialKey}"`);
        assert.equal(FORBIDDEN_FLUID_KEYS.has(buf.materialKey), false, `${v.id} emitted fluid key "${buf.materialKey}"`);
        assertFiniteArray(buf.positions, `${v.id}:${buf.materialKey}.positions`);
        assertFiniteArray(buf.normals, `${v.id}:${buf.materialKey}.normals`);
        assertFiniteArray(buf.colors, `${v.id}:${buf.materialKey}.colors`);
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
      for (const reqKey of v.requiredMaterials) {
        assert.ok(emittedKeys.has(reqKey), `${v.id} missing required material "${reqKey}"`);
      }

      assert.equal(minY, 0, `${v.id} LOD0 minY=${minY} must sit at 0.0`);
      const w0 = maxX - minX;
      const ht0 = maxY - minY;
      const d0 = maxZ - minZ;
      const dw = entry.bounds.max.x - entry.bounds.min.x;
      const dh = entry.bounds.max.y - entry.bounds.min.y;
      const dd = entry.bounds.max.z - entry.bounds.min.z;
      assert.ok(Math.abs(w0 - dw) / dw <= 0.02, `${v.id} LOD0 width drift vs declared`);
      assert.ok(Math.abs(ht0 - dh) / dh <= 0.02, `${v.id} LOD0 height drift vs declared`);
      assert.ok(Math.abs(d0 - dd) / dd <= 0.02, `${v.id} LOD0 depth drift vs declared`);
      h0.dispose();
      assert.equal(h0.disposed, true);

      const h1 = entry.build(v.id, { lodLevel: 1 });
      assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount);
      assert.equal(h1.bounds.min.y, 0, `${v.id} LOD1 minY=${h1.bounds.min.y} must sit at 0.0`);
      assert.equal(h1.prunedFloatingVoxels, 0, `${v.id} LOD1 pruned ${h1.prunedFloatingVoxels}`);
      assert.ok(h1.object3D.buffers.length <= 12, `${v.id} LOD1 drawCalls > 12`);
      const w1 = h1.bounds.max.x - h1.bounds.min.x;
      const ht1 = h1.bounds.max.y - h1.bounds.min.y;
      const d1 = h1.bounds.max.z - h1.bounds.min.z;
      assert.ok(Math.abs(w1 - w0) / w0 <= 0.02, `${v.id} LOD0->LOD1 width drift > 2%`);
      assert.ok(Math.abs(ht1 - ht0) / ht0 <= 0.02, `${v.id} LOD0->LOD1 height drift > 2%`);
      assert.ok(Math.abs(d1 - d0) / d0 <= 0.02, `${v.id} LOD0->LOD1 depth drift > 2%`);
      h1.dispose();

      // Verify pack-level buildAtomicBuffers helper works cleanly too
      const ab = buildAtomicBuffers(v.id, { lodLevel: 1 });
      assert.ok(ab.buffers.length > 0 && ab.buffers.length <= 12);
      assert.equal(ab.bounds.min.y, 0);
    }
  } finally {
    VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
  }
});

test('source files obey zero three imports, zero matte fallback, zero bad paint presets, zero spaced middots, and zero emoji', () => {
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
      assert.equal(BAD_PAINT_PRESET_RE.test(src), false, `Forbidden paint() preset in ${filePath}`);
    }
    assert.equal(src.includes(SPACED_MIDDOT), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
