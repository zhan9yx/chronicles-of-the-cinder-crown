/**
 * @file src/content/packs/biomes/voxelWonderBuilder.js
 * Pure JavaScript 3D micro-voxel volume stamper, 6-connected ground-support pruner,
 * multi-shade palette auditor, instanced scatter matrix builder, multi-LOD downsampler,
 * and 2D-slice greedy quad mesher for Track C surface biome wonders & rural transitions.
 *
 * Strictly zero Three.js runtime instantiation at module top level, zero smooth primitives,
 * zero external loaders, and 100% deterministic Float32Array / Uint32Array buffer generation.
 */

const SOLID_BIT = 0x01000000;
const RGB_MASK = 0x00ffffff;

/**
 * Deterministic 32-bit integer hash for procedural elevation and seed variation.
 * @param {number} x
 * @param {number} z
 * @param {number} [seed=0]
 * @returns {number}
 */
export function hashGrid2D(x, z, seed = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Smooth deterministic 2D value noise in [-1, 1].
 * @param {number} wx
 * @param {number} wz
 * @param {number} [scale=0.05]
 * @param {number} [seed=0]
 * @returns {number}
 */
export function sampleDeterministicNoise2D(wx, wz, scale = 0.05, seed = 0) {
  const sx = wx * scale;
  const sz = wz * scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const n00 = (hashGrid2D(ix, iz, seed) / 2147483647.5) - 1.0;
  const n10 = (hashGrid2D(ix + 1, iz, seed) / 2147483647.5) - 1.0;
  const n01 = (hashGrid2D(ix, iz + 1, seed) / 2147483647.5) - 1.0;
  const n11 = (hashGrid2D(ix + 1, iz + 1, seed) / 2147483647.5) - 1.0;

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return nx0 + (nx1 - nx0) * uz;
}

/**
 * Evaluates external noise callback/object if supplied, otherwise falls back to deterministic 2D noise.
 * @param {number} wx
 * @param {number} wz
 * @param {unknown} noise
 * @param {number} [scale=0.04]
 * @param {number} [seed=101]
 * @returns {number}
 */
export function evalBiomeNoise(wx, wz, noise, scale = 0.04, seed = 101) {
  if (typeof noise === 'function') {
    const val = Number(noise(wx * scale, wz * scale));
    if (Number.isFinite(val)) return val;
  } else if (noise && typeof noise === 'object') {
    if (typeof noise.sample2D === 'function') {
      const val = Number(noise.sample2D(wx * scale, wz * scale));
      if (Number.isFinite(val)) return val;
    }
    if (typeof noise.noise2D === 'function') {
      const val = Number(noise.noise2D(wx * scale, wz * scale));
      if (Number.isFinite(val)) return val;
    }
  } else if (typeof noise === 'number' && Number.isFinite(noise)) {
    return sampleDeterministicNoise2D(wx, wz, scale, (seed + Math.trunc(noise)) | 0);
  }
  return sampleDeterministicNoise2D(wx, wz, scale, seed);
}

/**
 * Quantizes a continuous height value into crisp micro-voxel geological terrace steps.
 * @param {number} value
 * @param {number} stepMeters
 * @returns {number}
 */
export function quantizeStep(value, stepMeters = 0.25) {
  return Math.round(value / stepMeters) * stepMeters;
}

/**
 * Wraps any external or internal voxel painter so both `box(...)` and `set(...)`
 * work reliably regardless of which subset a caller implements.
 * @param {object} painter
 */
export function wrapVoxelPainter(painter) {
  if (!painter || typeof painter !== 'object') {
    throw new TypeError('stampWonderFn requires a valid voxel painter object');
  }
  const hasBox = typeof painter.box === 'function';
  const hasSet = typeof painter.set === 'function';

  return {
    set(x, y, z, colorHex) {
      const ix = Math.trunc(x);
      const iy = Math.trunc(y);
      const iz = Math.trunc(z);
      if (hasSet) {
        painter.set(ix, iy, iz, colorHex);
      } else if (hasBox) {
        painter.box(ix, iy, iz, ix, iy, iz, colorHex);
      }
    },
    box(x0, y0, z0, x1, y1, z1, colorHex) {
      const ax0 = Math.min(Math.trunc(x0), Math.trunc(x1));
      const ay0 = Math.min(Math.trunc(y0), Math.trunc(y1));
      const az0 = Math.min(Math.trunc(z0), Math.trunc(z1));
      const ax1 = Math.max(Math.trunc(x0), Math.trunc(x1));
      const ay1 = Math.max(Math.trunc(y0), Math.trunc(y1));
      const az1 = Math.max(Math.trunc(z0), Math.trunc(z1));
      if (hasBox) {
        painter.box(ax0, ay0, az0, ax1, ay1, az1, colorHex);
      } else if (hasSet) {
        for (let vy = ay0; vy <= ay1; vy += 1) {
          for (let vz = az0; vz <= az1; vz += 1) {
            for (let vx = ax0; vx <= ax1; vx += 1) {
              const resolved = typeof colorHex === 'function' ? colorHex(vx, vy, vz) : colorHex;
              painter.set(vx, vy, vz, resolved);
            }
          }
        }
      }
    },
  };
}

/**
 * Compact 3D micro-voxel grid anchored with bottom plane at local y = 0.
 */
export class MicroVoxelVolume {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   * @param {number} [voxelSizeMeters=0.25]
   */
  constructor(sx, sy, sz, voxelSizeMeters = 0.25) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = voxelSizeMeters;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  index(vx, vy, vz) {
    return vx + vz * this.strideZ + vy * this.strideY;
  }

  getRaw(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.data[this.index(vx, vy, vz)];
  }

  set(vx, vy, vz, colorHex) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    if (colorHex === 0 || colorHex === null || colorHex === undefined) {
      this.data[idx] = 0;
    } else {
      this.data[idx] = (SOLID_BIT | (Number(colorHex) & RGB_MASK)) >>> 0;
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorHexOrFn) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorHexOrFn === 'function';
    const constToken = !isFn
      ? (colorHexOrFn === 0 || colorHexOrFn === null || colorHexOrFn === undefined
          ? 0
          : ((SOLID_BIT | (Number(colorHexOrFn) & RGB_MASK)) >>> 0))
      : 0;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = yOff + vz * this.strideZ + ax0;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (isFn) {
            const c = colorHexOrFn(vx, vy, vz);
            this.data[idx] = c === 0 || c === null || c === undefined
              ? 0
              : ((SOLID_BIT | (Number(c) & RGB_MASK)) >>> 0);
          } else {
            this.data[idx] = constToken;
          }
        }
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

  countDistinctColors() {
    const colors = new Set();
    for (let i = 0; i < this.data.length; i += 1) {
      const tok = this.data[i];
      if (tok !== 0) {
        colors.add(tok & RGB_MASK);
      }
    }
    return colors.size;
  }
}

