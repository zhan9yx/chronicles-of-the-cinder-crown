#!/usr/bin/env node
// From the repository root run node scripts/export/bake-round4-habitat.mjs.
// This is an incremental, local-only bake of existing assets, independent of
// the urban rich-world list. No pack or historical catalog entry is removed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import { exportSingleAsset } from './export-assets.mjs';
import { buildCatalogManifestEntry, writeJsonAtomic } from './bake-catalog.mjs';
import { inspectGlb } from './lib/glb-writer.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const catalog = path.join(root, 'godot/assets/catalog');
const habitatFile = path.join(root, 'godot/data/round4_habitat.json');
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const meadow = 'wildflower_meadow', wood = 'whispering_forest', hill = 'highland_steppe';
const snow = 'alpine_snowpeak', marsh = 'marsh_fen', coast = 'coastal_bay';
const canyon = 'terracotta_canyon', basalt = 'basalt_gorge';

// The biome here controls placement. It is intentionally independent of the
// pack's provenance tag (e.g. a woodland flower can grow at a meadow edge).
const selections = [
  ['c10_bir_marigold_dandelion_tuft', 'flower', 0.46, [meadow, hill]],
  ['c10_bir_mottled_saxifrage_rosette', 'flower', 0.65, [meadow, wood, hill, snow]],
  ['c10_bir_fiddlehead_plume_fern', 'ground', 0.70, [meadow, wood, marsh]],
  ['c10_bir_leaf_litter_seedpod_mat', 'ground', 0.70, [wood, hill]],
  ['c10_bir_forest_floor_moss_boulder', 'rock', 0.82, [meadow, wood, hill, marsh, coast]],
  ['c10_bir_fungi_rotting_wood_stump', 'ground', 0.61, [wood, marsh]],
  ['c10_bir_ivy_wrapped_tree_stump', 'ground', 0.65, [wood, meadow]],
  ['c10_bir_purple_elderberry_thicket', 'shrub', 0.86, [meadow, wood, hill]],
  ['c10_bir_red_twig_dogwood_shrub', 'shrub', 0.73, [wood, hill, marsh]],
  ['c10_bir_woodshade_honeysuckle_bush', 'shrub', 0.80, [meadow, wood, coast]],
  ['c10_bir_viburnum_white_bloom_shrub', 'shrub', 0.81, [meadow, wood, coast, hill], 'hedge'],
  ['c9_har_snowline_rockcandy_apple', 'tree', 1, [meadow, wood, hill, snow], 'orchard'],
  ['c10_bir_mossy_old_beech_tree', 'tree', 1.36, [wood, meadow, hill]],
  ['c1_flora_autumn_crimson_maple_tree', 'tree', 1.04, [wood, hill]],
  ['c8_lnd_lightning_hollow_camphor', 'tree', 1, [wood, meadow], 'landmark'],
  ['c1_biome_highland_heather_tor_moor', 'rock', 0.94, [hill, meadow]],
  ['c8_lnd_moss_stone_colossus', 'rock', 0.96, [wood, hill]],
  ['c8_lnd_vine_hermit_grotto', 'rock', 1, [wood, marsh]],
  ['c10_alp_hoarfrost_jade_white_pine', 'tree', 1.18, [snow]],
  ['c10_alp_wind_twisted_ermans_birch', 'tree', 0.92, [snow]],
  ['c10_alp_windbent_slant_larch', 'tree', 1.08, [snow]],
  ['c10_alp_hardy_thorn_scrub', 'shrub', 0.68, [snow]],
  ['c10_alp_snow_redberry_shrub', 'shrub', 0.84, [snow]],
  ['c10_alp_icicle_draped_pillar', 'rock', 0.92, [snow]],
  ['c10_cst_mangrove_stilted_grove', 'tree', 0.93, [marsh, coast]],
  ['c10_cst_windbent_coastal_palm', 'tree', 1.16, [coast]],
  ['c10_dsv_layered_sandstone_hoodoo', 'rock', 0.93, [canyon]],
  ['c10_dsv_weathered_sandstone_butte', 'rock', 1.06, [canyon]],
  ['c10_dsv_ash_charred_snag_trunk', 'tree', 1, [basalt]],
  ['c10_dsv_basalt_hex_column_cluster', 'rock', 1.05, [basalt]],
  ['c8_lnd_obsidian_scree_slope', 'rock', 0.98, [basalt]],
];

