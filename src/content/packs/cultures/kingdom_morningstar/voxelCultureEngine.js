/**
 * @file src/content/packs/cultures/kingdom_morningstar/voxelCultureEngine.js
 * Pure JavaScript 3D micro-voxel sculpting, 6-connected floating-voxel pruning,
 * multi-LOD downsampling, and 2D-slice greedy meshing engine for Track C
 * `pack_c3_culture_kingdom_morningstar` (12 Morningstar Crown Lands cultural assets).
 *
 * Aesthetic language:
 * - Warm-white chamfered ashlar limestone arches (0xe8e0d0 / 0xd6cbb8 / 0x8f877b)
 * - Deep carved dark-oak half-timbering & jettied brackets (0x3d2718 / 0x6e492d)
 * - Weathered blue-grey slate steep roofs (0x4b5868 / 0x3a4552)
 * - Griffin-Crown gold-thread heraldry & royal azure accents (0xd9a441 / 0x1e3a8a)
 */

const SOLID_BIT = 0x01000000;
const RGB_MASK = 0x00ffffff;

export const MORNINGSTAR_PALETTE = Object.freeze({
  ashlarLight: 0xe8e0d0,
  ashlarWarm: 0xd6cbb8,
  ashlarQuoin: 0x8f877b,
  foundationStone: 0x6b655c,
  darkOak: 0x3d2718,
  carvedOak: 0x6e492d,
  slatePrimary: 0x4b5868,
  slateDark: 0x3a4552,
  royalAzure: 0x1e3a8a,
  griffinGold: 0xd9a441,
  brightGold: 0xfbbf24,
  crimsonSeal: 0x991b1b,
  parchment: 0xf5eedc,
  silverSteel: 0xcbd5e1,
  pewter: 0x64748b,
  warmEmber: 0xf97316,
  meadAmber: 0xd97706,
  courtyardMoss: 0x5c7a38,
  venisonCrust: 0xc68642,
  venisonCore: 0x8c2d2d,
});

export class MicroVoxelVolume {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   * @param {number} [voxelSizeMeters=0.05]
   * @param {number} [originY=0]
   */
  constructor(sx, sy, sz, voxelSizeMeters = 0.05, originY = 0) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = voxelSizeMeters;
    this.originY = originY;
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

  box(x0, y0, z0, x1, y1, z1, colorHex) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const tok = colorHex === 0 || colorHex === null || colorHex === undefined
      ? 0
      : ((SOLID_BIT | (Number(colorHex) & RGB_MASK)) >>> 0);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = yOff + vz * this.strideZ + ax0;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          this.data[idx] = tok;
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
}

/**
 * 6-connected BFS seeded from the base slice vy === 0 so 100% of unsupported
 * floating voxels are pruned.
 * @param {MicroVoxelVolume} vol
 * @returns {number}
 */
