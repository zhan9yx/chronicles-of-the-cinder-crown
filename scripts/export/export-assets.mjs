#!/usr/bin/env node
/**
 * Engine-neutral offline asset exporter CLI and library.
 * Exports voxel assets from src/content/packs/** into:
 *   - <id>.cvox (binary RLE voxel container with semantic material IDs & CRC32)
 *   - <id>.glb  (zero-Three.js glTF 2.0 binary with baked AO vertex colors, bones & sockets)
 *   - <id>.meta.json (neutral metadata, semantic materials, skeleton, fluid containers & BFS audit)
 *
 * CLI usage:
 *   node scripts/export/export-assets.mjs --spike --out <dir>
 *   node scripts/export/export-assets.mjs --id <entryId> --pack <packId> --out <dir>
 *   node scripts/export/export-assets.mjs --check-three-shim
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { registerThreeShim, scanThreeImports } from './lib/three-shim-loader.mjs';
import {
  classifyFluidPlaceholder,
  loadSemanticMaterialTable,
  resolveSemanticMaterial,
} from './lib/semantic-materials.mjs';
import { encodeCvox } from './lib/voxel-pack-format.mjs';
import { validateGlbHeader, writeGlb } from './lib/glb-writer.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_MAX_GLB_BYTES = 5 * 1024 * 1024;

export const SPIKE_ASSETS = Object.freeze([
  Object.freeze({
    entryId: 'c9_blp_fountain_atrium_courtyard',
    packId: 'pack_c9_world_event_and_estate_blueprints',
    modulePath: 'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_fountain_atrium_courtyard.js',
    nameZh: '喷泉中庭院落',
    category: 'settlement_layout',
  }),
  Object.freeze({
    entryId: 'cfam_wolf_grey_pack',
    packId: 'pack_fauna_creature_families_core',
    modulePath: 'src/content/packs/fauna/creature_families_core/fam_wolf_pack.js',
    nameZh: '林缘灰狼',
    category: 'fauna',
  }),
  Object.freeze({
    entryId: 'c4_ca_furn_basalt_quenching_oil_trough',
    packId: 'pack_c4_culture_copperanvil_deepforge_railworks',
    modulePath: 'src/content/packs/cultures/copperanvil_deepforge_railworks/wt_02_basalt_quenching_trough.js',
    nameZh: '玄武岩黄铜箍淬火油槽架',
    category: 'furnishing',
  }),
]);

function sha256File(absPath) {
  const buf = fs.readFileSync(absPath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function computeOccupiedBounds(grid) {
  let minX = grid.dimX;
  let minY = grid.dimY;
  let minZ = grid.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  let solidCount = 0;
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yBase = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const rowBase = yBase + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[rowBase + x] === 0) continue;
        solidCount += 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  if (solidCount === 0) {
    return { minX: 0, minY: 0, minZ: 0, maxX: 0, maxY: 0, maxZ: 0, solidCount: 0 };
  }
  return { minX, minY, minZ, maxX, maxY, maxZ, solidCount };
}

/**
 * Strips static baked fluid placeholder voxels from a VoxelCraftGrid in place
 * before meshing, returning the count of stripped voxels.
 */
function stripFluidPlaceholdersFromGrid(grid, semTable) {
  const matKeys = Array.isArray(grid.materialKeys) ? grid.materialKeys : ['matte_voxel'];
  const fluidMatIds = new Set();
  for (let i = 0; i < matKeys.length; i += 1) {
    const cls = classifyFluidPlaceholder(matKeys[i], null, semTable);
    if (cls.isFluidPlaceholder) {
      fluidMatIds.add(i + 1);
    }
  }
  if (fluidMatIds.size === 0) return 0;

  let stripped = 0;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    if (fluidMatIds.has(matId)) {
      cells[i] = 0;
      stripped += 1;
    }
  }
  return stripped;
}

/**
 * Merges one or more captured VoxelCraftGrid instances (e.g. from multi-bone rigs)
 * into a single unified grid for `.cvox` serialization and semantic material stats.
 */