/**
 * 6-connected BFS from ground slice vy === 0 that removes any disconnected floating voxels.
 * @param {MicroVoxelVolume} vol
 * @returns {number} number of floating voxels pruned
 */
export function pruneFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundCount = sx * sz;
  for (let i = 0; i < groundCount; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const vy = (curr / strideY) | 0;
    const rem = curr - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0) {
      const n = curr - 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vx + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vz + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vy > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (vy + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      data[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

function extractPrimaryToken(src) {
  const counts = new Map();
  const data = src.data;
  for (let i = 0; i < data.length; i += 1) {
    const tok = data[i];
    if (tok !== 0) {
      counts.set(tok, (counts.get(tok) || 0) + 1);
    }
  }
  let bestTok = SOLID_BIT | 0x808080;
  let bestCnt = -1;
  for (const [tok, cnt] of counts.entries()) {
    if (cnt > bestCnt) {
      bestCnt = cnt;
      bestTok = tok;
    }
  }
  return bestTok;
}

/**
 * Downsamples a source MicroVoxelVolume by an integer factor (4 or 8) using majority
 * cell occupancy and primary stone massing unification for strict monotonic LOD reduction.
 * @param {MicroVoxelVolume} src
 * @param {number} factor
 * @returns {MicroVoxelVolume}
 */
export function downsampleVolumeForLod(src, factor) {
  const step = Math.max(2, factor | 0);
  const dstSx = Math.max(1, Math.ceil(src.sx / step));
  const dstSy = Math.max(1, Math.ceil(src.sy / step));
  const dstSz = Math.max(1, Math.ceil(src.sz / step));
  const dst = new MicroVoxelVolume(dstSx, dstSy, dstSz, src.voxelSizeMeters * step);
  const primaryTok = extractPrimaryToken(src);

  for (let dy = 0; dy < dstSy; dy += 1) {
    for (let dz = 0; dz < dstSz; dz += 1) {
      for (let dx = 0; dx < dstSx; dx += 1) {
        let solidCount = 0;
        const yStart = dy * step;
        const zStart = dz * step;
        const xStart = dx * step;
        const yEnd = Math.min(src.sy, yStart + step);
        const zEnd = Math.min(src.sz, zStart + step);
        const xEnd = Math.min(src.sx, xStart + step);

        for (let sy = yStart; sy < yEnd; sy += 1) {
          for (let sz = zStart; sz < zEnd; sz += 1) {
            for (let sx = xStart; sx < xEnd; sx += 1) {
              if (src.getRaw(sx, sy, sz) !== 0) {
                solidCount += 1;
              }
            }
          }
        }

        const cellVol = (yEnd - yStart) * (zEnd - zStart) * (xEnd - xStart);
        const threshold = dy === 0 ? Math.max(1, Math.ceil(cellVol * 0.15)) : Math.max(1, Math.ceil(cellVol * 0.35));
        if (solidCount >= threshold) {
          dst.data[dst.index(dx, dy, dz)] = primaryTok;
        }
      }
    }
  }

  pruneFloatingVoxels(dst);
  return dst;
}

/**
 * Runs 2D-slice Greedy Meshing across all 6 axis-aligned directions (+X, -X, +Y, -Y, +Z, -Z),
 * merging contiguous coplanar faces of identical RGB color into maximal quads.
 *
 * @param {MicroVoxelVolume} vol
 */
export function greedyMeshMicroVoxelVolume(vol) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSizeMeters;
  const origin = [-(vol.sx * vs) * 0.5, 0, -(vol.sz * vs) * 0.5];

  const posList = [];
  const normList = [];
  const colList = [];
  const idxList = [];

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  const axisSpecs = [
    [0, 2, 1, -1],
    [1, 0, 2, -1],
    [2, 0, 1, 1],
  ];

  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];
  const c0 = [0, 0, 0];
  const c1 = [0, 0, 0];
  const c2 = [0, 0, 0];
  const c3 = [0, 0, 0];

  for (let a = 0; a < 3; a += 1) {
    const [d, u, v, crossSign] = axisSpecs[a];
    const dimD = dims[d];
    const dimU = dims[u];
    const dimV = dims[v];
    const mask = new Uint32Array(dimU * dimV);

    for (const dirSign of [1, -1]) {
      const nx = d === 0 ? dirSign : 0;
      const ny = d === 1 ? dirSign : 0;
      const nz = d === 2 ? dirSign : 0;

      for (let slice = 0; slice < dimD; slice += 1) {
        let hasAnyFace = false;
        const neighborSlice = slice + dirSign;

        for (let iv = 0; iv < dimV; iv += 1) {
          const rowOff = iv * dimU;
          for (let iu = 0; iu < dimU; iu += 1) {
            coord[d] = slice;
            coord[u] = iu;
            coord[v] = iv;
            const cur = vol.getRaw(coord[0], coord[1], coord[2]);
            let exposed = 0;
            if (cur !== 0) {
              if (neighborSlice < 0 || neighborSlice >= dimD) {
                exposed = cur;
              } else {
                nCoord[d] = neighborSlice;
                nCoord[u] = iu;
                nCoord[v] = iv;
                if (vol.getRaw(nCoord[0], nCoord[1], nCoord[2]) === 0) {
                  exposed = cur;
                }
              }
            }
            mask[rowOff + iu] = exposed;
            if (exposed !== 0) hasAnyFace = true;
          }
        }

        if (!hasAnyFace) continue;

        const planeD = origin[d] + (dirSign > 0 ? slice + 1 : slice) * vs;

        for (let iv = 0; iv < dimV; iv += 1) {
          for (let iu = 0; iu < dimU; ) {
            const tok = mask[iv * dimU + iu];
            if (tok === 0) {
              iu += 1;
              continue;
            }

            let w = 1;
            while (iu + w < dimU && mask[iv * dimU + iu + w] === tok) {
              w += 1;
            }

            let h = 1;
            outerHeight: while (iv + h < dimV) {
              const checkRow = (iv + h) * dimU;
              for (let k = 0; k < w; k += 1) {
                if (mask[checkRow + iu + k] !== tok) {
                  break outerHeight;
                }
              }
              h += 1;
            }

            for (let dy = 0; dy < h; dy += 1) {
              const clearRow = (iv + dy) * dimU;
              for (let dx = 0; dx < w; dx += 1) {
                mask[clearRow + iu + dx] = 0;
              }
            }

            const u0 = origin[u] + iu * vs;
            const u1 = origin[u] + (iu + w) * vs;
            const v0 = origin[v] + iv * vs;
            const v1 = origin[v] + (iv + h) * vs;

            if (crossSign * dirSign > 0) {
              c0[d] = planeD; c0[u] = u0; c0[v] = v0;
              c1[d] = planeD; c1[u] = u1; c1[v] = v0;
              c2[d] = planeD; c2[u] = u1; c2[v] = v1;
              c3[d] = planeD; c3[u] = u0; c3[v] = v1;
            } else {
              c0[d] = planeD; c0[u] = u0; c0[v] = v0;
              c1[d] = planeD; c1[u] = u0; c1[v] = v1;
              c2[d] = planeD; c2[u] = u1; c2[v] = v1;
              c3[d] = planeD; c3[u] = u1; c3[v] = v0;
            }

            const rgb = tok & RGB_MASK;
            const r = ((rgb >>> 16) & 0xff) / 255;
            const g = ((rgb >>> 8) & 0xff) / 255;
            const b = (rgb & 0xff) / 255;

            const baseVert = quadCount * 4;
            const corners = [c0, c1, c2, c3];
            for (let ci = 0; ci < 4; ci += 1) {
              const pt = corners[ci];
              posList.push(pt[0], pt[1], pt[2]);
              normList.push(nx, ny, nz);
              colList.push(r, g, b);
              if (pt[0] < minX) minX = pt[0];
              if (pt[1] < minY) minY = pt[1];
              if (pt[2] < minZ) minZ = pt[2];
              if (pt[0] > maxX) maxX = pt[0];
              if (pt[1] > maxY) maxY = pt[1];
              if (pt[2] > maxZ) maxZ = pt[2];
            }

            idxList.push(
              baseVert,
              baseVert + 1,
              baseVert + 2,
              baseVert,
              baseVert + 2,
              baseVert + 3
            );
            quadCount += 1;
            iu += w;
          }
        }
      }
    }
  }

  if (quadCount === 0) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
  }

  return {
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    colors: new Float32Array(colList),
    indices: new Uint32Array(idxList),
    quadCount,
    vertexCount: quadCount * 4,
    indexCount: quadCount * 6,
    solidVoxelCount: vol.countSolidVoxels(),
    distinctColorCount: vol.countDistinctColors(),
    voxelSizeMeters: vs,
    bounds: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
  };
}

