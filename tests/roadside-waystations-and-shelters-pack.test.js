import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import { ArchitecturalBuildingBase } from '../src/registry/PolymorphicBaseClasses.js';
import {
  ENTRIES,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  WAYSTATION_BIOME_LINKS,
  pack,
} from '../src/content/packs/buildings_rural/roadside_waystations_and_shelters/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/buildings_rural/roadside_waystations_and_shelters'
);
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = Object.freeze({
  wst_morningstar_coachroad_tea_pavilion: {
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    w: [6.27, 6.53],
    h: [5.09, 5.31],
    d: [5.48, 5.72],
    minSpans: 4,
    minFluidContainers: 1,
    minDoorWidthM: 1.45,
    clearanceBox: { x: [54, 82], y: [6, 40], z: [82, 92] },
    requiredMaterials: ['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'plaster', 'iron', 'brass', 'fabric', 'foliage', 'soil', 'emissive_rune'],
  },
  wst_alpine_frostpass_stone_bothy: {
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    w: [5.88, 6.12],
    h: [5.29, 5.51],
    d: [5.09, 5.31],
    minSpans: 3,
    minFluidContainers: 1,
    minDoorWidthM: 1.25,
    clearanceBox: { x: [44, 70], y: [5, 29], z: [72, 92] },
    requiredMaterials: ['stone', 'ashlar', 'snow', 'ice', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'glass', 'foliage', 'emissive_rune'],
  },
  wst_sunspire_caravan_shaded_wellhouse: {
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    w: [6.27, 6.53],
    h: [5.09, 5.31],
    d: [5.48, 5.72],
    minSpans: 4,
    minFluidContainers: 2,
    minDoorWidthM: 1.8,
    clearanceBox: { x: [48, 87], y: [12, 35], z: [79, 97] },
    requiredMaterials: ['sand', 'stone', 'ashlar', 'plaster', 'glaze', 'tile', 'fabric', 'timber', 'brass', 'iron', 'foliage', 'emissive_rune'],
  },
  wst_silverwoods_ranger_stilt_waypost: {
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'ancient_dense_pinewood',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    w: [6.27, 6.53],
    h: [5.88, 6.12],
    d: [5.48, 5.72],
    minSpans: 3,
    minFluidContainers: 1,
    minDoorWidthM: 1.3,
    clearanceBox: { x: [52, 84], y: [28, 52], z: [75, 88] },
    requiredMaterials: ['stone', 'soil', 'timber', 'endgrain', 'foliage', 'tile', 'plaster', 'fabric', 'iron', 'brass', 'ashlar', 'emissive_rune'],
  },
});

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);

