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
  CIVIC_SERVICES_LINKS,
  ENTRIES,
  PACK_BASE_CLASSES_USED,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  pack,
} from '../src/content/packs/buildings_civic/regional_posthouses_mints_and_archives/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/buildings_civic/regional_posthouses_mints_and_archives'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = Object.freeze({
  civ_morningstar_royal_posthouse_and_dovecote: {
    biomeId: 'wildflower_meadow',
    subBiome: 'dawncrest_alluvial_farmland',
    belt: 'windward_meadows',
    polity: 'kingdom_morningstar',
    rarityTier: 2,
    civicRole: 'royal_posthouse_and_dovecote',
    w: [6.86, 7.14],
    h: [9.02, 9.38],
    d: [6.27, 6.53],
    minSpans: 4,
    minDoorWidthM: 1.5,
    doorSpanX: [58, 89],
    doorSpanY: [6, 55],
    doorZRange: [76, 131],
    requiredMaterials: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'fabric', 'glass', 'foliage', 'emissive_rune'],
  },
  civ_copperanvil_imperial_coin_mint_foundry: {
    biomeId: 'terracotta_canyon',
    subBiome: 'amber_canyon_badlands',
    belt: 'red_mesa',
    polity: 'commonwealth_copperanvil',
    rarityTier: 3,
    civicRole: 'imperial_coin_mint_foundry',
    w: [7.45, 7.75],
    h: [8.43, 8.77],
    d: [6.47, 6.73],
    minSpans: 4,
    minDoorWidthM: 1.6,
    doorSpanX: [47, 80],
    doorSpanY: [6, 55],
    doorZRange: [90, 135],
    requiredMaterials: ['stone', 'ashlar', 'tile', 'timber', 'iron', 'forged_metal', 'brass', 'glass', 'fabric', 'sand', 'emissive_rune'],
  },
  civ_sunspire_grand_cartography_archive: {
    biomeId: 'amber_canyon_badlands',
    subBiome: 'amber_canyon_badlands',
    belt: 'red_mesa',
    polity: 'sunspire_sultanate',
    rarityTier: 3,
    civicRole: 'grand_cartography_archive',
    w: [7.25, 7.55],
    h: [9.02, 9.38],
    d: [7.06, 7.34],
    minSpans: 4,
    minDoorWidthM: 1.6,
    doorSpanX: [60, 95],
    doorSpanY: [6, 57],
    doorZRange: [94, 147],
    requiredMaterials: ['stone', 'ashlar', 'plaster', 'sand', 'tile', 'timber', 'brass', 'glass', 'glaze', 'fabric', 'foliage', 'emissive_rune'],
  },
  civ_greyharbor_harbormaster_lighthouse_office: {
    biomeId: 'coastal_saltmarsh_harbor',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'eastmere_lowlands',
    polity: 'kingdom_greyharbor_south',
    rarityTier: 2,
    civicRole: 'harbormaster_lighthouse_office',
    w: [7.25, 7.55],
    h: [9.60, 10.00],
    d: [6.47, 6.73],
    minSpans: 4,
    minDoorWidthM: 1.5,
    doorSpanX: [38, 69],
    doorSpanY: [6, 54],
    doorZRange: [88, 135],
    requiredMaterials: ['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'glass', 'fabric', 'foliage', 'emissive_rune'],
  },
});

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);