/**
 * Builds deterministic column-major 4x4 affine matrices grounded at y = 0 for
 * single-batch instanced roadside / field-boundary surface transition segments.
 */
export function buildBiomeInstancedScatterTemplate(scatterSpec = {}, variantSeed = 0) {
  const count = Math.max(1, Number(scatterSpec.defaultInstanceCount ?? 6));
  const spacingM = Math.max(2.0, Number(scatterSpec.segmentSpacingM ?? 5.2));
  const instanceMatrices = new Float32Array(count * 16);
  const instanceSeeds = new Uint32Array(count);

  for (let i = 0; i < count; i += 1) {
    const h = hashGrid2D(i * 17 + 3, variantSeed, 0x5c11a);
    const jitterZ = i === 0 ? 0 : (((h & 0xff) / 255) - 0.5) * 0.4;
    const yawStep = i === 0 ? 0 : (((h >>> 8) & 3) === 3 ? 0.08 : 0);
    const scale = i === 0 ? 1 : 0.96 + (((h >>> 12) & 0xff) / 255) * 0.08;
    const c = Math.cos(yawStep) * scale;
    const s = Math.sin(yawStep) * scale;
    const tx = i === 0 ? 0 : Math.round((i - Math.floor(count / 2)) * spacingM * 1000) / 1000;
    const tz = Math.round(jitterZ * 1000) / 1000;

    const base = i * 16;
    instanceMatrices[base + 0] = c;
    instanceMatrices[base + 1] = 0;
    instanceMatrices[base + 2] = -s;
    instanceMatrices[base + 3] = 0;

    instanceMatrices[base + 4] = 0;
    instanceMatrices[base + 5] = scale;
    instanceMatrices[base + 6] = 0;
    instanceMatrices[base + 7] = 0;

    instanceMatrices[base + 8] = s;
    instanceMatrices[base + 9] = 0;
    instanceMatrices[base + 10] = c;
    instanceMatrices[base + 11] = 0;

    instanceMatrices[base + 12] = tx;
    instanceMatrices[base + 13] = 0;
    instanceMatrices[base + 14] = tz;
    instanceMatrices[base + 15] = 1;

    instanceSeeds[i] = h >>> 0;
  }

  return {
    maxBatchCount: Number(scatterSpec.maxBatchCount ?? 128),
    defaultScatterCount: count,
    matrixStride: 16,
    instanceMatrices,
    instanceSeeds,
  };
}

