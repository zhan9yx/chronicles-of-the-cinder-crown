import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ASSET_PACK_DOMAINS, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { inspectBuiltGrid } from '../src/core/VoxelCraftKernel.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import {
  ENTRIES,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  UNDERDARK_CIVIC_HALL_LINKS,
  pack,
} from '../src/content/packs/subterranean/underdark_inns_forges_and_shrines/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/subterranean/underdark_inns_forges_and_shrines'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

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

const EXPECTED_SPECS = {
  sub_drow_velvet_spider_tavern_hall: {
    subBiome: 'underdark_mycelium_cavern',
    canonicalSubBiome: 'underdark_mycelium_cavern',
    polity: 'drow_underdark_clans',
    belt: 'deepwell_mycelium',
    rarityTier: 3,
    civicRole: 'subterranean_tavern_hall',
    footprint: { width: 7.2, depth: 6.0, height: 6.4 },
    minClearWidthM: 1.8,
    minClearHeightM: 2.35,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'silk', 'glass', 'emissive_rune'],
  },
  sub_deepwell_mithril_runeforge_foundry: {
    subBiome: 'deepwell_salt_karst_darkriver',
    canonicalSubBiome: 'deepwell_salt_karst_darkriver',
    polity: 'commonwealth_copperanvil',
    belt: 'deepwell_karst',
    rarityTier: 3,
    civicRole: 'runeforge_foundry',
    footprint: { width: 7.6, depth: 6.0, height: 6.8 },
    minClearWidthM: 2.0,
    minClearHeightM: 2.45,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'soil', 'glass', 'emissive_rune'],
  },
  sub_myconid_bioluminescent_apothecary_dome: {
    subBiome: 'underdark_mycelium_cavern',
    canonicalSubBiome: 'underdark_mycelium_cavern',
    polity: 'deepwell_delvers',
    belt: 'deepwell_mycelium',
    rarityTier: 3,
    civicRole: 'bioluminescent_apothecary_dome',
    footprint: { width: 6.4, depth: 6.4, height: 6.0 },
    minClearWidthM: 1.8,
    minClearHeightM: 2.05,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'foliage', 'soil', 'glass', 'emissive_rune'],
  },
  sub_cinder_obsidian_sanctum_war_gate: {
    subBiome: 'cinder_charred_thicket',
    canonicalSubBiome: 'cinder_charred_thicket',
    polity: 'cinder_abyss',
    belt: 'copper_uplands',
    rarityTier: 4,
    civicRole: 'obsidian_fortress_war_gate',
    footprint: { width: 8.0, depth: 5.2, height: 7.2 },
    minClearWidthM: 2.2,
    minClearHeightM: 2.85,
    minSpans: 3,
    requiredMaterials: ['stone', 'ashlar', 'tile', 'timber', 'forged_metal', 'iron', 'brass', 'soil', 'glass', 'emissive_rune'],
  },
};

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma', 'lava', 'molten']);

