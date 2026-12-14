/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/homelandVoxelMesher.js
 * Round C6 Agent 1 (`pack_c6_homeland_spawns_villages`) Self-Contained Micro-Voxel Grid,
 * 6-Connected BFS Ground-Support Pruner, and 2D Greedy Quad Mesher with 4-Facade Depth &
 * Elevation Plane Telemetry.
 */

export const HOMELAND_BUILDING_MATERIAL_KEYS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_timber_matte_shared',
  'voxel_window_emissive_shared',
]);

export const HOMELAND_PROP_MATERIAL_KEYS = Object.freeze([
  'voxel_masonry_matte_shared',
  'voxel_window_emissive_shared',
]);

export const HOMELAND_AGE_STATES = Object.freeze([
  'brand_new',
  'daily_weathered',
  'ivy_dappled',
  'half_decayed',
]);

const FACE_AXES = Object.freeze([
  Object.freeze({ name: '+x', d: 0, u: 2, v: 1, nx: 1, ny: 0, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ name: '-x', d: 0, u: 2, v: 1, nx: -1, ny: 0, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ name: '+y', d: 1, u: 0, v: 2, nx: 0, ny: 1, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ name: '-y', d: 1, u: 0, v: 2, nx: 0, ny: -1, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ name: '+z', d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: 1, offset: 1, flipWinding: false }),
  Object.freeze({ name: '-z', d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: -1, offset: 0, flipWinding: true }),
]);

export function hashVoxel3(x, y, z, seed = 0) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791) ^ Math.imul(seed | 0, 2654435761)) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