export function pruneFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseCount = sx * sz;
  for (let i = 0; i < baseCount; i += 1) {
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
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (vx + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (vz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (vz + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (vy > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (vy + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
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
  for (let i = 0; i < src.data.length; i += 1) {
    const tok = src.data[i];
    if (tok !== 0) counts.set(tok, (counts.get(tok) || 0) + 1);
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

export function downsampleVolumeForLod(src, factor, fillRatio = 0.20) {
  const step = Math.max(2, factor | 0);
  const dstSx = Math.max(1, Math.ceil(src.sx / step));
  const dstSy = Math.max(1, Math.ceil(src.sy / step));
  const dstSz = Math.max(1, Math.ceil(src.sz / step));
  const dst = new MicroVoxelVolume(dstSx, dstSy, dstSz, src.voxelSizeMeters * step, src.originY);
  const primaryTok = extractPrimaryToken(src);

  for (let dy = 0; dy < dstSy; dy += 1) {
    for (let dz = 0; dz < dstSz; dz += 1) {
      for (let dx = 0; dx < dstSx; dx += 1) {
        let solidCount = 0;
        const y0 = dy * step;
        const z0 = dz * step;
        const x0 = dx * step;
        const y1 = Math.min(src.sy, y0 + step);
        const z1 = Math.min(src.sz, z0 + step);
        const x1 = Math.min(src.sx, x0 + step);

        for (let sy = y0; sy < y1; sy += 1) {
          for (let sz = z0; sz < z1; sz += 1) {
            for (let sx = x0; sx < x1; sx += 1) {
              if (src.getRaw(sx, sy, sz) !== 0) solidCount += 1;
            }
          }
        }

        const cellVol = (y1 - y0) * (z1 - z0) * (x1 - x0);
        const threshold = dy === 0 ? 1 : Math.max(1, Math.ceil(cellVol * fillRatio));
        if (solidCount >= threshold) {
          dst.data[dst.index(dx, dy, dz)] = primaryTok;
        }
      }
    }
  }

  pruneFloatingVoxels(dst);
  return dst;
}

function simplifyVolumeToBoundingPrism(src) {
  const dst = new MicroVoxelVolume(src.sx, src.sy, src.sz, src.voxelSizeMeters, src.originY);
  const primaryHex = extractPrimaryToken(src) & RGB_MASK;
  let minX = src.sx;
  let maxX = -1;
  let maxY = 0;
  let minZ = src.sz;
  let maxZ = -1;

  for (let vy = 0; vy < src.sy; vy += 1) {
    for (let vz = 0; vz < src.sz; vz += 1) {
      for (let vx = 0; vx < src.sx; vx += 1) {
        if (src.getRaw(vx, vy, vz) !== 0) {
          if (vx < minX) minX = vx;
          if (vx > maxX) maxX = vx;
          if (vy > maxY) maxY = vy;
          if (vz < minZ) minZ = vz;
          if (vz > maxZ) maxZ = vz;
        }
      }
    }
  }

  if (maxX < minX || maxZ < minZ) {
    dst.set(src.sx >> 1, 0, src.sz >> 1, primaryHex);
  } else {
    dst.box(minX, 0, minZ, maxX, maxY, maxZ, primaryHex);
  }
  return dst;
}

/**
 * 2D-slice Greedy Meshing across all 6 axis-aligned directions with outward CCW winding.
 * @param {MicroVoxelVolume} vol
 */
export function greedyMeshMicroVoxelVolume(vol) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSizeMeters;
  const origin = [
    Number((-(vol.sx * vs) * 0.5).toFixed(6)),
    Number(vol.originY.toFixed(6)),
    Number((-(vol.sz * vs) * 0.5).toFixed(6)),
  ];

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
        const planeD = Number((origin[d] + (dirSign > 0 ? slice + 1 : slice) * vs).toFixed(6));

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
                if (mask[checkRow + iu + k] !== tok) break outerHeight;
              }
              h += 1;
            }

            for (let dy = 0; dy < h; dy += 1) {
              const clearRow = (iv + dy) * dimU;
              for (let dx = 0; dx < w; dx += 1) {
                mask[clearRow + iu + dx] = 0;
              }
            }

            const u0 = Number((origin[u] + iu * vs).toFixed(6));
            const u1 = Number((origin[u] + (iu + w) * vs).toFixed(6));
            const v0 = Number((origin[v] + iv * vs).toFixed(6));
            const v1 = Number((origin[v] + (iv + h) * vs).toFixed(6));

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
    voxelSizeMeters: vs,
    bounds: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
  };
}

/* ============================================================================
 * 12 Morningstar Crown Lands Cultural Micro-Voxel Sculptors
 * ========================================================================== */

export function sculptGriffinChanceryManor(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Deep anti-floating foundation skirt (-2.4m to 0.0m -> vy = 0..12)
  vol.box(cx - 17, 0, cz - 14, cx + 17, 11, cz + 14, P.foundationStone);
  vol.box(cx - 17, 12, cz - 14, cx + 17, 12, cz + 14, P.ashlarQuoin);

  // Ground story chamfered ashlar masonry shell (vy = 13..27, height 3.0m)
  vol.box(cx - 16, 13, cz - 13, cx + 16, 27, cz + 13, P.ashlarWarm);
  vol.box(cx - 14, 13, cz - 11, cx + 14, 26, cz + 11, 0);
  vol.box(cx - 16, 13, cz + 11, cx - 14, 27, cz + 13, P.ashlarQuoin);
  vol.box(cx + 14, 13, cz + 11, cx + 16, 27, cz + 13, P.ashlarQuoin);
  // Wide chamfered stone arch portal on +Z (width 8 voxels = 1.60m >= 1.35m)
  vol.box(cx - 4, 13, cz + 11, cx + 3, 24, cz + 13, 0);
  vol.box(cx - 5, 25, cz + 12, cx + 4, 26, cz + 13, P.ashlarQuoin);

  // Jettied overhanging half-timbered upper story (vy = 28..41)
  vol.box(cx - 18, 28, cz - 15, cx + 18, 28, cz + 16, P.darkOak);
  vol.box(cx - 18, 29, cz - 15, cx + 18, 41, cz + 16, P.ashlarLight);
  vol.box(cx - 16, 29, cz - 13, cx + 16, 40, cz + 14, 0);

  vol.box(cx - 18, 28, cz + 16, cx + 18, 29, cz + 16, P.darkOak);
  vol.box(cx - 18, 41, cz + 16, cx + 18, 41, cz + 16, P.darkOak);
  for (const bx of [cx - 16, cx - 6, cx + 5, cx + 15]) {
    vol.box(bx, 25, cz + 13, bx + 1, 28, cz + 15, P.carvedOak);
    vol.box(bx, 29, cz + 16, bx + 1, 41, cz + 16, P.darkOak);
  }
  vol.box(cx - 3, 31, cz + 16, cx + 2, 39, cz + 16, P.royalAzure);
  vol.box(cx - 1, 33, cz + 16, cx, 37, cz + 16, P.griffinGold);

  // Side timber stair bay wing (+X asymmetric volume)
  vol.box(cx + 17, 0, cz - 6, cx + 22, 12, cz + 6, P.foundationStone);
  vol.box(cx + 17, 13, cz - 6, cx + 22, 32, cz + 6, P.carvedOak);
  vol.box(cx + 17, 33, cz - 7, cx + 23, 35, cz + 7, P.slateDark);

  // Steep weathered blue-grey slate pitched roof along Z (vy = 42..53)
  for (let step = 0; step < 10; step += 1) {
    const span = Math.max(1, 19 - step * 2);
    const vy = 42 + step;
    const roofCol = (step & 1) === 0 ? P.slatePrimary : P.slateDark;
    vol.box(cx - span, vy, cz - 16, cx + span, vy, cz + 17, roofCol);
  }
  vol.box(cx - 1, 52, cz - 16, cx + 1, 53 + shift, cz + 17, P.griffinGold);
  vol.box(cx - 14, 42, cz - 11, cx - 10, 56 + shift, cz - 7, P.ashlarQuoin);
}

export function sculptAbbeyMeaderyCloister(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Compound foundation skirt (-2.4m to 0.0m -> vy = 0..12)
  vol.box(cx - 21, 0, cz - 21, cx + 21, 11, cz + 21, P.foundationStone);
  vol.box(cx - 21, 12, cz - 21, cx + 21, 12, cz + 21, P.ashlarQuoin);
  vol.box(cx - 10, 12, cz - 4, cx + 10, 12, cz + 12, P.courtyardMoss);
  vol.box(cx - 3, 13, cz + 2, cx + 3, 16, cz + 6, P.carvedOak);
  vol.box(cx - 2, 16, cz + 3, cx + 2, 16, cz + 5, P.meadAmber);

  // Rear principal abbey brewing hall (-Z wing)
  vol.box(cx - 20, 13, cz - 20, cx + 20, 31, cz - 6, P.ashlarLight);
  vol.box(cx - 18, 13, cz - 18, cx + 18, 29, cz - 8, 0);
  vol.box(cx - 4, 13, cz - 8, cx + 3, 24, cz - 6, 0);
  vol.box(cx - 20, 24, cz - 6, cx + 20, 25, cz - 6, P.darkOak);

  for (let step = 0; step < 8; step += 1) {
    const zMin = cz - 21 + step;
    const zMax = cz - 5 - step;
    if (zMin <= zMax) {
      vol.box(cx - 21, 32 + step, zMin, cx + 21, 32 + step, zMax, (step & 1) ? P.slateDark : P.slatePrimary);
    }
  }
  vol.box(cx + 13, 32, cz - 17, cx + 17, 45 + shift, cz - 13, P.ashlarQuoin);

  // West and East vaulted cloister arcade wings
  vol.box(cx - 20, 13, cz - 5, cx - 12, 24, cz + 19, P.ashlarWarm);
  vol.box(cx - 21, 25, cz - 5, cx - 11, 27, cz + 19, P.slatePrimary);
  vol.box(cx + 12, 13, cz - 5, cx + 20, 24, cz + 19, P.ashlarWarm);
  vol.box(cx + 11, 25, cz - 5, cx + 21, 27, cz + 19, P.slatePrimary);

  // Front chamfered stone gatehouse wall with wide portal (1.60m >= 1.35m)
  vol.box(cx - 11, 13, cz + 15, cx + 11, 24, cz + 19, P.ashlarLight);
  vol.box(cx - 4, 13, cz + 15, cx + 3, 22, cz + 19, 0);
  vol.box(cx - 11, 25, cz + 14, cx + 11, 27, cz + 20, P.slateDark);
  vol.box(cx - 2, 23, cz + 19, cx + 1, 24, cz + 19, P.griffinGold);
}

export function sculptRoyalSealOakDesk(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 20, 0, cz - 6, cx + 20, 2, cz + 6, P.darkOak);
  vol.box(cx - 19, 3, cz - 5, cx + 19, 17, cz + 5, P.carvedOak);
  vol.box(cx - 9, 3, cz - 5, cx + 9, 14, cz - 1, 0);
  vol.box(cx - 14, 8, cz + 5, cx + 14, 13, cz + 5, P.royalAzure);
  vol.box(cx - 4, 9, cz + 5, cx + 4, 12, cz + 5, P.griffinGold);

  vol.box(cx - 21, 18, cz - 7, cx + 21, 19, cz + 7, P.darkOak);
  vol.box(cx - 21, 20, cz + 4, cx + 21, 21, cz + 7, P.carvedOak);

  vol.box(cx - 8, 20, cz - 3, cx + 4, 20, cz + 2, P.parchment);
  vol.box(cx + 1, 20, cz + 0, cx + 3, 20, cz + 1, P.crimsonSeal);
  vol.box(cx + 9, 20, cz - 2, cx + 12, 23 + shift, cz + 1, P.griffinGold);
}

export function sculptStainedHeraldicHearth(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 14, 0, cz - 11, cx + 14, 2, cz + 11, P.foundationStone);
  vol.box(cx - 13, 3, cz - 10, cx + 13, 22, cz + 4, P.ashlarLight);

  vol.box(cx - 8, 3, cz - 5, cx + 8, 16, cz + 4, 0);
  vol.box(cx - 6, 3, cz - 4, cx + 6, 5, cz + 0, P.darkOak);
  vol.box(cx - 5, 6, cz - 3, cx + 5, 8 + shift, cz - 1, P.warmEmber);
  vol.box(cx - 3, 10, cz - 3, cx + 3, 14, cz + 1, P.pewter);

  vol.box(cx - 15, 23, cz - 10, cx + 15, 25, cz + 6, P.darkOak);

  vol.box(cx - 11, 26, cz - 10, cx + 11, 43, cz + 2, P.ashlarWarm);
  vol.box(cx - 6, 29, cz + 2, cx + 6, 38, cz + 2, P.royalAzure);
  vol.box(cx - 3, 31, cz + 2, cx + 3, 36, cz + 2, P.brightGold);
}

export function sculptChancellorSurcoat(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 5, 0, cz - 4, cx + 5, 1, cz + 4, P.darkOak);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 7, cz + 1, P.carvedOak);

  vol.box(cx - 5, 6, cz - 3, cx + 5, 11, cz + 3, P.royalAzure);
  vol.box(cx - 2, 6, cz + 3, cx + 2, 11, cz + 3, P.ashlarLight);
  vol.box(cx - 5, 12, cz - 3, cx + 5, 13, cz + 3, P.griffinGold);

  vol.box(cx - 6, 14, cz - 3, cx + 6, 24, cz + 3, P.royalAzure);
  vol.box(cx - 2, 14, cz + 3, cx + 2, 23, cz + 3, P.brightGold);
  vol.box(cx - 9, 16, cz - 2, cx - 7, 24, cz + 2, P.ashlarLight);
  vol.box(cx + 7, 16, cz - 2, cx + 9, 24, cz + 2, P.ashlarLight);
  vol.box(cx - 9, 23, cz - 2, cx - 6, 25 + shift, cz + 2, P.griffinGold);
  vol.box(cx + 6, 23, cz - 2, cx + 9, 25 + shift, cz + 2, P.griffinGold);
}

