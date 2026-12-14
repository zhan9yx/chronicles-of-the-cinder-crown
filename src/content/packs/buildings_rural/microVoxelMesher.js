/**
 * @file src/content/packs/buildings_rural/microVoxelMesher.js
 * Lazy micro-voxel grid, 4-tier age/prosperity state resolver, 6-connected ground
 * support auditor, facade relief plane analyzer, and 6-face greedy quad mesher for
 * Track C C5-01 (`pack_c1_buildings_rural_massing`, 20 MagicaVoxel-relief rural buildings).
 *
 * Isolation & Hygiene:
 * - Zero top-level Three.js objects, zero smooth geometry primitives, zero external loaders.
 * - Direct stride layout (strideZ = sx, strideY = sx * sz) compatible with
 *   ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol).
 */

export const SHARED_BUILDING_MATERIAL_KEYS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_window_emissive_shared',
]);

export const RURAL_AGE_STATES = Object.freeze([
  'brand_new',
  'daily_weathered',
  'ivy_dappled',
  'half_decayed',
]);

const FACE_AXES = Object.freeze([
  Object.freeze({ d: 0, u: 2, v: 1, step: 1, offset: 1, nx: 1, ny: 0, nz: 0, flipWinding: true }),
  Object.freeze({ d: 0, u: 2, v: 1, step: -1, offset: 0, nx: -1, ny: 0, nz: 0, flipWinding: false }),
  Object.freeze({ d: 1, u: 0, v: 2, step: 1, offset: 1, nx: 0, ny: 1, nz: 0, flipWinding: true }),
  Object.freeze({ d: 1, u: 0, v: 2, step: -1, offset: 0, nx: 0, ny: -1, nz: 0, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, step: 1, offset: 1, nx: 0, ny: 0, nz: 1, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, step: -1, offset: 0, nx: 0, ny: 0, nz: -1, flipWinding: true }),
]);

export function hashVoxel3(x, y, z, salt = 0) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(salt | 0, 1597334677)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