function mergeCapturedGrids(captured) {
  if (captured.length === 0) {
    throw new Error('No VoxelCraftGrid captured via ctx.inspectGrid');
  }
  if (captured.length === 1) {
    const { grid } = captured[0];
    return {
      dimX: grid.dimX,
      dimY: grid.dimY,
      dimZ: grid.dimZ,
      voxelSizeMeters: grid.voxelSizeMeters,
      materialKeys: [...grid.materialKeys],
      packedCells: new Uint32Array(grid.cells),
      originOffset: [0, 0, 0],
    };
  }

  const voxelSizeMeters = captured[0].grid.voxelSizeMeters;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const item of captured) {
    const { grid, offset } = item;
    const ox = Math.round(offset?.[0] ?? 0);
    const oy = Math.round(offset?.[1] ?? 0);
    const oz = Math.round(offset?.[2] ?? 0);
    const occ = computeOccupiedBounds(grid);
    if (occ.solidCount === 0) continue;
    if (occ.minX + ox < minX) minX = occ.minX + ox;
    if (occ.minY + oy < minY) minY = occ.minY + oy;
    if (occ.minZ + oz < minZ) minZ = occ.minZ + oz;
    if (occ.maxX + ox > maxX) maxX = occ.maxX + ox;
    if (occ.maxY + oy > maxY) maxY = occ.maxY + oy;
    if (occ.maxZ + oz > maxZ) maxZ = occ.maxZ + oz;
  }

  if (!Number.isFinite(minX)) {
    return {
      dimX: 1,
      dimY: 1,
      dimZ: 1,
      voxelSizeMeters,
      materialKeys: ['matte_voxel'],
      packedCells: new Uint32Array(1),
      originOffset: [0, 0, 0],
    };
  }

  const dimX = maxX - minX + 1;
  const dimY = maxY - minY + 1;
  const dimZ = maxZ - minZ + 1;
  const packedCells = new Uint32Array(dimX * dimY * dimZ);
  const strideY = dimX * dimZ;

  const mergedMatKeys = [];
  const matIdMap = new Map();
  const resolveMergedMatId = (key) => {
    if (matIdMap.has(key)) return matIdMap.get(key);
    mergedMatKeys.push(key);
    const id = mergedMatKeys.length;
    matIdMap.set(key, id);
    return id;
  };

  for (const item of captured) {
    const { grid, offset } = item;
    const ox = Math.round(offset?.[0] ?? 0) - minX;
    const oy = Math.round(offset?.[1] ?? 0) - minY;
    const oz = Math.round(offset?.[2] ?? 0) - minZ;
    const gStrideY = grid.dimX * grid.dimZ;

    for (let y = 0; y < grid.dimY; y += 1) {
      const yBase = y * gStrideY;
      for (let z = 0; z < grid.dimZ; z += 1) {
        const rowBase = yBase + z * grid.dimX;
        for (let x = 0; x < grid.dimX; x += 1) {
          const val = grid.cells[rowBase + x];
          if (val === 0) continue;
          const localMatId = (val >>> 24) & 0xff;
          const rgb = val & 0x00ffffff;
          const matKey = grid.materialKeys[localMatId - 1] ?? 'matte_voxel';
          const mergedMatId = resolveMergedMatId(matKey);
          const tx = x + ox;
          const ty = y + oy;
          const tz = z + oz;
          if (tx >= 0 && tx < dimX && ty >= 0 && ty < dimY && tz >= 0 && tz < dimZ) {
            packedCells[ty * strideY + tz * dimX + tx] = (((mergedMatId & 0xff) << 24) | rgb) >>> 0;
          }
        }
      }
    }
  }

  return {
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters,
    materialKeys: mergedMatKeys.length > 0 ? mergedMatKeys : ['matte_voxel'],
    packedCells,
    originOffset: [minX, minY, minZ],
  };
}

function inferFluidKind(kindStr, tint) {
  const s = String(kindStr || '').toLowerCase();
  if (s.includes('oil') || s.includes('tar') || s.includes('quench')) return 'oil';
  if (s.includes('magma') || s.includes('lava') || s.includes('molten')) return 'magma';
  if (typeof tint === 'number') {
    const r = (tint >>> 16) & 0xff;
    const g = (tint >>> 8) & 0xff;
    const b = tint & 0xff;
    if (r < 70 && g < 60 && b < 50) return 'oil';
    if (r > 200 && g < 120 && b < 60) return 'magma';
  }
  return 'water';
}

function outlineFromRectCenter(cx, cz, sx, sz) {
  const hx = sx * 0.5;
  const hz = sz * 0.5;
  return [
    [+(cx - hx).toFixed(4), +(cz - hz).toFixed(4)],
    [+(cx + hx).toFixed(4), +(cz - hz).toFixed(4)],
    [+(cx + hx).toFixed(4), +(cz + hz).toFixed(4)],
    [+(cx - hx).toFixed(4), +(cz + hz).toFixed(4)],
  ];
}

/**
 * Extracts neutral `fluidContainers`, `fluidSources`, and `hydroRotors` from
 * legacy `waterLayout` v2, `spec.waterBasin`, `interiorMeta.waterCavities`,
 * and `waterFeatures`. All containers initialize with `initialVolumeLiters: 0`.
 */
