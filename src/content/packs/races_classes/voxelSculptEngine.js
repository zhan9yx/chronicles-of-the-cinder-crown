/**
 * @file src/content/packs/races_classes/voxelSculptEngine.js
 * Pure JavaScript 3D micro-voxel sculpting and greedy meshing engine for Track C
 * `pack_c2_races_classes_builds` (17 playable race/subrace full-body statues and
 * 12 D&D 5e class emblem equipment display pedestals).
 *
 * Enforces 0.05m stepped micro-voxel resolution, feet/bottom-center pivot at y = 0,
 * 6-connected floating-voxel pruning, outward CCW triangle winding, monotonic 3-LOD
 * decimation, and deterministic ResourceScope disposal without top-level Three.js objects.
 */

const SOLID_BIT = 0x01000000;
const RGB_MASK = 0x00ffffff;

export class MicroVoxelVolume {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   * @param {number} [voxelSizeMeters=0.05]
   */
  constructor(sx, sy, sz, voxelSizeMeters = 0.05) {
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
 * 6-connected ground support filter seeded from vy === 0.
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
        const threshold = dy === 0 ? 1 : Math.max(1, Math.ceil(cellVol * 0.25));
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
 * 2D-slice Greedy Meshing across +X, -X, +Y, -Y, +Z, -Z with right-handed CCW normals.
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
    voxelSizeMeters: vs,
    bounds: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
  };
}

/**
 * Sculpts a full-body biped micro-voxel character statue driven directly by `voxelMorph`
 * (heightScale, widthScale, earType, hornType, snoutType, beardType, auraType).
 *
 * All coordinates are strictly integer voxel indices with feet resting directly on vy === 0,
 * keeping greedy quad count strictly within the `creature` category cap (<= 160).
 *
 * @param {MicroVoxelVolume} vol
 * @param {object} morph
 * @param {number} [variantSeed=0]
 */