test('pack_regional_posthouses_mints_and_archives passes validateAssetPackDescriptor and links canonical belts, sub-biomes, polities, and rarity tiers', async () => {
  assert.equal(PACK_ID, 'pack_regional_posthouses_mints_and_archives');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
  assert.equal(PACK_DOMAIN, 'buildings_civic');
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

  assert.deepEqual(Object.keys(CIVIC_SERVICES_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());
  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = CIVIC_SERVICES_LINKS[id];
    assert.ok(link, `Missing CIVIC_SERVICES_LINKS entry for ${id}`);
    assert.equal(link.subBiome, spec.subBiome);
    assert.equal(link.polity, spec.polity);
    assert.equal(link.belt, spec.belt);
    assert.equal(link.rarityTier, spec.rarityTier);
    assert.ok(Number.isInteger(link.rarityTier) && link.rarityTier >= 2 && link.rarityTier <= 3);
    assert.equal(link.civicRole, spec.civicRole);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(link.footprintMeters && Number.isFinite(link.footprintMeters.widthM) && Number.isFinite(link.footprintMeters.depthM) && Number.isFinite(link.footprintMeters.heightM));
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
    assert.ok(Number.isInteger(inst.rarityTier) && inst.rarityTier >= 2 && inst.rarityTier <= 3);
  }
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 civic service landmarks pass grounding, rawPruned=0 at LOD0/LOD1, <=2% drift, drawCalls<=12, honest clear doorways, emissive LOD1 survival, ao>=0.25, zero static fluids, and walkable SurfaceSpans', () => {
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
    assert.equal(entry.atlasBeltId, spec.belt);
    assert.equal(entry.polityId, spec.polity);
    assert.equal(entry.rarityTier, spec.rarityTier);
    assert.ok(Number.isInteger(entry.rarityTier) && entry.rarityTier >= 2 && entry.rarityTier <= 3);
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.buildingMeta.forbidStaticWater, true);
    assert.ok(
      entry.buildingMeta.doorClearWidthM >= spec.minDoorWidthM,
      `${entry.id} doorClearWidthM ${entry.buildingMeta.doorClearWidthM} < ${spec.minDoorWidthM}`
    );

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

    // Verify honest unobstructed doorway directly inside raw voxel grid
    let blockedCells = 0;
    const [dx0, dx1] = spec.doorSpanX;
    const [dy0, dy1] = spec.doorSpanY;
    const [dz0, dz1] = spec.doorZRange;
    for (let z = dz0; z <= dz1; z += 1) {
      for (let y = dy0; y <= dy1; y += 1) {
        for (let x = dx0; x <= dx1; x += 1) {
          if (capturedGrid.isSolid(x, y, z)) blockedCells += 1;
        }
      }
    }
    assert.equal(blockedCells, 0, `${entry.id} doorway blocked by ${blockedCells} solid cells`);
    const measuredDoorM = +((dx1 - dx0 + 1) * 0.05).toFixed(4);
    assert.ok(measuredDoorM >= spec.minDoorWidthM, `${entry.id} raw doorway width ${measuredDoorM}m < ${spec.minDoorWidthM}m`);
    assert.equal(entry.buildingMeta.doorClearWidthM, measuredDoorM, `${entry.id} doorClearWidthM must match raw grid`);

    const lod1DownsamplePrune = capturedGrid.downsample(2).pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(lod1DownsamplePrune.pruned, 0, `${entry.id} LOD1 downsample pruned ${lod1DownsamplePrune.pruned} voxels`);

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 12, `${entry.id} drawCalls ${buffers.length} exceeds <= 12`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 40000, `${entry.id} should be richly sculpted (got ${handle.stats.vertexCount})`);
    assert.ok(handle.stats.distinctColorCount >= 40, `${entry.id} should have rich material shading`);
    assert.ok(handle.stats.aoModulatedVertexRatio >= 0.25, `${entry.id} AO ratio ${handle.stats.aoModulatedVertexRatio} < 0.25`);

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
    const lod1Keys = new Set(lod1.object3D.buffers.map((b) => b.materialKey));
    assert.ok(lod1Keys.has('emissive_rune'), `${entry.id} LOD1 must preserve glowing emissive_rune accents`);
    const l1W = lod1.bounds.max.x - lod1.bounds.min.x;
    const l1H = lod1.bounds.max.y - lod1.bounds.min.y;
    const l1D = lod1.bounds.max.z - lod1.bounds.min.z;
    assert.ok(Math.abs(l1W - declW) / declW <= 0.02, `${entry.id} LOD1 width drift too large (${l1W} vs ${declW})`);
    assert.ok(Math.abs(l1H - declH) / declH <= 0.02, `${entry.id} LOD1 height drift too large (${l1H} vs ${declH})`);
    assert.ok(Math.abs(l1D - declD) / declD <= 0.02, `${entry.id} LOD1 depth drift too large (${l1D} vs ${declD})`);
    assert.ok(Math.abs(l1W - width) / width <= 0.02, `${entry.id} LOD0->LOD1 width drift > 2% (${l1W} vs ${width})`);
    assert.ok(Math.abs(l1H - height) / height <= 0.02, `${entry.id} LOD0->LOD1 height drift > 2% (${l1H} vs ${height})`);
    assert.ok(Math.abs(l1D - depth) / depth <= 0.02, `${entry.id} LOD0->LOD1 depth drift > 2% (${l1D} vs ${depth})`);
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
