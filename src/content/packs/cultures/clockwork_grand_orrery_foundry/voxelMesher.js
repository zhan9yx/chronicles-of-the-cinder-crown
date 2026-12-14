/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/voxelMesher.js
 * Isolated zero-dependency lazy greedy micro-voxel volume builder, stepped octagonal
 * dome & cogwheel stampers, and contract helpers for Track C4-09
 * `pack_c4_culture_clockwork_grand_orrery_foundry` (`domain: 'cultures'`).
 *
 * Strict invariants:
 * - Zero top-level Three.js instantiations (all geometry/material/mesh objects created lazily inside buildVisual).
 * - Zero core engine/world/systems/ui or external npm imports.
 * - Zero smooth primitives (100% stepped axis-aligned greedy voxel quads).
 */

import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';

export const MAT_BUCKET_MATTE = 0;
export const MAT_BUCKET_METAL = 1;
export const MAT_BUCKET_EMISSIVE = 2;

export const ORRERY_PALETTE = Object.freeze({
  plinthStoneA: 0x54525c,
  plinthStoneB: 0x43414a,
  plinthQuoin: 0x6e6b78,
  brickPrimary: 0x8c5443,
  brickSecondary: 0x734436,
  ashlarPrimary: 0xd4cabd,
  ashlarSecondary: 0xbab0a2,
  timberWalnut: 0x4f3628,
  timberOak: 0x704d37,
  slateRoofA: 0x494f57,
  slateRoofB: 0x3b4047,
  redCopper: 0xb86d40,
  verdigrisPatina: 0x57756a,
  agedBrass: 0xc99a48,
  darkIron: 0x3a3e47,
  steelGrey: 0x7d8594,
  lensCrystal: 0x99d9ea,
  warmGlow: 0xffcf73,
  aetherGold: 0xfbbf24,
  oilclothSlate: 0x4b545e,
  oilclothOchre: 0x8f6f48,
  saddleLeather: 0x63422c,
  porcelainCream: 0xebe5d8,
  waffleGold: 0xd69b43,
  berryCompote: 0x8f3442,
  ferretWhite: 0xf2efe9,
  ferretCream: 0xdfd9cc,
  ferretTailTip: 0x262423,
});

export function hashCoords3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function masonryCourseColor(vx, vy, vz, colA, colB) {
  const course = vy >> 1;
  const shift = (course & 1) * 2;
  return (hashCoords3((vx + shift) >> 2, course, (vz + shift) >> 2) & 1) === 0 ? colA : colB;
}

export function clampNonZeroHex(hex) {
  const clean = (Number(hex) >>> 0) & 0xffffff;
  return clean === 0 ? 0x040404 : clean;
}

export class OrreryVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.1) {
    this.sx = Math.max(1, sx | 0);
    this.sy = Math.max(1, sy | 0);
    this.sz = Math.max(1, sz | 0);
    this.voxelSize = Number(voxelSize) > 0 ? Number(voxelSize) : 0.1;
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

