/**
 * @file src/content/packs/maritime/voxelMesher.js
 * Isolated zero-dependency lazy greedy micro-voxel volume builder and spatial contract
 * helpers for Track C2-09 `pack_c2_maritime_vessels_islands` (`src/content/packs/maritime/`).
 *
 * Hard guarantees:
 * - Zero top-level Three.js instantiations (all geometry/material/mesh objects created inside buildVisual).
 * - Zero external package or core engine/world/systems/ui imports.
 * - Zero smooth primitives (100% stepped greedy micro-voxel quads; octagonal masts and stepped paddlewheels).
 */

import { ArchitecturalBuildingBase } from '../../../registry/PolymorphicBaseClasses.js';

export const MAT_BUCKET_MATTE = 0;
export const MAT_BUCKET_METAL = 1;
export const MAT_BUCKET_EMISSIVE = 2;

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export function hashCoords3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function plankCourseColor(vx, vy, vz, colA, colB) {
  const strake = vy >> 1;
  const shift = (strake & 1) * 3;
  return (hashCoords3((vx + shift) >> 2, strake, (vz + shift) >> 3) & 1) === 0 ? colA : colB;
}

export function clampNonZeroHex(hex) {
  const clean = (Number(hex) >>> 0) & 0xffffff;
  return clean === 0 ? 0x040404 : clean;
}

export class MaritimeVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.2) {
    this.sx = Math.max(1, sx | 0);
    this.sy = Math.max(1, sy | 0);
    this.sz = Math.max(1, sz | 0);
    this.voxelSize = Number(voxelSize) > 0 ? Number(voxelSize) : 0.2;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  index(vx, vy, vz) {
    return vy * this.strideY + vz * this.strideZ + vx;
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.data[this.index(vx, vy, vz)];
  }

  getMat(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.mat[this.index(vx, vy, vz)];
  }