function extractFluidDescriptors(handle, mod) {
  const fluidContainers = [];
  const fluidSources = [];
  const hydroRotors = [];

  const waterLayout = handle.waterLayout || mod.waterLayout || null;
  if (waterLayout && Array.isArray(waterLayout.pools)) {
    for (const pool of waterLayout.pools) {
      fluidContainers.push({
        id: pool.id || `pool_${fluidContainers.length}`,
        fluidKind: inferFluidKind(pool.fluidKind || pool.kind || pool.id, pool.tint),
        initialVolumeLiters: 0,
        legacySuggestedLevelY: pool.levelY ?? null,
        bottomY: pool.bottomY ?? null,
        rimY: pool.rimY ?? null,
        outlineXZ: Array.isArray(pool.outlineXZ) ? pool.outlineXZ.map((pt) => [...pt]) : null,
        waveM: pool.waveM ?? null,
        sourceSchema: 'waterLayout_v2',
      });
    }
    if (Array.isArray(waterLayout.flows)) {
      for (const flow of waterLayout.flows) {
        fluidSources.push({
          id: flow.id || `flow_${fluidSources.length}`,
          kind: flow.kind || 'cascade',
          fluidKind: inferFluidKind(flow.fluidKind || flow.id, null),
          position: Array.isArray(flow.source) ? [...flow.source] : null,
          receiver: flow.receiver ?? null,
          landingXZ: Array.isArray(flow.landingXZ) ? [...flow.landingXZ] : null,
          widthM: flow.widthM ?? null,
          sourceSchema: 'waterLayout_v2',
        });
      }
    }
  }

  const cavities = handle.interiorMeta?.waterCavities || mod.interiorMeta?.waterCavities || null;
  if (Array.isArray(cavities) && cavities.length > 0 && fluidContainers.length === 0) {
    for (const cav of cavities) {
      fluidContainers.push({
        id: cav.id || `cavity_${fluidContainers.length}`,
        fluidKind: inferFluidKind(cav.kind || cav.id, null),
        initialVolumeLiters: 0,
        legacySuggestedLevelY: cav.surfaceYMeters ?? null,
        bottomY: cav.bedYMeters ?? null,
        rimY: cav.rimYMeters ?? null,
        freeboardMeters: cav.freeboardMeters ?? null,
        outlet: Array.isArray(cav.outlet) ? [...cav.outlet] : null,
        boundsVoxels: cav.boundsVoxels ? { ...cav.boundsVoxels } : null,
        sourceSchema: 'waterCavities',
      });
    }
  }

  const waterBasin = handle.spec?.waterBasin || mod.spec?.waterBasin || null;
  if (waterBasin && fluidContainers.length === 0) {
    fluidContainers.push({
      id: waterBasin.id || 'water_basin',
      fluidKind: inferFluidKind(waterBasin.kind || waterBasin.id, null),
      initialVolumeLiters: 0,
      legacySuggestedLevelY: waterBasin.waterY ?? null,
      bottomY: waterBasin.floorY ?? null,
      rimY: waterBasin.rimY ?? null,
      freeboardMeters: waterBasin.freeboard ?? null,
      outlet: Array.isArray(waterBasin.outlet) ? [...waterBasin.outlet] : null,
      boundsVoxels: waterBasin.boundsVoxels ? { ...waterBasin.boundsVoxels } : null,
      sourceSchema: 'waterBasin',
    });
  }

  const waterFeatures = handle.waterFeatures || null;
  if (Array.isArray(waterFeatures) && waterFeatures.length > 0) {
    const hasContainersAlready = fluidContainers.length > 0;
    for (let i = 0; i < waterFeatures.length; i += 1) {
      const wf = waterFeatures[i];
      if (!wf) continue;
      if (wf.kind === 'surface') {
        if (!hasContainersAlready) {
          const pos = Array.isArray(wf.position) ? wf.position : [0, 0, 0];
          const sz = Array.isArray(wf.size) ? wf.size : [0.5, 0.5];
          fluidContainers.push({
            id: wf.id || `surface_basin_${fluidContainers.length}`,
            fluidKind: inferFluidKind(wf.id || wf.kind, wf.tint),
            initialVolumeLiters: 0,
            legacySuggestedLevelY: pos[1],
            bottomY: null,
            rimY: null,
            centerMeters: [...pos],
            sizeMeters: [...sz],
            outlineXZ: outlineFromRectCenter(pos[0], pos[2], sz[0], sz[1]),
            tint: wf.tint ?? null,
            sourceSchema: 'waterFeatures_surface',
          });
        }
      } else {
        fluidSources.push({
          id: wf.id || `source_${wf.kind || 'flow'}_${fluidSources.length}`,
          kind: wf.kind || 'jet',
          fluidKind: inferFluidKind(wf.id || wf.kind, wf.tint),
          position: Array.isArray(wf.position) ? [...wf.position] : null,
          rotation: Array.isArray(wf.rotation) ? [...wf.rotation] : null,
          size: Array.isArray(wf.size) ? [...wf.size] : null,
          tint: wf.tint ?? null,
          sourceSchema: 'waterFeatures',
        });
      }
    }
  }

  if (Array.isArray(handle.hydroRotors)) {
    for (const r of handle.hydroRotors) hydroRotors.push(r);
  }

  return { fluidContainers, fluidSources, hydroRotors };
}