export function sculptGriffinCoronet(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 6, 0, cz - 6, cx + 6, 2, cz + 6, P.darkOak);
  vol.box(cx - 5, 3, cz - 5, cx + 5, 4, cz + 5, P.crimsonSeal);

  vol.box(cx - 4, 5, cz - 4, cx + 4, 7, cz + 4, P.griffinGold);
  vol.box(cx - 2, 6, cz - 2, cx + 2, 7, cz + 2, P.crimsonSeal);

  vol.box(cx - 1, 8, cz + 3, cx + 1, 11 + shift, cz + 4, P.brightGold);
  vol.box(cx - 3, 8, cz + 3, cx + 3, 9, cz + 4, P.brightGold);
  vol.set(cx, 7, cz + 4, P.royalAzure);
  vol.box(cx - 4, 8, cz - 1, cx - 3, 10, cz + 1, P.brightGold);
  vol.box(cx + 3, 8, cz - 1, cx + 4, 10, cz + 1, P.brightGold);
}

export function sculptSunbladeClaymore(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Chamfered stone weapon stand grounded at vy = 0
  vol.box(cx - 5, 0, cz - 3, cx + 5, 2, cz + 3, P.ashlarQuoin);
  vol.box(cx - 3, 3, cz - 2, cx + 3, 4, cz + 2, P.darkOak);

  // Upright silvered claymore blade with sun-gold fuller
  vol.box(cx - 1, 5, cz, cx + 1, 25, cz, P.silverSteel);
  vol.box(cx, 8, cz, cx, 23, cz, P.brightGold);

  // Winged griffin brass crossguard, oak grip, and sun pommel
  vol.box(cx - 6, 26, cz - 1, cx + 6, 27, cz + 1, P.griffinGold);
  vol.box(cx, 28, cz, cx, 33, cz, P.darkOak);
  vol.box(cx - 1, 34, cz - 1, cx + 1, 35 + shift, cz + 1, P.griffinGold);
}