  octagonalPrismY(cx, cz, y0, y1, radiusVox, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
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
   * Stamps a 100% stepped micro-voxel 8-tooth cogwheel or flywheel (`stepped_octagonal_cogwheel`)
   * in plane 'xy', 'xz', or 'yz'.
   */
  steppedOctagonalCogwheel({
    cu,
    cv,
    w0,
    w1,
    radiusVox,
    plane = 'xy',
    rimHex = ORRERY_PALETTE.agedBrass,
    toothHex = ORRERY_PALETTE.redCopper,
    matBucket = MAT_BUCKET_METAL,
    hollowSpokes = true,
  }) {
    const r = Math.max(2, Math.round(radiusVox));
    const diag = Math.round(r * 1.42);
    const innerR = Math.max(1, r - 1);
    const innerDiag = Math.round(innerR * 1.42);

    const put = (u, v, col) => {
      for (let w = Math.min(w0, w1) | 0; w <= (Math.max(w0, w1) | 0); w += 1) {
        if (plane === 'xy') {
          this.set(u, v, w, col, matBucket);
        } else if (plane === 'xz') {
          this.set(u, w, v, col, matBucket);
        } else {
          this.set(w, u, v, col, matBucket);
        }
      }
    };

    for (let u = Math.floor(cu - r - 1); u <= Math.ceil(cu + r + 1); u += 1) {
      for (let v = Math.floor(cv - r - 1); v <= Math.ceil(cv + r + 1); v += 1) {
        const du = Math.abs(u - cu);
        const dv = Math.abs(v - cv);
        const inDisc = du <= r && dv <= r && du + dv <= diag;
        const inCore = du < innerR && dv < innerR && du + dv < innerDiag;
        const isSpoke = du <= 0.6 || dv <= 0.6;
        const isHub = du <= 1.0 && dv <= 1.0;

        if (inDisc) {
          if (isHub || !hollowSpokes || !inCore || isSpoke) {
            put(u, v, rimHex);
          }
        } else {
          const isCardinalTooth =
            (du <= 0.6 && dv <= r + 1 && dv > r) ||
            (dv <= 0.6 && du <= r + 1 && du > r);
          const isDiagTooth =
            Math.abs(du - dv) <= 0.6 && du + dv <= diag + 2 && du + dv > diag;
          if (isCardinalTooth || isDiagTooth) {
            put(u, v, toothHex);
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
  const maxBuckets = Number(options.maxBuckets ?? 3);

  const buckets = [
    { kind: 'matte', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
    { kind: 'metal', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
    { kind: 'emissive', positions: [], normals: [], colors: [], indices: [], quadCount: 0 },
  ];

  const resolveBucketIndex = (rawMat) => {
    if (maxBuckets <= 1) return MAT_BUCKET_MATTE;
    if (rawMat === MAT_BUCKET_EMISSIVE) {
      return maxBuckets === 2 ? MAT_BUCKET_METAL : MAT_BUCKET_EMISSIVE;
    }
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
            roughness: 0.34,
            metalness: 0.85,
          });
        }
        if (kind === 'emissive') {
          return new runtimeThree.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.25,
            metalness: 0.1,
            emissive: new runtimeThree.Color(0xffcf73),
            emissiveIntensity: 0.8,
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
        roughness: kind === 'metal' ? 0.34 : kind === 'emissive' ? 0.25 : 0.82,
        metalness: kind === 'metal' ? 0.85 : 0.06,
        emissiveHex: kind === 'emissive' ? 0xffcf73 : 0x000000,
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

export function buildGreedyOrreryAssetHandle(assetId, grid, ctx = {}, options = {}) {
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

    const sharedKey = options.materialKeys?.[bucket.kind] || `mat_c4_cw_${bucket.kind}`;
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

export function makeSurfaceSpan(id, ownerNumericId, floorId, bottomY, topY, flags = 1) {
  return {
    id,
    domainId: 0,
    floorId,
    ownerId: ownerNumericId,
    bottomY,
    topY,
    normalX: 0,
    normalY: 1,
    normalZ: 0,
    flags,
    revision: 1,
  };
}

export function makeSocketTransform(socketId, parentBoneId, pos = { x: 0, y: 0, z: 0 }, inheritScale = false) {
  return {
    socketId,
    parentBoneId,
    position: { x: pos.x, y: pos.y, z: pos.z },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    inheritScale,
  };
}

export function makeInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId,
  approachPos,
  contactPos,
  exitPos,
  approachRadius = 1.0,
}) {
  const unitQuat = { x: 0, y: 0, z: 0, w: 1 };
  return {
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: { position: { ...approachPos }, rotation: { ...unitQuat } },
    contactLocal: { position: { ...contactPos }, rotation: { ...unitQuat } },
    exitLocal: { position: { ...(exitPos || approachPos) }, rotation: { ...unitQuat } },
    actorAnchor: 'feet',
    approachRadius,
    facingTolerance: 0.65,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
}

export function makeIconRecipe(assetId, primaryMat, secondaryMat, options = {}) {
  return {
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: options.azimuthDeg ?? 42,
    elevationDeg: options.elevationDeg ?? 30,
    bakeResolutionPx: options.bakeResolutionPx ?? 256,
    outputSizePx: options.outputSizePx ?? 128,
    cameraFramingRatio: options.cameraFramingRatio ?? 0.84,
    safePaddingRatio: options.safePaddingRatio ?? 0.08,
    tintChannels: ['primary', 'secondary', 'fixed'],
    primaryMaterialIds: [primaryMat],
    secondaryMaterialIds: [secondaryMat],
    fixedMaterialIds: ['mat_c4_cw_metal'],
  };
}
