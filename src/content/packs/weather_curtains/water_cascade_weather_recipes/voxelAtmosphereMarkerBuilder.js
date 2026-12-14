/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/voxelAtmosphereMarkerBuilder.js
 * V2 sculpted stepped micro-voxel preview marker builder powered by `VoxelCraftKernel`
 * (`VoxelCraftGrid` + `buildCraftAssetHandle` 26-neighbor 4-corner Baked Vertex AO)
 * for Wave 7 Round C7 water flow maps, multi-tier waterfall cascades, and seasonal
 * atmosphere recipes (`pack_c7_water_cascade_weather_recipes`).
 *
 * Enforces:
 * - Fine micro-voxel resolution `ATMO_MARKER_VOXEL_SIZE_M = 0.025` (<= 0.035m craft ceiling).
 * - Strict 6-connected y=0 ground BFS verification (`floatingVoxelCount === 0`).
 * - Exact physical bounds alignment with `spec.bounds` (`min.y === 0`).
 * - 26-neighbor Baked Vertex AO + directional shading (`craftTier: 'v2_sculpted'`).
 * - Outward right-handed triangle winding and deterministic ResourceScope dispose().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const ATMO_MARKER_VOXEL_SIZE_M = 0.025;

export const SHARED_ATMO_RECIPE_MATERIAL_KEYS = Object.freeze([
  'mat_c7_water_atmo_body',
  'mat_c7_foam_mist_lumen',
]);

const MAT_BODY_KEY = SHARED_ATMO_RECIPE_MATERIAL_KEYS[0];
const MAT_LUMEN_KEY = SHARED_ATMO_RECIPE_MATERIAL_KEYS[1];

function enforceOutwardWinding(buf) {
  const pos = buf.positions;
  const nrm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

function verifyGroundedSixConnectedCraftGrid(voxGrid) {
  const { dimX, dimY, dimZ, cells } = voxGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseLimit = dimX * dimZ;
  for (let i = 0; i < baseLimit; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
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
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (x + 1 < dimX) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z + 1 < dimZ) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y + 1 < dimY) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let solidCount = 0;
  let floatingCount = 0;
  let minVy = dimY;

  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        const idx = zOff + x;
        if (cells[idx] !== 0) {
          if (!visited[idx]) floatingCount += 1;
          solidCount += 1;
          if (y < minVy) minVy = y;
        }
      }
    }
  }

  if (solidCount === 0) {
    throw new Error('[voxelAtmosphereMarkerBuilder] Marker produced zero voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[voxelAtmosphereMarkerBuilder] Marker must rest on y=0, got ${minVy}`);
  }
  if (floatingCount !== 0) {
    throw new Error(
      `[voxelAtmosphereMarkerBuilder] Marker contains ${floatingCount} floating voxels`
    );
  }

  return { solidCount, floatingCount };
}