  set(vx, vy, vz, colorHex, matBucket = MAT_BUCKET_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = this.index(vx, vy, vz);
    if (!colorHex || colorHex <= 0) {
      this.data[idx] = 0;
      this.mat[idx] = 0;
      return;
    }
    this.data[idx] = clampNonZeroHex(colorHex);
    this.mat[idx] = matBucket & 0xff;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const minX = Math.max(0, Math.min(x0, x1) | 0);
    const maxX = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const minZ = Math.max(0, Math.min(z0, z1) | 0);
    const maxZ = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        for (let vx = minX; vx <= maxX; vx += 1) {
          const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          this.set(vx, vy, vz, col, matBucket);
        }
      }
    }
  }

  /**
   * Stamps a stepped octagonal vertical mast or sea-stack column (`octagonal_mast`).
   */
  octagonalColumn(cx, cz, y0, y1, radiusVox, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const r = Math.max(0, Math.round(radiusVox));
    if (r === 0) {
      this.box(Math.round(cx), y0, Math.round(cz), Math.round(cx), y1, Math.round(cz), colorOrFn, matBucket);
      return;
    }
    const diagLimit = Math.max(1, Math.round(r * 1.42));
    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(this.sx - 1, Math.ceil(cx + r));
    const minZ = Math.max(0, Math.floor(cz - r));
    const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r));
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        const dz = Math.abs(vz - cz);
        if (dz > r) continue;
        for (let vx = minX; vx <= maxX; vx += 1) {
          const dx = Math.abs(vx - cx);
          if (dx <= r && dx + dz <= diagLimit) {
            const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
            this.set(vx, vy, vz, col, matBucket);
          }
        }
      }
    }
  }

  /**
   * Stamps a pure stepped micro-voxel paddlewheel (`stepped_paddlewheel`) in the YZ plane
   * spanning vx in [x0, x1] centered at (cy, cz) with integer voxel radius.
   */
  steppedPaddlewheel(x0, x1, cy, cz, radiusVox, frameHex, bladeHex, hubMat = MAT_BUCKET_METAL) {
    const r = Math.max(2, Math.round(radiusVox));
    const outerDiag = Math.round(r * 1.42);
    const innerR = Math.max(1, r - 1);
    const innerDiag = Math.round(innerR * 1.42);

    for (let vy = Math.floor(cy - r); vy <= Math.ceil(cy + r); vy += 1) {
      for (let vz = Math.floor(cz - r); vz <= Math.ceil(cz + r); vz += 1) {
        const dy = Math.abs(vy - cy);
        const dz = Math.abs(vz - cz);
        const inOuter = dy <= r && dz <= r && dy + dz <= outerDiag;
        if (!inOuter) continue;
        const inInner = dy < innerR && dz < innerR && dy + dz < innerDiag;
        const isSpoke = dy <= 0.6 || dz <= 0.6 || Math.abs(dy - dz) <= 0.6;
        const isHub = dy <= 1 && dz <= 1;

        if (isHub) {
          this.box(x0, vy, vz, x1, vy, vz, frameHex, hubMat);
        } else if (!inInner) {
          // Stepped octagonal wheel rim and transverse paddle floats
          this.set(x0, vy, vz, frameHex, hubMat);
          this.set(x1, vy, vz, frameHex, hubMat);
          if (isSpoke && x1 - x0 >= 1) {
            this.box(x0, vy, vz, x1, vy, vz, bladeHex, MAT_BUCKET_MATTE);
          }
        } else if (isSpoke) {
          this.set(x0, vy, vz, frameHex, hubMat);
          this.set(x1, vy, vz, frameHex, hubMat);
        }
      }
    }
  }

  /**
   * Stamps a tapered ship hull (+Z bow prow, -Z stern transom) from keel vy = 0 up to gunwale.
   */
  stampTaperedHull({
    cx,
    zStern,
    zBow,
    keelVy = 0,
    deckVy,
    bulwarkVy,
    maxHalfBeamVox,
    hullColorFn,
    deckColorFn,
    trimHex,
    keelHex,
    sternCabinTopVy = 0,
  }) {
    const len = Math.max(4, zBow - zStern);
    const midX = Math.round(cx);

    // Continuous centerline keel at vy = keelVy so ground/keel BFS is 100% connected
    this.box(midX - 1, keelVy, zStern + 2, midX + 1, keelVy + 1, zBow - 2, keelHex, MAT_BUCKET_MATTE);

    for (let vz = zStern; vz <= zBow; vz += 1) {
      const t = (vz - zStern) / len; // 0 at stern, 1 at bow (+Z)
      // Longitudinal beam profile: broad amidships, Squared-off stern transom (~0.62), sharp pointed prow (~0.1)
      let longFactor;
      if (t < 0.25) {
        const u = t / 0.25;
        longFactor = 0.58 + 0.42 * Math.sin(u * Math.PI * 0.5);
      } else if (t <= 0.62) {
        longFactor = 1.0;
      } else {
        const u = (t - 0.62) / 0.38;
        longFactor = Math.max(0.08, Math.pow(1 - u, 1.28));
      }

      // Sheer line rises slightly at stern and bow
      const sheerRise = t < 0.2 ? Math.round((0.2 - t) * 8) : t > 0.78 ? Math.round((t - 0.78) * 7) : 0;
      const localDeckVy = deckVy + Math.min(2, Math.floor(sheerRise * 0.5));
      const localTopVy = bulwarkVy + sheerRise;

      for (let vy = keelVy; vy <= localTopVy; vy += 1) {
        const vertT = Math.min(1, (vy - keelVy) / Math.max(1, localDeckVy - keelVy));
        // Deadrise bilge flare from narrow keel to full beam at waterline/deck
        const flare = 0.22 + 0.78 * Math.pow(vertT, 0.58);
        const halfW = Math.max(0, Math.round(maxHalfBeamVox * longFactor * flare));
        const xL = Math.round(cx - halfW);
        const xR = Math.round(cx + halfW);

        if (vy < localDeckVy) {
          // Solid hull shell & framing below deck
          this.box(xL, vy, vz, xR, vy, vz, hullColorFn, MAT_BUCKET_MATTE);
        } else if (vy === localDeckVy) {
          // Cambered planked deck bordered by hull strakes
          this.box(xL, vy, vz, xR, vy, vz, deckColorFn, MAT_BUCKET_MATTE);
          this.set(xL, vy, vz, trimHex, MAT_BUCKET_MATTE);
          this.set(xR, vy, vz, trimHex, MAT_BUCKET_MATTE);
        } else {
          // Open bulwark gunwale railings along port, starboard, stern transom & bow stem
          const isEnd = vz === zStern || vz >= zBow - 1;
          if (isEnd) {
            this.box(xL, vy, vz, xR, vy, vz, trimHex, MAT_BUCKET_MATTE);
          } else {
            this.set(xL, vy, vz, vy === localTopVy ? trimHex : hullColorFn(xL, vy, vz), MAT_BUCKET_MATTE);
            this.set(xR, vy, vz, vy === localTopVy ? trimHex : hullColorFn(xR, vy, vz), MAT_BUCKET_MATTE);
          }
        }
      }

      // Optional raised stern quarterdeck cabin
      if (sternCabinTopVy > bulwarkVy && t <= 0.24) {
        const cabHalf = Math.max(2, Math.round(maxHalfBeamVox * longFactor * 0.85));
        const cx0 = Math.round(cx - cabHalf);
        const cx1 = Math.round(cx + cabHalf);
        this.box(cx0, localDeckVy + 1, vz, cx1, sternCabinTopVy - 1, vz, hullColorFn, MAT_BUCKET_MATTE);
        this.box(cx0, sternCabinTopVy, vz, cx1, sternCabinTopVy, vz, deckColorFn, MAT_BUCKET_MATTE);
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

  pruneFloatingVoxels() {
    return ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(this);
  }
}

function pushQuadToBucket(bucket, v0, v1, v2, v3, nx, ny, nz, colorHex) {
  const baseVertex = bucket.positions.length / 3;
  bucket.positions.push(
    v0[0], v0[1], v0[2],
    v1[0], v1[1], v1[2],
    v2[0], v2[1], v2[2],
    v3[0], v3[1], v3[2]
  );
  bucket.normals.push(
    nx, ny, nz,
    nx, ny, nz,
    nx, ny, nz,
    nx, ny, nz
  );

  const r = ((colorHex >>> 16) & 0xff) / 255;
  const g = ((colorHex >>> 8) & 0xff) / 255;
  const b = (colorHex & 0xff) / 255;
  bucket.colors.push(
    r, g, b,
    r, g, b,
    r, g, b,
    r, g, b
  );

  bucket.indices.push(
    baseVertex, baseVertex + 1, baseVertex + 2,
    baseVertex, baseVertex + 2, baseVertex + 3
  );
  bucket.quadCount += 1;
}

function extractGreedyBuckets(grid, options = {}) {
  const vs = grid.voxelSize;
  const xOffset = options.xOffset ?? (-grid.sx * vs * 0.5);
  const yOffset = options.yOffset ?? 0;
  const zOffset = options.zOffset ?? (-grid.sz * vs * 0.5);

  const buckets = [
    { kind: 'matte', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
    { kind: 'metal', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
    { kind: 'emissive', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
  ];

  const resolveBucketIndex = (rawMat) => {
    if (rawMat === MAT_BUCKET_EMISSIVE) return MAT_BUCKET_EMISSIVE;
    if (rawMat === MAT_BUCKET_METAL) return MAT_BUCKET_METAL;
    return MAT_BUCKET_MATTE;
  };

  const greedyMerge2D = (dimU, dimV, maskColor, maskMat, emitQuadFn) => {
    const used = new Uint8Array(dimU * dimV);
    for (let v = 0; v < dimV; v += 1) {
      for (let u = 0; u < dimU; u += 1) {
        const idx = v * dimU + u;
        const col = maskColor[idx];
        if (col === 0 || used[idx]) continue;
        const matB = maskMat[idx];

        let w = 1;
        while (u + w < dimU) {
          const nextIdx = v * dimU + (u + w);
          if (used[nextIdx] || maskColor[nextIdx] !== col || maskMat[nextIdx] !== matB) break;
          w += 1;
        }

        let h = 1;
        outerH: while (v + h < dimV) {
          for (let du = 0; du < w; du += 1) {
            const checkIdx = (v + h) * dimU + (u + du);
            if (used[checkIdx] || maskColor[checkIdx] !== col || maskMat[checkIdx] !== matB) {
              break outerH;
            }
          }
          h += 1;
        }

        for (let dv = 0; dv < h; dv += 1) {
          for (let du = 0; du < w; du += 1) {
            used[(v + dv) * dimU + (u + du)] = 1;
          }
        }

        emitQuadFn(u, v, w, h, col, matB);
      }
    }
  };

  const { sx, sy, sz } = grid;

  // 1. +X and -X slices
  {
    const maskColPos = new Uint32Array(sz * sy);
    const maskMatPos = new Uint8Array(sz * sy);
    const maskColNeg = new Uint32Array(sz * sy);
    const maskMatNeg = new Uint8Array(sz * sy);

    for (let vx = 0; vx < sx; vx += 1) {
      maskColPos.fill(0);
      maskColNeg.fill(0);
      for (let vy = 0; vy < sy; vy += 1) {
        for (let vz = 0; vz < sz; vz += 1) {
          const c = grid.get(vx, vy, vz);
          if (c === 0) continue;
          const m = resolveBucketIndex(grid.getMat(vx, vy, vz));
          const mIdx = vy * sz + vz;
          if (grid.get(vx + 1, vy, vz) === 0) {
            maskColPos[mIdx] = c;
            maskMatPos[mIdx] = m;
          }
          if (grid.get(vx - 1, vy, vz) === 0) {
            maskColNeg[mIdx] = c;
            maskMatNeg[mIdx] = m;
          }
        }
      }

      const xPos = xOffset + (vx + 1) * vs;
      greedyMerge2D(sz, sy, maskColPos, maskMatPos, (u, v, w, h, col, matB) => {
        const z0 = zOffset + u * vs;
        const z1 = zOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(buckets[matB], [xPos, y0, z1], [xPos, y0, z0], [xPos, y1, z0], [xPos, y1, z1], 1, 0, 0, col);
      });

      const xNeg = xOffset + vx * vs;
      greedyMerge2D(sz, sy, maskColNeg, maskMatNeg, (u, v, w, h, col, matB) => {
        const z0 = zOffset + u * vs;
        const z1 = zOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(buckets[matB], [xNeg, y0, z0], [xNeg, y0, z1], [xNeg, y1, z1], [xNeg, y1, z0], -1, 0, 0, col);
      });
    }
  }

  // 2. +Y and -Y slices
  {
    const maskColPos = new Uint32Array(sx * sz);
    const maskMatPos = new Uint8Array(sx * sz);
    const maskColNeg = new Uint32Array(sx * sz);
    const maskMatNeg = new Uint8Array(sx * sz);

    for (let vy = 0; vy < sy; vy += 1) {
      maskColPos.fill(0);
      maskColNeg.fill(0);
      for (let vz = 0; vz < sz; vz += 1) {
        for (let vx = 0; vx < sx; vx += 1) {
          const c = grid.get(vx, vy, vz);
          if (c === 0) continue;
          const m = resolveBucketIndex(grid.getMat(vx, vy, vz));
          const mIdx = vz * sx + vx;
          if (grid.get(vx, vy + 1, vz) === 0) {
            maskColPos[mIdx] = c;
            maskMatPos[mIdx] = m;
          }
          if (grid.get(vx, vy - 1, vz) === 0) {
            maskColNeg[mIdx] = c;
            maskMatNeg[mIdx] = m;
          }
        }
      }

      const yPos = yOffset + (vy + 1) * vs;
      greedyMerge2D(sx, sz, maskColPos, maskMatPos, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const z0 = zOffset + v * vs;
        const z1 = zOffset + (v + h) * vs;
        pushQuadToBucket(buckets[matB], [x0, yPos, z1], [x1, yPos, z1], [x1, yPos, z0], [x0, yPos, z0], 0, 1, 0, col);
      });

      const yNeg = yOffset + vy * vs;
      greedyMerge2D(sx, sz, maskColNeg, maskMatNeg, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const z0 = zOffset + v * vs;
        const z1 = zOffset + (v + h) * vs;
        pushQuadToBucket(buckets[matB], [x0, yNeg, z0], [x1, yNeg, z0], [x1, yNeg, z1], [x0, yNeg, z1], 0, -1, 0, col);
      });
    }
  }

  // 3. +Z and -Z slices
  {
    const maskColPos = new Uint32Array(sx * sy);
    const maskMatPos = new Uint8Array(sx * sy);
    const maskColNeg = new Uint32Array(sx * sy);
    const maskMatNeg = new Uint8Array(sx * sy);

    for (let vz = 0; vz < sz; vz += 1) {
      maskColPos.fill(0);
      maskColNeg.fill(0);
      for (let vy = 0; vy < sy; vy += 1) {
        for (let vx = 0; vx < sx; vx += 1) {
          const c = grid.get(vx, vy, vz);
          if (c === 0) continue;
          const m = resolveBucketIndex(grid.getMat(vx, vy, vz));
          const mIdx = vy * sx + vx;
          if (grid.get(vx, vy, vz + 1) === 0) {
            maskColPos[mIdx] = c;
            maskMatPos[mIdx] = m;
          }
          if (grid.get(vx, vy, vz - 1) === 0) {
            maskColNeg[mIdx] = c;
            maskMatNeg[mIdx] = m;
          }
        }
      }

      const zPos = zOffset + (vz + 1) * vs;
      greedyMerge2D(sx, sy, maskColPos, maskMatPos, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(buckets[matB], [x0, y0, zPos], [x1, y0, zPos], [x1, y1, zPos], [x0, y1, zPos], 0, 0, 1, col);
      });

      const zNeg = zOffset + vz * vs;
      greedyMerge2D(sx, sy, maskColNeg, maskMatNeg, (u, v, w, h, col, matB) => {
        const x0 = xOffset + u * vs;
        const x1 = xOffset + (u + w) * vs;
        const y0 = yOffset + v * vs;
        const y1 = yOffset + (v + h) * vs;
        pushQuadToBucket(buckets[matB], [x1, y0, zNeg], [x0, y0, zNeg], [x0, y1, zNeg], [x1, y1, zNeg], 0, 0, -1, col);
      });
    }
  }

  return buckets;
}

function computePositionsAabb(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  if (!Number.isFinite(minX)) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
  };
}

function createIsomorphicThreeAdapter(ctx) {
  const runtimeThree = (ctx && ctx.three) || (ctx && ctx.THREE) || globalThis.THREE || null;
  if (runtimeThree && typeof runtimeThree.Group === 'function') {
    return {
      createGroup(name) {
        const g = new runtimeThree.Group();
        g.name = name;
        return g;
      },
      createGeometry(bucket) {
        const geom = new runtimeThree.BufferGeometry();
        geom.setAttribute('position', new runtimeThree.Float32BufferAttribute(bucket.positions, 3));
        geom.setAttribute('normal', new runtimeThree.Float32BufferAttribute(bucket.normals, 3));
        geom.setAttribute('color', new runtimeThree.Float32BufferAttribute(bucket.colors, 3));
        if (bucket.positions.length / 3 > 65535) {
          geom.setIndex(new runtimeThree.Uint32BufferAttribute(bucket.indices, 1));
        } else {
          geom.setIndex(new runtimeThree.Uint16BufferAttribute(bucket.indices, 1));
        }
        geom.computeBoundingBox();
        return geom;
      },
      createMaterial(kind) {
        if (kind === 'metal') {
          return new runtimeThree.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.36,
            metalness: 0.84,
          });
        }
        if (kind === 'emissive') {
          return new runtimeThree.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.26,
            metalness: 0.08,
            emissive: new runtimeThree.Color(0xffc966),
            emissiveIntensity: 0.78,
          });
        }
        return new runtimeThree.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.82,
          metalness: 0.06,
        });
      },
      createMesh(geom, mat, name) {
        const m = new runtimeThree.Mesh(geom, mat);
        m.name = name;
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      },
    };
  }

  return {
    createGroup(name) {
      return {
        isObject3D: true,
        isGroup: true,
        type: 'Group',
        name,
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
        parent: null,
        userData: {},
        add(child) {
          if (child && child !== this) {
            if (child.parent && typeof child.parent.remove === 'function') {
              child.parent.remove(child);
            }
            child.parent = this;
            this.children.push(child);
          }
          return this;
        },
        remove(child) {
          const idx = this.children.indexOf(child);
          if (idx >= 0) {
            this.children.splice(idx, 1);
            child.parent = null;
          }
          return this;
        },
      };
    },
    createGeometry(bucket) {
      const posArr = new Float32Array(bucket.positions);
      const normArr = new Float32Array(bucket.normals);
      const colArr = new Float32Array(bucket.colors);
      const idxArr =
        posArr.length / 3 > 65535
          ? new Uint32Array(bucket.indices)
          : new Uint16Array(bucket.indices);
      const geom = {
        isBufferGeometry: true,
        type: 'BufferGeometry',
        disposed: false,
        attributes: {
          position: { array: posArr, itemSize: 3, count: posArr.length / 3 },
          normal: { array: normArr, itemSize: 3, count: normArr.length / 3 },
          color: { array: colArr, itemSize: 3, count: colArr.length / 3 },
        },
        index: { array: idxArr, itemSize: 1, count: idxArr.length },
        boundingBox: null,
        getAttribute(attrName) {
          return this.attributes[attrName] || null;
        },
        getIndex() {
          return this.index;
        },
        computeBoundingBox() {
          this.boundingBox = computePositionsAabb(this.attributes.position.array);
          return this.boundingBox;
        },
        dispose() {
          this.disposed = true;
        },
      };
      geom.computeBoundingBox();
      return geom;
    },
    createMaterial(kind) {
      return {
        isMaterial: true,
        type: 'MeshStandardMaterial',
        kind,
        vertexColors: true,
        roughness: kind === 'metal' ? 0.36 : kind === 'emissive' ? 0.26 : 0.82,
        metalness: kind === 'metal' ? 0.84 : 0.06,
        emissiveHex: kind === 'emissive' ? 0xffc966 : 0x000000,
        disposed: false,
        dispose() {
          this.disposed = true;
        },
      };
    },
    createMesh(geom, mat, name) {
      return {
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name,
        geometry: geom,
        material: mat,
        castShadow: true,
        receiveShadow: true,
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
        parent: null,
        userData: {},
      };
    },
  };
}