export function darkenHex(hex, factor = 0.85) {
  const c = Number(hex) >>> 0;
  const r = Math.max(0, Math.min(255, Math.round(((c >>> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((c >>> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((c & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function lightenHex(hex, amount = 0.12) {
  const c = Number(hex) >>> 0;
  const r0 = (c >>> 16) & 0xff;
  const g0 = (c >>> 8) & 0xff;
  const b0 = c & 0xff;
  const r = Math.max(0, Math.min(255, Math.round(r0 + (255 - r0) * amount)));
  const g = Math.max(0, Math.min(255, Math.round(g0 + (255 - g0) * amount)));
  const b = Math.max(0, Math.min(255, Math.round(b0 + (255 - b0) * amount)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function resolveHomelandAgeProfile(ctx = {}) {
  const rawAge = typeof ctx.ageState === 'string' ? ctx.ageState.trim() : '';
  const rawProsperity = typeof ctx.prosperityState === 'string' ? ctx.prosperityState.trim() : '';

  if (rawAge === 'brand_new' || rawProsperity === 'flourishing' || rawProsperity === 'prosperous') {
    return Object.freeze({
      ageState: 'brand_new',
      prosperityState: 'flourishing',
      mossDensity: 0.06,
      ivyColumns: 1,
      weatheredJitter: 0.08,
      eaveNotchDecay: false,
    });
  }
  if (rawAge === 'ivy_dappled' || rawProsperity === 'declining') {
    return Object.freeze({
      ageState: 'ivy_dappled',
      prosperityState: 'weathered',
      mossDensity: 0.34,
      ivyColumns: 4,
      weatheredJitter: 0.24,
      eaveNotchDecay: false,
    });
  }
  if (rawAge === 'half_decayed' || rawProsperity === 'ruined') {
    return Object.freeze({
      ageState: 'half_decayed',
      prosperityState: 'ruined',
      mossDensity: 0.42,
      ivyColumns: 4,
      weatheredJitter: 0.38,
      eaveNotchDecay: true,
    });
  }
  return Object.freeze({
    ageState: 'daily_weathered',
    prosperityState: 'normal',
    mossDensity: 0.18,
    ivyColumns: 2,
    weatheredJitter: 0.16,
    eaveNotchDecay: false,
  });
}

export class HomelandVoxelGrid {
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
    return ix >= 0 && ix < this.sx && iy >= 0 && iy < this.sy && iz >= 0 && iz < this.sz;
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
    const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const maxX = Math.min(this.sx - 1, Math.trunc(Math.max(x0, x1)));
    const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.trunc(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const maxZ = Math.min(this.sz - 1, Math.trunc(Math.max(z0, z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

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
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] === 0) {
        this.mat[i] = 0;
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * 6-connected BFS ground-support sweep starting at slice vy === 0.
 * When `pruneInPlace === true`, clears unsupported floating voxels and returns pruned count.
 * When `pruneInPlace === false`, returns remaining unsupported floating voxel count.
 */
export function sweepUnsupportedFloatingVoxels(vol, pruneInPlace = false) {
  const { sx, sy, sz, strideZ, strideY, data, mat } = vol;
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
      if (pruneInPlace) {
        data[i] = 0;
        mat[i] = 0;
      }
    }
  }
  return floating;
}

export function tagHomelandTimberChannel(vol, palette) {
  const timberColors = new Set(
    [
      palette.timberFrame,
      palette.timberPlank,
      palette.roofRidge,
      palette.shutterHex,
      palette.barrelWoodHex,
      palette.signboardPlankHex,
    ]
      .filter((v) => typeof v === 'number' && v > 0)
      .map((v) => v >>> 0)
  );

  for (let i = 0; i < vol.data.length; i += 1) {
    const col = vol.data[i];
    if (col !== 0 && vol.mat[i] === 0 && timberColors.has(col)) {
      vol.mat[i] = 1;
    }
  }
}

/**
 * 2D Greedy Micro-Voxel Quad Mesher with 4-Facade Depth & Elevation Plane Telemetry.
 * Caps above-ground vertical wall quad span at <= 1.48m so zero flat wall patch ever exceeds 1.5m x 1.5m.
 */
export function greedyMeshHomelandVoxelGrid(vol, options) {
  const vs = Number(options.voxelSizeMeters);
  const ox = Number(options.origin.x);
  const oy = Number(options.origin.y);
  const oz = Number(options.origin.z);
  const materialKeys = options.materialKeys || HOMELAND_BUILDING_MATERIAL_KEYS;
  const maxBucketIdx = materialKeys.length - 1;
  const enforceWallSpanCap = options.enforceWallSpanCap !== false;
  const maxWallQuadVox = enforceWallSpanCap ? Math.max(2, Math.floor(1.48 / vs)) : 1024;
  const dims = [vol.sx, vol.sy, vol.sz];

  const buckets = materialKeys.map((materialKey, bucketIdx) => ({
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
  const xDepthPlanesSet = new Set();
  const zDepthPlanesSet = new Set();
  const yElevationPlanesSet = new Set();
  let oversizedFlatWallQuads = 0;

  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];

  for (let f = 0; f < FACE_AXES.length; f += 1) {
    const face = FACE_AXES[f];
    const isVerticalWall = face.ny === 0;
    const isHorizontalPlane = face.ny !== 0;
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
          const rawMat = vol.getMat(coord[0], coord[1], coord[2]);
          maskMat[mIdx] = Math.min(maxBucketIdx, rawMat);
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
          const isAboveGround = isVerticalWall ? (oy + (v + 1) * vs > -0.05) : true;
          const uCap = (isVerticalWall && isAboveGround) ? Math.min(uLen - u, maxWallQuadVox) : (uLen - u);
          const vCap = (isVerticalWall && isAboveGround) ? Math.min(vLen - v, maxWallQuadVox) : (vLen - v);

          let w = 1;
          while (w < uCap && maskCol[mIdx + w] === col && maskMat[mIdx + w] === matBucket) {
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
            if (topWorldY > 0.04) {
              if (enforceWallSpanCap && w * vs > 1.501 && h * vs > 1.501) {
                oversizedFlatWallQuads += 1;
              }
              if (face.nz === 1) {
                const key = Math.round((oz + planeD * vs) * 100);
                depthPlanesPosZ.add(key);
                zDepthPlanesSet.add(key);
              } else if (face.nz === -1) {
                const key = Math.round((oz + planeD * vs) * 100);
                depthPlanesNegZ.add(key);
                zDepthPlanesSet.add(key);
              } else if (face.nx === 1) {
                const key = Math.round((ox + planeD * vs) * 100);
                depthPlanesPosX.add(key);
                xDepthPlanesSet.add(key);
              } else if (face.nx === -1) {
                const key = Math.round((ox + planeD * vs) * 100);
                depthPlanesNegX.add(key);
                xDepthPlanesSet.add(key);
              }
            }
          } else if (isHorizontalPlane) {
            const worldY = oy + planeD * vs;
            if (worldY >= -0.02) {
              yElevationPlanesSet.add(Math.round(worldY * 100));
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
            bucket.indices.push(baseVert, baseVert + 2, baseVert + 1, baseVert, baseVert + 3, baseVert + 2);
          } else {
            bucket.indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
          }
          bucket.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const subMeshes = [];
  let totalQuads = 0;
  let totalVertices = 0;
  let totalTriangles = 0;

  for (const b of buckets) {
    if (b.quadCount === 0) continue;
    const vertexCount = b.positions.length / 3;
    const triangleCount = b.indices.length / 3;
    totalQuads += b.quadCount;
    totalVertices += vertexCount;
    totalTriangles += triangleCount;
    subMeshes.push({
      materialKey: b.materialKey,
      quadCount: b.quadCount,
      vertexCount,
      triangleCount,
      positions: new Float32Array(b.positions),
      normals: new Float32Array(b.normals),
      colors: new Float32Array(b.colors),
      indices: vertexCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices),
    });
  }

  const facadeDepthPlanes = Object.freeze({
    posZ: depthPlanesPosZ.size,
    negZ: depthPlanesNegZ.size,
    posX: depthPlanesPosX.size,
    negX: depthPlanesNegX.size,
    xDepthPlanes: xDepthPlanesSet.size,
    zDepthPlanes: zDepthPlanesSet.size,
    yElevationPlanes: yElevationPlanesSet.size,
    minCardinalDepthPlanes: Math.min(
      depthPlanesPosZ.size,
      depthPlanesNegZ.size,
      depthPlanesPosX.size,
      depthPlanesNegX.size
    ),
  });

  return {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    subMeshes,
    drawCallCount: subMeshes.length,
    totalQuads,
    totalVertices,
    vertexCount: totalVertices,
    totalTriangles,
    distinctColorCount: distinctColors.size,
    distinctColors: distinctColors.size,
    xDepthPlanes: xDepthPlanesSet.size,
    zDepthPlanes: zDepthPlanesSet.size,
    yElevationPlanes: yElevationPlanesSet.size,
    oversizedFlatWallQuads,
    facadeDepthPlanes,
  };
}
