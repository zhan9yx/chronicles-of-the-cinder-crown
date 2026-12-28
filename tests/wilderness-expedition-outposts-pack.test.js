import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ASSET_PACK_DOMAINS, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import {
  ENTRIES,
  EXPEDITION_OUTPOST_LINKS,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  pack,
} from '../src/content/packs/settlement_layouts/wilderness_expedition_outposts/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/settlement_layouts/wilderness_expedition_outposts'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = {
  exp_coastal_netdrying_pier_shed: {
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'mist_marsh',
    polityId: 'kingdom_greyharbor_south',
    w: [6.86, 7.14],
    h: [5.68, 5.92],
    d: [4.70, 4.90],
    minSpans: 3,
    minDoorClearM: 1.35,
    doorProbe: { floorYVox: 17, xMinOff: -18, xMaxOff: 17, minClearHeightVox: 44, zMinOff: -30, zMaxOff: 26 },
    requiredMaterials: ['stone', 'timber', 'endgrain', 'thatch', 'foliage', 'iron', 'brass', 'fabric', 'glaze', 'sand', 'glass', 'emissive_rune'],
  },
  exp_alpine_mountaineer_basecamp_deck: {
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    w: [6.86, 7.14],
    h: [5.68, 5.92],
    d: [4.70, 4.90],
    minSpans: 3,
    minDoorClearM: 1.35,
    doorProbe: { floorYVox: 11, xMinOff: -33, xMaxOff: -4, minClearHeightVox: 44, zMinOff: -12, zMaxOff: 26 },
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'snow', 'ice', 'iron', 'brass', 'fabric', 'fur', 'foliage', 'emissive_rune'],
  },
  exp_canyon_archaeologist_dig_canopy: {
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    w: [6.86, 7.14],
    h: [5.48, 5.72],
    d: [4.70, 4.90],
    minSpans: 3,
    minDoorClearM: 1.50,
    doorProbe: { floorYVox: 2, xMinOff: -18, xMaxOff: 13, minClearHeightVox: 56, zMinOff: -22, zMaxOff: 44 },
    requiredMaterials: ['stone', 'ashlar', 'sand', 'plaster', 'timber', 'tile', 'brass', 'iron', 'fabric', 'glaze', 'foliage', 'emissive_rune'],
  },
  exp_silverwoods_cartographer_survey_gazebo: {
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    w: [6.27, 6.53],
    h: [6.07, 6.33],
    d: [6.27, 6.53],
    minSpans: 3,
    minDoorClearM: 1.40,
    doorProbe: { floorYVox: 7, xMinOff: -16, xMaxOff: 15, minClearHeightVox: 46, zMinOff: -32, zMaxOff: 32 },
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'foliage', 'soil', 'brass', 'glass', 'fabric', 'glaze', 'emissive_rune'],
  },
};

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);