export function sculptRacialCharacterVolume(vol, morph, variantSeed = 0) {
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  const hScale = Number(morph.heightScale ?? 1.0);
  const wScale = Number(morph.widthScale ?? 1.0);

  const skinHex = morph.skinHex ?? 0xd9a982;
  const hairHex = morph.hairHex ?? 0x3b2c20;
  const eyeHex = morph.eyeHex ?? 0x2b3a4a;
  const tunicHex = morph.attirePrimaryHex ?? 0x2b4c7e;
  const trimHex = morph.attireSecondaryHex ?? 0xc89b3c;
  const bootHex = morph.bootHex ?? 0x3b2a1e;
  const trouserHex = morph.trouserHex ?? 0x475569;

  const legH = Math.max(7, Math.round(14 * hScale));
  const torsoH = Math.max(7, Math.round(12 * hScale));
  const headH = hScale < 0.72 ? 7 : 8;
  const halfTorsoW = wScale >= 1.18 ? 4 : (wScale <= 0.88 ? 2 : 3);
  const halfDepth = 2;
  const legOuter = halfTorsoW;
  const legInner = 1;

  // 1. Boots & Legs grounded strictly at vy = 0
  const bootH = Math.max(3, Math.round(4 * hScale));
  vol.box(cx - legOuter, 0, cz - 2, cx - legInner, bootH - 1, cz + 2, bootHex);
  vol.box(cx + legInner, 0, cz - 2, cx + legOuter, bootH - 1, cz + 2, bootHex);

  vol.box(cx - legOuter, bootH, cz - 1, cx - legInner, legH - 1, cz + 1, trouserHex);
  vol.box(cx + legInner, bootH, cz - 1, cx + legOuter, legH - 1, cz + 1, trouserHex);

  // 2. Pelvis & Belt
  const pelvisY0 = legH;
  const pelvisY1 = legH + 1;
  vol.box(cx - halfTorsoW, pelvisY0, cz - halfDepth, cx + halfTorsoW, pelvisY1, cz + halfDepth, trimHex);

  // 3. Chest / Tunic & Cultural Mantle
  const torsoY0 = pelvisY1 + 1;
  const torsoY1 = torsoY0 + torsoH - 1;
  vol.box(cx - halfTorsoW, torsoY0, cz - halfDepth, cx + halfTorsoW, torsoY1, cz + halfDepth, tunicHex);
  vol.box(cx - 1, torsoY0 + 1, cz + halfDepth, cx + 1, torsoY1 - 1, cz + halfDepth, trimHex);

  if (morph.hasCape) {
    vol.box(
      cx - halfTorsoW,
      Math.max(3, pelvisY0 - 3),
      cz - halfDepth - 1,
      cx + halfTorsoW,
      torsoY1,
      cz - halfDepth - 1,
      trimHex
    );
  }

  // 4. Shoulders, Arms & Hands
  const armW = wScale >= 1.2 ? 2 : 1;
  const armX0L = cx - halfTorsoW - armW - 1;
  const armX1L = cx - halfTorsoW - 1;
  const armX0R = cx + halfTorsoW + 1;
  const armX1R = cx + halfTorsoW + armW + 1;
  const armBottomY = pelvisY0 + 1;

  vol.box(armX0L, torsoY1 - 2, cz - 1, armX1L, torsoY1, cz + 1, trimHex);
  vol.box(armX0R, torsoY1 - 2, cz - 1, armX1R, torsoY1, cz + 1, trimHex);
  vol.box(armX0L, armBottomY + 2, cz - 1, armX1L, torsoY1 - 3, cz + 1, tunicHex);
  vol.box(armX0R, armBottomY + 2, cz - 1, armX1R, torsoY1 - 3, cz + 1, tunicHex);
  vol.box(armX0L, armBottomY, cz - 1, armX1L, armBottomY + 1, cz + 1 + shift, skinHex);
  vol.box(armX0R, armBottomY, cz - 1, armX1R, armBottomY + 1, cz + 1, skinHex);

  // 5. Neck & Head
  const neckY = torsoY1 + 1;
  vol.box(cx - 1, neckY, cz - 1, cx + 1, neckY, cz + 1, skinHex);

  const headY0 = neckY + 1;
  const headY1 = headY0 + headH - 1;
  const headHW = 3;
  const headHD = 3;
  vol.box(cx - headHW, headY0, cz - headHD, cx + headHW, headY1, cz + headHD, skinHex);

  const eyeY = headY0 + 3;
  vol.set(cx - 2, eyeY, cz + headHD, eyeHex);
  vol.set(cx + 2, eyeY, cz + headHD, eyeHex);

  // Hair cap / fungal cap
  if (morph.auraType === 'spore_glow') {
    const capBaseY = headY1;
    const gillHex = 0xdbeafe;
    const capHex = hairHex;
    const glowHex = 0x5eead4;
    vol.box(cx - 5, capBaseY, cz - 5, cx + 5, capBaseY, cz + 5, gillHex);
    vol.box(cx - 6, capBaseY + 1, cz - 6, cx + 6, capBaseY + 2, cz + 6, capHex);
    vol.box(cx - 4, capBaseY + 3, cz - 4, cx + 4, capBaseY + 4, cz + 4, capHex);
    vol.box(cx - 2, capBaseY + 5, cz - 2, cx + 2, capBaseY + 5, cz + 2, glowHex);
  } else if (morph.snoutType !== 'dragonborn') {
    vol.box(cx - headHW, headY1, cz - headHD, cx + headHW, headY1 + 1, cz + headHD, hairHex);
    vol.box(cx - headHW, headY0 + 1, cz - headHD - 1, cx + headHW, headY1, cz - headHD, hairHex);
  }

  // 6. Ear Morphs
  if (morph.earType === 'elf_long') {
    vol.box(cx - headHW - 2, eyeY, cz - 1, cx - headHW - 1, eyeY + 1, cz, skinHex);
    vol.set(cx - headHW - 3, eyeY + 1, cz - 1, skinHex);
    vol.box(cx + headHW + 1, eyeY, cz - 1, cx + headHW + 2, eyeY + 1, cz, skinHex);
    vol.set(cx + headHW + 3, eyeY + 1, cz - 1, skinHex);
  } else if (morph.earType === 'drow_long') {
    vol.box(cx - headHW - 2, eyeY, cz - 2, cx - headHW - 1, eyeY + 1, cz, skinHex);
    vol.box(cx - headHW - 3, eyeY + 1, cz - 3, cx - headHW - 3, eyeY + 1, cz - 2, skinHex);
    vol.box(cx + headHW + 1, eyeY, cz - 2, cx + headHW + 2, eyeY + 1, cz, skinHex);
    vol.box(cx + headHW + 3, eyeY + 1, cz - 3, cx + headHW + 3, eyeY + 1, cz - 2, skinHex);
  } else if (morph.earType === 'gnomish') {
    vol.box(cx - headHW - 2, eyeY, cz - 1, cx - headHW - 1, eyeY + 2, cz + 1, skinHex);
    vol.box(cx + headHW + 1, eyeY, cz - 1, cx + headHW + 2, eyeY + 2, cz + 1, skinHex);
  }

  // 7. Snout & Tusk Morphs
  if (morph.snoutType === 'orc_tusks') {
    vol.box(cx - 2, headY0, cz + headHD + 1, cx + 2, headY0 + 1, cz + headHD + 1, skinHex);
    vol.set(cx - 2, headY0 + 2, cz + headHD + 1, 0xf5f0dc);
    vol.set(cx + 2, headY0 + 2, cz + headHD + 1, 0xf5f0dc);
  } else if (morph.snoutType === 'dragonborn') {
    vol.box(cx - 2, headY0 + 1, cz + headHD + 1, cx + 2, headY0 + 3, cz + headHD + 3, skinHex);
    vol.box(cx - 1, headY0, cz + headHD + 1, cx + 1, headY0, cz + headHD + 2, trimHex);
    vol.box(cx - 1, pelvisY0, cz - halfDepth - 3, cx + 1, pelvisY1, cz - halfDepth - 1, skinHex);
    vol.box(cx - 1, pelvisY0 - 2, cz - halfDepth - 5, cx + 1, pelvisY0, cz - halfDepth - 3, skinHex);
  }

  // 8. Beard Morphs
  if (morph.beardType === 'dwarf_braided') {
    vol.box(cx - 3, headY0 - 1, cz + headHD, cx + 3, headY0 + 1, cz + headHD + 1, hairHex);
    vol.box(cx - 2, torsoY0 + 2, cz + halfDepth + 1, cx - 1, headY0 - 1, cz + halfDepth + 2, hairHex);
    vol.box(cx + 1, torsoY0 + 2, cz + halfDepth + 1, cx + 2, headY0 - 1, cz + halfDepth + 2, hairHex);
    vol.box(cx - 2, torsoY0 + 3, cz + halfDepth + 1, cx - 1, torsoY0 + 3, cz + halfDepth + 2, trimHex);
    vol.box(cx + 1, torsoY0 + 3, cz + halfDepth + 1, cx + 2, torsoY0 + 3, cz + halfDepth + 2, trimHex);
  }

  // 9. Horn Morphs
  if (morph.hornType === 'tiefling_swept') {
    const hornHex = hairHex;
    vol.box(cx - 3, headY1 + 1, cz - 2, cx - 2, headY1 + 4, cz + 1, hornHex);
    vol.box(cx + 2, headY1 + 1, cz - 2, cx + 3, headY1 + 4, cz + 1, hornHex);
    vol.box(cx, pelvisY0, cz - halfDepth - 4, cx, pelvisY0 + 2, cz - halfDepth - 1, skinHex);
  } else if (morph.hornType === 'dragon_crest') {
    vol.box(cx - 3, headY1, cz - 3, cx - 2, headY1 + 2, cz, hairHex);
    vol.box(cx - 3, headY1 + 2, cz - 5, cx - 2, headY1 + 3, cz - 2, hairHex);
    vol.box(cx + 2, headY1, cz - 3, cx + 3, headY1 + 2, cz, hairHex);
    vol.box(cx + 2, headY1 + 2, cz - 5, cx + 3, headY1 + 3, cz - 2, hairHex);
    vol.box(cx, headY0 + 2, cz - headHD - 1, cx, headY1 + 1, cz - headHD - 1, trimHex);
  }

  // 10. Aura & Crest Morphs (grounded via crown diadem bridge so 0 floating voxels occur)
  if (morph.auraType === 'aasimar_halo') {
    const haloHex = 0xfbbf24;
    vol.box(cx - 1, headY1 + 1, cz - headHD, cx + 1, headY1 + 3, cz - headHD, haloHex);
    vol.box(cx - 4, headY1 + 3, cz - headHD, cx + 4, headY1 + 4, cz - headHD, haloHex);
    vol.box(cx - 4, headY1 + 4, cz - 2, cx - 3, headY1 + 4, cz + 2, haloHex);
    vol.box(cx + 3, headY1 + 4, cz - 2, cx + 4, headY1 + 4, cz + 2, haloHex);
    vol.box(cx - 3, headY1 + 4, cz + 2, cx + 3, headY1 + 4, cz + 2, haloHex);
  } else if (morph.auraType === 'astral_psionic') {
    const psiHex = 0x38bdf8;
    vol.box(cx - 3, headY1 + 2, cz, cx + 3, headY1 + 3, cz, psiHex);
    vol.box(cx, headY1 + 2, cz, cx, headY1 + 5, cz, psiHex);
  }
}

