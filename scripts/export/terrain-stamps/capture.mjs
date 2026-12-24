import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { loadAssetCatalog } from '../../engineering/lib/asset-catalog.mjs';
import { packSources } from '../../../src/core/asset_runtime/PackSources.js';

const repoRoot = new URL('../../../', import.meta.url);
export const sourcePackId = 'pack_c1_biomes_surface_wonders';

// Each boundary is the first statement of the authored subject phase. The
// bed is captured before subject writes can replace its surface materials.
const profiles = new Map([
  ['c5_bio_rutted_cobble_verge_milestone', {
    boundary: '// 2. Tall chamfered roadside milestone pillar seated in a mossy cobble collar',
    axisXZ: [0, 1],
  }],
  ['c5_bio_mossy_flagstone_terrace_steps', {
    boundary: '// 2. Five staggered ashlar flagstone flights with moss-inlaid joints',
    axisXZ: [0, -1],
  }],
  ['c5_bio_dry_stone_lichen_field_wall', {
    boundary: '// 2. Curved dry-laid limestone pasture wall with battered taper & authentic gap breach',
    axisXZ: [1, 0],
  }],
]);

export const terrainStampIds = Object.freeze([...profiles.keys()]);

function snapshot(grid) {
  return {
    dimX: grid.dimX,
    dimY: grid.dimY,
    dimZ: grid.dimZ,
    voxelSizeMeters: grid.voxelSizeMeters,
    materialKeys: [...grid.materialKeys],
    cells: new Uint32Array(grid.cells),
  };
}

function inspectBuild(assetId, build, context = {}) {
  const grids = new Set();
  const handle = build({
    ...context,
    lodLevel: 0,
    inspectGrid(grid, part = 'root') {
      if (part !== 'root') throw new Error(`${assetId}: multipart terrain source requires a surveyed split`);
      grids.add(grid);
    },
  });
  try {
    if (handle.assetId !== assetId || grids.size !== 1 ||
        handle.object3D?.pivotOrigin !== 'feet_bottom_center') {
      throw new Error(`${assetId}: expected one active root grid with a feet-bottom pivot`);
    }
    return {
      grid: snapshot([...grids][0]),
      bounds: structuredClone(handle.bounds),
      sockets: structuredClone(handle.interactionSockets ?? []),
      atomicSpec: structuredClone(handle.atomicSpec ?? null),
    };
  } finally {
    handle.dispose();
  }
}

/** Capture a surveyed source and prove that its final grid is the active catalog grid. */
export async function captureTerrainGeometry(assetId) {
  const profile = profiles.get(assetId);
  if (!profile) throw new Error(`No surveyed terrain stamp source for ${assetId}`);

  const packRecords = packSources().filter((record) => record.packId === sourcePackId);
  const { descriptors } = await loadAssetCatalog(packRecords);
  const entry = descriptors[0]?.entries.find(({ id }) => id === assetId);
  if (!entry || entry.category !== 'biome_wonder' || typeof entry.buildVisual !== 'function' ||
      entry.styleVariants || entry.variantB || entry.hasDualVariant) {
    throw new Error(`${assetId}: expected an active single-version biome wonder`);
  }

  const sourceModule = `src/content/packs/biomes/standalone/w7_wonder_${assetId}.js`;
  const sourceUrl = new URL(sourceModule, repoRoot);
  const source = await readFile(sourceUrl, 'utf8');
  const boundary = `  ${profile.boundary}\n`;
  if (source.split(boundary).length !== 2) {
    throw new Error(`${assetId}: authored terrain/subject boundary changed`);
  }

  // Probe a read-only copy. The live pack keeps its ordinary build path and
  // the probe's final bytes must match it before exporting either layer.
  const instrumented = source.replace(boundary, `  ctx.inspectTerrainBed(g);\n${boundary}`)
    .replace(/^(\s*import .* from )(['"])(\.\.?\/[^'"]+)\2/gm,
      (_match, clause, _quote, relative) => `${clause}${JSON.stringify(new URL(relative, sourceUrl).href)}`);
  const mod = await import(`data:text/javascript;base64,${Buffer.from(instrumented).toString('base64')}`);
  if (mod.entryId !== assetId || typeof mod.buildVisual !== 'function') {
    throw new Error(`${assetId}: surveyed module no longer exposes the exact source entry`);
  }

  let bed;
  const probed = inspectBuild(assetId, mod.buildVisual, {
    inspectTerrainBed(grid) {
      if (bed) throw new Error(`${assetId}: authored terrain/subject boundary executed twice`);
      bed = snapshot(grid);
    },
  });
  const active = inspectBuild(assetId, (ctx) => entry.buildVisual(ctx));
  if (!bed || !isDeepStrictEqual(probed, active) ||
      active.grid.voxelSizeMeters !== entry.budget?.voxelSizeMeters) {
    throw new Error(`${assetId}: probe differs from the active catalog build`);
  }

  return {
    active,
    bed,
    axisXZ: [...profile.axisXZ],
    sourceModule,
    sourceSha256: createHash('sha256').update(source).digest('hex'),
  };
}