/**
 * Pure numerical 3D 6-connected BFS watertightness flood check on a single
 * fluidContainer cavity against the captured solid voxel grid.
 *
 * Restricts vertical exploration to `y <= maxCheckY` (below the rim crest /
 * suggested water surface) so water cannot climb over the rim wall; any path
 * reaching the outer grid boundary is reported as a leak with `firstLeakVoxel`.
 */
export function auditContainerWatertightness(gridData, container, handleBounds) {
  const { dimX, dimY, dimZ, voxelSizeMeters: vs, packedCells } = gridData;
  const strideY = dimX * dimZ;
  const isSolid = (x, y, z) => packedCells[y * strideY + z * dimX + x] !== 0;

  let seedX;
  let seedY;
  let seedZ;
  let maxCheckY;
  let minCheckY = 0;

  if (container.boundsVoxels) {
    const bv = container.boundsVoxels;
    seedX = Math.round((bv.x0 + bv.x1) * 0.5);
    seedZ = Math.round((bv.z0 + bv.z1) * 0.5);
    minCheckY = Math.max(0, Math.floor(bv.y0));
    maxCheckY = Math.min(dimY - 1, Math.floor(bv.y1) - 1);
    seedY = Math.max(minCheckY, Math.min(maxCheckY, Math.round((bv.y0 + bv.y1) * 0.5)));
  } else {
    const occ = computeOccupiedBounds({ dimX, dimY, dimZ, cells: packedCells });
    const cx = (occ.minX + occ.maxX + 1) * 0.5;
    const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
    const yShift = handleBounds?.min?.y ?? 0;

    let worldCX = 0;
    let worldCZ = 0;
    if (Array.isArray(container.centerMeters)) {
      worldCX = container.centerMeters[0];
      worldCZ = container.centerMeters[2];
    } else if (Array.isArray(container.outlineXZ) && container.outlineXZ.length > 0) {
      let sx = 0;
      let sz = 0;
      for (const pt of container.outlineXZ) {
        sx += pt[0];
        sz += pt[1];
      }
      worldCX = sx / container.outlineXZ.length;
      worldCZ = sz / container.outlineXZ.length;
    }

    seedX = Math.max(1, Math.min(dimX - 2, Math.round(worldCX / vs + cx)));
    seedZ = Math.max(1, Math.min(dimZ - 2, Math.round(worldCZ / vs + cz)));

    const refY = container.rimY ?? container.legacySuggestedLevelY ?? 0;
    const refVY = Math.round((refY - yShift) / vs + occ.minY);
    const levelVY = container.legacySuggestedLevelY != null
      ? Math.round((container.legacySuggestedLevelY - yShift) / vs + occ.minY)
      : refVY;

    maxCheckY = Math.max(0, Math.min(dimY - 1, container.rimY != null ? refVY - 1 : levelVY));
    seedY = Math.max(0, Math.min(maxCheckY, levelVY));
  }

  // Locate an empty starting cell near (seedX, seedY, seedZ) inside the cavity
  let start = null;
  if (
    seedX >= 0 && seedX < dimX &&
    seedY >= 0 && seedY <= maxCheckY &&
    seedZ >= 0 && seedZ < dimZ &&
    !isSolid(seedX, seedY, seedZ)
  ) {
    start = [seedX, seedY, seedZ];
  } else {
    outerSearch: for (let r = 1; r <= 12; r += 1) {
      for (let dy = 0; dy >= -4; dy -= 1) {
        const y = seedY + dy;
        if (y < minCheckY || y > maxCheckY) continue;
        for (let dz = -r; dz <= r; dz += 1) {
          const z = seedZ + dz;
          if (z <= 0 || z >= dimZ - 1) continue;
          for (let dx = -r; dx <= r; dx += 1) {
            if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
            const x = seedX + dx;
            if (x <= 0 || x >= dimX - 1) continue;
            if (!isSolid(x, y, z)) {
              start = [x, y, z];
              break outerSearch;
            }
          }
        }
      }
    }
  }

  if (!start) {
    return {
      watertight: false,
      firstLeakVoxel: [seedX, seedY, seedZ],
      seedVoxel: null,
      cavityEmptyVoxels: 0,
      maxCheckY,
      note: 'no_empty_seed_in_cavity',
    };
  }

  const visited = new Uint8Array(dimX * dimY * dimZ);
  const queueX = [start[0]];
  const queueY = [start[1]];
  const queueZ = [start[2]];
  visited[start[1] * strideY + start[2] * dimX + start[0]] = 1;

  let head = 0;
  let firstLeakVoxel = null;
  const maxVisit = 250000;

  while (head < queueX.length && head < maxVisit) {
    const x = queueX[head];
    const y = queueY[head];
    const z = queueZ[head];
    head += 1;

    if (x === 0 || x === dimX - 1 || z === 0 || z === dimZ - 1 || y === 0) {
      firstLeakVoxel = [x, y, z];
      break;
    }

    // 6-connected neighbors restricted to y <= maxCheckY
    const neighbors = [
      [x + 1, y, z],
      [x - 1, y, z],
      [x, y, z + 1],
      [x, y, z - 1],
      [x, y - 1, z],
      [x, y + 1, z],
    ];
    for (let i = 0; i < 6; i += 1) {
      const nx = neighbors[i][0];
      const ny = neighbors[i][1];
      const nz = neighbors[i][2];
      if (nx < 0 || nx >= dimX || ny < 0 || ny > maxCheckY || nz < 0 || nz >= dimZ) continue;
      const idx = ny * strideY + nz * dimX + nx;
      if (visited[idx] !== 0) continue;
      if (packedCells[idx] !== 0) continue;
      visited[idx] = 1;
      queueX.push(nx);
      queueY.push(ny);
      queueZ.push(nz);
    }
  }

  return {
    watertight: firstLeakVoxel === null,
    firstLeakVoxel,
    seedVoxel: start,
    cavityEmptyVoxels: head,
    maxCheckY,
  };
}