function createSculptRecorder(dimX, dimY, dimZ) {
  const vs = ATMO_MARKER_VOXEL_SIZE_M;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...SHARED_ATMO_RECIPE_MATERIAL_KEYS],
  });
  const originX = -dimX * vs * 0.5;
  const originZ = -dimZ * vs * 0.5;
  const steppedBoxes = [];

  function addPart(x0, y0, z0, x1, y1, z1, colorHex, matKey = MAT_BODY_KEY) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(dimX - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(dimY - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(dimZ - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    grid.box(ax0, ay0, az0, ax1, ay1, az1, colorHex, matKey);
    steppedBoxes.push({
      materialKey: matKey,
      colorHex: Number(colorHex) & 0xffffff,
      min: {
        x: Math.round((originX + ax0 * vs) * 10000) / 10000,
        y: Math.round((ay0 * vs) * 10000) / 10000,
        z: Math.round((originZ + az0 * vs) * 10000) / 10000,
      },
      max: {
        x: Math.round((originX + (ax1 + 1) * vs) * 10000) / 10000,
        y: Math.round(((ay1 + 1) * vs) * 10000) / 10000,
        z: Math.round((originZ + (az1 + 1) * vs) * 10000) / 10000,
      },
    });
  }

  return { grid, steppedBoxes, addPart };
}

function sculptRecipePreviewGrid(spec) {
  if (spec.recipeFamily === 'water_flow') {
    // 48 x (16 or 20) x 48 at 0.025m => exact 1.2m x (0.4m or 0.5m) x 1.2m bounds
    const dimY = Math.max(16, Math.round(spec.bounds.max.y / ATMO_MARKER_VOXEL_SIZE_M));
    const topY = dimY - 1;
    const rec = createSculptRecorder(48, dimY, 48);
    const wf = spec.waterFlowRecipe;
    const bankDeep = 0x4b4338;
    const bankTop = 0x6b6050;
    const midWater = lerpColorHex(wf.deepColorHex, wf.shallowColorHex, 0.52);
    const brightWater = shadeColorHex(wf.shallowColorHex, 1.12, 0.12);

    // Riverbed stone plinth grounded across full 48x48 footprint (y: 0..4)
    rec.addPart(0, 0, 0, 47, 4, 47, wf.deepColorHex, MAT_BODY_KEY);
    // Stepped stone riverbanks flanking channel on West & East (x: 0..9, 38..47)
    rec.addPart(0, 5, 0, 9, 10, 47, bankDeep, MAT_BODY_KEY);
    rec.addPart(0, 11, 0, 6, topY - 2, 47, bankTop, MAT_BODY_KEY);
    rec.addPart(0, topY - 1, 8, 4, topY, 39, shadeColorHex(bankTop, 1.12), MAT_BODY_KEY);
    rec.addPart(38, 5, 0, 47, 10, 47, bankDeep, MAT_BODY_KEY);
    rec.addPart(41, 11, 0, 47, topY - 2, 47, bankTop, MAT_BODY_KEY);
    rec.addPart(43, topY - 1, 8, 47, topY, 39, shadeColorHex(bankTop, 1.12), MAT_BODY_KEY);

    // Multi-depth channel water shelves (y: 5..9)
    rec.addPart(10, 5, 0, 37, 8, 47, wf.shallowColorHex, MAT_BODY_KEY);
    rec.addPart(15, 5, 0, 32, 9, 47, midWater, MAT_BODY_KEY);
    rec.addPart(19, 5, 0, 28, 7, 47, wf.deepColorHex, MAT_BODY_KEY);

    // Submerged boulder riffle & stepped directional wave chevrons + shore foam lines
    rec.addPart(21, 8, 14, 26, 12, 20, bankDeep, MAT_BODY_KEY);
    rec.addPart(10, 9, 3, 12, 11, 44, wf.foamColorHex, MAT_LUMEN_KEY);
    rec.addPart(35, 9, 3, 37, 11, 44, wf.foamColorHex, MAT_LUMEN_KEY);
    rec.addPart(20, 10, 20, 27, Math.min(topY, 14), 25, wf.foamColorHex, MAT_LUMEN_KEY);
    rec.addPart(17, 9, 26, 30, 11, 30, brightWater, MAT_LUMEN_KEY);
    rec.addPart(19, 9, 35, 28, 12, 39, wf.foamColorHex, MAT_LUMEN_KEY);
    rec.addPart(14, 9, 7, 21, 11, 11, brightWater, MAT_LUMEN_KEY);
    return rec;
  }

  if (spec.recipeFamily === 'cascade_mist') {
    // 40 x 56 x 40 at 0.025m => exact 1.0m x 1.4m x 1.0m bounds
    const rec = createSculptRecorder(40, 56, 40);
    const cm = spec.cascadeMistRecipe;
    const rockHex = spec.markerPalette.rockHex;
    const rockDark = shadeColorHex(rockHex, 0.78);
    const rockLight = shadeColorHex(rockHex, 1.14);
    const waterHex = spec.markerPalette.waterHex;
    const foamHex = spec.markerPalette.foamHex;
    const mistSoft = lerpColorHex(waterHex, foamHex, 0.72);

    // Grounded plunge-pool basin across full 40x40 footprint (y: 0..7)
    rec.addPart(0, 0, 0, 39, 4, 39, rockDark, MAT_BODY_KEY);
    rec.addPart(3, 5, 3, 36, 8, 36, waterHex, MAT_BODY_KEY);

    // Escarpment cliff backing (-Z) rising to y=55 (1.40m)
    rec.addPart(3, 9, 3, 36, 55, 14, rockHex, MAT_BODY_KEY);
    if (cm.tierCount >= 2) {
      rec.addPart(6, 9, 15, 33, 27, 20, rockLight, MAT_BODY_KEY);
    }

    // Upper cascading water sheet & tiered whitewater crest
    rec.addPart(13, 9, 15, 26, 55, 17, waterHex, MAT_BODY_KEY);
    rec.addPart(14, 28, 18, 25, 55, 20, foamHex, MAT_LUMEN_KEY);
    if (cm.tierCount >= 2) {
      rec.addPart(13, 9, 21, 26, 28, 24, foamHex, MAT_LUMEN_KEY);
    }

    // Plunge-pool whitewater apron & twin ascending mist plumes
    rec.addPart(9, 9, 24, 30, 13, 33, foamHex, MAT_LUMEN_KEY);
    rec.addPart(7, 13, 27, 13, 22, 33, mistSoft, MAT_LUMEN_KEY);
    rec.addPart(26, 13, 27, 32, 22, 33, mistSoft, MAT_LUMEN_KEY);
    return rec;
  }

  // atmosphere_particle: 40 x 40 x 40 at 0.025m => exact 1.0m x 1.0m x 1.0m bounds
  const rec = createSculptRecorder(40, 40, 40);
  const ap = spec.atmosphereParticleRecipe;
  const fogHex = ap.heightFog.inscatterHex;
  const horizonHex = ap.heightFog.horizonBlendHex;
  const deepBaseHex = shadeColorHex(horizonHex, 0.78);
  const p0 = ap.gpuParticles.colorRampHex[0];
  const p1 = ap.gpuParticles.colorRampHex[1] ?? p0;
  const pMid = lerpColorHex(p0, p1, 0.5);

  // Grounded terrain & layered height-fog strata cushion spanning full 40x40 footprint
  rec.addPart(0, 0, 0, 39, 3, 39, deepBaseHex, MAT_BODY_KEY);
  rec.addPart(2, 4, 2, 37, 8, 37, horizonHex, MAT_BODY_KEY);
  rec.addPart(5, 9, 5, 34, 14, 34, fogHex, MAT_BODY_KEY);
  rec.addPart(9, 15, 9, 30, 18, 30, lerpColorHex(fogHex, p0, 0.35), MAT_BODY_KEY);

  // Three 6-connected stepped ascending atmospheric particle & wind-vortex spires reaching y=39 (1.0m)
  // Spire A (central-west tall vortex reaching y=39)
  rec.addPart(11, 19, 12, 18, 28, 19, p0, MAT_LUMEN_KEY);
  rec.addPart(13, 28, 14, 19, 35, 20, pMid, MAT_LUMEN_KEY);
  rec.addPart(15, 35, 16, 20, 39, 21, p1, MAT_LUMEN_KEY);

  // Spire B (east wind-swept plume)
  rec.addPart(23, 19, 18, 29, 27, 24, p0, MAT_LUMEN_KEY);
  rec.addPart(24, 27, 20, 28, 34, 25, p1, MAT_LUMEN_KEY);

  // Spire C (south-central low drift bank)
  rec.addPart(16, 19, 24, 22, 25, 29, pMid, MAT_LUMEN_KEY);
  rec.addPart(17, 25, 25, 21, 30, 28, p1, MAT_LUMEN_KEY);

  // North secondary mist ridge
  rec.addPart(18, 19, 8, 25, 24, 13, fogHex, MAT_BODY_KEY);

  return rec;
}

export function buildAtmosphereRecipeMarkerVisual(spec, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const rec = sculptRecipePreviewGrid(spec);
  const verify = verifyGroundedSixConnectedCraftGrid(rec.grid);

  const craftHandle = buildCraftAssetHandle(spec.id, rec.grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    aoStrength: 0.94,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  for (const buf of craftHandle.object3D.buffers) {
    enforceOutwardWinding(buf);
  }

  let disposed = false;

  const children = craftHandle.object3D.buffers.map((batch, idx) => ({
    isObject3D: true,
    isMesh: true,
    name: `${spec.id}_batch_${idx}_${batch.materialKey}`,
    materialKey: batch.materialKey,
    geometry: {
      isBufferGeometry: true,
      attributes: {
        position: { array: batch.positions, itemSize: 3, count: batch.vertexCount },
        normal: { array: batch.normals, itemSize: 3, count: batch.vertexCount },
        color: { array: batch.colors, itemSize: 3, count: batch.vertexCount },
      },
      index: { array: batch.indices, itemSize: 1, count: batch.indices.length },
    },
  }));

  const computedBounds = {
    min: { ...craftHandle.bounds.min },
    max: { ...craftHandle.bounds.max },
  };

  const stats = Object.freeze({
    ...craftHandle.stats,
    hasBakedAO: true,
    voxelSizeMeters: ATMO_MARKER_VOXEL_SIZE_M,
  });

  const object3D = {
    isObject3D: true,
    name: spec.id,
    craftTier: 'v2_sculpted',
    stats,
    bounds: computedBounds,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
      recipeFamily: spec.recipeFamily,
      i18nKey: `pack.c7.weather_curtains.${spec.id}.name`,
      i18nLoreKey: `pack.c7.weather_curtains.${spec.id}.lore`,
      voxelSizeMeters: ATMO_MARKER_VOXEL_SIZE_M,
      solidVoxelCount: verify.solidCount,
      floatingVoxelCount: verify.floatingCount,
      zeroFloatingVoxelsVerified: verify.floatingCount === 0,
      computedBounds,
      primitiveCount: rec.steppedBoxes.length,
      quadCount: craftHandle.stats.quadCount,
      vertexCount: craftHandle.stats.vertexCount,
      drawCallCount: children.length,
      steppedMicroVoxelBoxes: rec.steppedBoxes,
    },
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      child.geometry.attributes.position.array = null;
      child.geometry.attributes.normal.array = null;
      child.geometry.attributes.color.array = null;
      child.geometry.index.array = null;
    }
    object3D.children.length = 0;
    craftHandle.dispose();
  }

  if (safeCtx.scope) {
    if (typeof safeCtx.scope.trackDisposable === 'function') {
      safeCtx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof safeCtx.scope.onDispose === 'function') {
      safeCtx.scope.onDispose(dispose);
    }
  }

  return {
    craftTier: 'v2_sculpted',
    stats,
    bounds: computedBounds,
    get assetId() {
      return spec.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}