test('pack_underdark_inns_forges_and_shrines passes validateAssetPackDescriptor and binds canonical atlas belts and sub-biomes', async () => {
  assert.equal(PACK_ID, 'pack_underdark_inns_forges_and_shrines');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
  assert.equal(PACK_DOMAIN, 'subterranean');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ENTRIES.length, 4);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Pack validation failed: ${JSON.stringify(validation.errors, null, 2)}`);
  assert.equal(validation.errors.length, 0);

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const surfaceBeltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  assert.deepEqual(Object.keys(UNDERDARK_CIVIC_HALL_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());

  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = UNDERDARK_CIVIC_HALL_LINKS[id];
    assert.ok(link, `Missing UNDERDARK_CIVIC_HALL_LINKS entry for ${id}`);
    assert.equal(link.subBiome, spec.subBiome);
    assert.equal(link.canonicalSubBiome, spec.canonicalSubBiome);
    assert.equal(link.polity, spec.polity);
    assert.equal(link.belt, spec.belt);
    assert.equal(link.civicRole, spec.civicRole);
    assert.equal(Number.isInteger(link.rarityTier), true, `${id} rarityTier must be integer`);
    assert.ok(link.rarityTier >= 2 && link.rarityTier <= 4, `${id} rarityTier ${link.rarityTier} outside [2, 4]`);
    assert.deepEqual(link.footprintMeters, spec.footprint);
    assert.equal(link.forbidStaticWater, true);

    assert.ok(rules.sub_biomes[link.canonicalSubBiome], `${id} canonicalSubBiome "${link.canonicalSubBiome}" missing in biome rules`);
    const ruleBelts = new Set(rules.sub_biomes[link.canonicalSubBiome].belt_ids || []);
    assert.ok(
      ruleBelts.has(link.belt) || surfaceBeltIds.has(link.belt),
      `${id} belt "${link.belt}" unrecognized in world atlas / biome rules`
    );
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

test('all 4 landmarks achieve minY=0, rawPruned=0 at LOD0/LOD1, <=2% drift, <=12 drawCalls, AO>=0.25, emissive_rune survival, clear doorways, and valid SurfaceSpans', () => {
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
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.voxelSizeMeters, 0.05);
    assert.equal(Number.isInteger(entry.rarityTier), true);
    assert.ok(entry.rarityTier >= 2 && entry.rarityTier <= 4);
    assert.ok(entry.buildingMeta, `${entry.id} missing buildingMeta`);
    assert.ok(
      entry.buildingMeta.doorClearWidthM >= spec.minClearWidthM,
      `${entry.id} clear width ${entry.buildingMeta.doorClearWidthM} < ${spec.minClearWidthM}`
    );
    assert.ok(
      entry.buildingMeta.doorClearHeightM >= spec.minClearHeightM,
      `${entry.id} clear height ${entry.buildingMeta.doorClearHeightM} < ${spec.minClearHeightM}`
    );

    assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= spec.minSpans);
    for (const rawSpan of entry.surfaceSpans) {
      const normalized = normalizeSurfaceSpan(rawSpan);
      assert.ok(Number.isFinite(normalized.topY), `${entry.id} span topY not finite`);
      assert.equal(rawSpan.walkable, true, `${entry.id} span must be marked walkable`);
    }

    // Verify unobstructed doorway / threshold corridor directly on live VoxelCraftGrid
    let inspectedGrid = null;
    const handle = inspectBuiltGrid(
      () => entry.buildVisual({ lodLevel: 0 }),
      (grid) => { inspectedGrid = grid; }
    );
    assert.ok(inspectedGrid, `${entry.id} must expose VoxelCraftGrid to inspectBuiltGrid`);
    const cv = entry.clearCorridorVoxels;
    assert.ok(cv, `${entry.id} missing clearCorridorVoxels`);
    const clearWidthM = +((cv.x1 - cv.x0 + 1) * 0.05).toFixed(4);
    const clearHeightM = +((cv.y1 - cv.y0 + 1) * 0.05).toFixed(4);
    assert.ok(
      clearWidthM >= spec.minClearWidthM,
      `${entry.id} voxel doorway width ${clearWidthM.toFixed(2)}m < ${spec.minClearWidthM}m`
    );
    assert.ok(
      clearHeightM >= spec.minClearHeightM,
      `${entry.id} voxel doorway height ${clearHeightM.toFixed(2)}m < ${spec.minClearHeightM}m`
    );

    let blockedCount = 0;
    for (let y = cv.y0; y <= cv.y1; y += 1) {
      for (let z = cv.z0; z <= cv.z1; z += 1) {
        for (let x = cv.x0; x <= cv.x1; x += 1) {
          if (inspectedGrid.isSolid(x, y, z)) blockedCount += 1;
        }
      }
    }
    assert.equal(blockedCount, 0, `${entry.id} doorway corridor has ${blockedCount} blocked voxels`);

    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.forbidStaticWater, true);
    assert.equal(handle.prunedFloatingVoxels, 0, `${entry.id} LOD0 prunedFloatingVoxels=${handle.prunedFloatingVoxels}`);
    assert.equal(handle.rawPruned, 0, `${entry.id} LOD0 rawPruned=${handle.rawPruned}`);

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0);
    assert.ok(buffers.length <= 12, `${entry.id} LOD0 drawCalls ${buffers.length} exceeds <= 12`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 50000, `${entry.id} vertexCount ${handle.stats.vertexCount} too low`);
    assert.ok(handle.stats.distinctColorCount >= 40, `${entry.id} distinctColorCount ${handle.stats.distinctColorCount} too low`);
    assert.ok(handle.stats.aoModulatedVertexRatio >= 0.25, `${entry.id} LOD0 AO ratio ${handle.stats.aoModulatedVertexRatio} < 0.25`);

    const emittedKeys = new Set();
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const buf of buffers) {
      emittedKeys.add(buf.materialKey);
      assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY);
      assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      assert.equal(FORBIDDEN_FLUID_KEYS.has(buf.materialKey), false, `${entry.id} emitted static fluid "${buf.materialKey}"`);
      for (const attr of ['positions', 'normals', 'colors']) {
        const arr = buf[attr];
        assert.ok(arr && arr.length > 0);
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id}:${buf.materialKey} non-finite ${attr}[${i}]`);
        }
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

    assert.equal(minY, 0, `${entry.id} LOD0 minY=${minY} must equal 0`);
    const width = maxX - minX;
    const height = maxY - minY;
    const depth = maxZ - minZ;
    const declW = entry.bounds.max.x - entry.bounds.min.x;
    const declH = entry.bounds.max.y - entry.bounds.min.y;
    const declD = entry.bounds.max.z - entry.bounds.min.z;

    assert.ok(Math.abs(width - declW) / declW <= 0.02, `${entry.id} LOD0 width drift ${width} vs ${declW}`);
    assert.ok(Math.abs(height - declH) / declH <= 0.02, `${entry.id} LOD0 height drift ${height} vs ${declH}`);
    assert.ok(Math.abs(depth - declD) / declD <= 0.02, `${entry.id} LOD0 depth drift ${depth} vs ${declD}`);

    handle.dispose();
    assert.equal(handle.disposed, true);

    const lod1 = entry.buildVisual({ lodLevel: 1 });
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < handle.stats.vertexCount);
    assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must equal 0`);
    assert.equal(lod1.prunedFloatingVoxels, 0, `${entry.id} LOD1 prunedFloatingVoxels=${lod1.prunedFloatingVoxels}`);
    assert.equal(lod1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${lod1.rawPruned}`);
    assert.ok(lod1.object3D.buffers.length <= 12, `${entry.id} LOD1 drawCalls ${lod1.object3D.buffers.length} exceeds <= 12`);
    assert.ok(lod1.stats.aoModulatedVertexRatio >= 0.25, `${entry.id} LOD1 AO ratio ${lod1.stats.aoModulatedVertexRatio} < 0.25`);
    const lod1Emissive = lod1.object3D.buffers.find((b) => b.materialKey === 'emissive_rune');
    assert.ok(lod1Emissive && lod1Emissive.positions.length / 3 >= 1000, `${entry.id} LOD1 emissive_rune failed survival check`);
    const lod1Glass = lod1.object3D.buffers.find((b) => b.materialKey === 'glass');
    // Greedy-meshed flat arrow-slit glass panes emit >= 4 vertices per slit (4 slits = 16 verts minimum at LOD1)
    assert.ok(lod1Glass && lod1Glass.positions.length / 3 >= 16, `${entry.id} LOD1 glass failed survival check (${lod1Glass ? lod1Glass.positions.length / 3 : 0} verts)`);

    const l1W = lod1.bounds.max.x - lod1.bounds.min.x;
    const l1H = lod1.bounds.max.y - lod1.bounds.min.y;
    const l1D = lod1.bounds.max.z - lod1.bounds.min.z;
    assert.ok(Math.abs(l1W - declW) / declW <= 0.02, `${entry.id} LOD1 width drift ${l1W} vs ${declW}`);
    assert.ok(Math.abs(l1H - declH) / declH <= 0.02, `${entry.id} LOD1 height drift ${l1H} vs ${declH}`);
    assert.ok(Math.abs(l1D - declD) / declD <= 0.02, `${entry.id} LOD1 depth drift ${l1D} vs ${declD}`);
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero matte key, valid paint presets, zero static fluids, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 6);
  const forbiddenRe = new RegExp(`\\b${FORBIDDEN_MATTE_KEY}\\b`);
  const paintCallRe = /\bpaint\(\s*['"]([^'"]+)['"]/g;

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(forbiddenRe.test(src), false, `Forbidden matte key in ${filePath}`);
      for (const word of ['water', 'oil', 'magma']) {
        assert.equal(src.includes(`'${word}'`), false, `Forbidden '${word}' literal in ${filePath}`);
        assert.equal(src.includes(`"${word}"`), false, `Forbidden "${word}" literal in ${filePath}`);
      }
      let m;
      while ((m = paintCallRe.exec(src)) !== null) {
        assert.ok(VALID_PAINT_PRESETS.has(m[1]), `Invalid paint() preset "${m[1]}" in ${filePath}`);
      }
    }
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