test('pack_wilderness_expedition_outposts passes validateAssetPackDescriptor and binds canonical biomes and polities', async () => {
  assert.equal(PACK_ID, 'pack_wilderness_expedition_outposts');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
  assert.equal(PACK_DOMAIN, 'settlement_layouts');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.forbidStaticWater, true);
  assert.equal(ENTRIES.length, 4);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Pack validation failed: ${JSON.stringify(validation.errors, null, 2)}`);
  assert.equal(validation.errors.length, 0);

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  assert.deepEqual(Object.keys(EXPEDITION_OUTPOST_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());
  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = EXPEDITION_OUTPOST_LINKS[id];
    assert.ok(link, `Missing EXPEDITION_OUTPOST_LINKS entry for ${id}`);
    assert.equal(link.biomeId, spec.biomeId);
    assert.equal(link.polityId, spec.polityId);
    assert.equal(link.atlasBeltId, spec.atlasBeltId);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(beltIds.has(link.atlasBeltId), `${id} belt "${link.atlasBeltId}" missing from world_atlas_v1.json`);
    for (const b of link.beltIds) {
      assert.ok(beltIds.has(b), `${id} beltId "${b}" missing from world_atlas_v1.json`);
    }
    for (const sb of link.subBiomeIds) {
      assert.ok(rules.sub_biomes[sb], `${id} subBiomeId "${sb}" missing from full_catalog_biome_rules.json`);
    }
  }

  const cleanups = [];
  const scope = {
    disposed: false,
    onDispose(fn) {
      cleanups.push(fn);
      return () => {
        const idx = cleanups.indexOf(fn);
        if (idx >= 0) cleanups.splice(idx, 1);
      };
    },
  };
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.entries.length, 4);
  assert.equal(loaded.instances.length, 4);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 wilderness expedition outposts pass LOD0/LOD1 grounding, zero rawPruned, <=2% drift, <=12 drawCalls, canonical materials, unobstructed bays, zero static fluids, and walkable SurfaceSpans', () => {
  const semTable = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const canonicalKeys = new Set(semTable.materials.map((m) => m.key));
  canonicalKeys.delete(FORBIDDEN_MATTE_KEY);

  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];
    assert.equal(entry.biomeId, spec.biomeId);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.polityId, spec.polityId);
    assert.equal(entry.category, 'complex');
    assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.buildingMeta.forbidStaticWater, true);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.30);
    assert.ok(entry.buildingMeta.doorClearWidthM >= spec.minDoorClearM);

    const inst = entry.createInstance();
    assert.equal(inst.id, entry.id);

    assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= spec.minSpans);
    for (const rawSpan of entry.surfaceSpans) {
      const normalized = normalizeSurfaceSpan(rawSpan);
      assert.ok(Number.isFinite(normalized.topY), `${entry.id} span topY not finite`);
      assert.equal(rawSpan.walkable, true, `${entry.id} span must be marked walkable`);
    }

    let capturedGrid = null;
    const handle = entry.buildVisual({
      lodLevel: 0,
      inspectGrid(grid, nodeName) {
        if (nodeName === 'root') capturedGrid = grid;
      },
    });
    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.ok(capturedGrid, `${entry.id} must emit root voxel grid to inspectGrid`);
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.rawPruned, 0, `${entry.id} LOD0 rawPruned=${handle.rawPruned}`);
    assert.equal(handle.prunedFloatingVoxels, 0, `${entry.id} LOD0 pruned=${handle.prunedFloatingVoxels}`);
    assert.equal(handle.forbidStaticWater, true);
    assert.ok(Array.isArray(handle.surfaceSpans) && handle.surfaceSpans.length >= spec.minSpans);

    // Honest raw-grid bay clearance probe
    const cx = Math.floor(capturedGrid.dimX / 2);
    const cz = Math.floor(capturedGrid.dimZ / 2);
    const dp = spec.doorProbe;
    const y0 = dp.floorYVox + 1;
    const y1 = dp.floorYVox + dp.minClearHeightVox;
    const probedWidthM = (dp.xMaxOff - dp.xMinOff + 1) * entry.voxelSizeMeters;
    assert.ok(probedWidthM >= spec.minDoorClearM, `${entry.id} probed width ${probedWidthM} < ${spec.minDoorClearM}`);
    let blocked = 0;
    let firstBlocked = null;
    for (let z = cz + dp.zMinOff; z <= cz + dp.zMaxOff; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = cx + dp.xMinOff; x <= cx + dp.xMaxOff; x += 1) {
          if (capturedGrid.get(x, y, z) !== 0) {
            blocked += 1;
            if (!firstBlocked) firstBlocked = { x: x - cx, y, z: z - cz };
          }
        }
      }
    }
    assert.equal(blocked, 0, `${entry.id} bay blocked by ${blocked} solid voxels (first=${JSON.stringify(firstBlocked)})`);

    // Verify grid materialKeys contain zero static fluids and zero forbidden matte
    for (const mk of capturedGrid.materialKeys) {
      assert.notEqual(mk, FORBIDDEN_MATTE_KEY, `${entry.id} grid materialKeys contains forbidden matte`);
      assert.equal(FORBIDDEN_FLUID_KEYS.has(mk), false, `${entry.id} grid materialKeys contains static fluid "${mk}"`);
      assert.ok(canonicalKeys.has(mk), `${entry.id} grid materialKeys contains non-canonical "${mk}"`);
    }

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 12, `${entry.id} drawCalls ${buffers.length} exceeds <= 12`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 40000, `${entry.id} should be richly sculpted (got ${handle.stats.vertexCount})`);
    assert.ok(handle.stats.distinctColorCount >= 40, `${entry.id} should have rich material shading`);
    assert.ok(handle.stats.aoModulatedVertexRatio >= 0.25, `${entry.id} aoModulatedVertexRatio=${handle.stats.aoModulatedVertexRatio} < 0.25`);

    const emittedKeys = new Set();
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const buf of buffers) {
      emittedKeys.add(buf.materialKey);
      assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY, `${entry.id} emitted forbidden matte material`);
      assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id} emitted non-canonical key "${buf.materialKey}"`);
      assert.equal(
        FORBIDDEN_FLUID_KEYS.has(buf.materialKey),
        false,
        `${entry.id} must not pre-bake static fluid key "${buf.materialKey}"`
      );

      for (const attr of ['positions', 'normals', 'colors']) {
        const arr = buf[attr];
        assert.ok(arr && arr.length > 0, `${entry.id}:${buf.materialKey} missing ${attr}`);
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id}:${buf.materialKey} non-finite ${attr}[${i}]`);
        }
      }
      assert.ok(buf.indices && buf.indices.length > 0 && buf.indices.length % 3 === 0);
      const maxVert = buf.positions.length / 3;
      for (let i = 0; i < buf.indices.length; i += 1) {
        const idx = buf.indices[i];
        assert.ok(Number.isInteger(idx) && idx >= 0 && idx < maxVert, `${entry.id} invalid index ${idx}`);
      }

      for (let i = 0; i < buf.positions.length; i += 3) {
        const x = buf.positions[i];
        const y = buf.positions[i + 1];
        const z = buf.positions[i + 2];
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }

    for (const reqKey of spec.requiredMaterials) {
      assert.ok(emittedKeys.has(reqKey), `${entry.id} missing expected semantic material "${reqKey}"`);
    }

    assert.equal(minY, 0, `${entry.id} LOD0 minY=${minY} must sit strictly grounded at 0`);
    const width = maxX - minX;
    const height = maxY - minY;
    const depth = maxZ - minZ;

    assert.ok(width >= spec.w[0] && width <= spec.w[1], `${entry.id} width ${width} outside [${spec.w}]`);
    assert.ok(height >= spec.h[0] && height <= spec.h[1], `${entry.id} height ${height} outside [${spec.h}]`);
    assert.ok(depth >= spec.d[0] && depth <= spec.d[1], `${entry.id} depth ${depth} outside [${spec.d}]`);

    const declW = entry.bounds.max.x - entry.bounds.min.x;
    const declH = entry.bounds.max.y - entry.bounds.min.y;
    const declD = entry.bounds.max.z - entry.bounds.min.z;
    assert.ok(Math.abs(width - declW) / declW <= 0.02, `${entry.id} width drift too large (${width} vs ${declW})`);
    assert.ok(Math.abs(height - declH) / declH <= 0.02, `${entry.id} height drift too large (${height} vs ${declH})`);
    assert.ok(Math.abs(depth - declD) / declD <= 0.02, `${entry.id} depth drift too large (${depth} vs ${declD})`);

    handle.dispose();
    assert.equal(handle.disposed, true);

    const lod1 = entry.buildVisual({ lodLevel: 1 });
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < handle.stats.vertexCount);
    assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must stay grounded`);
    assert.equal(lod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${lod1.rawPruned}`);
    assert.equal(lod1.prunedFloatingVoxels, 0, `${entry.id} LOD1 pruned=${lod1.prunedFloatingVoxels}`);
    assert.ok(lod1.object3D.buffers.length <= 12, `${entry.id} LOD1 drawCalls ${lod1.object3D.buffers.length} exceeds <= 12`);
    const lod1Keys = lod1.object3D.buffers.map((b) => b.materialKey);
    assert.equal(lod1Keys.includes(FORBIDDEN_MATTE_KEY), false, `${entry.id} LOD1 emitted forbidden matte material`);
    for (const k of lod1Keys) {
      assert.equal(FORBIDDEN_FLUID_KEYS.has(k), false, `${entry.id} LOD1 emitted static fluid "${k}"`);
    }
    const l1W = lod1.bounds.max.x - lod1.bounds.min.x;
    const l1H = lod1.bounds.max.y - lod1.bounds.min.y;
    const l1D = lod1.bounds.max.z - lod1.bounds.min.z;
    assert.ok(Math.abs(l1W - declW) / declW <= 0.02, `${entry.id} LOD1 width drift too large (${l1W} vs ${declW})`);
    assert.ok(Math.abs(l1H - declH) / declH <= 0.02, `${entry.id} LOD1 height drift too large (${l1H} vs ${declH})`);
    assert.ok(Math.abs(l1D - declD) / declD <= 0.02, `${entry.id} LOD1 depth drift too large (${l1D} vs ${declD})`);
    assert.ok(Math.abs(l1W - width) / width <= 0.02, `${entry.id} LOD0-to-LOD1 width drift too large (${l1W} vs ${width})`);
    assert.ok(Math.abs(l1H - height) / height <= 0.02, `${entry.id} LOD0-to-LOD1 height drift too large (${l1H} vs ${height})`);
    assert.ok(Math.abs(l1D - depth) / depth <= 0.02, `${entry.id} LOD0-to-LOD1 depth drift too large (${l1D} vs ${depth})`);
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero forbidden matte key, zero static fluids, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 6);
  const forbiddenRe = new RegExp(`\\b${FORBIDDEN_MATTE_KEY}\\b`);

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(forbiddenRe.test(src), false, `Forbidden matte key in ${filePath}`);
    }
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
