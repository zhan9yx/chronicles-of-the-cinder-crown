import fs from 'node:fs';
import { inspectGlb } from '../lib/glb-writer.mjs';

const round4 = new URL('../../../godot/data/round4_habitat.json', import.meta.url);
const round5 = new URL('../../../godot/data/round5_habitat.json', import.meta.url);
const worldPool = new URL('../../../godot/data/world_asset_pool_v1.json', import.meta.url);
const readEntries = filename => JSON.parse(fs.readFileSync(filename, 'utf8')).entries;

export function loadHabitatProfiles() {
  const profiles = new Map(readEntries(round4).map(row => [row.id, { round: 4, ...row }]));
  for (const row of readEntries(round5)) {
    profiles.set(row.id, { ...row, round: profiles.has(row.id) ? 4 : 5 });
  }
  // Dynamic vegetation is instanced by distance. The generic single-mesh
  // size fallback would draw LOD0 even on Low, despite three sidecar rows.
  for (const row of readEntries(worldPool)) {
    if (profiles.has(row.assetId) || row.reviewStatus !== 'reviewed' ||
        !['flora', 'biome_wonder'].includes(row.category) ||
        !['embedded_landmark', 'ecology_cluster'].includes(row.world.integration.mode)) continue;
    profiles.set(row.assetId, { id: row.assetId, category: row.category, round: 6 });
  }
  return profiles;
}

function strictLodBounds(label, meta, bytes) {
  const { valid, gltf, errors } = inspectGlb(bytes);
  if (!valid) throw new Error(`${label}: ${errors.join(', ')}`);
  let previous = Infinity;
  const levels = [0, 1, 2].map(index => {
    const name = `LOD${index}`;
    const node = gltf.nodes.find(candidate => candidate.name === name);
    const parts = (gltf.meshes[node?.mesh]?.primitives ?? [])
      .map(part => gltf.accessors[part.attributes.POSITION]);
    const vertices = parts.reduce((sum, part) => sum + part.count, 0);
    if (vertices <= 0 || vertices >= previous || vertices !== meta.lods[index]?.vertexCount) {
      throw new Error(`${label}: ${name} is missing, mismatched or does not reduce geometry`);
    }
    previous = vertices;
    return parts;
  });
  return { levels, nodes: gltf.nodes };
}

export function measureHabitat(meta, bytes) {
  const fail = why => { throw new Error(`${meta.entryId}: ${why}`); };
  if (!meta.semanticCoverage?.ok || !Number.isFinite(meta.voxelSizeMeters) ||
      meta.voxelSizeMeters > 0.05 || meta.strippedStaticWaterVoxels ||
      meta.fluidContainers?.length || meta.fluidSources?.length) {
    fail('requires a dry, strictly mapped asset at 0.05 m or finer');
  }
  const { levels, nodes } = strictLodBounds(meta.entryId, meta, bytes);
  if (nodes.some(n => n.matrix || n.translation || n.rotation || n.scale)) fail('transformed grid');
  const lodVertices = levels.map(parts => parts.reduce((sum, part) => sum + part.count, 0));
  const round = value => Math.round(value * 1e4) / 1e4;
  const min = [0, 1, 2].map(i => Math.min(...levels[0].map(a => a.min[i])));
  const boundsM = min.map((lo, i) => round(Math.max(...levels[0].map(a => a.max[i])) - lo));
  if (!boundsM.every(n => Number.isFinite(n) && n > 0)) fail('invalid AABB');
  return { boundsM, minY: round(min[1]), lodVertices };
}

function hasOnlyVerifiedDryFluidPorts(meta) {
  const containers = meta.fluidContainers ?? [];
  const sources = meta.fluidSources ?? [];
  const dryContainersOk = containers.every(
    c => c && c.closedShell === true && (c.initialMass ?? 0) === 0 &&
      (c.initialVolumeLiters ?? 0) === 0 && c.sourceSchema === 'native_fluidContainers',
  );
  const drySourcesOk = sources.every(
    s => s && s.sourceSchema === 'native_fluidSources',
  );
  return dryContainersOk && drySourcesOk;
}

export function verifyHabitatAsset(row, { meta, glbPath, cvoxPath }) {
  const fail = message => { throw new Error(`${row.id}: ${message}`); };
  if (meta.entryId !== row.id || (row.packId && meta.packId !== row.packId) || meta.category !== row.category) {
    fail('exported identity differs from palette');
  }
  const hasFluidMeta = Boolean(meta.fluidContainers?.length || meta.fluidSources?.length);
  const dryPortsAllowed = row.round === 6 && !meta.strippedStaticWaterVoxels && hasOnlyVerifiedDryFluidPorts(meta);
  const kineticLandmarkAllowed = row.round === 6 && row.category === 'biome_wonder' && !meta.strippedStaticWaterVoxels;
  const hydroRotorsAllowed = kineticLandmarkAllowed && (meta.hydroRotors ?? []).every(r => r && r.sourceSchema === 'native_hydroRotors');
  if ((hasFluidMeta && !dryPortsAllowed) || (meta.hydroRotors?.length && !hydroRotorsAllowed) ||
      (meta.clothParts?.length && !kineticLandmarkAllowed) || meta.strippedStaticWaterVoxels) {
    fail('requires a dry asset with no static water, cloth or simulated fluid');
  }
  const maxVoxelSize = row.category === 'prop' || (row.round === 6 && row.category === 'flora') ? 0.0625 : 0.05;
  if (!Number.isFinite(meta.voxelSizeMeters) || meta.voxelSizeMeters > maxVoxelSize ||
      !meta.semanticCoverage?.ok || !meta.stats.cvoxWritten || !cvoxPath) {
    fail('requires strict material coverage, CVOX and a supported voxel size');
  }
  const bytes = fs.readFileSync(glbPath);
  if (row.round === 4) return measureHabitat(meta, bytes);
  strictLodBounds(row.id, meta, bytes);
}
