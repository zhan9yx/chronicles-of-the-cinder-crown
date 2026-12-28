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
  VERTICAL_TRAVERSAL_LINKS,
  pack,
} from '../src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/settlement_layouts/alpine_rope_bridges_and_canyon_lifts'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = Object.freeze({
  trv_ironthorn_alpine_winch_gondola_station: {
    biomeId: 'alpine_frost_ridge',
    subBiome: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    rarityTier: 3,
    traversalRole: 'alpine_cable_gondola_terminal',
    w: [7.84, 8.16],
    h: [7.25, 7.55],
    d: [5.48, 5.72],
    minSpans: 3,
    minDoorClearM: 1.8,
    requiredMaterials: ['stone', 'ashlar', 'timber', 'tile', 'iron', 'forged_metal', 'brass', 'fabric', 'snow', 'ice', 'foliage', 'emissive_rune'],
  },
  trv_amber_canyon_redrock_rope_bridge: {
    biomeId: 'amber_canyon_badlands',
    subBiome: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    rarityTier: 2,
    traversalRole: 'canyon_suspension_rope_bridge',
    w: [9.40, 9.80],
    h: [6.27, 6.53],
    d: [4.31, 4.49],
    minSpans: 3,
    minDoorClearM: 1.8,
    requiredMaterials: ['stone', 'ashlar', 'sand', 'timber', 'tile', 'glaze', 'brass', 'iron', 'fabric', 'silk', 'foliage', 'emissive_rune'],
  },
  trv_silverwoods_canopy_skywalk_platform: {
    biomeId: 'whispering_forest',
    subBiome: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    rarityTier: 2,
    traversalRole: 'canopy_skywalk_transfer_platform',
    w: [7.84, 8.16],
    h: [7.25, 7.55],
    d: [6.27, 6.53],
    minSpans: 3,
    minDoorClearM: 1.8,
    requiredMaterials: ['stone', 'ashlar', 'soil', 'timber', 'endgrain', 'foliage', 'brass', 'iron', 'fabric', 'silk', 'glass', 'emissive_rune'],
  },
  trv_copperanvil_cliff_crane_and_ore_chute: {
    biomeId: 'terracotta_canyon',
    subBiome: 'amber_canyon_badlands',
    atlasBeltId: 'copper_uplands',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    traversalRole: 'cliff_crane_and_ore_chute_hoist',
    w: [8.23, 8.57],
    h: [7.64, 7.96],
    d: [5.48, 5.72],
    minSpans: 3,
    minDoorClearM: 1.6,
    requiredMaterials: ['stone', 'ashlar', 'tile', 'timber', 'iron', 'forged_metal', 'brass', 'metal', 'sand', 'fabric', 'foliage', 'emissive_rune'],
  },
});

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'quenching_oil', 'tar', 'magma', 'lava', 'molten']);