// Measure visible geometry, not the authored grid envelope. All selected
// single-grid meshes are axis-aligned direct children of the GLB root.
export function measureHabitat(meta, bytes) {
  const fail = why => { throw new Error(`${meta.entryId}: ${why}`); };
  if (!meta.semanticCoverage?.ok || meta.voxelSizeMeters > 0.05 ||
      meta.strippedStaticWaterVoxels || meta.fluidContainers.length || meta.fluidSources.length) {
    fail('requires a dry, strictly mapped asset at 0.05 m or finer');
  }
  const { valid, gltf, errors } = inspectGlb(bytes);
  if (!valid) fail(errors.join(', '));
  if (gltf.nodes.some(n => n.matrix || n.translation || n.rotation || n.scale)) fail('transformed grid');
  const levels = [0, 1, 2].map(i => {
    const node = gltf.nodes.find(n => n.name === `LOD${i}`);
    const primitives = gltf.meshes[node?.mesh]?.primitives;
    if (!primitives?.length) fail(`missing LOD${i}`);
    return primitives.map(p => gltf.accessors[p.attributes.POSITION]);
  });
  const lodVertices = levels.map(parts => parts.reduce((n, p) => n + p.count, 0));
  if (lodVertices.some((count, i) => count !== meta.lods[i].vertexCount || count <= 0 ||
      (i > 0 && count >= lodVertices[i - 1]))) fail('invalid LOD vertex counts');
  const round = value => Math.round(value * 1e4) / 1e4;
  const min = [0, 1, 2].map(i => Math.min(...levels[0].map(a => a.min[i])));
  const boundsM = min.map((lo, i) => round(Math.max(...levels[0].map(a => a.max[i])) - lo));
  if (!boundsM.every(n => Number.isFinite(n) && n > 0)) fail('invalid AABB');
  return { boundsM, minY: round(min[1]), lodVertices };
}

function placement(role, use) {
  if (use === 'orchard' || use === 'hedge') return { cultivation: use };
  return role === 'tree' && use !== 'landmark' ? { habitat: 'canopy' } : {};
}

export async function bakeHabitat({ outDir = catalog, manifestPath = habitatFile, selection = selections } = {}) {
  const registry = readJson(path.join(root, 'godot/data/full_catalog_registry.json'));
  const byId = new Map(registry.entries.map(row => [row.id, row]));
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-habitat-'));
  const entries = [], receipts = [];
  try {
    for (const [id, role, scale, biomes, use] of selection) {
      const source = byId.get(id);
      if (!['biome_wonder', 'flora'].includes(source?.category) || source.hasFluidContainers ||
          source.hasClothParts || entries.some(row => row.id === id)) throw new Error(`Invalid selection ${id}`);
      const { meta, glbPath } = await exportSingleAsset({ entryId: id, packId: source.packId }, {
        outDir: staging, strictMaterials: true, meshMode: 'atlas', maxGlbBytes: 16 * 1024 * 1024,
      });
      if (meta.entryId !== id || meta.category !== source.category || !meta.stats.cvoxWritten) {
        throw new Error(`Unexpected export for ${id}`);
      }
      const measured = measureHabitat(meta, fs.readFileSync(glbPath));
      entries.push({ id, category: meta.category, role, biomes, scale, ...measured, ...placement(role, use) });
      receipts.push(meta);
    }
    const indexPath = path.join(outDir, 'catalog_manifest.json');
    const index = fs.existsSync(indexPath) ? readJson(indexPath) : {
      schemaVersion: 1, bundle: 'custom_ids', entries: {},
    };
    if (!index.entries || typeof index.entries !== 'object' || Array.isArray(index.entries)) {
      throw new Error('Cannot merge malformed catalog index');
    }
    fs.mkdirSync(outDir, { recursive: true });
    let written = 0;
    for (const meta of receipts) {
      const id = meta.entryId;
      const paths = ['glb', 'cvox', 'meta.json'].map(ext => `${id}.${ext}`);
      const changed = paths.filter(file => !fs.existsSync(path.join(outDir, file)) ||
        digest(path.join(staging, file)) !== digest(path.join(outDir, file)));
      // Keep existing seed-world installs intact if this strict bake proves
      // identical GLB/CVOX bytes and all runtime fields in the old sidecar.
      const previousPath = path.join(outDir, paths[2]);
      if (index.entries[id] && changed.length === 1 && changed[0] === paths[2] && fs.existsSync(previousPath)) {
        const old = readJson(previousPath);
        const runtimeFields = Object.keys(meta).filter(key => ![
          'sidecarRevision', 'sourceDigest', 'bundleHash', 'semanticCoverage',
          'glbSha256', 'cvoxSha256', 'packSourceDigest',
        ].includes(key));
        if (!old.semanticCoverage && runtimeFields.every(key => isDeepStrictEqual(old[key], meta[key]))) continue;
      }
      for (const file of changed) {
        const dest = path.join(outDir, file);
        const tmp = `${dest}.tmp.${process.pid}`;
        fs.copyFileSync(path.join(staging, file), tmp);
        fs.renameSync(tmp, dest);
      }
      if (changed.length) written++;
      index.entries[id] = buildCatalogManifestEntry(meta, 'res://assets/catalog', outDir);
    }
    index.totalAssets = Object.keys(index.entries).length;
    if (!fs.existsSync(indexPath) || JSON.stringify(readJson(indexPath)) !== JSON.stringify(index)) {
      index.generatedAt = new Date().toISOString();
      writeJsonAtomic(indexPath, index);
    }
    const manifest = { schemaVersion: 1, entries };
    if (!fs.existsSync(manifestPath) || JSON.stringify(readJson(manifestPath)) !== JSON.stringify(manifest)) {
      writeJsonAtomic(manifestPath, manifest);
    }
    return { selected: entries.length, written, totalAssets: index.totalAssets };
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await bakeHabitat()));
}
