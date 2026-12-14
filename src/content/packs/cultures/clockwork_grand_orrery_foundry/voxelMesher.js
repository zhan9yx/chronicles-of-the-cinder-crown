/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/voxelMesher.js
 * V2 sculpted micro-voxel volume builder powered by `VoxelCraftKernel` (26-neighbor
 * 4-corner Baked Vertex AO + AO-aware 2D greedy meshing), stepped octagonal dome &
 * cogwheel stampers, and contract helpers for Track C4-09 (Resculpt Wave R2-10h1)
 * `pack_c4_culture_clockwork_grand_orrery_foundry` (`domain: 'cultures'`).
 *
 * Strict invariants:
 * - Zero top-level Three.js instantiations (all geometry/material/mesh objects created lazily inside buildVisual).
 * - Zero smooth primitives (100% stepped axis-aligned greedy voxel quads with 26-neighbor Baked AO).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { lerpColorHex, shadeColorHex };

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

/**
 * Clean horizontal architectural ashlar/masonry course banding (zero random wall checkerboard noise!).
 */
export function masonryCourseColor(_vx, vy, _vz, colA, colB) {
  return ((vy >> 2) & 1) === 0 ? colA : colB;
}

export function clampNonZeroHex(hex) {
  const clean = (Number(hex) >>> 0) & 0xffffff;
  return clean === 0 ? 0x040404 : clean;
}

const BUCKET_KEY_BY_ID = Object.freeze(['matte', 'metal', 'emissive']);

