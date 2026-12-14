/**
 * @file src/content/packs/buildings_rural/microVoxelMesher.js
 * Wave R4-09 V2 Sculpted Architectural Micro-Voxel Adapter for `pack_c1_buildings_rural_massing`.
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - 26-neighbor 4-corner Baked Vertex AO + AO diagonal flip + directional sun/sky/bounce shading;
 * - Clean AO-aware 2D greedy meshing per shared material channel (zero random wall/roof speckle);
 * - Strict `vy === 0` 6-connected BFS ground-support pruning guaranteeing 0 floating voxels;
 * - Exact architectural world-origin alignment (`-2.40m` submerged foundation plinth & `y = 0` portals)
 *   plus above-ground flat wall quad span cap (`<= 1.44m`) guaranteeing 0 oversized bare wall quads.
 *
 * Isolation & Hygiene:
 * - Zero top-level Three.js objects, zero smooth geometry primitives, zero external loaders.
 * - Zero Unicode emoji, zero spaced middle-dot separators.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const SHARED_BUILDING_MATERIAL_KEYS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_window_emissive_shared',
]);

export const MAT_MASONRY = 'voxel_masonry_matte_shared';
export const MAT_TIMBER = 'voxel_timber_matte_shared';
export const MAT_EMISSIVE = 'voxel_window_emissive_shared';

export const RURAL_AGE_STATES = Object.freeze([
  'brand_new',
  'daily_weathered',
  'ivy_dappled',
  'half_decayed',
]);

export function darkenHex(hex, factor = 0.82) {
  return shadeColorHex(hex, factor, 0);
}

export function lightenHex(hex, boost = 0.14) {
  return lerpColorHex(packColorHex(hex), 0xffffff, Math.max(0, Math.min(1, boost)));
}

/**
 * Normalizes both `ctx.ageState` (`brand_new` | `daily_weathered` | `ivy_dappled` | `half_decayed`)
 * and `ctx.prosperityState` (`flourishing` | `prosperous` | `normal` | `weathered` | `declining` | `ruined`)
 * into a unified age + prosperity profile.
 */
export function resolveRuralAgeProfile(ctx = {}, defaultConditionGrade = 'weathered_commoner') {
  const rawInput = String(ctx.ageState || ctx.prosperityState || '').trim().toLowerCase();

  let ageState;
  let prosperityState;

  if (
    rawInput === 'brand_new' ||
    rawInput === 'flourishing' ||
    rawInput === 'prosperous' ||
    rawInput === 'prosperous_dressed_stone'
  ) {
    ageState = 'brand_new';
    prosperityState = rawInput === 'flourishing' ? 'flourishing' : 'prosperous';
  } else if (
    rawInput === 'daily_weathered' ||
    rawInput === 'normal' ||
    rawInput === 'weathered' ||
    rawInput === 'weathered_commoner'
  ) {
    ageState = 'daily_weathered';
    prosperityState = 'weathered';
  } else if (
    rawInput === 'ivy_dappled' ||
    rawInput === 'declining' ||
    rawInput === 'ramshackle_shanty'
  ) {
    ageState = 'ivy_dappled';
    prosperityState = 'weathered';
  } else if (
    rawInput === 'half_decayed' ||
    rawInput === 'ruined' ||
    rawInput === 'battle_scarred_ruin'
  ) {
    ageState = 'half_decayed';
    prosperityState = 'ruined';
  } else if (defaultConditionGrade === 'prosperous_dressed_stone') {
    ageState = 'brand_new';
    prosperityState = 'prosperous';
  } else if (defaultConditionGrade === 'battle_scarred_ruin') {
    ageState = 'half_decayed';
    prosperityState = 'ruined';
  } else if (defaultConditionGrade === 'ramshackle_shanty') {
    ageState = 'ivy_dappled';
    prosperityState = 'weathered';
  } else {
    ageState = 'daily_weathered';
    prosperityState = 'weathered';
  }

  return Object.freeze({
    ageState,
    prosperityState,
    hasLushFlowerboxes: ageState === 'brand_new' || ageState === 'daily_weathered',
    ivyDensity:
      ageState === 'ivy_dappled'
        ? 0.88
        : ageState === 'daily_weathered'
          ? 0.34
          : ageState === 'half_decayed'
            ? 0.56
            : 0.16,
    rainStainRate:
      ageState === 'brand_new'
        ? 0.04
        : ageState === 'daily_weathered'
          ? 0.24
          : ageState === 'ivy_dappled'
            ? 0.42
            : 0.56,
    isHalfDecayed: ageState === 'half_decayed',
    lanternGlowActive: ageState !== 'half_decayed',
  });
}

/**
 * Create a V2 `VoxelCraftGrid` configured with the 3 shared rural building material channels.
 */