test('pack_roadside_waystations_and_shelters passes validateAssetPackDescriptor and links canonical sub-biomes, atlas belts, and polities', async () => {
  assert.equal(PACK_ID, 'pack_roadside_waystations_and_shelters');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
  assert.equal(PACK_DOMAIN, 'buildings_rural');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.forbidStaticWater, true);
  assert.equal(ENTRIES.length, 4);

  for (const cls of PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `Unknown base class: ${cls}`);
  }

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Pack validation failed: ${JSON.stringify(validation.errors, null, 2)}`);
  assert.equal(validation.errors.length, 0);

  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));
  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const atlasBeltIds = new Set((atlas.belts || []).map((b) => b.id));
  assert.deepEqual(Object.keys(WAYSTATION_BIOME_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());

  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = WAYSTATION_BIOME_LINKS[id];
    assert.ok(link, `Missing WAYSTATION_BIOME_LINKS entry for ${id}`);
    assert.equal(link.biomeId, spec.biomeId);
    assert.equal(link.canonicalSubBiomeId, spec.canonicalSubBiomeId);
    assert.equal(link.atlasBeltId, spec.atlasBeltId);
    assert.equal(link.polityId, spec.polityId);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(
      rules.sub_biomes[link.canonicalSubBiomeId],
      `${id} canonicalSubBiomeId "${link.canonicalSubBiomeId}" missing from full_catalog_biome_rules.json`
    );
    assert.ok(
      atlasBeltIds.has(link.atlasBeltId),
      `${id} atlasBeltId "${link.atlasBeltId}" missing from world_atlas_v1.json`
    );
    for (const beltId of link.beltIds) {
      assert.ok(atlasBeltIds.has(beltId), `${id} beltId "${beltId}" missing from world_atlas_v1.json`);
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
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
    assert.equal(inst.forbidStaticWater, true);
  }
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 waystations pass grounding, rawPruned=0 at LOD0/LOD1, 0%<=2% drift, drawCalls<=12, dry fluid containers, honest clearances, and walkable SurfaceSpans', () => {
  const semTable = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const canonicalKeys = new Set(semTable.materials.map((m) => m.key));
  canonicalKeys.delete(FORBIDDEN_MATTE_KEY);

  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];

    assert.equal(entry.category, 'complex');
    assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
    assert.equal(entry.biomeId, spec.biomeId);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.polityId, spec.polityId);
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.buildingMeta.forbidStaticWater, true);
    assert.ok(
      entry.buildingMeta.doorClearWidthM >= spec.minDoorWidthM,
      `${entry.id} doorClearWidthM ${entry.buildingMeta.doorClearWidthM} < ${spec.minDoorWidthM}`
    );

    assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length >= spec.minFluidContainers);
    for (const fc of entry.fluidContainers) {
      assert.equal(fc.initialMass, 0, `${entry.id}:${fc.id} must have initialMass === 0`);
      assert.equal(fc.dryShell, true, `${entry.id}:${fc.id} must have dryShell === true`);
      assert.equal(fc.closedShell, true, `${entry.id}:${fc.id} must have closedShell === true`);
      assert.equal(fc.forbidStaticWater, true, `${entry.id}:${fc.id} must have forbidStaticWater === true`);
    }

    assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= spec.minSpans);
    for (const rawSpan of entry.surfaceSpans) {
      const normalized = normalizeSurfaceSpan(rawSpan);
      assert.ok(Number.isFinite(normalized.topY), `${entry.id} span topY not finite`);
      assert.equal(rawSpan.walkable, true, `${entry.id} span must be marked walkable`);
    }

    let capturedGrid = null;
    const handle = entry.buildVisual({
      lodLevel: 0,
      inspectGrid: (g) => { capturedGrid = g; },
    });
    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.forbidStaticWater, true);
    assert.equal(handle.prunedFloatingVoxels, 0, `${entry.id} LOD0 pruned ${handle.prunedFloatingVoxels} floating voxels`);
    assert.ok(capturedGrid, `${entry.id} should pass root grid to inspectGrid`);

    // Verify unobstructed portal/deck clear span directly inside raw voxel grid
    const { x: [cx0, cx1], y: [cy0, cy1], z: [cz0, cz1] } = spec.clearanceBox;
    let blockedCells = 0;
    for (let z = cz0; z <= cz1; z += 1) {
      for (let y = cy0; y <= cy1; y += 1) {
        for (let x = cx0; x <= cx1; x += 1) {
          if (capturedGrid.isSolid(x, y, z)) blockedCells += 1;
        }
      }
    }
    assert.equal(blockedCells, 0, `${entry.id} portal/deck clearance blocked by ${blockedCells} solid voxels`);

    const lod1DownsamplePrune = capturedGrid.downsample(2).pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(lod1DownsamplePrune.pruned, 0, `${entry.id} LOD1 downsample pruned ${lod1DownsamplePrune.pruned} voxels`);

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 12, `${entry.id} drawCalls ${buffers.length} exceeds <= 12`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 40000, `${entry.id} should be richly sculpted (got ${handle.stats.vertexCount})`);
    assert.ok(handle.stats.distinctColorCount >= 40, `${entry.id} should have rich material shading`);
    assert.ok(handle.stats.aoModulatedVertexRatio >= 0.25, `${entry.id} should carry baked vertex AO (got ${handle.stats.aoModulatedVertexRatio})`);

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

    const lod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < handle.stats.vertexCount);
    assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must stay grounded`);
    assert.equal(lod1.prunedFloatingVoxels, 0, `${entry.id} LOD1 pruned ${lod1.prunedFloatingVoxels} voxels`);
    assert.ok(lod1.object3D.buffers.length <= 12, `${entry.id} LOD1 drawCalls ${lod1.object3D.buffers.length} exceeds <= 12`);
    const l1W = lod1.bounds.max.x - lod1.bounds.min.x;
    const l1H = lod1.bounds.max.y - lod1.bounds.min.y;
    const l1D = lod1.bounds.max.z - lod1.bounds.min.z;
    assert.ok(Math.abs(l1W - declW) / declW <= 0.02, `${entry.id} LOD1 width drift too large (${l1W} vs ${declW})`);
    assert.ok(Math.abs(l1H - declH) / declH <= 0.02, `${entry.id} LOD1 height drift too large (${l1H} vs ${declH})`);
    assert.ok(Math.abs(l1D - declD) / declD <= 0.02, `${entry.id} LOD1 depth drift too large (${l1D} vs ${declD})`);
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero matte fallback, zero spaced middots, and zero emoji', () => {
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