export function buildGreedyMaritimeAssetHandle(assetId, grid, ctx = {}, options = {}) {
  const adapter = createIsomorphicThreeAdapter(ctx);
  const buckets = extractGreedyBuckets(grid, options);
  const group = adapter.createGroup(assetId);

  const ownedGeometries = [];
  const ownedMaterials = [];
  const scopeHandles = [];
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const sharedMats =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (const bucket of buckets) {
    if (bucket.quadCount === 0) continue;

    const geom = adapter.createGeometry(bucket);
    if (scope) {
      scopeHandles.push(
        scope.retain(geom, {
          id: `${assetId}_geom_${bucket.kind}`,
          kind: 'geometry',
          estimatedGpuBytes:
            bucket.positions.length * 4 +
            bucket.normals.length * 4 +
            bucket.colors.length * 4 +
            bucket.indices.length * 4,
        })
      );
    } else {
      ownedGeometries.push(geom);
    }

    const sharedKey = options.materialKeys?.[bucket.kind] || `mat_c2_sea_${bucket.kind}`;
    let mat = sharedMats?.[sharedKey] || null;
    if (!mat) {
      mat = adapter.createMaterial(bucket.kind);
      if (scope) {
        scopeHandles.push(
          scope.retain(mat, {
            id: `${assetId}_mat_${bucket.kind}`,
            kind: 'material',
            sharedKey,
          })
        );
      } else {
        ownedMaterials.push(mat);
      }
    }

    const mesh = adapter.createMesh(geom, mat, `${assetId}_${bucket.kind}`);
    group.add(mesh);

    totalVertices += bucket.positions.length / 3;
    totalQuads += bucket.quadCount;
    drawCalls += 1;
  }

  group.userData = {
    assetId,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: grid.countSolidVoxels(),
    quadCount: totalQuads,
    vertexCount: totalVertices,
    drawCalls,
    disposed: false,
  };

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.userData.disposed = true;

    for (const h of scopeHandles) {
      if (h && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (const g of ownedGeometries) {
      g.dispose();
    }
    ownedGeometries.length = 0;

    for (const m of ownedMaterials) {
      m.dispose();
    }
    ownedMaterials.length = 0;

    while (group.children.length > 0) {
      group.remove(group.children[group.children.length - 1]);
    }
  };

  return Object.freeze({
    assetId,
    object3D: group,
    dispose,
  });
}

export function makeAabbCollider(id, ownerId, min, max, floorId = 0, isTrigger = false) {
  return {
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger,
    ownerId,
    floorId,
    revision: 1,
    bounds: {
      min: { x: min.x, y: min.y, z: min.z },
      max: { x: max.x, y: max.y, z: max.z },
    },
  };
}

export function makeInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId,
  role = null,
  approachPos,
  contactPos,
  exitPos,
  approachRadius = 1.15,
}) {
  const unitQuat = { x: 0, y: 0, z: 0, w: 1 };
  const sock = {
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: { position: { ...approachPos }, rotation: { ...unitQuat } },
    contactLocal: { position: { ...contactPos }, rotation: { ...unitQuat } },
    exitLocal: { position: { ...(exitPos || approachPos) }, rotation: { ...unitQuat } },
    actorAnchor: 'feet',
    approachRadius,
    facingTolerance: 0.7,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
  if (role) {
    sock.role = role;
  }
  return sock;
}

export function makeIconRecipe(assetId, primaryMat, secondaryMat, options = {}) {
  return {
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: options.azimuthDeg ?? 40,
    elevationDeg: options.elevationDeg ?? 28,
    bakeResolutionPx: options.bakeResolutionPx ?? 512,
    outputSizePx: options.outputSizePx ?? 128,
    cameraFramingRatio: options.cameraFramingRatio ?? 0.84,
    safePaddingRatio: options.safePaddingRatio ?? 0.08,
    tintChannels: ['primary', 'secondary', 'fixed'],
    primaryMaterialIds: [primaryMat],
    secondaryMaterialIds: [secondaryMat],
    fixedMaterialIds: ['mat_c2_sea_emissive'],
  };
}