export class OrreryVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.1) {
    this.sx = Math.max(2, sx | 0);
    this.sy = Math.max(2, sy | 0);
    this.sz = Math.max(2, sz | 0);
    this.voxelSize = Number(voxelSize) > 0 ? Number(voxelSize) : 0.1;
    this.craft = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...BUCKET_KEY_BY_ID],
    });
  }

  _matKey(matBucket) {
    if (typeof matBucket === 'string') return matBucket;
    return BUCKET_KEY_BY_ID[matBucket] || 'matte';
  }

  inBounds(vx, vy, vz) {
    return this.craft.inBounds(vx, vy, vz);
  }

  get(vx, vy, vz) {
    const raw = this.craft.get(vx, vy, vz);
    return raw === 0 ? 0 : (raw & 0x00ffffff);
  }

  getMat(vx, vy, vz) {
    const raw = this.craft.get(vx, vy, vz);
    if (raw === 0) return 0;
    return Math.max(0, ((raw >>> 24) & 0xff) - 1);
  }

  set(vx, vy, vz, colorHex, matBucket = MAT_BUCKET_MATTE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.craft.inBounds(ix, iy, iz)) return;
    if (!colorHex || colorHex <= 0) {
      this.craft.clear(ix, iy, iz);
      return;
    }
    this.craft.set(ix, iy, iz, clampNonZeroHex(colorHex), this._matKey(matBucket));
  }

  clear(vx, vy, vz) {
    this.craft.clear(vx, vy, vz);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.craft.clearBox(x0, y0, z0, x1, y1, z1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    if (typeof colorOrFn !== 'function' && (!colorOrFn || colorOrFn <= 0)) {
      this.craft.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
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

  chamferPrismY(x0, x1, y0, y1, z0, z1, chamfer, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const ax = Math.max(0, Math.min(x0, x1) | 0);
    const bx = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay = Math.max(0, Math.min(y0, y1) | 0);
    const by = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az = Math.max(0, Math.min(z0, z1) | 0);
    const bz = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';
    for (let vy = ay; vy <= by; vy += 1) {
      for (let vz = az; vz <= bz; vz += 1) {
        const dzEdge = Math.min(vz - az, bz - vz);
        for (let vx = ax; vx <= bx; vx += 1) {
          const dxEdge = Math.min(vx - ax, bx - vx);
          if (dxEdge + dzEdge >= chamfer) {
            const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
            this.set(vx, vy, vz, col, matBucket);
          }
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

  ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    this.craft.ellipsoid(cx, cy, cz, rx, ry, rz, colorOrFn, this._matKey(matBucket));
  }

  sculptTaperedSpine(points, options = {}) {
    this.craft.sculptTaperedSpine(points, {
      ...options,
      matKey: this._matKey(options.matBucket ?? options.matKey ?? MAT_BUCKET_MATTE),
    });
  }

  sculptTaperedBlade(cfg) {
    this.craft.sculptTaperedBlade({
      ...cfg,
      matKey: this._matKey(cfg.matBucket ?? cfg.matKey ?? MAT_BUCKET_METAL),
    });
  }

  sculptPitchedGableRoof(cfg) {
    this.craft.sculptPitchedGableRoof({
      ...cfg,
      roofMat: this._matKey(cfg.roofMat ?? MAT_BUCKET_MATTE),
      wallMat: this._matKey(cfg.wallMat ?? MAT_BUCKET_MATTE),
      trimMat: this._matKey(cfg.trimMat ?? MAT_BUCKET_METAL),
    });
  }

  sculptRecessedWindow(cfg) {
    this.craft.sculptRecessedWindow({
      ...cfg,
      frameMat: this._matKey(cfg.frameMat ?? MAT_BUCKET_MATTE),
      glassMat: this._matKey(cfg.glassMat ?? MAT_BUCKET_EMISSIVE),
    });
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
    const innerR = Math.max(1, r - 2);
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
        const isSpoke = du <= 0.75 || dv <= 0.75;
        const isHub = du <= 1.2 && dv <= 1.2;

        if (inDisc) {
          if (isHub || !hollowSpokes || !inCore || isSpoke) {
            put(u, v, rimHex);
          }
        } else {
          const isCardinalTooth =
            (du <= 0.75 && dv <= r + 1 && dv > r) ||
            (dv <= 0.75 && du <= r + 1 && du > r);
          const isDiagTooth =
            Math.abs(du - dv) <= 0.75 && du + dv <= diag + 2 && du + dv > diag;
          if (isCardinalTooth || isDiagTooth) {
            put(u, v, toothHex);
          }
        }
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    const cells = this.craft.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }

  pruneFloatingVoxels() {
    const grid = this.craft;
    const total = grid.cells.length;
    let minY = grid.dimY;
    let totalOccupied = 0;

    for (let y = 0; y < grid.dimY; y += 1) {
      for (let z = 0; z < grid.dimZ; z += 1) {
        const row = y * grid._strideY + z * grid._strideZ;
        for (let x = 0; x < grid.dimX; x += 1) {
          if (grid.cells[row + x] !== 0) {
            totalOccupied += 1;
            if (y < minY) minY = y;
          }
        }
      }
    }
    if (totalOccupied === 0) return 0;

    const visited = new Uint8Array(total);
    const queue = new Int32Array(totalOccupied);
    let head = 0;
    let tail = 0;

    for (let z = 0; z < grid.dimZ; z += 1) {
      const row = minY * grid._strideY + z * grid._strideZ;
      for (let x = 0; x < grid.dimX; x += 1) {
        const idx = row + x;
        if (grid.cells[idx] !== 0) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      }
    }

    while (head < tail) {
      const cur = queue[head++];
      const cy = Math.floor(cur / grid._strideY);
      const rem = cur - cy * grid._strideY;
      const cz = Math.floor(rem / grid._strideZ);
      const cx = rem - cz * grid._strideZ;

      const neighbors = [
        cx > 0 ? cur - 1 : -1,
        cx + 1 < grid.dimX ? cur + 1 : -1,
        cz > 0 ? cur - grid._strideZ : -1,
        cz + 1 < grid.dimZ ? cur + grid._strideZ : -1,
        cy > 0 ? cur - grid._strideY : -1,
        cy + 1 < grid.dimY ? cur + grid._strideY : -1,
      ];
      for (let n = 0; n < 6; n += 1) {
        const ni = neighbors[n];
        if (ni >= 0 && !visited[ni] && grid.cells[ni] !== 0) {
          visited[ni] = 1;
          queue[tail++] = ni;
        }
      }
    }

    let pruned = 0;
    for (let i = 0; i < total; i += 1) {
      if (grid.cells[i] !== 0 && !visited[i]) {
        grid.cells[i] = 0;
        pruned += 1;
      }
    }
    return pruned;
  }
}

function remapGridMaxBuckets(craftGrid, maxBuckets) {
  if (maxBuckets >= 3) return;
  const cells = craftGrid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0x00ffffff;
    let matId = (val >>> 24) & 0xff;
    if (maxBuckets <= 1) {
      matId = 1;
    } else if (maxBuckets === 2 && matId > 2) {
      matId = 2;
    }
    cells[i] = (((matId & 0xff) << 24) | rgb) >>> 0;
  }
}

function fixBufferWindingAndYOffset(buf, yOffset) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  if (yOffset !== 0) {
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yOffset;
    }
  }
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
    const dot = cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2];
    if (dot < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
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
      createGeometry(buf) {
        const geom = new runtimeThree.BufferGeometry();
        geom.setAttribute('position', new runtimeThree.Float32BufferAttribute(buf.positions, 3));
        geom.setAttribute('normal', new runtimeThree.Float32BufferAttribute(buf.normals, 3));
        geom.setAttribute('color', new runtimeThree.Float32BufferAttribute(buf.colors, 3));
        if (buf.vertexCount > 65535) {
          geom.setIndex(new runtimeThree.Uint32BufferAttribute(buf.indices, 1));
        } else {
          geom.setIndex(new runtimeThree.Uint16BufferAttribute(buf.indices, 1));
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
    createGeometry(buf) {
      const posArr = buf.positions;
      const normArr = buf.normals;
      const colArr = buf.colors;
      const idxArr = buf.indices;
      const geom = {
        isBufferGeometry: true,
        type: 'BufferGeometry',
        disposed: false,
        attributes: {
          position: { array: posArr, itemSize: 3, count: buf.vertexCount },
          normal: { array: normArr, itemSize: 3, count: buf.vertexCount },
          color: { array: colArr, itemSize: 3, count: buf.vertexCount },
        },
        index: { array: idxArr, itemSize: 1, count: idxArr.length },
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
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
        visible: true,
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
  const maxBuckets = Number(options.maxBuckets ?? 3);
  remapGridMaxBuckets(grid.craft, maxBuckets);

  const craftHandle = buildCraftAssetHandle(assetId, grid.craft, {
    lodLevel: Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const yOffset = Number(options.yOffset ?? 0);
  for (const buf of craftHandle.object3D.buffers) {
    fixBufferWindingAndYOffset(buf, yOffset);
  }
  if (yOffset !== 0) {
    craftHandle.bounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: +(craftHandle.bounds.min.y + yOffset).toFixed(4),
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: +(craftHandle.bounds.max.y + yOffset).toFixed(4),
        z: craftHandle.bounds.max.z,
      },
    };
  }

  const adapter = createIsomorphicThreeAdapter(ctx);
  const group = adapter.createGroup(assetId);
  group.craftTier = 'v2_sculpted';
  group.stats = craftHandle.stats;
  group.bounds = craftHandle.bounds;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const scopeHandles = [];
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const sharedMats =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  for (const buf of craftHandle.object3D.buffers) {
    if (buf.quadCount === 0) continue;
    const kind = buf.materialKey || 'matte';

    const geom = adapter.createGeometry(buf);
    if (scope) {
      scopeHandles.push(
        scope.retain(geom, {
          id: `${assetId}_geom_${kind}`,
          kind: 'geometry',
          estimatedGpuBytes:
            buf.positions.byteLength +
            buf.normals.byteLength +
            buf.colors.byteLength +
            buf.indices.byteLength,
        })
      );
    } else {
      ownedGeometries.push(geom);
    }

    const sharedKey = options.materialKeys?.[kind] || `mat_c4_cw_${kind}`;
    let mat = sharedMats?.[sharedKey] || null;
    if (!mat) {
      mat = adapter.createMaterial(kind);
      if (scope) {
        scopeHandles.push(
          scope.retain(mat, {
            id: `${assetId}_mat_${kind}`,
            kind: 'material',
            sharedKey,
            estimatedGpuBytes: 256,
          })
        );
      } else {
        ownedMaterials.push(mat);
      }
    }

    const mesh = adapter.createMesh(geom, mat, `${assetId}_${kind}`);
    mesh.materialKey = sharedKey;
    mesh.sharedMaterialKey = sharedKey;
    group.add(mesh);
  }

  group.userData = {
    assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: craftHandle.stats.solidVoxels,
    quadCount: craftHandle.stats.quadCount,
    vertexCount: craftHandle.stats.vertexCount,
    drawCalls: craftHandle.stats.drawCalls,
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
    craftHandle.dispose();
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    stats: craftHandle.stats,
    bounds: craftHandle.bounds,
    object3D: group,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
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
