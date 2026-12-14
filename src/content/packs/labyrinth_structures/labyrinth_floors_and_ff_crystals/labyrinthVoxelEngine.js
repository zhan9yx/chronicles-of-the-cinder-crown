/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/labyrinthVoxelEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Engine for
 * `pack_c6_labyrinth_floors_and_ff_crystals` (28 multi-layer labyrinth floor biomes,
 * resonant mana crystal cores, mega-gates/safehouses/lifts, and mechanical traps).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`):
 * - Zero smooth Three.js primitives, zero Unicode emoji, zero middle-dot characters
 * - Zero high-frequency checkerboard wall/plinth noise
 * - Canonical `craftTier: 'v2_sculpted'`, `object3D.buffers`, and `stats.hasBakedAO: true`.
 */

import {
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  PROSPERITY_STATES,
  SubterraneanStratumBiomeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const LAB_MAT_MATTE = 0;
export const LAB_MAT_METAL = 1;
export const LAB_MAT_EMISSIVE = 2;

export const LAB_THREE_BUCKET_KEYS = Object.freeze([
  'labyrinth_stone_matte',
  'labyrinth_forged_metal',
  'labyrinth_aether_emissive',
]);

export const LAB_TWO_BUCKET_KEYS = Object.freeze([
  'labyrinth_solid_matte_metal',
  'labyrinth_aether_emissive',
]);

const SOLID_BIT = 0x10000000;
const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function hashLab3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function normalizeOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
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
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/**
 * V2 Micro-Voxel Volume backed directly by `VoxelCraftGrid`, preserving full backward
 * compatibility with `countUnsupportedFloatingVoxels(vol)` while exposing V2 sculpting
 * primitives (`sculptPitchedGableRoof`, `sculptRecessedWindow`, `sculptTaperedBlade`,
 * `sculptThinMembrane`, `clearBox`).
 */
export class LabyrinthVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.10, foundationVoxels = 0, maxBuckets = 3) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this.maxBuckets = maxBuckets === 2 ? 2 : 3;
    this.matKeys = this.maxBuckets === 2 ? LAB_TWO_BUCKET_KEYS : LAB_THREE_BUCKET_KEYS;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...this.matKeys],
    });
  }

  _resolveMatKey(matChannel) {
    if (typeof matChannel === 'string') return matChannel;
    if (this.maxBuckets === 2) {
      return matChannel === LAB_MAT_EMISSIVE ? LAB_TWO_BUCKET_KEYS[1] : LAB_TWO_BUCKET_KEYS[0];
    }
    const idx = Math.max(0, Math.min(2, matChannel | 0));
    return LAB_THREE_BUCKET_KEYS[idx];
  }

  set(vx, vy, vz, colorOrZero, matChannel = LAB_MAT_MATTE) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      this.grid.clear(ix, iy, iz);
      return;
    }
    const ch = typeof matChannel === 'number' ? (matChannel & 0x3) : 0;
    this.data[idx] = (SOLID_BIT | (ch << 24) | (colorOrZero & 0xffffff)) >>> 0;
    this.grid.set(ix, iy, iz, colorOrZero & 0xffffff, this._resolveMatKey(matChannel));
  }

  get(vx, vy, vz) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return 0;
    return this.data[ix + iz * this.strideZ + iy * this.strideY];
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.box(x0, y0, z0, x1, y1, z1, 0);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = LAB_MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorOrFn === 'function';
    const matKey = this._resolveMatKey(matChannel);
    const ch = typeof matChannel === 'number' ? (matChannel & 0x3) : 0;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = ax0 + vz * this.strideZ + yOff;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (col) {
            this.data[idx] = (SOLID_BIT | (ch << 24) | (col & 0xffffff)) >>> 0;
            this.grid.set(vx, vy, vz, col & 0xffffff, matKey);
          } else {
            this.data[idx] = 0;
            this.grid.clear(vx, vy, vz);
          }
        }
      }
    }
  }

  sculptPitchedGableRoof(opts) {
    this.grid.sculptPitchedGableRoof({
      ...opts,
      roofMat: this._resolveMatKey(opts.roofMat ?? LAB_MAT_MATTE),
      wallMat: this._resolveMatKey(opts.wallMat ?? LAB_MAT_MATTE),
      trimMat: this._resolveMatKey(opts.trimMat ?? LAB_MAT_METAL),
    });
    this._syncDataFromGrid();
  }

  sculptRecessedWindow(opts) {
    this.grid.sculptRecessedWindow({
      ...opts,
      frameMat: this._resolveMatKey(opts.frameMat ?? LAB_MAT_METAL),
      glassMat: this._resolveMatKey(opts.glassMat ?? LAB_MAT_EMISSIVE),
    });
    this._syncDataFromGrid();
  }

  sculptTaperedBlade(opts) {
    this.grid.sculptTaperedBlade({
      ...opts,
      matKey: this._resolveMatKey(opts.matKey ?? LAB_MAT_METAL),
    });
    this._syncDataFromGrid();
  }

  sculptThinMembrane(p0, p1, p2, opts = {}) {
    this.grid.sculptThinMembrane(p0, p1, p2, {
      ...opts,
      matKey: this._resolveMatKey(opts.matKey ?? LAB_MAT_MATTE),
    });
    this._syncDataFromGrid();
  }

  _syncDataFromGrid() {
    const cells = this.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      if (cell) {
        const mIdx = Math.max(0, ((cell >>> 24) & 0xff) - 1) & 0x3;
        this.data[i] = (SOLID_BIT | (mIdx << 24) | (cell & 0xffffff)) >>> 0;
      } else {
        this.data[i] = 0;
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
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) floating += 1;
  }
  return floating;
}

/**
 * Stamps a clean stratified multi-course subterranean bedrock & dressed ashlar plinth
 * grounded from vy = 0 (zero high-frequency checkerboard noise!).
 */
export function stampSubterraneanPlinth(vol, x0, z0, x1, z1, colors) {
  const fTop = Math.max(1, vol.foundationVoxels - 1);
  const tier1 = Math.max(0, Math.floor(fTop * 0.35));
  const tier2 = Math.max(tier1 + 1, Math.floor(fTop * 0.72));

  vol.box(
    Math.max(0, x0 - 1),
    0,
    Math.max(0, z0 - 1),
    Math.min(vol.sx - 1, x1 + 1),
    tier1,
    Math.min(vol.sz - 1, z1 + 1),
    colors.deepRockA
  );
  if (tier2 > tier1) {
    vol.box(x0, tier1 + 1, z0, x1, Math.min(fTop - 1, tier2), z1, colors.stratumA);
  }
  if (fTop - 1 > tier2) {
    vol.box(x0, tier2 + 1, z0, x1, fTop - 1, z1, colors.stratumB);
  }
  // Top dressed border curb + clean broad flagstone slabs
  vol.box(x0, fTop, z0, x1, fTop, z1, colors.trimStone);
  if (x1 - x0 >= 4 && z1 - z0 >= 4) {
    vol.box(x0 + 1, fTop, z0 + 1, x1 - 1, fTop, z1 - 1, colors.floorA);
    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    vol.box(x0 + 2, fTop, midZ - 1, x1 - 2, fTop, midZ + 1, colors.floorB);
    vol.box(midX - 1, fTop, z0 + 2, midX + 1, fTop, z1 - 2, colors.floorB);
    vol.box(x0 + 1, fTop, z0 + 1, x0 + 3, fTop, z0 + 3, colors.mossOrAccent);
    vol.box(x1 - 3, fTop, z1 - 3, x1 - 1, fTop, z1 - 1, colors.mossOrAccent);
  }
}

/**
 * Stamps a clean multi-faceted hexagonal-orthorhombic refractive mana crystal prism
 * with dark mineral collar, 3 horizontal refractive bands, and emissive core facets.
 */
export function stampFacetedCrystalPrism(vol, cx, baseVy, cz, heightV, radiusV, palette, tiltX = 0, tiltZ = 0) {
  const hMax = Math.max(4, heightV | 0);
  const rBase = Math.max(1, radiusV | 0);

  // Clean stepped mineral matrix collar at root
  vol.box(cx - rBase - 1, baseVy, cz - rBase, cx + rBase + 1, baseVy, cz + rBase, palette.collarDark, LAB_MAT_MATTE);
  vol.box(cx - rBase, baseVy + 1, cz - rBase - 1, cx + rBase, baseVy + 1, cz + rBase + 1, palette.collarTrim, LAB_MAT_METAL);

  for (let i = 1; i <= hMax; i += 1) {
    const t = i / hMax;
    const curR = Math.max(0, Math.round(rBase * (1 - Math.pow(t, 1.5))));
    const ox = cx + Math.round(tiltX * i);
    const oz = cz + Math.round(tiltZ * i);
    const vy = baseVy + i;

    const bandHex =
      t < 0.36
        ? palette.crystalDeep
        : t < 0.74
          ? palette.crystalMid
          : palette.crystalTip;
    const bandMat = t >= 0.36 ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE;

    for (let dz = -curR; dz <= curR; dz += 1) {
      for (let dx = -curR; dx <= curR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.max(1, Math.round(curR * 1.45))) continue;
        vol.set(ox + dx, vy, oz + dz, bandHex, bandMat);
      }
    }
  }
}

/**
 * Stamps a discrete stepped octagonal brass gear wheel in XY, YZ, or XZ plane.
 */
export function stampSteppedBrassGear(vol, cx, cy, cz, radiusV, plane, palette) {
  const r = Math.max(2, radiusV | 0);
  const diag = Math.round(r * 1.4);

  for (let b = -r - 1; b <= r + 1; b += 1) {
    for (let a = -r - 1; a <= r + 1; a += 1) {
      const aa = Math.abs(a);
      const ab = Math.abs(b);
      const isTooth =
        (aa === r + 1 && ab <= 1) ||
        (ab === r + 1 && aa <= 1) ||
        (aa === r && ab === r && r >= 3);
      const inRim = aa <= r && ab <= r && aa + ab <= diag;
      const inHole = r >= 4 && aa >= 2 && aa <= r - 1 && ab >= 2 && ab <= r - 1 && aa !== ab;

      if (!isTooth && (!inRim || inHole)) continue;
      const col = aa <= 1 && ab <= 1 ? palette.ironDark : (isTooth ? palette.brassBright : palette.brassMain);
      if (plane === 'xy') {
        vol.set(cx + a, cy + b, cz, col, LAB_MAT_METAL);
      } else if (plane === 'yz') {
        vol.set(cx, cy + b, cz + a, col, LAB_MAT_METAL);
      } else {
        vol.set(cx + a, cy, cz + b, col, LAB_MAT_METAL);
      }
    }
  }
}

/**
 * Stamps a clean bioluminescent giant umbrella mushroom with basal mycelium, stalk,
 * glowing spore gill ring, and stepped cap (zero noisy spot fragmentation!).
 */
export function stampGlowUmbrellaMushroom(vol, cx, baseVy, cz, stalkH, capR, palette) {
  vol.box(cx - 1, baseVy, cz - 1, cx + 1, baseVy + 1, cz + 1, palette.mycelium, LAB_MAT_MATTE);
  vol.box(cx - 1, baseVy + 1, cz, cx, baseVy + Math.floor(stalkH * 0.5), cz + 1, palette.stalkShade, LAB_MAT_MATTE);
  vol.box(cx - 1, baseVy + Math.floor(stalkH * 0.5), cz, cx, baseVy + stalkH - 1, cz + 1, palette.stalkLight, LAB_MAT_MATTE);

  const capVy = baseVy + stalkH;
  const gillR = Math.max(2, capR - 1);
  vol.box(cx - gillR, capVy, cz - gillR + 1, cx + gillR, capVy, cz + gillR - 1, palette.gillGlow, LAB_MAT_EMISSIVE);
  vol.box(cx - gillR + 1, capVy, cz - gillR, cx + gillR - 1, capVy, cz + gillR, palette.gillGlow, LAB_MAT_EMISSIVE);

  const capSteps = Math.max(2, Math.ceil(capR * 0.55));
  for (let s = 0; s <= capSteps; s += 1) {
    const curR = Math.max(1, capR - s * 2);
    const col = s === 0 ? palette.capRim : (s === capSteps ? palette.spotGlow : palette.capMain);
    const mat = s === capSteps ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE;
    vol.box(cx - curR, capVy + 1 + s, cz - curR + 1, cx + curR, capVy + 1 + s, cz + curR - 1, col, mat);
    vol.box(cx - curR + 1, capVy + 1 + s, cz - curR, cx + curR - 1, capVy + 1 + s, cz + curR, col, mat);
  }
}

export function buildLabyrinthVisualHandle(assetId, vol, ctx = {}, options = {}) {
  const maxBuckets = options.maxBuckets === 2 ? 2 : 3;
  const matKeys = maxBuckets === 2 ? LAB_TWO_BUCKET_KEYS : LAB_THREE_BUCKET_KEYS;
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;

  const pruneReport = vol.grid.pruneFloatingVoxels({ policy: 'ground' });
  vol._syncDataFromGrid();
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = pruneReport.kept;

  const craftHandle = buildCraftAssetHandle(assetId, vol.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  const originY = -vol.foundationVoxels * vol.voxelSize;
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const subMeshes = [];
  const children = [];
  const distinctColors = new Set();
  const xPlanes = new Set();
  const yPlanes = new Set();
  const zPlanes = new Set();

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let bi = 0; bi < craftHandle.object3D.buffers.length; bi += 1) {
    const buf = craftHandle.object3D.buffers[bi];
    if (buf.vertexCount === 0) continue;

    normalizeOutwardWinding(buf);
    const posArray = buf.positions;
    const normArray = buf.normals;
    const colArray = buf.colors;
    const idxArray = buf.indices;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let vi = 0; vi < buf.vertexCount; vi += 1) {
      const pi = vi * 3;
      if (originY !== 0) {
        posArray[pi + 1] = Math.round((posArray[pi + 1] + originY) * 100000) / 100000;
      }
      const px = posArray[pi];
      const py = posArray[pi + 1];
      const pz = posArray[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;

      if ((vi & 3) === 0) {
        const nx = normArray[pi];
        const ny = normArray[pi + 1];
        const nz = normArray[pi + 2];
        if (Math.abs(nx) > 0.5) xPlanes.add(Math.round(px * 100) / 100);
        else if (Math.abs(ny) > 0.5) yPlanes.add(Math.round(py * 100) / 100);
        else if (Math.abs(nz) > 0.5) zPlanes.add(Math.round(pz * 100) / 100);

        const r = Math.round(colArray[pi] * 255);
        const g = Math.round(colArray[pi + 1] * 255);
        const bl = Math.round(colArray[pi + 2] * 255);
        distinctColors.add((r << 16) | (g << 8) | bl);
      }
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const matKey = buf.materialKey || matKeys[Math.min(bi, matKeys.length - 1)];
    const isEmissiveBucket = matKey === 'labyrinth_aether_emissive';
    const isMetalBucket = matKey === 'labyrinth_forged_metal';

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: buf.vertexCount },
        normal: { array: normArray, itemSize: 3, count: buf.vertexCount },
        color: { array: colArray, itemSize: 3, count: buf.vertexCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: isMetalBucket ? 0.34 : 0.78,
        metalness: isMetalBucket ? 0.85 : 0.1,
        emissiveIntensity: isEmissiveBucket ? 0.78 : 0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${assetId}:${matKey}`,
          })
        );
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += buf.vertexCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += buf.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels,
    prunedFloatingVoxels: pruneReport.pruned,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    hasBakedAO: true,
    distinctColorCount: distinctColors.size,
    xPlaneCount: xPlanes.size,
    yPlaneCount: yPlanes.size,
    zPlaneCount: zPlanes.size,
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 100000) / 100000 : 0,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 100000) / 100000 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'labyrinth_structures',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: craftHandle.object3D.buffers,
    children,
    stats: voxelStats,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      distinctColorCount: distinctColors.size,
      subMeshes,
    },
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      domain: 'labyrinth_structures',
      voxelStats,
      distinctColorCount: distinctColors.size,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') geom.dispose();
      }
      ownedGeometries.length = 0;
      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') mat.dispose();
      }
      ownedMaterials.length = 0;
      craftHandle.dispose();
      object3D.buffers = [];
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    stats: voxelStats,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}