export function darkenHex(hex, factor = 0.82) {
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function lightenHex(hex, boost = 0.14) {
  const r0 = (hex >>> 16) & 0xff;
  const g0 = (hex >>> 8) & 0xff;
  const b0 = hex & 0xff;
  const r = Math.max(0, Math.min(255, Math.round(r0 + (255 - r0) * boost)));
  const g = Math.max(0, Math.min(255, Math.round(g0 + (255 - g0) * boost)));
  const b = Math.max(0, Math.min(255, Math.round(b0 + (255 - b0) * boost)));
  return ((r << 16) | (g << 8) | b) >>> 0;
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
  } else {
    if (defaultConditionGrade === 'prosperous_dressed_stone') {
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
  }

  return Object.freeze({
    ageState,
    prosperityState,
    hasLushFlowerboxes: ageState === 'brand_new' || ageState === 'daily_weathered',
    ivyDensity:
      ageState === 'ivy_dappled'
        ? 0.92
        : ageState === 'daily_weathered'
          ? 0.36
          : ageState === 'half_decayed'
            ? 0.58
            : 0.14,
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

export class MicroVoxelGrid {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   */
  constructor(sx, sy, sz) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    return (
      ix >= 0 &&
      ix < this.sx &&
      iy >= 0 &&
      iy < this.sy &&
      iz >= 0 &&
      iz < this.sz
    );
  }

  get(vx, vy, vz) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) {
      return 0;
    }
    return this.data[iy * this.strideY + iz * this.strideZ + ix];
  }

  getMat(vx, vy, vz) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) {
      return 0;
    }
    return this.mat[iy * this.strideY + iz * this.strideZ + ix];
  }

  set(vx, vy, vz, colorHex, matIndex = 0) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) {
      return;
    }
    const idx = iy * this.strideY + iz * this.strideZ + ix;
    const col = Number(colorHex) >>> 0;
    if (col === 0) {
      this.data[idx] = 0;
      this.mat[idx] = 0;
    } else {
      this.data[idx] = col;
      this.mat[idx] = matIndex & 0xff;
    }
  }

  setIfEmpty(vx, vy, vz, colorHex, matIndex = 0) {
    if (this.get(vx, vy, vz) === 0) {
      this.set(vx, vy, vz, colorHex, matIndex);
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matIndex = 0) {
    const ax0 = Math.trunc(Math.min(x0, x1));
    const ax1 = Math.trunc(Math.max(x0, x1));
    const ay0 = Math.trunc(Math.min(y0, y1));
    const ay1 = Math.trunc(Math.max(y0, y1));
    const az0 = Math.trunc(Math.min(z0, z1));
    const az1 = Math.trunc(Math.max(z0, z1));

    const minX = Math.max(0, ax0);
    const maxX = Math.min(this.sx - 1, ax1);
    const minY = Math.max(0, ay0);
    const maxY = Math.min(this.sy - 1, ay1);
    const minZ = Math.max(0, az0);
    const maxZ = Math.min(this.sz - 1, az1);

    if (minX > maxX || minY > maxY || minZ > maxZ) {
      return;
    }

    const isFn = typeof colorOrFn === 'function';
    const fixedCol = isFn ? 0 : (Number(colorOrFn) >>> 0);
    const mByte = matIndex & 0xff;

    for (let vy = minY; vy <= maxY; vy += 1) {
      const yBase = vy * this.strideY;
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        const rowBase = yBase + vz * this.strideZ;
        for (let vx = minX; vx <= maxX; vx += 1) {
          const col = isFn ? (Number(colorOrFn(vx, vy, vz)) >>> 0) : fixedCol;
          const idx = rowBase + vx;
          if (col === 0) {
            this.data[idx] = 0;
            this.mat[idx] = 0;
          } else {
            this.data[idx] = col;
            this.mat[idx] = mByte;
          }
        }
      }
    }
  }

  syncMaterialClearMask() {
    const total = this.data.length;
    for (let i = 0; i < total; i += 1) {
      if (this.data[i] === 0) {
        this.mat[i] = 0;
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    const arr = this.data;
    for (let i = 0; i < arr.length; i += 1) {
      if (arr[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * Independent read-only 6-connected BFS ground support audit starting from slice vy === 0.
 */
export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (data[idx] !== 0) {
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
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      floating += 1;
    }
  }
  return floating;
}

export function tagTimberMaterialChannel(vol, palette) {
  const timberColors = new Set(
    [
      palette.timberFrame,
      palette.timberPlank,
      palette.roofRidge,
      palette.charredTimber,
      palette.shutterHex,
      palette.barrelWoodHex,
    ]
      .filter((v) => typeof v === 'number' && v > 0)
      .map((v) => v >>> 0)
  );

  const { data, mat } = vol;
  for (let i = 0; i < data.length; i += 1) {
    const col = data[i];
    if (col !== 0 && mat[i] === 0 && timberColors.has(col)) {
      mat[i] = 1;
    }
  }
}

function resolveMaterialBucket(matByte) {
  if (matByte === 2) return 2;
  if (matByte === 1) return 1;
  return 0;
}

/**
 * Greedy 6-face micro-voxel quad mesher with vertical-facade relief plane & quad-size telemetry.
 * Enforces `maxQuadSpanVox` cap on vertical faces (`nx !== 0 || nz !== 0`) above ground y = 0
 * so no greedy-merged exterior wall quad ever exceeds 1.5m x 1.5m.
 */
export function greedyMeshMicroVoxelGrid(vol, options) {
  const vs = Number(options.voxelSizeMeters);
  const ox = Number(options.origin.x);
  const oy = Number(options.origin.y);
  const oz = Number(options.origin.z);
  const maxWallQuadVox = Math.max(2, Math.floor(1.48 / vs));
  const dims = [vol.sx, vol.sy, vol.sz];

  const buckets = SHARED_BUILDING_MATERIAL_KEYS.map((materialKey, bucketIdx) => ({
    materialKey,
    bucketIdx,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const distinctColors = new Set();
  const depthPlanesPosZ = new Set();
  const depthPlanesNegZ = new Set();
  const depthPlanesPosX = new Set();
  const depthPlanesNegX = new Set();
  let oversizedFlatWallQuads = 0;

  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];

  for (let f = 0; f < FACE_AXES.length; f += 1) {
    const face = FACE_AXES[f];
    const isVerticalWall = face.ny === 0;
    const dLen = dims[face.d];
    const uLen = dims[face.u];
    const vLen = dims[face.v];
    const maskCol = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);

    for (let d = 0; d < dLen; d += 1) {
      maskCol.fill(0);
      maskMat.fill(0);
      let hasFace = false;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[face.d] = d;
          coord[face.u] = u;
          coord[face.v] = v;

          const col = vol.get(coord[0], coord[1], coord[2]);
          if (col === 0) continue;

          nCoord[0] = coord[0] + face.nx;
          nCoord[1] = coord[1] + face.ny;
          nCoord[2] = coord[2] + face.nz;
          if (vol.get(nCoord[0], nCoord[1], nCoord[2]) !== 0) continue;

          const mIdx = v * uLen + u;
          maskCol[mIdx] = col;
          maskMat[mIdx] = resolveMaterialBucket(vol.getMat(coord[0], coord[1], coord[2]));
          distinctColors.add(col);
          hasFace = true;
        }
      }

      if (!hasFace) continue;

      const planeD = d + face.offset;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = v * uLen + u;
          const col = maskCol[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const matBucket = maskMat[mIdx];
          const uCap = isVerticalWall ? Math.min(uLen - u, maxWallQuadVox) : (uLen - u);
          const vCap = isVerticalWall ? Math.min(vLen - v, maxWallQuadVox) : (vLen - v);

          let w = 1;
          while (
            w < uCap &&
            maskCol[mIdx + w] === col &&
            maskMat[mIdx + w] === matBucket
          ) {
            w += 1;
          }

          let h = 1;
          let canExpand = true;
          while (h < vCap && canExpand) {
            const rowOffset = (v + h) * uLen + u;
            for (let k = 0; k < w; k += 1) {
              if (maskCol[rowOffset + k] !== col || maskMat[rowOffset + k] !== matBucket) {
                canExpand = false;
                break;
              }
            }
            if (canExpand) h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            const clearBase = (v + dv) * uLen + u;
            for (let du = 0; du < w; du += 1) {
              maskCol[clearBase + du] = 0;
            }
          }

          if (isVerticalWall) {
            const topWorldY = oy + (v + h) * vs;
            if (topWorldY > 0.05) {
              if (w * vs > 1.501 && h * vs > 1.501) {
                oversizedFlatWallQuads += 1;
              }
              if (face.nz === 1) depthPlanesPosZ.add(Math.round((oz + planeD * vs) * 100));
              else if (face.nz === -1) depthPlanesNegZ.add(Math.round((oz + planeD * vs) * 100));
              else if (face.nx === 1) depthPlanesPosX.add(Math.round((ox + planeD * vs) * 100));
              else if (face.nx === -1) depthPlanesNegX.add(Math.round((ox + planeD * vs) * 100));
            }
          }

          const corners = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];

          corners[0][face.d] = planeD;
          corners[0][face.u] = u;
          corners[0][face.v] = v;

          corners[1][face.d] = planeD;
          corners[1][face.u] = u + w;
          corners[1][face.v] = v;

          corners[2][face.d] = planeD;
          corners[2][face.u] = u + w;
          corners[2][face.v] = v + h;

          corners[3][face.d] = planeD;
          corners[3][face.u] = u;
          corners[3][face.v] = v + h;

          const bucket = buckets[matBucket];
          const baseVert = bucket.positions.length / 3;

          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const b = (col & 0xff) / 255;

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(
              ox + corners[c][0] * vs,
              oy + corners[c][1] * vs,
              oz + corners[c][2] * vs
            );
            bucket.normals.push(face.nx, face.ny, face.nz);
            bucket.colors.push(r, g, b);
          }

          if (face.flipWinding) {
            bucket.indices.push(
              baseVert,
              baseVert + 2,
              baseVert + 1,
              baseVert,
              baseVert + 3,
              baseVert + 2
            );
          } else {
            bucket.indices.push(
              baseVert,
              baseVert + 1,
              baseVert + 2,
              baseVert,
              baseVert + 2,
              baseVert + 3
            );
          }
          bucket.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const subMeshes = [];
  let totalVertices = 0;
  let totalQuads = 0;

  for (const bucket of buckets) {
    if (bucket.quadCount === 0) continue;
    const vertexCount = bucket.positions.length / 3;
    totalVertices += vertexCount;
    totalQuads += bucket.quadCount;
    subMeshes.push({
      materialKey: bucket.materialKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: bucket.quadCount,
      vertexCount,
      positions: new Float32Array(bucket.positions),
      normals: new Float32Array(bucket.normals),
      colors: new Float32Array(bucket.colors),
      indices: new Uint32Array(bucket.indices),
    });
  }

  const facadeDepthPlanes = {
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
  };

  return {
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
}
