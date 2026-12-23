#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, isDeepStrictEqual } from 'node:util';
import { exportSingleAsset } from './export-assets.mjs';
import { buildCatalogManifestEntry, writeJsonAtomic } from './bake-catalog.mjs';
import { inspectGlb } from './lib/glb-writer.mjs';

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const selection = readJson(new URL('../../godot/data/round5_habitat.json', import.meta.url)).entries;
const registryPath = new URL('../../godot/data/full_catalog_registry.json', import.meta.url);

export function verifyHabitatAsset(row, { meta, glbPath, cvoxPath }) {
  const fail = message => { throw new Error(`${row.id}: ${message}`); };
  if (meta.entryId !== row.id || meta.packId !== row.packId || meta.category !== row.category) {
    fail('exported identity differs from palette');
  }
  if ((meta.fluidContainers?.length ?? 0) || (meta.fluidSources?.length ?? 0) ||
      (meta.hydroRotors?.length ?? 0) || (meta.clothParts?.length ?? 0) || meta.strippedStaticWaterVoxels) {
    fail('requires a dry asset with no static water, cloth or simulated fluid');
  }
  const maxVoxelSize = row.category === 'prop' ? 0.0625 : 0.05;
  if (!Number.isFinite(meta.voxelSizeMeters) || meta.voxelSizeMeters > maxVoxelSize ||
      !meta.semanticCoverage?.ok || !meta.stats.cvoxWritten || !cvoxPath) {
    fail('requires strict material coverage, CVOX and a supported voxel size');
  }
  const { valid, gltf, errors } = inspectGlb(fs.readFileSync(glbPath));
  if (!valid) fail(errors.join(', '));
  let previous = Infinity;
  for (const [index, name] of ['LOD0', 'LOD1', 'LOD2'].entries()) {
    const node = gltf.nodes.find(candidate => candidate.name === name);
    const primitives = gltf.meshes[node?.mesh]?.primitives ?? [];
    const vertices = primitives.reduce((sum, p) => sum + gltf.accessors[p.attributes.POSITION].count, 0);
    if (vertices <= 0 || vertices >= previous || vertices !== meta.lods[index]?.vertexCount) {
      fail(`${name} is missing, mismatched or does not reduce geometry`);
    }
    previous = vertices;
  }
}

export async function bakeRound5Habitat(outDir, entries = selection) {
  const registry = new Map(readJson(registryPath).entries.map(row => [row.id, row]));
  const seen = new Set();
  for (const row of entries) {
    const entry = registry.get(row.id);
    if (!entry || entry.packId !== row.packId || entry.category !== row.category || seen.has(row.id)) {
      throw new Error(`Invalid palette selection ${row.id}`);
    }
    seen.add(row.id);
  }
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-round5-habitat-'));
  try {
    const verified = [];
    for (const row of entries) {
      const result = await exportSingleAsset({ entryId: row.id, packId: row.packId }, {
        outDir: staging, strictMaterials: true, meshMode: 'atlas', maxGlbBytes: 16 * 1024 * 1024,
      });
      verifyHabitatAsset(row, result);
      verified.push(result);
    }
    const indexPath = path.join(outDir, 'catalog_manifest.json');
    const index = fs.existsSync(indexPath) ? readJson(indexPath) : { schemaVersion: 1, bundle: 'custom_ids', entries: {} };
    if (!index.entries || typeof index.entries !== 'object' || Array.isArray(index.entries)) {
      throw new Error('Cannot merge malformed catalog index');
    }
    fs.mkdirSync(outDir, { recursive: true });
    let writes = 0;
    for (const { meta, glbPath, cvoxPath, metaPath } of verified) {
      for (const file of [glbPath, cvoxPath, metaPath]) {
        const data = fs.readFileSync(file);
        const dest = path.join(outDir, path.basename(file));
        if (fs.existsSync(dest) && fs.readFileSync(dest).equals(data)) continue;
        const temporary = `${dest}.tmp.${process.pid}`;
        fs.writeFileSync(temporary, data);
        fs.renameSync(temporary, dest);
        writes++;
      }
      index.entries[meta.entryId] = buildCatalogManifestEntry(meta, 'res://assets/catalog', outDir);
    }
    index.totalAssets = Object.keys(index.entries).length;
    if (!fs.existsSync(indexPath) || !isDeepStrictEqual(readJson(indexPath), index)) {
      index.generatedAt = new Date().toISOString();
      writeJsonAtomic(indexPath, index);
    }
    return { selected: verified.length, writes, catalogEntries: index.totalAssets };
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string' }, ids: { type: 'boolean' } } });
  if (values.ids) console.log(selection.map(row => row.id).join(','));
  else if (values.out) console.log(JSON.stringify(await bakeRound5Habitat(values.out)));
  else throw new Error('Use --ids or --out <Godot catalog directory>');
}