/**
 * Extracts a neutral skeleton tree and glTF node hierarchy from a rigged handle.
 */
function extractSkeletonFromHandle(handle) {
  if (!handle?.joints || !handle?.object3D?.isBone) {
    return { skeleton: null, glbNodes: null };
  }

  const bones = [];
  function walkMeta(node, parentName) {
    bones.push({
      name: node.name,
      parent: parentName,
      originVoxels: Array.isArray(node.origin) ? [...node.origin] : [0, 0, 0],
      pivotLocal: [
        +(node.pivotLocal?.x ?? 0).toFixed(5),
        +(node.pivotLocal?.y ?? 0).toFixed(5),
        +(node.pivotLocal?.z ?? 0).toFixed(5),
      ],
      hasMesh: Array.isArray(node.buffers) && node.buffers.length > 0,
      children: (node.children || []).map((c) => c.name),
    });
    for (const child of node.children || []) {
      walkMeta(child, node.name);
    }
  }

  function walkGlb(node) {
    return {
      name: node.name,
      translation: [
        node.pivotLocal?.x ?? 0,
        node.pivotLocal?.y ?? 0,
        node.pivotLocal?.z ?? 0,
      ],
      rotation: node.rotation ? [node.rotation.x ?? 0, node.rotation.y ?? 0, node.rotation.z ?? 0] : null,
      buffers: Array.isArray(node.buffers) ? node.buffers : [],
      children: (node.children || []).map(walkGlb),
    };
  }

  walkMeta(handle.object3D, null);
  const glbNodes = [walkGlb(handle.object3D)];

  return {
    skeleton: {
      archetype: handle.archetype || 'unknown',
      rootBone: handle.object3D.name,
      boneCount: bones.length,
      bones,
      availableActions: Array.isArray(handle.availableActions) ? [...handle.availableActions] : [],
    },
    glbNodes,
  };
}

function summarizeSemanticMaterials(mergedGrid, semTable) {
  const countsByMatId = new Map();
  const cells = mergedGrid.packedCells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const matId = (v >>> 24) & 0xff;
    countsByMatId.set(matId, (countsByMatId.get(matId) || 0) + 1);
  }

  const out = [];
  for (const [matId, voxelCount] of countsByMatId.entries()) {
    const rawKey = mergedGrid.materialKeys[matId - 1] ?? 'unknown_solid';
    const resolved = resolveSemanticMaterial(rawKey, null, semTable);
    out.push({
      rawMaterialKey: rawKey,
      semanticId: resolved.id,
      semanticKey: resolved.key,
      unknown: resolved.unknown,
      matchedVia: resolved.matchedVia,
      voxelCount,
    });
  }
  out.sort((a, b) => b.voxelCount - a.voxelCount);
  return out;
}

/**
 * Resolves a pack/entry to a build function and metadata record.
 */
