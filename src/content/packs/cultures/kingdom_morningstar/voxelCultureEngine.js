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
  ivyDeep: 0x3b5e28,
  ivyBright: 0x6ea138,
  geraniumRed: 0xdc2626,
  geraniumPink: 0xf43f5e,
  glassSapphire: 0x2563eb,
  glassEmerald: 0x16a34a,
  lanternGlow: 0xfef08a,
  chimneyBrick: 0x824130,
  wroughtIron: 0x1e293b,
  slateHighlight: 0x5f6f82,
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
    this.structuralPrimitiveCount = 0;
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

  box(x0, y0, z0, x1, y1, z1, colorOrFn) {
    const ax0 = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const ay0 = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const az0 = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const ax1 = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay1 = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az1 = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorOrFn === 'function';
    if (isFn || (colorOrFn !== 0 && colorOrFn !== null && colorOrFn !== undefined)) {
      this.structuralPrimitiveCount += 1;
    }
    const constTok =
      !isFn && colorOrFn !== 0 && colorOrFn !== null && colorOrFn !== undefined
        ? ((SOLID_BIT | (Number(colorOrFn) & RGB_MASK)) >>> 0)
        : 0;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = yOff + vz * this.strideZ + ax0;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (isFn) {
            const c = colorOrFn(vx, vy, vz);
            this.data[idx] = c ? ((SOLID_BIT | (Number(c) & RGB_MASK)) >>> 0) : 0;
          } else {
            this.data[idx] = constTok;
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

function stampMorningstarFlyingButtress(vol, baseX, baseZ, dirX, dirZ, yStart, yFly, P) {
  // Outer buttress pier grounded on plinth + carved pinnacle + stepped flying-buttress arch rib into wall
  const px = baseX + dirX * 2;
  const pz = baseZ + dirZ * 2;
  vol.box(px, yStart, pz, px, yFly + 2, pz, (vx, vy, vz) =>
    (((vy >> 1) & 1) === 0 ? P.ashlarLight : P.ashlarQuoin)
  );
  vol.set(px, yFly + 3, pz, P.griffinGold);
  // Two stepped flyer arch ribs bridging outer pier to main masonry wall
  vol.box(Math.min(baseX, px), yFly - 3, Math.min(baseZ, pz), Math.max(baseX, px), yFly - 2, Math.max(baseZ, pz), P.ashlarWarm);
  vol.box(Math.min(baseX, px), yFly, Math.min(baseZ, pz), Math.max(baseX, px), yFly + 1, Math.max(baseZ, pz), P.ashlarLight);
}

function stampStainedLancetWithGeraniumBox(vol, axis, wallCoord, outSign, uCenter, y0, P) {
  if (axis === 'z') {
    const zOut = wallCoord + outSign;
    const zIn = wallCoord - outSign;
    // Recessed stained-glass lancet pane (sapphire, ruby, gold, emerald) + stone/oak mullion
    vol.box(uCenter - 1, y0, wallCoord, uCenter + 1, y0 + 4, wallCoord, 0);
    vol.box(uCenter - 1, y0, zIn, uCenter + 1, y0 + 4, zIn, (vx, vy) => {
      if (vx === uCenter) return P.darkOak;
      return ((vy + vx) & 1) === 0 ? P.glassSapphire : P.crimsonSeal;
    });
    vol.set(uCenter, y0 + 4, zIn, P.brightGold);
    // Open hinged carved-oak shutters flanking window
    vol.box(uCenter - 2, y0, zOut, uCenter - 2, y0 + 4, zOut, P.carvedOak);
    vol.box(uCenter + 2, y0, zOut, uCenter + 2, y0 + 4, zOut, P.carvedOak);
    vol.box(uCenter - 2, y0 + 5, wallCoord, uCenter + 2, y0 + 5, zOut, P.ashlarQuoin);
    // Projecting oak flower box with blooming crimson & pink geraniums
    vol.box(uCenter - 2, y0 - 1, wallCoord, uCenter + 2, y0 - 1, zOut, P.darkOak);
    vol.box(uCenter - 2, y0, zOut, uCenter + 2, y0, zOut, (vx) =>
      ((vx & 1) === 0 ? P.geraniumRed : P.ivyBright)
    );
    vol.set(uCenter, y0 + 1, zOut, P.geraniumPink);
  } else {
    const xOut = wallCoord + outSign;
    const xIn = wallCoord - outSign;
    vol.box(wallCoord, y0, uCenter - 1, wallCoord, y0 + 4, uCenter + 1, 0);
    vol.box(xIn, y0, uCenter - 1, xIn, y0 + 4, uCenter + 1, (_vx, vy, vz) => {
      if (vz === uCenter) return P.darkOak;
      return ((vy + vz) & 1) === 0 ? P.glassSapphire : P.glassEmerald;
    });
    vol.set(xIn, y0 + 4, uCenter, P.brightGold);
    vol.box(xOut, y0, uCenter - 2, xOut, y0 + 4, uCenter - 2, P.carvedOak);
    vol.box(xOut, y0, uCenter + 2, xOut, y0 + 4, uCenter + 2, P.carvedOak);
    vol.box(wallCoord, y0 + 5, uCenter - 2, xOut, y0 + 5, uCenter + 2, P.ashlarQuoin);
    vol.box(wallCoord, y0 - 1, uCenter - 2, xOut, y0 - 1, uCenter + 2, P.darkOak);
    vol.box(xOut, y0, uCenter - 2, xOut, y0, uCenter + 2, (_vx, _vy, vz) =>
      ((vz & 1) === 0 ? P.geraniumRed : P.ivyBright)
    );
    vol.set(xOut, y0 + 1, uCenter, P.geraniumPink);
  }
}

function stampStainedRoseWindow(vol, cx, yCenter, zWall, outSign, P) {
  const zIn = zWall - outSign;
  const zOut = zWall + outSign;
  // Carved limestone octagonal/stepped rose surround
  vol.box(cx - 3, yCenter - 2, zWall, cx + 3, yCenter + 2, zOut, P.ashlarQuoin);
  vol.box(cx - 2, yCenter - 3, zWall, cx + 2, yCenter + 3, zOut, P.ashlarQuoin);
  // Recessed stained-glass rose petals + golden sun hub
  vol.box(cx - 2, yCenter - 2, zWall, cx + 2, yCenter + 2, zOut, 0);
  vol.box(cx - 2, yCenter - 2, zIn, cx + 2, yCenter + 2, zIn, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    const dy = Math.abs(vy - yCenter);
    if (dx === 0 && dy === 0) return P.brightGold;
    if (dx === 0 || dy === 0) return P.darkOak;
    return ((dx + dy) & 1) === 0 ? P.crimsonSeal : P.glassSapphire;
  });
}

function stampSlateDormer(vol, xCenter, yBase, zFront, outSign, P) {
  const z0 = Math.min(zFront, zFront - outSign * 3);
  const z1 = Math.max(zFront, zFront - outSign * 3);
  vol.box(xCenter - 2, yBase, z0, xCenter + 2, yBase + 3, z1, P.ashlarLight);
  vol.box(xCenter - 2, yBase, zFront, xCenter - 2, yBase + 3, zFront, P.darkOak);
  vol.box(xCenter + 2, yBase, zFront, xCenter + 2, yBase + 3, zFront, P.darkOak);
  vol.box(xCenter - 1, yBase + 1, zFront, xCenter + 1, yBase + 2, zFront, P.lanternGlow);
  vol.box(xCenter - 3, yBase + 4, z0, xCenter + 3, yBase + 4, z1 + (outSign > 0 ? 1 : 0), P.slateDark);
  vol.box(xCenter - 1, yBase + 5, z0, xCenter + 1, yBase + 5, z1 + (outSign > 0 ? 1 : 0), P.slateHighlight);
}

function stampStormLanternSconce(vol, x, y, z, dx, dz, P) {
  vol.set(x, y + 1, z, P.wroughtIron);
  vol.set(x + dx, y + 1, z + dz, P.wroughtIron);
  vol.set(x + dx, y, z + dz, P.lanternGlow);
  vol.set(x + dx, y - 1, z + dz, P.griffinGold);
}

function stampMeadBarrelRackAndBench(vol, rackX, benchX, yBase, zPos, P) {
  // Dark-oak mead barrel cradle + twin coopered amber-hooped mead barrels
  vol.box(rackX, yBase, zPos, rackX + 4, yBase, zPos + 1, P.darkOak);
  vol.box(rackX, yBase + 1, zPos, rackX + 1, yBase + 2, zPos + 1, (vx, vy) =>
    (vy === yBase + 2 ? P.griffinGold : P.carvedOak)
  );
  vol.box(rackX + 3, yBase + 1, zPos, rackX + 4, yBase + 2, zPos + 1, (vx, vy) =>
    (vy === yBase + 2 ? P.griffinGold : P.carvedOak)
  );
  vol.box(rackX + 1, yBase + 3, zPos, rackX + 3, yBase + 4, zPos + 1, P.meadAmber);
  // Carved white-limestone courtyard bench
  vol.box(benchX, yBase, zPos, benchX, yBase + 1, zPos + 1, P.ashlarQuoin);
  vol.box(benchX + 3, yBase, zPos, benchX + 3, yBase + 1, zPos + 1, P.ashlarQuoin);
  vol.box(benchX, yBase + 2, zPos, benchX + 3, yBase + 2, zPos + 1, P.ashlarLight);
}

export function sculptGriffinChanceryManor(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 24
  const cz = vol.sz >> 1; // 22
  const shift = (variantSeed & 1) ? 1 : 0;

  // L1: Deep anti-floating foundation skirt (-2.4m to 0.0m -> vy = 0..12) + projecting chamfered plinth & corner quoins
  vol.box(cx - 19, 0, cz - 16, cx + 22, 11, cz + 17, (vx, vy, vz) =>
    ((((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1) === 0 ? P.foundationStone : P.ashlarQuoin)
  );
  vol.box(cx - 19, 12, cz - 16, cx + 22, 12, cz + 17, P.ashlarQuoin);

  // Ground story chamfered ashlar limestone shell (vy = 13..27) with alternating corner quoins
  vol.box(cx - 16, 13, cz - 13, cx + 16, 27, cz + 13, (vx, vy, vz) => {
    const isCorner = (Math.abs(vx - cx) >= 15) && (Math.abs(vz - cz) >= 12);
    if (isCorner) return ((vy >> 1) & 1) === 0 ? P.ashlarLight : P.ashlarQuoin;
    if (vy === 13 || vy === 14) return P.ashlarQuoin;
    return (((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1) === 0 ? P.ashlarWarm : P.ashlarLight;
  });
  vol.box(cx - 14, 13, cz - 11, cx + 14, 26, cz + 11, 0);

  // L2: Carved white-limestone flying buttresses along West, Rear, and Front flanks
  stampMorningstarFlyingButtress(vol, cx - 16, cz - 9, -1, 0, 13, 25, P);
  stampMorningstarFlyingButtress(vol, cx - 16, cz + 1, -1, 0, 13, 25, P);
  stampMorningstarFlyingButtress(vol, cx - 16, cz + 10, -1, 0, 13, 25, P);
  stampMorningstarFlyingButtress(vol, cx - 10, cz - 13, 0, -1, 13, 25, P);
  stampMorningstarFlyingButtress(vol, cx + 0, cz - 13, 0, -1, 13, 25, P);
  stampMorningstarFlyingButtress(vol, cx + 10, cz - 13, 0, -1, 13, 25, P);

  // L5: Unobstructed 1.60m (8 voxels: cx-4..cx+3) chamfered stone archway portal + slate porch hood & royal crest
  vol.box(cx - 4, 13, cz + 11, cx + 3, 24, cz + 16, 0);
  vol.box(cx - 6, 13, cz + 13, cx - 5, 25, cz + 14, (vx, vy) => (((vy >> 1) & 1) ? P.ashlarLight : P.ashlarQuoin));
  vol.box(cx + 4, 13, cz + 13, cx + 5, 25, cz + 14, (vx, vy) => (((vy >> 1) & 1) ? P.ashlarLight : P.ashlarQuoin));
  vol.box(cx - 6, 25, cz + 13, cx + 5, 26, cz + 15, P.slateDark);
  vol.box(cx - 2, 25, cz + 15, cx + 1, 27, cz + 15, P.royalAzure);
  vol.box(cx - 1, 26, cz + 15, cx, 27, cz + 15, P.brightGold);

  // L3: Jettied overhanging half-timbered upper story (vy = 28..41) with densified dark-oak diagonal bracing (< 1.2m bays!)
  vol.box(cx - 18, 28, cz - 15, cx + 18, 28, cz + 16, P.darkOak);
  for (let bx = cx - 16; bx <= cx + 16; bx += 5) {
    vol.box(bx, 25, cz + 13, bx, 28, cz + 15, P.carvedOak);
    vol.box(bx, 25, cz - 15, bx, 28, cz - 13, P.carvedOak);
  }
  vol.box(cx - 18, 29, cz - 15, cx + 18, 41, cz + 16, (vx, vy, vz) => {
    const isOuter = vx === cx - 18 || vx === cx + 18 || vz === cz - 15 || vz === cz + 16;
    if (!isOuter) return P.ashlarLight;
    if (vy === 29 || vy === 35 || vy === 41) return P.darkOak;
    const u = (vx === cx - 18 || vx === cx + 18) ? vz : vx;
    if ((u % 5) === 0) return P.darkOak;
    const bayU = ((u % 5) + 5) % 5;
    const bayY = (vy - 30) % 5;
    if (bayU === bayY || bayU + bayY === 4) return P.carvedOak;
    return P.parchment;
  });
  vol.box(cx - 16, 29, cz - 13, cx + 16, 40, cz + 14, 0);

  // Side timber stair & bell-turret wing (+X asymmetric volume) with half-timber bracing
  vol.box(cx + 17, 13, cz - 6, cx + 22, 34, cz + 6, (vx, vy, vz) => {
    const isOuter = vx === cx + 22 || vz === cz - 6 || vz === cz + 6;
    if (!isOuter) return P.carvedOak;
    if (vy === 13 || vy === 23 || vy === 34) return P.darkOak;
    if (((vz + vy) % 4) === 0) return P.darkOak;
    return vy < 23 ? P.ashlarWarm : P.parchment;
  });
  vol.box(cx + 17, 35, cz - 7, cx + 23, 37, cz + 7, (vx, vy) => (vy & 1 ? P.slateDark : P.slatePrimary));

  // L4: Recessed stained-glass lancet windows + open wooden shutters + blooming geranium boxes + front rose window
  stampStainedLancetWithGeraniumBox(vol, 'z', cz + 13, 1, cx - 11, 18, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz + 13, 1, cx + 10, 18, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz + 16, 1, cx - 12, 33, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz + 16, 1, cx + 11, 33, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz - 15, -1, cx - 10, 33, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz - 15, -1, cx + 10, 33, P);
  stampStainedLancetWithGeraniumBox(vol, 'x', cx - 18, -1, cz - 5, 33, P);
  stampStainedLancetWithGeraniumBox(vol, 'x', cx - 18, -1, cz + 6, 33, P);
  stampStainedLancetWithGeraniumBox(vol, 'x', cx + 22, 1, cz, 26, P);
  // Central stained-glass rose window in upper council chamber front facade
  stampStainedRoseWindow(vol, cx, 35, cz + 16, 1, P);

  // L6: Steep weathered blue-grey slate roof + projecting oak rafter tails + twin slate dormers + brick-stone chimney
  for (let rz = cz - 16; rz <= cz + 17; rz += 3) {
    vol.set(cx - 19, 41, rz, P.darkOak);
    vol.set(cx + 19, 41, rz, P.darkOak);
  }
  for (let step = 0; step < 10; step += 1) {
    const span = Math.max(1, 19 - step * 2);
    const vy = 42 + step;
    vol.box(cx - span, vy, cz - 16, cx + span, vy, cz + 17, (vx, _vy, vz) => {
      if (vz === cz - 16 || vz === cz + 17) return P.darkOak;
      const tile = ((vx >> 2) + (vz >> 2) + step) % 3;
      return tile === 0 ? P.slateHighlight : tile === 1 ? P.slatePrimary : P.slateDark;
    });
  }
  // Gabled slate dormers on West & East roof slopes
  stampSlateDormer(vol, cx, 44, cz + 17, 1, P);
  stampSlateDormer(vol, cx, 44, cz - 16, -1, P);
  // Gilded Griffin-Crown ridge cresting + tall brick-and-ashlar masonry chimney with twin clay pots
  vol.box(cx - 1, 52, cz - 16, cx + 1, 53 + shift, cz + 17, (vx, vy, vz) =>
    (((vz >> 1) & 1) === 0 ? P.griffinGold : P.slateDark)
  );
  vol.box(cx - 14, 42, cz - 11, cx - 10, 55 + shift, cz - 7, (vx, vy, vz) =>
    (((vy >> 1) & 1) === 0 ? P.chimneyBrick : P.ashlarQuoin)
  );
  vol.box(cx - 15, 55 + shift, cz - 12, cx - 9, 55 + shift, cz - 6, P.ashlarLight);
  vol.set(cx - 13, 56 + shift, cz - 9, P.chimneyBrick);
  vol.set(cx - 11, 56 + shift, cz - 9, P.chimneyBrick);

  // L7 & L8: Wrought-iron griffin cantilever signboard + warm storm lanterns flanking portal
  vol.box(cx + 6, 24, cz + 14, cx + 6, 24, cz + 18, P.wroughtIron);
  vol.box(cx + 6, 20, cz + 16, cx + 6, 23, cz + 18, (vx, vy, vz) =>
    (vy === 22 && vz === 17 ? P.brightGold : P.royalAzure)
  );
  stampStormLanternSconce(vol, cx - 6, 20, cz + 14, 0, 1, P);
  stampStormLanternSconce(vol, cx + 5, 20, cz + 14, 0, 1, P);

  // L9: Climbing green ivy vines ascending front-left limestone quoin & flying buttress
  vol.box(cx - 16, 13, cz + 14, cx - 14, 24, cz + 14, (vx, vy) =>
    (((vx + vy) & 1) === 0 ? P.ivyDeep : P.ivyBright)
  );
  vol.box(cx - 17, 13, cz + 11, cx - 17, 27, cz + 13, (vx, vy, vz) =>
    (((vy + vz) & 1) === 0 ? P.ivyDeep : P.courtyardMoss)
  );

  // L10: Wall-adjacent mead barrel rack & carved white-limestone bench on front terrace (clear of cx-4..cx+3!)
  stampMeadBarrelRackAndBench(vol, cx + 8, cx - 12, 13, cz + 14, P);
}

export function sculptAbbeyMeaderyCloister(vol, variantSeed = 0) {
  const P = MORNINGSTAR_PALETTE;
  const cx = vol.sx >> 1; // 26
  const cz = vol.sz >> 1; // 26
  const shift = (variantSeed & 1) ? 1 : 0;

  // L1: Compound foundation skirt (-2.4m to 0.0m -> vy = 0..12) + dressed ashlar courtyard & herb moss parterres
  vol.box(cx - 23, 0, cz - 23, cx + 23, 11, cz + 23, (vx, vy, vz) =>
    ((((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1) === 0 ? P.foundationStone : P.ashlarQuoin)
  );
  vol.box(cx - 23, 12, cz - 23, cx + 23, 12, cz + 23, P.ashlarQuoin);
  vol.box(cx - 11, 12, cz - 4, cx + 11, 12, cz + 14, (vx, _vy, vz) =>
    ((Math.abs(vx - cx) <= 2 || Math.abs(vz - (cz + 5)) <= 1) ? P.ashlarWarm : P.courtyardMoss)
  );
  // Central cloister honey-press oak vat & carved stone fountain curb
  vol.box(cx - 3, 13, cz + 3, cx + 3, 15, cz + 7, P.carvedOak);
  vol.box(cx - 2, 16, cz + 4, cx + 2, 16, cz + 6, P.meadAmber);

  // L2 & L3: Rear principal abbey brewing nave (-Z wing: cz-21..cz-6) with corner quoins, flying buttresses & half-timber upper frieze
  vol.box(cx - 20, 13, cz - 21, cx + 20, 31, cz - 6, (vx, vy, vz) => {
    const isOuter = vx === cx - 20 || vx === cx + 20 || vz === cz - 21 || vz === cz - 6;
    if (!isOuter) return P.ashlarWarm;
    const isCorner = Math.abs(vx - cx) >= 19 && (vz <= cz - 20 || vz >= cz - 7);
    if (isCorner) return ((vy >> 1) & 1) === 0 ? P.ashlarLight : P.ashlarQuoin;
    if (vy <= 14) return P.ashlarQuoin;
    if (vy >= 26) {
      const u = (vx === cx - 20 || vx === cx + 20) ? vz : vx;
      if (vy === 26 || vy === 31 || (u % 5) === 0) return P.darkOak;
      if ((((u % 5) + 5) % 5) === (vy - 26)) return P.carvedOak;
      return P.parchment;
    }
    return (((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1) === 0 ? P.ashlarLight : P.ashlarWarm;
  });
  vol.box(cx - 18, 13, cz - 19, cx + 18, 29, cz - 8, 0);
  vol.box(cx - 4, 13, cz - 8, cx + 3, 24, cz - 6, 0);

  // Carved white-limestone flying buttresses along abbey nave North (-Z), West (-X), and East (+X) walls
  for (const bx of [cx - 14, cx - 5, cx + 5, cx + 14]) {
    stampMorningstarFlyingButtress(vol, bx, cz - 21, 0, -1, 13, 27, P);
  }
  stampMorningstarFlyingButtress(vol, cx - 20, cz - 14, -1, 0, 13, 27, P);
  stampMorningstarFlyingButtress(vol, cx + 20, cz - 14, 1, 0, 13, 27, P);

  // L6: Steep blue-grey slate abbey nave roof + slate dormers + banded brick-and-stone abbey brew-chimney
  for (let step = 0; step < 8; step += 1) {
    const zMin = cz - 22 + step;
    const zMax = cz - 5 - step;
    if (zMin <= zMax) {
      vol.box(cx - 21, 32 + step, zMin, cx + 21, 32 + step, zMax, (vx, _vy, vz) => {
        if (vx === cx - 21 || vx === cx + 21) return P.darkOak;
        const tile = ((vx >> 2) + (vz >> 2) + step) % 3;
        return tile === 0 ? P.slateHighlight : tile === 1 ? P.slatePrimary : P.slateDark;
      });
    }
  }
  vol.box(cx - 21, 40, cz - 14, cx + 21, 40, cz - 13, P.griffinGold);
  stampSlateDormer(vol, cx - 9, 33, cz - 5, 1, P);
  stampSlateDormer(vol, cx + 9, 33, cz - 5, 1, P);
  // Stained-glass rose window in abbey rear sanctuary & front nave gable
  stampStainedRoseWindow(vol, cx, 26, cz - 21, -1, P);
  // Tall brick-and-ashlar mead kettle chimney
  vol.box(cx + 13, 32, cz - 18, cx + 17, 45 + shift, cz - 14, (vx, vy) =>
    (((vy >> 1) & 1) === 0 ? P.chimneyBrick : P.ashlarQuoin)
  );
  vol.box(cx + 12, 45 + shift, cz - 19, cx + 18, 45 + shift, cz - 13, P.ashlarLight);
  vol.set(cx + 14, 46 + shift, cz - 16, P.chimneyBrick);
  vol.set(cx + 16, 46 + shift, cz - 16, P.chimneyBrick);

  // West & East vaulted cloister arcade wings with open courtyard arches, half-timber friezes & flying buttresses
  for (const sideSign of [-1, 1]) {
    const xOuter = sideSign < 0 ? cx - 20 : cx + 13;
    const xInner = sideSign < 0 ? cx - 13 : cx + 20;
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);
    const faceX = sideSign < 0 ? xMin : xMax;
    const courtX = sideSign < 0 ? xMax : xMin;

    vol.box(xMin, 13, cz - 5, xMax, 24, cz + 19, (vx, vy, vz) => {
      if (vy === 13) return P.ashlarQuoin;
      if (vy >= 21 && (vx === faceX || vx === courtX)) {
        if (vy === 21 || vy === 24 || (vz % 5) === 0) return P.darkOak;
        if (((vz + vy) % 4) === 0) return P.carvedOak;
        return P.parchment;
      }
      return (((vx >> 2) + (vy >> 1) + (vz >> 2)) & 1) === 0 ? P.ashlarWarm : P.ashlarLight;
    });
    vol.box(xMin + 2, 13, cz - 4, xMax - 2, 22, cz + 17, 0);
    // Carve vaulted cloister courtyard arches along courtX
    for (const az of [cz - 1, cz + 5, cz + 11]) {
      vol.box(courtX - 1, 13, az - 1, courtX + 1, 19, az + 1, 0);
    }
    // Outer flying buttresses & lancet windows with geranium flower boxes
    stampMorningstarFlyingButtress(vol, faceX, cz + 1, sideSign, 0, 13, 22, P);
    stampMorningstarFlyingButtress(vol, faceX, cz + 12, sideSign, 0, 13, 22, P);
    stampStainedLancetWithGeraniumBox(vol, 'x', faceX, sideSign, cz + 6, 16, P);

    // Pitched slate cloister wing roof with oak rafter tails
    vol.box(xMin - 1, 25, cz - 5, xMax + 1, 26, cz + 20, P.slatePrimary);
    vol.box(xMin + 1, 27, cz - 5, xMax - 1, 28, cz + 20, P.slateDark);
  }

  // L4: Rear abbey nave stained-glass lancets with geranium boxes
  stampStainedLancetWithGeraniumBox(vol, 'z', cz - 21, -1, cx - 10, 18, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz - 21, -1, cx + 10, 18, P);

  // L5: Front chamfered stone gatehouse wall with unobstructed 1.60m portal (cx-4..cx+3 open!), half-timber gable & rose crest
  vol.box(cx - 12, 13, cz + 15, cx + 12, 25, cz + 19, (vx, vy, vz) => {
    if (vz === cz + 19 && vy >= 21) {
      if (vy === 21 || vy === 25 || (vx % 4) === 0) return P.darkOak;
      return P.parchment;
    }
    return (((vx >> 2) + (vy >> 1)) & 1) === 0 ? P.ashlarLight : P.ashlarWarm;
  });
  vol.box(cx - 4, 13, cz + 14, cx + 3, 22, cz + 21, 0);
  vol.box(cx - 6, 13, cz + 19, cx - 5, 23, cz + 20, P.ashlarQuoin);
  vol.box(cx + 4, 13, cz + 19, cx + 5, 23, cz + 20, P.ashlarQuoin);
  vol.box(cx - 12, 26, cz + 14, cx + 12, 28, cz + 20, (vx, vy) => (vy === 28 ? P.griffinGold : P.slateDark));
  vol.box(cx - 2, 23, cz + 20, cx + 1, 25, cz + 20, P.royalAzure);
  vol.box(cx - 1, 24, cz + 20, cx, 24, cz + 20, P.brightGold);
  // Front gatehouse lancet windows with geranium boxes
  stampStainedLancetWithGeraniumBox(vol, 'z', cz + 19, 1, cx - 9, 16, P);
  stampStainedLancetWithGeraniumBox(vol, 'z', cz + 19, 1, cx + 8, 16, P);

  // L7 & L8: Wrought-iron griffin-and-mead-chalice cantilever signboard & warm storm lanterns
  vol.box(cx + 5, 22, cz + 19, cx + 5, 22, cz + 23, P.wroughtIron);
  vol.box(cx + 5, 18, cz + 21, cx + 5, 21, cz + 23, (vx, vy) =>
    (vy === 20 ? P.meadAmber : P.griffinGold)
  );
  stampStormLanternSconce(vol, cx - 6, 19, cz + 20, 0, 1, P);
  stampStormLanternSconce(vol, cx + 5, 19, cz + 20, 0, 1, P);

  // L9: Climbing green ivy vines ascending front gatehouse & West cloister wall
  vol.box(cx - 19, 13, cz + 20, cx - 16, 24, cz + 20, (vx, vy) =>
    (((vx + vy) & 1) === 0 ? P.ivyDeep : P.ivyBright)
  );
  vol.box(cx + 18, 13, cz + 20, cx + 20, 22, cz + 20, (vx, vy) =>
    (((vx + vy) & 1) === 0 ? P.courtyardMoss : P.ivyBright)
  );

  // L10: Wall-adjacent mead barrel racks & carved white-limestone benches (clear of cx-4..cx+3 gate!)
  stampMeadBarrelRackAndBench(vol, cx + 13, cx - 15, 13, cz + 20, P);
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
  const prunedFloatingVoxels = pruneFloatingVoxels(vol0);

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
      primitiveCount: Math.max(1, vol0.structuralPrimitiveCount),
      prunedFloatingVoxels,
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
      primitiveCount: 0,
      prunedFloatingVoxels: 0,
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
