/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/voxelTourneyEngine.js
 * Pure JavaScript 3D micro-voxel sculpting, 6-connected floating-voxel pruning,
 * multi-LOD downsampling, and 2D-slice greedy meshing engine for Track C
 * `pack_c4_culture_morningstar_harvest_tourney` (12 Morningstar Harvest Tourney &
 * Golden-Ear Fair cultural assets).
 *
 * Aesthetic language:
 * - Royal azure & sun-wheat gold scalloped tourney canopies (0x1e3a8a / 0xfbbf24 / 0xd9a441)
 * - Warm-white chamfered ashlar limestone arches & colonnades (0xe8e0d0 / 0xd6cbb8 / 0x8f877b)
 * - Kiln-fired red-brick domed bakery ovens & chimneys (0x9a3412 / 0x7c2d12 / 0xf97316)
 * - Golden-ear heraldic tourney lances, polished plate & harvest brioche feast
 */

const SOLID_BIT = 0x01000000;
const RGB_MASK = 0x00ffffff;

export const TOURNEY_PALETTE = Object.freeze({
  ashlarLight: 0xe8e0d0,
  ashlarWarm: 0xd6cbb8,
  ashlarQuoin: 0x8f877b,
  foundationStone: 0x6b655c,
  darkOak: 0x3d2718,
  carvedOak: 0x6e492d,
  wickerGold: 0xb47b38,
  kilnBrick: 0x9a3412,
  kilnBrickDark: 0x7c2d12,
  slatePrimary: 0x4b5868,
  slateDark: 0x3a4552,
  royalAzure: 0x1e3a8a,
  griffinGold: 0xd9a441,
  wheatGold: 0xfbbf24,
  crimsonBanner: 0x991b1b,
  linenIvory: 0xf5eedc,
  silverPlate: 0xcbd5e1,
  steelDark: 0x64748b,
  hearthEmber: 0xf97316,
  honeyGlaze: 0xd97706,
  briocheCrust: 0xc68642,
  turfGreen: 0x5c7a38,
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
 * 6-connected BFS seeded from the bottom slice vy === 0 so 100% of floating
 * voxels are removed deterministically.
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

function simplifyVolumeToSteppedTwoTier(src) {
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
    const midY = Math.max(0, maxY >> 1);
    dst.box(minX, 0, minZ, maxX, midY, maxZ, primaryHex);
    const inX0 = Math.min(maxX, minX + 1);
    const inX1 = Math.max(inX0, maxX - 1);
    if (maxY > midY) {
      dst.box(inX0, midY + 1, minZ, inX1, maxY, maxZ, primaryHex);
    }
  }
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
 * 12 Morningstar Harvest Tourney & Golden-Ear Fair Micro-Voxel Sculptors
 * ========================================================================== */

export function sculptJoustingGrandstandPavilion(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Anti-floating foundation skirt (-2.4m to 0.0m -> vy = 0..12 at 0.20m)
  vol.box(cx - 21, 0, cz - 20, cx + 21, 11, cz + 20, P.foundationStone);
  vol.box(cx - 21, 12, cz - 20, cx + 21, 12, cz + 20, P.ashlarQuoin);

  // Jousting lists turf lane & central oak tilt rail barrier
  vol.box(cx - 14, 12, cz - 4, cx + 14, 12, cz + 14, P.turfGreen);
  vol.box(cx - 12, 13, cz + 5, cx + 12, 16, cz + 5, P.darkOak);
  vol.box(cx - 12, 17, cz + 5, cx + 12, 17, cz + 5, P.griffinGold);

  // Elevated rear royal viewing grandstand (-Z wing, vy = 13..31)
  vol.box(cx - 20, 13, cz - 19, cx + 20, 23, cz - 6, P.ashlarWarm);
  vol.box(cx - 18, 13, cz - 17, cx + 18, 21, cz - 8, 0);
  vol.box(cx - 4, 13, cz - 8, cx + 3, 21, cz - 6, 0);
  // Tiered oak seating benches and royal box
  vol.box(cx - 18, 24, cz - 18, cx + 18, 25, cz - 12, P.carvedOak);
  vol.box(cx - 6, 24, cz - 11, cx + 6, 27, cz - 6, P.crimsonBanner);
  vol.box(cx - 2, 25, cz - 6, cx + 2, 27, cz - 6, P.wheatGold);

  // Chamfered ashlar canopy pillars supporting royal azure & gold scalloped tent roof
  for (const px of [cx - 19, cx - 7, cx + 6, cx + 18]) {
    vol.box(px, 24, cz - 18, px + 1, 35, cz - 17, P.ashlarLight);
    vol.box(px, 24, cz - 7, px + 1, 35, cz - 6, P.ashlarLight);
  }

  // Striped royal azure & wheat-gold awning canopy with overhanging valance
  for (let stripe = -20; stripe <= 18; stripe += 4) {
    const col = ((stripe + 20) & 4) === 0 ? P.royalAzure : P.wheatGold;
    vol.box(cx + stripe, 36, cz - 19, cx + Math.min(20, stripe + 3), 39, cz - 4, col);
  }
  vol.box(cx - 14, 40, cz - 16, cx + 14, 42, cz - 8, P.royalAzure);
  vol.box(cx - 5, 43, cz - 14, cx + 5, 45 + shift, cz - 10, P.wheatGold);

  // East & West heraldic arcade wings + front triumphal arch (door width 8 voxels = 1.60m >= 1.40m)
  vol.box(cx - 20, 13, cz - 5, cx - 16, 23, cz + 18, P.ashlarLight);
  vol.box(cx + 16, 13, cz - 5, cx + 20, 23, cz + 18, P.ashlarLight);
  vol.box(cx - 15, 13, cz + 15, cx + 15, 23, cz + 18, P.ashlarWarm);
  vol.box(cx - 4, 13, cz + 15, cx + 3, 21, cz + 18, 0);
  vol.box(cx - 6, 24, cz + 14, cx + 5, 26, cz + 19, P.royalAzure);
  vol.box(cx - 2, 24, cz + 19, cx + 1, 26, cz + 19, P.wheatGold);
}

export function sculptSunwheatBakeryTeahouse(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Anti-floating foundation skirt (-2.2m to 0.0m -> vy = 0..10 at 0.20m; vy = 11 is ground slab)
  vol.box(cx - 17, 0, cz - 14, cx + 17, 10, cz + 14, P.foundationStone);
  vol.box(cx - 17, 11, cz - 14, cx + 17, 11, cz + 14, P.ashlarQuoin);

  // Ground floor warm ashlar & red-brick bakery shopfront (vy = 12..25)
  vol.box(cx - 16, 12, cz - 13, cx + 16, 25, cz + 12, P.ashlarWarm);
  vol.box(cx - 14, 12, cz - 11, cx + 14, 24, cz + 10, 0);
  vol.box(cx - 16, 12, cz + 11, cx - 6, 18, cz + 12, P.kilnBrick);
  vol.box(cx - 14, 18, cz + 11, cx - 7, 22, cz + 13, P.carvedOak);
  vol.box(cx - 13, 19, cz + 13, cx - 8, 19, cz + 13, P.briocheCrust);

  // Wide customer doorway on +Z (8 voxels = 1.60m >= 1.35m) + hanging wheat signboard
  vol.box(cx - 3, 12, cz + 10, cx + 4, 22, cz + 12, 0);
  vol.box(cx + 6, 20, cz + 12, cx + 7, 21, cz + 15, P.darkOak);
  vol.box(cx + 6, 17, cz + 14, cx + 7, 19, cz + 16, P.wheatGold);

  // Scalloped royal-azure & gold bakery street awning
  vol.box(cx - 16, 23, cz + 13, cx + 15, 24, cz + 15, P.royalAzure);
  vol.box(cx - 10, 23, cz + 15, cx + 8, 24, cz + 15, P.wheatGold);

  // Upper half-timbered teahouse loft (vy = 26..37)
  vol.box(cx - 17, 26, cz - 14, cx + 17, 26, cz + 13, P.darkOak);
  vol.box(cx - 17, 27, cz - 14, cx + 17, 37, cz + 13, P.ashlarLight);
  vol.box(cx - 15, 27, cz - 12, cx + 15, 36, cz + 11, 0);
  for (const bx of [cx - 16, cx - 5, cx + 5, cx + 15]) {
    vol.box(bx, 27, cz + 13, bx + 1, 37, cz + 13, P.darkOak);
  }

  // Steep blue-grey slate pitched roof + tall kiln-fired red-brick bakery chimney
  for (let step = 0; step < 9; step += 1) {
    const span = Math.max(1, 18 - step * 2);
    vol.box(
      cx - span,
      38 + step,
      cz - 14,
      cx + span,
      38 + step,
      cz + 14,
      (step & 1) === 0 ? P.slatePrimary : P.slateDark
    );
  }
  vol.box(cx - 16, 12, cz - 10, cx - 12, 49 + shift, cz - 6, P.kilnBrick);
  vol.box(cx - 15, 49 + shift, cz - 9, cx - 13, 50 + shift, cz - 7, P.kilnBrickDark);
}

export function sculptBrickDomeBreadOven(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Chamfered ashlar base pedestal with firewood storage alcove
  vol.box(cx - 13, 0, cz - 11, cx + 13, 2, cz + 11, P.foundationStone);
  vol.box(cx - 13, 3, cz - 11, cx + 13, 12, cz + 11, P.ashlarWarm);
  vol.box(cx - 6, 3, cz + 3, cx + 6, 9, cz + 11, 0);

  // Oak peel work ledge & stepped red-brick arched baking dome
  vol.box(cx - 14, 13, cz - 11, cx + 14, 14, cz + 12, P.darkOak);
  vol.box(cx - 12, 15, cz - 10, cx + 12, 24, cz + 9, P.kilnBrick);
  vol.box(cx - 9, 25, cz - 8, cx + 9, 29, cz + 6, P.kilnBrickDark);

  // Glowing oven mouth with baking golden brioche loaf
  vol.box(cx - 5, 15, cz + 2, cx + 5, 21, cz + 9, 0);
  vol.box(cx - 4, 15, cz + 3, cx + 4, 16, cz + 7, P.hearthEmber);
  vol.box(cx - 2, 17, cz + 4, cx + 2, 18, cz + 7, P.briocheCrust);

  // Stepped brick flue chimney
  vol.box(cx - 4, 30, cz - 6, cx + 4, 38 + shift, cz - 1, P.kilnBrick);
}

export function sculptHeraldicLanceArmorRack(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Heavy dark-oak trestle base (2x1 footprint)
  vol.box(cx - 13, 0, cz - 5, cx + 13, 3, cz + 5, P.darkOak);

  // Central heraldic backboard & silver tourney cuirass bust
  vol.box(cx - 6, 4, cz - 2, cx + 6, 26, cz, P.royalAzure);
  vol.box(cx - 2, 9, cz, cx + 2, 22, cz, P.wheatGold);
  vol.box(cx - 5, 12, cz + 1, cx + 5, 22, cz + 3, P.silverPlate);
  vol.box(cx - 2, 15, cz + 3, cx + 2, 19, cz + 3, P.griffinGold);

  // Twin upright tourney lances flanking the armor stand
  for (const lx of [cx - 10, cx + 10]) {
    vol.box(lx, 4, cz, lx, 34 + shift, cz, P.linenIvory);
    vol.box(lx - 1, 13, cz - 1, lx + 1, 14, cz + 1, P.griffinGold);
    vol.box(lx, 30 + shift, cz + 1, lx, 33 + shift, cz + 2, P.crimsonBanner);
  }
}

export function sculptTourneyChampionCuirass(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  vol.box(cx - 5, 0, cz - 4, cx + 5, 1, cz + 4, P.darkOak);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 7, cz + 1, P.carvedOak);

  // Royal azure padded tassets & gold belt
  vol.box(cx - 6, 6, cz - 3, cx + 6, 11, cz + 3, P.royalAzure);
  vol.box(cx - 6, 12, cz - 3, cx + 6, 13, cz + 3, P.griffinGold);

  // Polished silver-steel breastplate with wheat-gold filigree crest
  vol.box(cx - 6, 14, cz - 3, cx + 6, 24, cz + 3, P.silverPlate);
  vol.box(cx - 2, 16, cz + 3, cx + 2, 22, cz + 3, P.wheatGold);

  // Stepped gilded tourney pauldrons
  vol.box(cx - 9, 19, cz - 3, cx - 7, 25 + shift, cz + 3, P.griffinGold);
  vol.box(cx + 7, 19, cz - 3, cx + 9, 25 + shift, cz + 3, P.griffinGold);
}

export function sculptHarvestRibbonBreeches(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Grounded oak tailor plinth & dark leather riding cuffs
  vol.box(cx - 6, 0, cz - 4, cx + 6, 1, cz + 4, P.darkOak);
  vol.box(cx - 5, 2, cz - 2, cx - 2, 9, cz + 2, P.carvedOak);
  vol.box(cx + 2, 2, cz - 2, cx + 5, 9, cz + 2, P.carvedOak);

  // Puffed royal-azure breeches with golden-wheat ribbon slashes
  vol.box(cx - 6, 10, cz - 3, cx - 1, 18, cz + 3, P.royalAzure);
  vol.box(cx + 1, 10, cz - 3, cx + 6, 18, cz + 3, P.royalAzure);
  vol.box(cx - 4, 11, cz + 3, cx - 3, 17, cz + 3, P.wheatGold);
  vol.box(cx + 3, 11, cz + 3, cx + 4, 17, cz + 3, P.wheatGold);

  // Joined pelvis waistband & crimson tourney sash belt
  vol.box(cx - 6, 19, cz - 3, cx + 6, 21, cz + 3, P.royalAzure);
  vol.box(cx - 6, 22, cz - 3, cx + 6, 23 + shift, cz + 3, P.crimsonBanner);
  vol.box(cx - 1, 22, cz + 3, cx + 1, 23 + shift, cz + 3, P.wheatGold);
}

export function sculptCoronetTourneyLance(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Chamfered stone & oak lance rest base
  vol.box(cx - 5, 0, cz - 4, cx + 5, 2, cz + 4, P.ashlarQuoin);
  vol.box(cx - 3, 3, cz - 2, cx + 3, 5, cz + 2, P.darkOak);

  // Counterweighted butt, grip, and flared gilded coronet vamplate guard
  vol.box(cx - 1, 6, cz - 1, cx + 1, 10, cz + 1, P.carvedOak);
  vol.box(cx - 3, 11, cz - 3, cx + 3, 13, cz + 3, P.griffinGold);

  // Azure-and-ivory tournament shaft, pennant ribbon, and blunted coronet tip
  vol.box(cx - 1, 14, cz - 1, cx + 1, 24, cz + 1, P.royalAzure);
  vol.box(cx - 1, 25, cz - 1, cx + 1, 33, cz + 1, P.linenIvory);
  vol.box(cx + 2, 29, cz, cx + 4, 32, cz, P.wheatGold);
  vol.box(cx - 2, 34, cz - 2, cx + 2, 35 + shift, cz + 2, P.wheatGold);
}

export function sculptHeraldBannerTrumpet(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Oak display cradle
  vol.box(cx - 8, 0, cz - 3, cx + 8, 1, cz + 3, P.darkOak);
  vol.box(cx - 6, 2, cz - 1, cx - 5, 11, cz + 1, P.carvedOak);
  vol.box(cx + 5, 2, cz - 1, cx + 6, 11, cz + 1, P.carvedOak);

  // Horizontal golden-brass ceremonial trumpet tube & stepped bell
  vol.box(cx - 8, 12, cz - 1, cx + 6, 13, cz + 1, P.wheatGold);
  vol.box(cx + 6, 10, cz - 3, cx + 8, 15 + shift, cz + 3, P.griffinGold);

  // Suspended royal-azure heraldic tabard banner with wheat-gold crest
  vol.box(cx - 4, 3, cz, cx + 4, 11, cz, P.royalAzure);
  vol.box(cx - 4, 3, cz, cx + 4, 4, cz, P.griffinGold);
  vol.box(cx - 1, 6, cz, cx + 1, 9, cz, P.wheatGold);
}

export function sculptBraidedHoneyBriocheBasket(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Woven wicker basket & ivory linen cloth liner
  vol.box(cx - 7, 0, cz - 5, cx + 7, 3, cz + 5, P.wickerGold);
  vol.box(cx - 8, 4, cz - 6, cx + 8, 5, cz + 6, P.linenIvory);

  // Plump braided golden brioche loaf with amber honey glaze ridge
  vol.box(cx - 6, 6, cz - 4, cx + 6, 8, cz + 4, P.briocheCrust);
  vol.box(cx - 4, 9, cz - 2, cx + 4, 9 + shift, cz + 2, P.wheatGold);
}

export function sculptBakedAppleCiderMug(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Carved oak coaster tray
  vol.box(cx - 7, 0, cz - 5, cx + 7, 1, cz + 5, P.darkOak);

  // White-glazed stoneware mug with ear handle & hot amber cider
  vol.box(cx - 6, 2, cz - 3, cx, 11, cz + 3, P.ashlarLight);
  vol.box(cx - 7, 4, cz - 1, cx - 7, 9, cz + 1, P.ashlarWarm);
  vol.box(cx - 5, 11, cz - 2, cx - 1, 11 + shift, cz + 2, P.honeyGlaze);

  // Spiced crimson baked apple with cinnamon stick on the side
  vol.box(cx + 2, 2, cz - 2, cx + 6, 6, cz + 2, P.crimsonBanner);
  vol.box(cx + 4, 7, cz, cx + 4, 9, cz, P.darkOak);
}

export function sculptGoldenSheafChalice(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Chamfered stone & crimson-velvet S-rank trophy plinth
  vol.box(cx - 6, 0, cz - 6, cx + 6, 2, cz + 6, P.ashlarQuoin);
  vol.box(cx - 5, 3, cz - 5, cx + 5, 4, cz + 5, P.crimsonBanner);

  // Stepped golden foot, sapphire-inlaid stem, bowl, and wheat-sheaf handles
  vol.box(cx - 4, 5, cz - 4, cx + 4, 6, cz + 4, P.griffinGold);
  vol.box(cx - 1, 7, cz - 1, cx + 1, 11, cz + 1, P.wheatGold);
  vol.box(cx - 1, 9, cz + 1, cx + 1, 9, cz + 1, P.royalAzure);

  vol.box(cx - 4, 12, cz - 4, cx + 4, 18 + shift, cz + 4, P.wheatGold);
  vol.box(cx - 2, 18 + shift, cz - 2, cx + 2, 18 + shift, cz + 2, P.hearthEmber);
  vol.box(cx - 5, 13, cz, cx - 5, 17, cz, P.griffinGold);
  vol.box(cx + 5, 13, cz, cx + 5, 17, cz, P.griffinGold);
}

export function sculptCinderListsOathStele(vol, variantSeed = 0) {
  const P = TOURNEY_PALETTE;
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  // Two-tier chamfered limestone oath dais
  vol.box(cx - 9, 0, cz - 6, cx + 9, 2, cz + 6, P.foundationStone);
  vol.box(cx - 8, 3, cz - 5, cx + 8, 4, cz + 5, P.ashlarWarm);

  // Twin cinder-ember oath braziers flanking the stele
  for (const bx of [cx - 6, cx + 6]) {
    vol.box(bx - 1, 5, cz - 1, bx + 1, 9, cz + 1, P.griffinGold);
    vol.box(bx - 1, 10, cz - 1, bx + 1, 11, cz + 1, P.hearthEmber);
  }

  // Upright heraldic oath stone tablet with azure-and-gold wheat seal
  vol.box(cx - 4, 5, cz - 2, cx + 4, 18 + shift, cz + 2, P.ashlarLight);
  vol.box(cx - 2, 8, cz + 2, cx + 2, 15, cz + 2, P.royalAzure);
  vol.box(cx - 1, 10, cz + 2, cx + 1, 13, cz + 2, P.wheatGold);
}

/**
 * Builds a lazy 3-LOD greedy micro-voxel BuiltAssetHandle and registers
 * deterministic cleanup onto `ctx?.scope?.onDispose`.
 *
 * @param {object} options
 * @param {object} [ctx]
 */
export function buildTourneyVoxelHandle(options, ctx = {}) {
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
  let vol1 = downsampleVolumeForLod(vol0, f1, 0.20);
  let mesh1 = greedyMeshMicroVoxelVolume(vol1);
  if (mesh1.quadCount >= mesh0.quadCount) {
    vol1 = simplifyVolumeToSteppedTwoTier(vol1);
    mesh1 = greedyMeshMicroVoxelVolume(vol1);
  }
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