function makeSocketTransform(socketId, x, y, z, yawRad = 3.1416) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      z: Math.round(z * 1000) / 1000,
    }),
    rotation: Object.freeze({
      x: 0,
      y: Math.round(Math.sin(half) * 10000) / 10000,
      z: 0,
      w: Math.round(Math.cos(half) * 10000) / 10000,
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createLabyrinthSocket(entityId, roleKey, actionId, cx = 0, cy = 0, cz = 0.6, dz = 0.85) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, cx, cy, cz + dz),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, cy, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, cx, cy, cz + dz + 0.45),
    actorAnchor: 'feet',
    approachRadius: 1.35,
    facingTolerance: 0.6,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function buildEnterableBuildingMeta(spec, halfW, halfD, minY, maxTopY) {
  const doorW = spec.doorClearWidthM ?? 1.8;
  const doorH = spec.doorClearHeightM ?? 2.4;
  const wallH = spec.wallHeightM ?? Math.max(3.2, doorH + 0.6);
  const halfDoor = doorW * 0.5;
  const wallT = 0.4;

  const mkCol = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
    Object.freeze({
      id: `${spec.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: minX, y: minYc, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxYc, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, wallH, halfD),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD, -halfW + wallT, wallH, halfD - wallT),
    mkCol('east_wall', 'wall_east', halfW - wallT, 0, -halfD, halfW, wallH, halfD - wallT),
  ]);

  const floors = Object.freeze([
    Object.freeze({
      id: spec.ownerNum * 10,
      domainId: 0,
      floorId: 0,
      ownerId: spec.ownerNum,
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: Math.round((-halfW + 0.5) * 100) / 100,
      maxX: Math.round((halfW - 0.5) * 100) / 100,
      minZ: Math.round((-halfD + 0.5) * 100) / 100,
      maxZ: Math.round((halfD - 0.5) * 100) / 100,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
      revision: 1,
    }),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorH * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorW,
      height: doorH,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: Math.round(maxTopY * 500) / 1000, z: 0 }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.4) * 100) / 100,
          y: Math.round(maxTopY * 500) / 1000,
          z: Math.round((halfD - 0.4) * 100) / 100,
        }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([`${spec.id}_portal_front`]),
    }),
  ]);

  return {
    colliders,
    buildingMeta: Object.freeze({
      buildingRole: spec.buildingRole || 'labyrinth_structure',
      polityId: spec.polityId || 'commonwealth_copperanvil',
      stories: 1,
      prosperityStatesSupported: Object.freeze([
        PROSPERITY_STATES.RUINED,
        PROSPERITY_STATES.WEATHERED,
        PROSPERITY_STATES.FLOURISHING,
        PROSPERITY_STATES.PROSPEROUS,
      ]),
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders,
      portals,
      rooms,
      zeroFloatingVoxelsVerified: true,
    }),
  };
}

/**
 * Factory converting a concise labyrinth blueprint spec into a validated AssetEntryDescriptor.
 */
export function createLabyrinthEntryDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const vs = spec.voxelSize;
  const fVoxels = spec.foundationVoxels ?? 0;
  const halfW = Math.round(spec.sx * 0.5 * vs * 100000) / 100000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 100000) / 100000;
  const minY = Math.round(-fVoxels * vs * 100000) / 100000;
  const maxTopY = Math.round((spec.sy - fVoxels) * vs * 100000) / 100000;
  const allowSubmerged = fVoxels > 0;
  const useTwoBuckets = cap.maxDrawCalls <= 2;
  const sharedKeys = useTwoBuckets ? LAB_TWO_BUCKET_KEYS : LAB_THREE_BUCKET_KEYS;

  let colliders;
  let buildingMeta;
  if (spec.category === 'building') {
    const built = buildEnterableBuildingMeta(spec, halfW, halfD, minY, maxTopY);
    colliders = built.colliders;
    buildingMeta = built.buildingMeta;
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_body`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: Boolean(spec.isTrapTrigger),
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: spec.isTrapTrigger ? 'labyrinth_trap_trigger' : 'labyrinth_solid_body',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 40,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedKeys[0]]),
    secondaryMaterialIds: Object.freeze([sharedKeys[useTwoBuckets ? 0 : 1]]),
    fixedMaterialIds: Object.freeze(['labyrinth_aether_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: useTwoBuckets ? 2 : 3,
    sharedMaterialKeys: sharedKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const interactionSockets = Object.freeze([
    createLabyrinthSocket(spec.id, spec.socketRole || 'inspect', spec.actionId || 'inspect_labyrinth_node'),
  ]);

  function buildVisual(ctx = {}) {
    const maxBuckets = useTwoBuckets ? 2 : 3;
    const vol = new LabyrinthVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels, maxBuckets);
    spec.sculptFn(vol, ctx);
    return buildLabyrinthVisualHandle(spec.id, vol, ctx, { maxBuckets });
  }

  function createInstance() {
    const baseCfg = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SubterraneanStratumBiomeBase') {
      return new SubterraneanStratumBiomeBase({
        ...baseCfg,
        stratumIndex: spec.stratumIndex ?? 2,
        stratumId: spec.id,
        terrainMorphology: spec.terrainMorphology || {},
        lightingProfile: spec.lightingProfile || {},
      });
    }

    if (spec.baseClass === 'LabyrinthInhabitedStructureBase') {
      return new LabyrinthInhabitedStructureBase({
        ...baseCfg,
        voxelSize: vs,
        stories: 1,
        foundationSkirtDepthM: Math.max(2.4, Math.abs(minY)),
        footprintWidthM: Math.max(4.4, halfW * 2),
        footprintDepthM: Math.max(4.4, halfD * 2),
        wallHeightM: spec.wallHeightM ?? Math.max(2.8, maxTopY * 0.75),
        compatibleStrata: spec.compatibleStrata || [1, 2, 3, 4, 5, 6],
        defaultJournalExcerptZh: spec.lore,
      });
    }

    return new IsekaiRelicAndGuildArtifactBase({
      ...baseCfg,
      artifactCategory: spec.artifactCategory || 'unidentified_relic',
      requiredGuildPlateRank: spec.requiredGuildPlateRank || 'D',
      appraisalDifficultyDc: spec.appraisalDifficultyDc ?? 14,
      unidentifiedMask: {
        maskedNameZh: `未探明的${spec.name}`,
        maskedLoreZh: spec.lore,
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: spec.alignmentAspect || 'ancient_golden_kingdom',
        trueRarity: 'rare',
      },
    });
  }

  const descriptor = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'labyrinth_structures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: allowSubmerged,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    createInstance,
    buildVisual,
  };

  if (buildingMeta) {
    descriptor.buildingMeta = buildingMeta;
  }

  return Object.freeze(descriptor);
}