/**
 * Sculpts a compact class emblem & signature armament display pedestal on a 0.05m grid,
 * keeping greedy quad count strictly within the `prop` category budget (<= 64 quads).
 *
 * @param {MicroVoxelVolume} vol
 * @param {string} emblemType
 * @param {{ stone: number, trim: number, primary: number, accent: number }} pal
 * @param {number} [variantSeed=0]
 */
export function sculptClassEmblemVolume(vol, emblemType, pal, variantSeed = 0) {
  const cx = vol.sx >> 1;
  const cz = vol.sz >> 1;
  const topShift = (variantSeed & 1) ? 1 : 0;

  // Stepped stone display plinth grounded at vy = 0 (vy = 0..4)
  vol.box(cx - 7, 0, cz - 6, cx + 7, 1, cz + 6, pal.stone);
  vol.box(cx - 5, 2, cz - 4, cx + 5, 3, cz + 4, pal.stone);
  vol.box(cx - 4, 4, cz - 3, cx + 4, 4, cz + 3, pal.trim);

  switch (emblemType) {
    case 'paladin': {
      vol.box(cx - 3, 5, cz + 1, cx + 3, 13, cz + 2, pal.primary);
      vol.box(cx - 1, 7, cz + 2, cx + 1, 11, cz + 3, pal.trim);
      vol.box(cx - 1, 5, cz - 1, cx + 1, 21 + topShift, cz, pal.accent);
      vol.box(cx - 4, 15, cz - 1, cx + 4, 16, cz, pal.trim);
      break;
    }
    case 'barbarian': {
      vol.box(cx, 5, cz - 1, cx, 21 + topShift, cz, pal.trim);
      vol.box(cx - 5, 13, cz - 1, cx - 1, 19, cz, pal.primary);
      vol.box(cx + 1, 13, cz - 1, cx + 5, 19, cz, pal.primary);
      vol.box(cx - 3, 5, cz + 1, cx + 3, 7, cz + 2, pal.accent);
      break;
    }
    case 'fighter': {
      vol.box(cx - 4, 5, cz - 2, cx + 4, 9, cz + 2, pal.primary);
      vol.box(cx - 1, 10, cz, cx + 1, 21 + topShift, cz, pal.accent);
      vol.box(cx - 3, 12, cz, cx + 3, 13, cz, pal.trim);
      break;
    }
    case 'ranger': {
      vol.box(cx - 4, 5, cz, cx - 3, 19 + topShift, cz, pal.primary);
      vol.box(cx - 3, 19 + topShift, cz, cx + 1, 20 + topShift, cz, pal.primary);
      vol.box(cx - 3, 5, cz, cx + 1, 6, cz, pal.primary);
      vol.box(cx + 1, 5, cz - 1, cx + 3, 14, cz + 1, pal.trim);
      vol.box(cx + 1, 15, cz - 1, cx + 3, 17, cz + 1, pal.accent);
      break;
    }
    case 'rogue': {
      vol.box(cx - 4, 5, cz, cx - 2, 8, cz, pal.trim);
      vol.box(cx - 3, 9, cz, cx - 2, 18 + topShift, cz, pal.accent);
      vol.box(cx + 2, 5, cz, cx + 4, 7, cz, pal.trim);
      vol.box(cx + 2, 8, cz, cx + 3, 16, cz, pal.accent);
      vol.box(cx - 1, 5, cz - 1, cx + 1, 10, cz + 1, pal.primary);
      break;
    }
    case 'cleric': {
      vol.box(cx, 5, cz, cx, 15, cz, pal.trim);
      vol.box(cx - 2, 16, cz - 2, cx + 2, 20 + topShift, cz + 2, pal.primary);
      vol.box(cx - 4, 17, cz, cx + 4, 19, cz, pal.primary);
      vol.box(cx - 1, 21 + topShift, cz - 1, cx + 1, 21 + topShift, cz + 1, pal.accent);
      break;
    }
    case 'druid': {
      vol.box(cx - 1, 5, cz, cx, 18, cz, pal.primary);
      vol.box(cx - 4, 17, cz, cx - 2, 20 + topShift, cz, pal.primary);
      vol.box(cx + 1, 17, cz, cx + 3, 20 + topShift, cz, pal.primary);
      vol.box(cx - 1, 18, cz - 1, cx + 1, 20, cz + 1, pal.accent);
      break;
    }
    case 'wizard': {
      vol.box(cx - 2, 5, cz - 1, cx + 2, 11, cz + 1, pal.primary);
      vol.box(cx - 5, 12, cz - 2, cx + 5, 13, cz + 2, pal.trim);
      vol.box(cx - 4, 14, cz - 1, cx + 4, 15, cz + 1, pal.accent);
      vol.box(cx - 1, 16, cz - 1, cx + 1, 19 + topShift, cz + 1, pal.primary);
      break;
    }
    case 'sorcerer': {
      vol.box(cx - 4, 5, cz - 1, cx - 2, 17, cz + 1, pal.primary);
      vol.box(cx + 2, 5, cz - 1, cx + 4, 15, cz + 1, pal.primary);
      vol.box(cx - 1, 5, cz - 1, cx + 1, 21 + topShift, cz + 1, pal.accent);
      break;
    }
    case 'warlock': {
      vol.box(cx - 3, 5, cz - 2, cx + 3, 17, cz, pal.primary);
      vol.box(cx - 1, 11, cz + 1, cx + 1, 14, cz + 1, pal.accent);
      vol.box(cx, 5, cz + 2, cx, 20 + topShift, cz + 2, pal.trim);
      break;
    }
    case 'bard': {
      vol.box(cx - 3, 5, cz - 1, cx + 3, 11, cz + 1, pal.primary);
      vol.box(cx - 1, 7, cz + 2, cx + 1, 9, cz + 2, pal.trim);
      vol.box(cx - 1, 12, cz, cx + 1, 19, cz, pal.primary);
      vol.box(cx - 2, 20, cz, cx + 2, 21 + topShift, cz, pal.accent);
      break;
    }
    default: {
      vol.box(cx - 3, 5, cz - 2, cx + 1, 9, cz + 2, pal.primary);
      vol.box(cx - 2, 10, cz - 1, cx, 11, cz + 1, pal.accent);
      vol.box(cx + 3, 5, cz, cx + 3, 21 + topShift, cz, pal.trim);
      break;
    }
  }
}