async function resolveAssetTarget({ entryId, packId, modulePath, nameZh, category }) {
  if (modulePath) {
    const absPath = path.resolve(REPO_ROOT, modulePath);
    const mod = await import(pathToFileURL(absPath).href);
    const entry = mod.ASSET_ENTRY || mod.default || mod;

    let buildFn;
    if (typeof mod.buildTimberlandGreyWolfVisual === 'function') {
      buildFn = (ctx) => mod.buildTimberlandGreyWolfVisual(ctx);
    } else if (typeof mod.build === 'function') {
      // Distinguish build(id, ctx) vs build(ctx)
      const isTwoArg = mod.build.length >= 2 || entryId === 'c9_blp_fountain_atrium_courtyard';
      buildFn = isTwoArg ? (ctx) => mod.build(entryId, ctx) : (ctx) => mod.build(ctx);
    } else if (typeof entry?.buildVisual === 'function') {
      buildFn = (ctx) => entry.buildVisual(ctx);
    } else {
      throw new Error(`Module ${modulePath} does not export a recognized build function`);
    }

    return {
      entryId,
      packId: packId || 'direct_module',
      absPath,
      mod,
      entry,
      nameZh: nameZh || mod.spec?.nameZh || entry?.name || entryId,
      category: category || mod.spec?.category || entry?.category || 'unknown',
      sockets: entry?.creatureMeta?.sockets || entry?.sockets || mod.spec?.sockets || [],
      atomicSpec: entry?.atomicSpec || mod.spec?.atomicSpec || null,
      buildFn,
    };
  }

  // Generic manifest lookup for --id <entryId> --pack <packId>
  const manifestPath = path.resolve(REPO_ROOT, 'src/content/packs/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const packRecord = manifest.packs.find((p) => p.packId === packId);
  if (!packRecord) {
    throw new Error(`Pack "${packId}" not found in src/content/packs/manifest.json`);
  }
  const absPackPath = path.resolve(REPO_ROOT, 'src/content/packs', packRecord.modulePath);
  const packMod = await import(pathToFileURL(absPackPath).href);
  const descriptor = packMod.pack || packMod.default || packMod;
  const entries = descriptor.entries || packMod.ENTRIES || [];
  const entry = entries.find((e) => e && e.id === entryId);
  if (!entry) {
    throw new Error(`Entry "${entryId}" not found in pack "${packId}"`);
  }
  if (typeof entry.buildVisual !== 'function') {
    throw new Error(`Entry "${entryId}" in pack "${packId}" does not expose buildVisual(ctx)`);
  }

  return {
    entryId,
    packId,
    absPath: absPackPath,
    mod: packMod,
    entry,
    nameZh: entry.name || entryId,
    category: entry.category || packRecord.domain || 'unknown',
    sockets: entry.creatureMeta?.sockets || entry.sockets || [],
    atomicSpec: entry.atomicSpec || null,
    buildFn: (ctx) => entry.buildVisual(ctx),
  };
}

/**
 * Exports a single asset into `<outDir>/<entryId>.{cvox,glb,meta.json}`.
 */
export async function exportSingleAsset(targetSpec, options = {}) {
  registerThreeShim();
  const semTable = loadSemanticMaterialTable();
  const stripStaticWater = options.stripStaticWater !== false;
  const maxGlbBytes = options.maxGlbBytes ?? DEFAULT_MAX_GLB_BYTES;
  const outDir = path.resolve(options.outDir || path.join(REPO_ROOT, 'godot/assets/spike'));
  fs.mkdirSync(outDir, { recursive: true });

  const resolved = await resolveAssetTarget(targetSpec);

  function buildAtLod(lodLevel) {
    const capturedGrids = [];
    let strippedStaticWaterVoxels = 0;
    const ctx = {
      lodLevel,
      inspectGrid(g, partName = 'root', offset = [0, 0, 0]) {
        if (stripStaticWater) {
          strippedStaticWaterVoxels += stripFluidPlaceholdersFromGrid(g, semTable);
        }
        capturedGrids.push({
          partName,
          offset: Array.isArray(offset) ? [...offset] : [0, 0, 0],
          grid: {
            dimX: g.dimX,
            dimY: g.dimY,
            dimZ: g.dimZ,
            voxelSizeMeters: g.voxelSizeMeters,
            materialKeys: [...g.materialKeys],
            cells: new Uint32Array(g.cells),
          },
        });
      },
    };
    const handle = resolved.buildFn(ctx);
    return { handle, capturedGrids, strippedStaticWaterVoxels };
  }

  const lod0 = buildAtLod(0);
  const mergedGrid = mergeCapturedGrids(lod0.capturedGrids);
  const semanticMaterials = summarizeSemanticMaterials(mergedGrid, semTable);

  // Encode .cvox v1 from LOD0 merged voxel field
  const cvoxBytes = encodeCvox({
    dimX: mergedGrid.dimX,
    dimY: mergedGrid.dimY,
    dimZ: mergedGrid.dimZ,
    voxelSizeMeters: mergedGrid.voxelSizeMeters,
    packedCells: mergedGrid.packedCells,
    materialKeys: mergedGrid.materialKeys,
    resolveSemantic(matKey, rgb) {
      const sem = resolveSemanticMaterial(matKey, rgb, semTable);
      let flags = 0;
      if (sem.key === 'emissive_rune') flags |= 1;
      if (sem.key === 'glass' || sem.key === 'ice') flags |= 2;
      return { id: sem.id, flags };
    },
  });

  // Extract skeleton & build GLB (auto-downgrade to LOD1 if > maxGlbBytes)
  const { skeleton: skel0, glbNodes: glbNodes0 } = extractSkeletonFromHandle(lod0.handle);
  const sockets = Array.isArray(resolved.sockets)
    ? resolved.sockets.map((s) => ({
        socketId: s.socketId || s.name,
        parentBoneId: s.parentBoneId ?? null,
        position: s.position ? [s.position.x ?? 0, s.position.y ?? 0, s.position.z ?? 0] : [0, 0, 0],
        rotation: s.rotation
          ? [s.rotation.x ?? 0, s.rotation.y ?? 0, s.rotation.z ?? 0, s.rotation.w ?? 1]
          : [0, 0, 0, 1],
        scale: s.scale ? [s.scale.x ?? 1, s.scale.y ?? 1, s.scale.z ?? 1] : [1, 1, 1],
      }))
    : [];

  let activeHandle = lod0.handle;
  let exportedLod = 0;
  let glbBytes = writeGlb({
    name: resolved.entryId,
    buffers: glbNodes0 ? undefined : lod0.handle.object3D?.buffers || [],
    nodes: glbNodes0 || undefined,
    sockets,
  });

  const lod0GlbBytes = glbBytes.byteLength;
  let lodDowngradeReason = null;

  if (glbBytes.byteLength > maxGlbBytes) {
    const lod1 = buildAtLod(1);
    const { glbNodes: glbNodes1 } = extractSkeletonFromHandle(lod1.handle);
    const glb1 = writeGlb({
      name: resolved.entryId,
      buffers: glbNodes1 ? undefined : lod1.handle.object3D?.buffers || [],
      nodes: glbNodes1 || undefined,
      sockets,
    });
    lodDowngradeReason = `LOD0 GLB (${lod0GlbBytes} bytes) exceeded ${maxGlbBytes} bytes; exported LOD1 (${glb1.byteLength} bytes)`;
    glbBytes = glb1;
    activeHandle = lod1.handle;
    exportedLod = 1;
    console.log(`[export-assets] ${resolved.entryId}: ${lodDowngradeReason}`);
  }

  const glbValidation = validateGlbHeader(glbBytes);
  if (!glbValidation.valid) {
    throw new Error(`Generated GLB failed validation for ${resolved.entryId}: ${glbValidation.errors.join('; ')}`);
  }

  // Extract fluid containers/sources and run 3D BFS watertightness audit on LOD0 grid
  const { fluidContainers, fluidSources, hydroRotors } = extractFluidDescriptors(lod0.handle, resolved.mod);
  for (const container of fluidContainers) {
    const audit = auditContainerWatertightness(mergedGrid, container, lod0.handle.bounds);
    container.watertight = audit.watertight;
    container.firstLeakVoxel = audit.firstLeakVoxel;
    container.watertightAudit = {
      seedVoxel: audit.seedVoxel,
      cavityEmptyVoxels: audit.cavityEmptyVoxels,
      maxCheckY: audit.maxCheckY,
      ...(audit.note ? { note: audit.note } : {}),
    };
  }

  const occ = computeOccupiedBounds({
    dimX: mergedGrid.dimX,
    dimY: mergedGrid.dimY,
    dimZ: mergedGrid.dimZ,
    cells: mergedGrid.packedCells,
  });

  const meta = {
    schemaVersion: 1,
    entryId: resolved.entryId,
    packId: resolved.packId,
    nameZh: resolved.nameZh,
    category: resolved.category,
    voxelSizeMeters: mergedGrid.voxelSizeMeters,
    exportedLod,
    ...(lodDowngradeReason ? { lod0GlbBytes, lodDowngradeReason } : {}),
    bounds: lod0.handle.bounds || activeHandle.bounds || null,
    gridDimensions: [mergedGrid.dimX, mergedGrid.dimY, mergedGrid.dimZ],
    stats: {
      solidVoxels: occ.solidCount,
      lod0VertexCount: lod0.handle.stats?.vertexCount ?? 0,
      lod0TriangleCount: lod0.handle.stats?.triangleCount ?? 0,
      exportedVertexCount: activeHandle.stats?.vertexCount ?? 0,
      exportedTriangleCount: activeHandle.stats?.triangleCount ?? 0,
      drawCalls: activeHandle.stats?.drawCalls ?? 0,
      cvoxBytes: cvoxBytes.byteLength,
      glbBytes: glbBytes.byteLength,
    },
    semanticMaterials,
    sockets,
    atomicSpec: resolved.atomicSpec,
    kineticParts: Array.isArray(lod0.handle.kineticParts) ? [...lod0.handle.kineticParts] : [],
    skeleton: skel0,
    fluidContainers,
    fluidSources,
    hydroRotors,
    strippedStaticWaterVoxels: lod0.strippedStaticWaterVoxels,
    sourceDigest: sha256File(resolved.absPath),
  };

  const cvoxPath = path.join(outDir, `${resolved.entryId}.cvox`);
  const glbPath = path.join(outDir, `${resolved.entryId}.glb`);
  const metaPath = path.join(outDir, `${resolved.entryId}.meta.json`);

  fs.writeFileSync(cvoxPath, cvoxBytes);
  fs.writeFileSync(glbPath, glbBytes);
  fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');

  return {
    entryId: resolved.entryId,
    cvoxPath,
    glbPath,
    metaPath,
    meta,
  };
}

function parseCliArgs(argv) {
  const args = {
    spike: false,
    checkThreeShim: false,
    stripStaticWater: true,
    id: null,
    pack: null,
    out: path.join(REPO_ROOT, 'godot/assets/spike'),
    maxGlbBytes: DEFAULT_MAX_GLB_BYTES,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--spike') {
      args.spike = true;
    } else if (tok === '--check-three-shim') {
      args.checkThreeShim = true;
    } else if (tok === '--strip-static-water') {
      args.stripStaticWater = true;
    } else if (tok === '--no-strip-static-water') {
      args.stripStaticWater = false;
    } else if (tok === '--id') {
      args.id = argv[++i];
    } else if (tok === '--pack') {
      args.pack = argv[++i];
    } else if (tok === '--out') {
      args.out = argv[++i];
    } else if (tok === '--max-glb-bytes') {
      args.maxGlbBytes = Number(argv[++i]);
    } else {
      throw new Error(`Unknown CLI flag: ${tok}`);
    }
  }
  return args;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));

  if (args.checkThreeShim) {
    registerThreeShim();
    const report = scanThreeImports(REPO_ROOT);
    const threeMod = await import('three');
    const v = new threeMod.Vector3(1, 2, 3);
    const ok = Boolean(v.isVector3 && threeMod.Quaternion && threeMod.Euler && threeMod.Matrix4 && threeMod.Box3 && threeMod.Color && threeMod.MathUtils);
    console.log(JSON.stringify({
      shimActive: ok,
      totalFilesScanned: report.totalFilesScanned,
      mathImportCount: report.mathImportCount,
      namespaceImportCount: report.namespaceImportCount,
      otherImportCount: report.otherImportCount,
      importedSymbols: report.importedSymbols,
      namespaceMembers: report.namespaceMembers,
      namespaceImportFiles: report.namespaceImportFiles.map((f) => f.file),
    }, null, 2));
    if (!ok) process.exitCode = 1;
    return;
  }

  if (args.spike) {
    const results = [];
    for (const spec of SPIKE_ASSETS) {
      const res = await exportSingleAsset(spec, {
        outDir: args.out,
        stripStaticWater: args.stripStaticWater,
        maxGlbBytes: args.maxGlbBytes,
      });
      results.push({
        entryId: res.entryId,
        exportedLod: res.meta.exportedLod,
        solidVoxels: res.meta.stats.solidVoxels,
        lod0VertexCount: res.meta.stats.lod0VertexCount,
        exportedVertexCount: res.meta.stats.exportedVertexCount,
        cvoxBytes: res.meta.stats.cvoxBytes,
        glbBytes: res.meta.stats.glbBytes,
        boneCount: res.meta.skeleton?.boneCount ?? 0,
        fluidContainers: res.meta.fluidContainers.map((c) => ({
          id: c.id,
          fluidKind: c.fluidKind,
          initialVolumeLiters: c.initialVolumeLiters,
          watertight: c.watertight,
          firstLeakVoxel: c.firstLeakVoxel,
        })),
        strippedStaticWaterVoxels: res.meta.strippedStaticWaterVoxels,
      });
    }
    console.log(JSON.stringify({ spikeExported: results.length, outDir: path.resolve(args.out), results }, null, 2));
    return;
  }

  if (args.id && args.pack) {
    const spikeMatch = SPIKE_ASSETS.find((s) => s.entryId === args.id && s.packId === args.pack);
    const res = await exportSingleAsset(
      spikeMatch || { entryId: args.id, packId: args.pack },
      {
        outDir: args.out,
        stripStaticWater: args.stripStaticWater,
        maxGlbBytes: args.maxGlbBytes,
      }
    );
    console.log(JSON.stringify({
      entryId: res.entryId,
      outDir: path.resolve(args.out),
      exportedLod: res.meta.exportedLod,
      stats: res.meta.stats,
    }, null, 2));
    return;
  }

  throw new Error('Specify --spike, --check-three-shim, or both --id <entryId> and --pack <packId>');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('[export-assets] Fatal:', err);
    process.exitCode = 1;
  });
}