test('pack_alpine_rope_bridges_and_canyon_lifts passes validateAssetPackDescriptor and binds canonical atlas belts, sub-biomes, polities, and rarityTier', async () => {
  assert.equal(PACK_ID, 'pack_alpine_rope_bridges_and_canyon_lifts');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
  assert.equal(PACK_DOMAIN, 'settlement_layouts');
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

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  assert.deepEqual(Object.keys(VERTICAL_TRAVERSAL_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());
  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = VERTICAL_TRAVERSAL_LINKS[id];
    assert.ok(link, `Missing VERTICAL_TRAVERSAL_LINKS entry for ${id}`);
    assert.equal(link.biomeId, spec.biomeId);
    assert.equal(link.subBiome, spec.subBiome);
    assert.equal(link.belt, spec.atlasBeltId);
    assert.equal(link.atlasBeltId, spec.atlasBeltId);
    assert.equal(link.polity, spec.polityId);
    assert.equal(link.polityId, spec.polityId);
    assert.equal(link.traversalRole, spec.traversalRole);
    assert.equal(Number.isInteger(link.rarityTier), true);
    assert.ok(link.rarityTier === 2 || link.rarityTier === 3, `${id} rarityTier=${link.rarityTier} must be in [2, 3]`);
    assert.equal(link.rarityTier, spec.rarityTier);
    assert.ok(link.footprintMeters && link.footprintMeters.width > 0 && link.footprintMeters.height > 0 && link.footprintMeters.depth > 0);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(beltIds.has(link.belt), `${id} belt "${link.belt}" missing from world_atlas_v1.json`);
    for (const b of link.beltIds) {
      assert.ok(beltIds.has(b), `${id} beltId "${b}" missing from world_atlas_v1.json`);
    }
    assert.ok(rules.sub_biomes[link.subBiome], `${id} subBiome "${link.subBiome}" missing from full_catalog_biome_rules.json`);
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
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
    assert.equal(inst.forbidStaticWater, true);
    assert.ok(inst.rarityTier === 2 || inst.rarityTier === 3);
  }
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 vertical traversal landmarks pass LOD0/LOD1 grounding, zero rawPruned, <=2% drift, <=12 drawCalls, unobstructed passages, ao>=0.25, emissive_rune LOD1 survival, canonical materials, zero static fluids, and walkable SurfaceSpans', () => {
  const semTable = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const canonicalKeys = new Set(semTable.materials.map((m) => m.key));
  canonicalKeys.delete(FORBIDDEN_MATTE_KEY);

  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];

    assert.equal(entry.biomeId, spec.biomeId);
    assert.equal(entry.subBiome, spec.subBiome);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.polityId, spec.polityId);
    assert.equal(entry.rarityTier, spec.rarityTier);
    assert.equal(entry.discoveryMeta.rarityTier, spec.rarityTier);
    assert.equal(entry.category, 'complex');
    assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.buildingMeta.forbidStaticWater, true);
    assert.ok(entry.buildingMeta.doorClearWidthM >= spec.minDoorClearM);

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
    assert.equal(handle.rawPrunedLod0, 0, `${entry.id} rawPrunedLod0=${handle.rawPrunedLod0}`);
    assert.equal(handle.rawPrunedLod1, 0, `${entry.id} rawPrunedLod1=${handle.rawPrunedLod1}`);
    assert.equal(handle.prunedFloatingVoxels, 0, `${entry.id} LOD0 pruned=${handle.prunedFloatingVoxels}`);
    assert.equal(handle.forbidStaticWater, true);

    // Honest raw-grid unobstructed walkway/bay clearance probe
    const cx = Math.floor(capturedGrid.dimX / 2);
    const cz = Math.floor(capturedGrid.dimZ / 2);
    const dp = entry.doorProbe;
    const y0 = dp.floorYVox + 1;
    const y1 = dp.floorYVox + dp.minClearHeightVox;
    const probedSpanX = (dp.xMaxOff - dp.xMinOff + 1) * entry.voxelSizeMeters;
    const probedSpanZ = (dp.zMaxOff - dp.zMinOff + 1) * entry.voxelSizeMeters;
    const clearWidthM = Math.min(probedSpanX, probedSpanZ);
    assert.ok(clearWidthM >= spec.minDoorClearM, `${entry.id} clear walkway ${clearWidthM} < ${spec.minDoorClearM}`);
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
    assert.equal(blocked, 0, `${entry.id} walkway blocked by ${blocked} solid voxels (first=${JSON.stringify(firstBlocked)})`);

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
    assert.ok(handle.stats.vertexCount > 35000, `${entry.id} should be richly sculpted (got ${handle.stats.vertexCount})`);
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
    assert.ok(Math.abs(width - declW) / declW <= 0.02, `${entry.id} width drift (${width} vs ${declW})`);
    assert.ok(Math.abs(height - declH) / declH <= 0.02, `${entry.id} height drift (${height} vs ${declH})`);
    assert.ok(Math.abs(depth - declD) / declD <= 0.02, `${entry.id} depth drift (${depth} vs ${declD})`);

    handle.dispose();
    assert.equal(handle.disposed, true);

    const lod1 = entry.buildVisual({ lodLevel: 1 });
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < handle.stats.vertexCount);
    assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must stay grounded`);
    assert.equal(lod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${lod1.rawPruned}`);
    assert.equal(lod1.prunedFloatingVoxels, 0, `${entry.id} LOD1 pruned=${lod1.prunedFloatingVoxels}`);
    assert.ok(lod1.object3D.buffers.length <= 12, `${entry.id} LOD1 drawCalls ${lod1.object3D.buffers.length} exceeds <= 12`);
    const lod1Keys = lod1.object3D.buffers.map((b) => b.materialKey);
    assert.equal(lod1Keys.includes('emissive_rune'), true, `${entry.id} LOD1 lost emissive_rune beacon glow`);
    assert.equal(lod1Keys.includes(FORBIDDEN_MATTE_KEY), false, `${entry.id} LOD1 emitted forbidden matte material`);
    for (const k of lod1Keys) {
      assert.equal(FORBIDDEN_FLUID_KEYS.has(k), false, `${entry.id} LOD1 emitted static fluid "${k}"`);
    }

    const l1W = lod1.bounds.max.x - lod1.bounds.min.x;
    const l1H = lod1.bounds.max.y - lod1.bounds.min.y;
    const l1D = lod1.bounds.max.z - lod1.bounds.min.z;
    assert.ok(Math.abs(l1W - declW) / declW <= 0.02, `${entry.id} LOD1 width drift (${l1W} vs ${declW})`);
    assert.ok(Math.abs(l1H - declH) / declH <= 0.02, `${entry.id} LOD1 height drift (${l1H} vs ${declH})`);
    assert.ok(Math.abs(l1D - declD) / declD <= 0.02, `${entry.id} LOD1 depth drift (${l1D} vs ${declD})`);
    assert.ok(Math.abs(l1W - width) / width <= 0.02, `${entry.id} LOD0-to-LOD1 width drift (${l1W} vs ${width})`);
    assert.ok(Math.abs(l1H - height) / height <= 0.02, `${entry.id} LOD0-to-LOD1 height drift (${l1H} vs ${height})`);
    assert.ok(Math.abs(l1D - depth) / depth <= 0.02, `${entry.id} LOD0-to-LOD1 depth drift (${l1D} vs ${depth})`);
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