export function sculptAbbeyChimePsaltery(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 7, 0, cz - 3, cx + 7, 1, cz + 3, P.darkOak);
  vol.box(cx - 6, 2, cz - 2, cx + 6, 3, cz + 2, P.griffinGold);

  vol.box(cx - 7, 4, cz - 1, cx + 7, 9, cz + 1, P.carvedOak);
  vol.box(cx - 5, 10, cz - 1, cx + 5, 14, cz + 1, P.carvedOak);
  vol.box(cx - 3, 15, cz - 1, cx + 3, 18 + shift, cz + 1, P.darkOak);

  vol.box(cx - 3, 6, cz + 1, cx + 3, 14, cz + 1, P.silverSteel);
  vol.box(cx - 1, 9, cz + 1, cx + 1, 11, cz + 1, P.brightGold);
}

export function sculptVenisonWellington(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 8, 0, cz - 6, cx + 8, 1, cz + 6, P.silverSteel);
  vol.box(cx - 7, 2, cz - 5, cx + 7, 2, cz + 5, P.griffinGold);

  vol.box(cx - 5, 3, cz - 3, cx + 4, 7 + shift, cz + 3, P.venisonCrust);
  vol.box(cx + 4, 3, cz - 2, cx + 5, 6, cz + 2, P.darkOak);
  vol.box(cx + 5, 4, cz - 1, cx + 5, 5, cz + 1, P.venisonCore);
  vol.box(cx - 6, 3, cz + 2, cx - 4, 4, cz + 4, P.courtyardMoss);
}