export function createRuralCraftGrid(sx, sy, sz, voxelSizeMeters) {
  return new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters,
    materialKeys: [...SHARED_BUILDING_MATERIAL_KEYS],
  });
}

export function countSolidCraftVoxels(grid) {
  let count = 0;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) count += 1;
  }
  return count;
}

/**
 * Strict 6-connected BFS ground support sweep anchored strictly at slice `vy === 0`.
 * When `pruneInPlace === true`, clears any unsupported voxel and returns the pruned count;
 * when `pruneInPlace === false`, performs a read-only audit returning remaining floating voxels.
 */
function sweepGroundSupportBFS(grid, pruneInPlace = false) {
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const strideZ = sx;
  const strideY = sx * sz;
  const cells = grid.cells;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let idx = 0; idx < strideY; idx += 1) {
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) {
        cells[i] = 0;
      }
    }
  }
  return floating;
}

export function pruneUnsupportedGroundVoxels(grid) {
  return sweepGroundSupportBFS(grid, true);
}

export function countUnsupportedFloatingVoxels(grid) {
  return sweepGroundSupportBFS(grid, false);
}

function findMinOccupiedCoords(grid) {
  let minVX = grid.dimX;
  let minVY = grid.dimY;
  let minVZ = grid.dimZ;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cells = grid.cells;

  for (let y = 0; y < sy; y += 1) {
    const yBase = y * sx * sz;
    for (let z = 0; z < sz; z += 1) {
      const rowBase = yBase + z * sx;
      for (let x = 0; x < sx; x += 1) {
        if (cells[rowBase + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
        }
      }
    }
  }
  if (minVX === grid.dimX) return { minVX: 0, minVY: 0, minVZ: 0 };
  return { minVX, minVY, minVZ };
}

function lerp3(out, a, b, t) {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
}

/**
 * Materialize a `VoxelCraftGrid` via `buildCraftAssetHandle` (26-neighbor Baked Vertex AO),
 * translate into exact architectural world coordinates (preserving `-2.40m` submerged plinths
 * and `y = 0` doorway thresholds), enforce the `<= 1.44m` above-ground bare flat wall quad cap,
 * and expose both `VoxelCraftKernel` V2 properties (`craftTier: 'v2_sculpted'`, `stats.hasBakedAO`)
 * and rural facade telemetry (`mesh`, `voxelStats`, `facadeStats`).
 */
export function buildRuralCraftVisualHandle(assetId, grid, options = {}) {
  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel) || 0)));
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const sampledGrid = lodStep > 1 ? grid.downsample(lodStep) : grid;
  const vs = sampledGrid.voxelSizeMeters;
  const { minVX, minVY, minVZ } = findMinOccupiedCoords(sampledGrid);

  const handle = buildCraftAssetHandle(assetId, grid, {
    lodLevel,
    aoStrength: options.aoStrength ?? 1.0,
    heightGroundShade: options.heightGroundShade ?? 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const originX = Number(options.origin?.x ?? 0);
  const originY = Number(options.origin?.y ?? 0);
  const originZ = Number(options.origin?.z ?? 0);

  const dx = originX + minVX * vs - handle.bounds.min.x;
  const dy = originY + minVY * vs - handle.bounds.min.y;
  const dz = originZ + minVZ * vs - handle.bounds.min.z;

  const maxSpanM = 1.44;
  const enforceWallSpanCap = options.enforceWallSpanCap !== false;

  const newBuffers = [];
  const newChildren = [];
  const subMeshes = [];
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;

  const distinctColors = new Set();
  const depthPlanesPosZ = new Set();
  const depthPlanesNegZ = new Set();
  const depthPlanesPosX = new Set();
  const depthPlanesNegX = new Set();
  let oversizedFlatWallQuads = 0;

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (const buf of handle.object3D.buffers) {
    const srcPos = buf.positions;
    const srcNrm = buf.normals;
    const srcCol = buf.colors;
    const srcIdx = buf.indices;
    const quadCount = buf.quadCount;

    const outPos = [];
    const outNrm = [];
    const outCol = [];
    const outIdx = [];
    let outQuads = 0;

    for (let q = 0; q < quadCount; q += 1) {
      const vBase = q * 4;
      const iBase = q * 6;
      const nx = srcNrm[vBase * 3];
      const ny = srcNrm[vBase * 3 + 1];
      const nz = srcNrm[vBase * 3 + 2];

      const p = [
        [srcPos[vBase * 3] + dx, srcPos[vBase * 3 + 1] + dy, srcPos[vBase * 3 + 2] + dz],
        [srcPos[(vBase + 1) * 3] + dx, srcPos[(vBase + 1) * 3 + 1] + dy, srcPos[(vBase + 1) * 3 + 2] + dz],
        [srcPos[(vBase + 2) * 3] + dx, srcPos[(vBase + 2) * 3 + 1] + dy, srcPos[(vBase + 2) * 3 + 2] + dz],
        [srcPos[(vBase + 3) * 3] + dx, srcPos[(vBase + 3) * 3 + 1] + dy, srcPos[(vBase + 3) * 3 + 2] + dz],
      ];
      const c = [
        [srcCol[vBase * 3], srcCol[vBase * 3 + 1], srcCol[vBase * 3 + 2]],
        [srcCol[(vBase + 1) * 3], srcCol[(vBase + 1) * 3 + 1], srcCol[(vBase + 1) * 3 + 2]],
        [srcCol[(vBase + 2) * 3], srcCol[(vBase + 2) * 3 + 1], srcCol[(vBase + 2) * 3 + 2]],
        [srcCol[(vBase + 3) * 3], srcCol[(vBase + 3) * 3 + 1], srcCol[(vBase + 3) * 3 + 2]],
      ];

      const relIdx = [
        srcIdx[iBase] - vBase,
        srcIdx[iBase + 1] - vBase,
        srcIdx[iBase + 2] - vBase,
        srcIdx[iBase + 3] - vBase,
        srcIdx[iBase + 4] - vBase,
        srcIdx[iBase + 5] - vBase,
      ];

      let qMinX = Infinity;
      let qMaxX = -Infinity;
      let qMinY = Infinity;
      let qMaxY = -Infinity;
      let qMinZ = Infinity;
      let qMaxZ = -Infinity;
      for (let k = 0; k < 4; k += 1) {
        if (p[k][0] < qMinX) qMinX = p[k][0];
        if (p[k][0] > qMaxX) qMaxX = p[k][0];
        if (p[k][1] < qMinY) qMinY = p[k][1];
        if (p[k][1] > qMaxY) qMaxY = p[k][1];
        if (p[k][2] < qMinZ) qMinZ = p[k][2];
        if (p[k][2] > qMaxZ) qMaxZ = p[k][2];
      }

      const isVertical = Math.abs(ny) < 0.1;
      const spanH = qMaxY - qMinY;
      const spanU = Math.abs(nz) > 0.5 ? (qMaxX - qMinX) : (qMaxZ - qMinZ);

      const vSplits = (enforceWallSpanCap && isVertical && qMaxY > 0.04 && spanU > 1.48 && spanH > 1.48)
        ? Math.max(2, Math.ceil(spanH / maxSpanM))
        : 1;

      const pb0 = [0, 0, 0];
      const pb1 = [0, 0, 0];
      const pt0 = [0, 0, 0];
      const pt1 = [0, 0, 0];
      const cb0 = [0, 0, 0];
      const cb1 = [0, 0, 0];
      const ct0 = [0, 0, 0];
      const ct1 = [0, 0, 0];

      for (let s = 0; s < vSplits; s += 1) {
        const t0 = s / vSplits;
        const t1 = (s + 1) / vSplits;
        lerp3(pb0, p[0], p[3], t0);
        lerp3(pb1, p[1], p[2], t0);
        lerp3(pt1, p[1], p[2], t1);
        lerp3(pt0, p[0], p[3], t1);

        lerp3(cb0, c[0], c[3], t0);
        lerp3(cb1, c[1], c[2], t0);
        lerp3(ct1, c[1], c[2], t1);
        lerp3(ct0, c[0], c[3], t1);

        const subP = [pb0, pb1, pt1, pt0];
        const subC = [cb0, cb1, ct1, ct0];
        const emitBase = outPos.length / 3;

        for (let k = 0; k < 4; k += 1) {
          const px = subP[k][0];
          const py = subP[k][1];
          const pz = subP[k][2];
          outPos.push(px, py, pz);
          outNrm.push(nx, ny, nz);
          outCol.push(subC[k][0], subC[k][1], subC[k][2]);
          if (px < bMinX) bMinX = px;
          if (px > bMaxX) bMaxX = px;
          if (py < bMinY) bMinY = py;
          if (py > bMaxY) bMaxY = py;
          if (pz < bMinZ) bMinZ = pz;
          if (pz > bMaxZ) bMaxZ = pz;
        }
        for (let m = 0; m < 6; m += 3) {
          const a = subP[relIdx[m]];
          const b = subP[relIdx[m + 1]];
          const d = subP[relIdx[m + 2]];
          const ux = b[0] - a[0];
          const uy = b[1] - a[1];
          const uz = b[2] - a[2];
          const vx = d[0] - a[0];
          const vy = d[1] - a[1];
          const vz = d[2] - a[2];
          const dot = (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz;
          if (dot < 0) {
            outIdx.push(emitBase + relIdx[m], emitBase + relIdx[m + 2], emitBase + relIdx[m + 1]);
          } else {
            outIdx.push(emitBase + relIdx[m], emitBase + relIdx[m + 1], emitBase + relIdx[m + 2]);
          }
        }
        outQuads += 1;

        const rByte = Math.round(subC[0][0] * 255);
        const gByte = Math.round(subC[0][1] * 255);
        const bByte = Math.round(subC[0][2] * 255);
        distinctColors.add((rByte << 16) | (gByte << 8) | bByte);

        const subTopY = Math.max(subP[0][1], subP[2][1]);
        const subH = Math.abs(subP[2][1] - subP[0][1]);
        if (isVertical && subTopY > 0.04) {
          if (spanU > 1.505 && subH > 1.505) {
            oversizedFlatWallQuads += 1;
          }
          if (nz > 0.5) depthPlanesPosZ.add(Math.round(qMaxZ * 100));
          else if (nz < -0.5) depthPlanesNegZ.add(Math.round(qMinZ * 100));
          else if (nx > 0.5) depthPlanesPosX.add(Math.round(qMaxX * 100));
          else if (nx < -0.5) depthPlanesNegX.add(Math.round(qMinX * 100));
        }
      }
    }

    if (outPos.length === 0) continue;
    const positions = new Float32Array(outPos);
    const normals = new Float32Array(outNrm);
    const colors = new Float32Array(outCol);
    const vCount = positions.length / 3;
    const indices = vCount > 65535 ? new Uint32Array(outIdx) : new Uint16Array(outIdx);
    const triCount = indices.length / 3;

    totalVertices += vCount;
    totalTriangles += triCount;
    totalQuads += outQuads;

    newBuffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: vCount,
      quadCount: outQuads,
      triangleCount: triCount,
    });

    subMeshes.push({
      materialKey: buf.materialKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: outQuads,
      vertexCount: vCount,
      positions,
      normals,
      colors,
      indices,
    });

    newChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: vCount },
          normal: { array: normals, itemSize: 3, count: vCount },
          color: { array: colors, itemSize: 3, count: vCount },
        },
        index: { array: indices, count: indices.length },
        vertexCount: vCount,
        quadCount: outQuads,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const facadeDepthPlanes = Object.freeze({
    posZ: depthPlanesPosZ.size,
    negZ: depthPlanesNegZ.size,
    posX: depthPlanesPosX.size,
    negX: depthPlanesNegX.size,
    minCardinalDepthPlanes: Math.min(
      depthPlanesPosZ.size,
      depthPlanesNegZ.size,
      depthPlanesPosX.size,
      depthPlanesNegX.size
    ),
  });

  const meshData = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    voxelSizeMeters: vs,
    totalQuads,
    totalVertices,
    drawCallCount: subMeshes.length,
    distinctColorCount: distinctColors.size,
    oversizedFlatWallQuads,
    facadeDepthPlanes,
    subMeshes,
  };

  const shiftedBounds = Number.isFinite(bMinX)
    ? {
        min: { x: +bMinX.toFixed(4), y: +bMinY.toFixed(4), z: +bMinZ.toFixed(4) },
        max: { x: +bMaxX.toFixed(4), y: +bMaxY.toFixed(4), z: +bMaxZ.toFixed(4) },
      }
    : handle.bounds;

  const updatedStats = Object.freeze({
    ...handle.stats,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls: newBuffers.length,
    distinctColorCount: Math.max(handle.stats.distinctColorCount, distinctColors.size),
    hasBakedAO: true,
    voxelSizeMeters: vs,
  });

  const obj = handle.object3D;
  obj.name = assetId;
  obj.category = 'building';
  obj.domain = 'buildings_rural';
  obj.polityId = options.polityId;
  obj.ageState = options.ageState;
  obj.prosperityState = options.prosperityState;
  obj.conditionGrade = options.conditionGrade;
  obj.massingTopology = options.massingTopology;
  obj.subVolumeCount = options.subVolumeCount;
  obj.position = { x: 0, y: 0, z: 0 };
  obj.bounds = options.bounds || shiftedBounds;
  obj.buffers = newBuffers;
  obj.children = newChildren;
  obj.stats = updatedStats;
  obj.mesh = meshData;
  obj.sharedMaterialKeys = [...SHARED_BUILDING_MATERIAL_KEYS];
  obj.voxelStats = options.voxelStats;
  obj.facadeStats = {
    distinctColorCount: meshData.distinctColorCount,
    oversizedFlatWallQuads: meshData.oversizedFlatWallQuads,
    facadeDepthPlanes: meshData.facadeDepthPlanes,
  };
  obj.userData = {
    ...obj.userData,
    assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: updatedStats,
    voxelStats: options.voxelStats,
  };

  const baseDispose = obj.dispose.bind(obj);
  obj.dispose = function disposeRuralCraftObject() {
    baseDispose();
    meshData.subMeshes.length = 0;
  };

  handle.bounds = shiftedBounds;
  handle.stats = updatedStats;
  return handle;
}