/**
 * Builds the lazy 3-LOD greedy micro-voxel construct and registers deterministic disposal
 * with `ctx?.scope?.onDispose`.
 *
 * @param {object} spec
 * @param {object} [ctx]
 */
export function buildBiomeWonderVisual(spec, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId = typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
    ? ctx.polityId
    : spec.defaultPolityId;
  const prosperityState = typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
    ? ctx.prosperityState
    : 'flourishing';

  const vs = spec.grid.voxelSizeMeters ?? 0.25;
  const vol0 = new MicroVoxelVolume(spec.grid.sx, spec.grid.sy, spec.grid.sz, vs);
  const cx = vol0.sx >> 1;
  const cz = vol0.sz >> 1;

  spec.stampWonderFn(vol0, cx, 0, cz, variantSeed);
  const prunedFloatingVoxelCount = pruneFloatingVoxels(vol0);

  const mesh0 = greedyMeshMicroVoxelVolume(vol0);
  const vol1 = downsampleVolumeForLod(vol0, 4);
  const mesh1 = greedyMeshMicroVoxelVolume(vol1);
  const vol2 = downsampleVolumeForLod(vol0, 8);
  const mesh2 = greedyMeshMicroVoxelVolume(vol2);

  const isInstanced = Boolean(spec.instanced);
  const instanceTemplate = isInstanced
    ? buildBiomeInstancedScatterTemplate(spec.scatter, variantSeed)
    : null;

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: 48,
      voxelSizeMeters: mesh0.voxelSizeMeters,
      quadCount: mesh0.quadCount,
      vertexCount: mesh0.vertexCount,
      geometryData: mesh0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: 140,
      voxelSizeMeters: mesh1.voxelSizeMeters,
      quadCount: mesh1.quadCount,
      vertexCount: mesh1.vertexCount,
      geometryData: mesh1,
    },
    {
      lod: 2,
      label: 'far_horizon_voxel',
      maxDistanceM: 300,
      voxelSizeMeters: mesh2.voxelSizeMeters,
      quadCount: mesh2.quadCount,
      vertexCount: mesh2.vertexCount,
      geometryData: mesh2,
    },
  ];

  const object3D = {
    name: spec.assetId,
    assetId: spec.assetId,
    category: spec.category,
    domain: spec.domain,
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    isInstancedMicroVoxel: isInstanced,
    drawCalls: spec.declaredDrawCalls ?? 2,
    castShadow: true,
    receiveShadow: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { ...mesh0.bounds.min },
      max: { ...mesh0.bounds.max },
    },
    sharedMaterialKeys: [...spec.sharedMaterialKeys],
    prunedFloatingVoxelCount,
    distinctColorCount: mesh0.distinctColorCount,
    instanceTemplate,
    lodLevels,
    geometryData: {
      positions: mesh0.positions,
      normals: mesh0.normals,
      colors: mesh0.colors,
      indices: mesh0.indices,
      quadCount: mesh0.quadCount,
      vertexCount: mesh0.vertexCount,
    },
    disposed: false,
  };

  let isDisposed = false;
  let cancelScopeHook = null;

  const dispose = () => {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;

    if (typeof cancelScopeHook === 'function') {
      const cancel = cancelScopeHook;
      cancelScopeHook = null;
      cancel();
    }

    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      indices: emptyU32,
      quadCount: 0,
      vertexCount: 0,
    };
    if (object3D.instanceTemplate) {
      object3D.instanceTemplate.instanceMatrices = null;
      object3D.instanceTemplate.instanceSeeds = null;
    }
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  };

  if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    cancelScopeHook = ctx.scope.onDispose(() => {
      cancelScopeHook = null;
      dispose();
    });
  }

  return {
    assetId: spec.assetId,
    object3D,
    dispose,
  };
}