export function sculptAbbeyMeadCarafe(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 7, 0, cz - 5, cx + 7, 1, cz + 5, P.darkOak);

  vol.box(cx - 5, 2, cz - 3, cx + 1, 9, cz + 3, P.meadAmber);
  vol.box(cx - 3, 10, cz - 1, cx - 1, 13, cz + 1, P.meadAmber);
  vol.box(cx - 3, 14, cz - 1, cx - 1, 15 + shift, cz + 1, P.pewter);

  vol.box(cx + 3, 2, cz - 2, cx + 6, 7, cz + 1, P.pewter);
  vol.box(cx + 4, 7, cz - 1, cx + 5, 7, cz, P.brightGold);
}

export function sculptFirstKingSignet(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 6, 0, cz - 5, cx + 6, 4, cz + 5, P.darkOak);
  vol.box(cx - 6, 4, cz - 5, cx + 6, 4, cz + 5, P.griffinGold);
  vol.box(cx - 5, 5, cz - 4, cx + 5, 5, cz + 4, P.crimsonSeal);

  vol.box(cx - 6, 5, cz - 5, cx + 6, 12, cz - 4, P.darkOak);
  vol.box(cx - 4, 7, cz - 4, cx + 4, 10, cz - 4, P.royalAzure);

  vol.box(cx - 2, 6, cz - 1, cx + 2, 10 + shift, cz + 1, P.brightGold);
  vol.box(cx - 1, 8, cz + 1, cx + 1, 9, cz + 2, P.crimsonSeal);
}