/**
 * Creates a lazy 3-LOD greedy micro-voxel BuiltAssetHandle and binds deterministic
 * cleanup onto `ctx?.scope?.onDispose`.
 *
 * @param {object} options
 * @param {object} [ctx]
 */
export function buildLazyVoxelHandle(options, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId = typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
    ? ctx.polityId
    : options.defaultPolityId;
  const prosperityState = typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
    ? ctx.prosperityState
    : 'flourishing';

  const vs = options.grid.voxelSizeMeters ?? 0.05;
  const vol0 = new MicroVoxelVolume(options.grid.sx, options.grid.sy, options.grid.sz, vs);
  options.sculptFn(vol0, variantSeed);
  pruneFloatingVoxels(vol0);

  const mesh0 = greedyMeshMicroVoxelVolume(vol0);
  const vol1 = downsampleVolumeForLod(vol0, 3);
  const mesh1 = greedyMeshMicroVoxelVolume(vol1);
  const vol2 = downsampleVolumeForLod(vol0, 6);
  const mesh2 = greedyMeshMicroVoxelVolume(vol2);

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: 28,
      voxelSizeMeters: mesh0.voxelSizeMeters,
      quadCount: mesh0.quadCount,
      vertexCount: mesh0.vertexCount,
      geometryData: mesh0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: 72,
      voxelSizeMeters: mesh1.voxelSizeMeters,
      quadCount: mesh1.quadCount,
      vertexCount: mesh1.vertexCount,
      geometryData: mesh1,
    },
    {
      lod: 2,
      label: 'far_silhouette_voxel',
      maxDistanceM: 160,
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
    domain: options.domain,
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