export function sculptWheatwindCharterCasket(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 8, 0, cz - 6, cx + 8, 2, cz + 6, P.ashlarQuoin);
  vol.box(cx - 7, 3, cz - 5, cx + 7, 7, cz + 5, P.darkOak);
  vol.box(cx - 7, 8, cz - 5, cx + 7, 9, cz + 5, P.griffinGold);

  vol.box(cx - 6, 10, cz - 4, cx + 6, 11 + shift, cz + 4, P.parchment);
  vol.box(cx - 4, 11 + shift, cz + 2, cx - 2, 12 + shift, cz + 4, P.crimsonSeal);
  vol.box(cx + 2, 11 + shift, cz + 2, cx + 4, 12 + shift, cz + 4, P.crimsonSeal);
}

/**
 * Builds a lazy 3-LOD greedy micro-voxel BuiltAssetHandle and binds deterministic
 * cleanup onto `ctx?.scope?.onDispose`.
 *
 * @param {object} options
 * @param {object} [ctx]
 */
export function buildCultureVoxelHandle(options, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId = typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
    ? ctx.polityId
    : 'kingdom_morningstar';
  const prosperityState = typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
    ? ctx.prosperityState
    : 'flourishing';

  const vs = options.grid.voxelSizeMeters ?? 0.05;
  const originY = options.grid.originY ?? 0;
  const vol0 = new MicroVoxelVolume(options.grid.sx, options.grid.sy, options.grid.sz, vs, originY);
  options.sculptFn(vol0, variantSeed);
  pruneFloatingVoxels(vol0);

  const mesh0 = greedyMeshMicroVoxelVolume(vol0);
  const maxDim = Math.max(vol0.sx, vol0.sy, vol0.sz);
  const f1 = maxDim >= 32 ? 4 : 3;
  const vol1 = downsampleVolumeForLod(vol0, f1, 0.20);
  const mesh1 = greedyMeshMicroVoxelVolume(vol1);
  let vol2 = downsampleVolumeForLod(vol1, 2, 0.35);
  let mesh2 = greedyMeshMicroVoxelVolume(vol2);
  if (mesh2.quadCount >= mesh1.quadCount) {
    vol2 = simplifyVolumeToBoundingPrism(vol2);
    mesh2 = greedyMeshMicroVoxelVolume(vol2);
  }

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: options.category === 'building' ? 65 : 24,
      voxelSizeMeters: mesh0.voxelSizeMeters,
      quadCount: mesh0.quadCount,
      vertexCount: mesh0.vertexCount,
      geometryData: mesh0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: options.category === 'building' ? 160 : 60,
      voxelSizeMeters: mesh1.voxelSizeMeters,
      quadCount: mesh1.quadCount,
      vertexCount: mesh1.vertexCount,
      geometryData: mesh1,
    },
    {
      lod: 2,
      label: 'far_silhouette_voxel',
      maxDistanceM: options.category === 'building' ? 320 : 130,
      voxelSizeMeters: mesh2.voxelSizeMeters,
      quadCount: mesh2.quadCount,
      vertexCount: mesh2.vertexCount,
      geometryData: mesh2,
    },
  ];

  const object3D = {
    name: options.assetId,
    assetId: options.assetId,
    category: options.category,
    domain: 'cultures',
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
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
    sharedMaterialKeys: [...options.sharedMaterialKeys],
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
    assetId: options.assetId,
    object3D,
    dispose,
  };
}
