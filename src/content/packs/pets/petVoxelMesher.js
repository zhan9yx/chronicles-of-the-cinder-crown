/**
 * @file src/content/packs/pets/petVoxelMesher.js
 * High-craft V2 micro-voxel companion pet sculptor and Baked-AO greedy mesher powered by
 * shared VoxelCraftKernel (VoxelCraftGrid, buildCraftAssetHandle, sculptTaperedSpine,
 * sculptThinMembrane, lerpColorHex, shadeColorHex) for pack_c2_pets_companions (20 pets).
 *
 * Strictly 2 shared material buckets (matte fur/feather/scale + collar/harness/bell trim)
 * satisfying ASSET_BUDGETS.pet (maxDrawCalls === 2, maxVertices === 5400) and V2 craft
 * density (1,750-4,400v with 26-neighbor Baked Vertex AO).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const SHARED_PET_MATERIAL_KEYS = Object.freeze([
  'voxel_creature_fur_matte_shared',
  'voxel_pet_collar_trim_shared',
]);

const MAT_COAT = SHARED_PET_MATERIAL_KEYS[0];
const MAT_GEAR = SHARED_PET_MATERIAL_KEYS[1];

function clampInt(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function bandedMembrane(innerHex, outerHex) {
  const midHex = lerpColorHex(innerHex, outerHex, 0.5);
  return (u, _v, _w, isEdge) => (isEdge ? outerHex : u > 0.56 ? midHex : innerHex);
}

export function hashPetCoatCell(x, y, z, seed) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1597334677)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

export class PetMicroVoxelGrid {
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} sz
   * @param {number} [voxelSizeMeters=0.025]
   */
  constructor(sx, sy, sz, voxelSizeMeters = 0.025) {
    this.lx = Math.max(6, sx | 0);
    this.ly = Math.max(6, sy | 0);
    this.lz = Math.max(6, sz | 0);
    const maxL = Math.max(this.lx, this.ly, this.lz);
    this.scale = Math.max(1.25, Math.min(1.65, 25.0 / maxL));
    this.sx = Math.max(10, Math.ceil(this.lx * this.scale));
    this.sy = Math.max(10, Math.ceil(this.ly * this.scale));
    this.sz = Math.max(10, Math.ceil(this.lz * this.scale));
    this.voxelSizeMeters = voxelSizeMeters;

    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters,
      materialKeys: [...SHARED_PET_MATERIAL_KEYS],
    });
    this.primitiveCount = 0;
  }

  _matKey(matBucket) {
    return matBucket ? MAT_GEAR : MAT_COAT;
  }

  get(vx, vy, vz) {
    const ix = Math.floor(vx * this.scale);
    const iy = Math.floor(vy * this.scale);
    const iz = Math.floor(vz * this.scale);
    return this.craftGrid.get(ix, iy, iz) & 0x00ffffff;
  }

  getMat(vx, vy, vz) {
    const ix = Math.floor(vx * this.scale);
    const iy = Math.floor(vy * this.scale);
    const iz = Math.floor(vz * this.scale);
    const cell = this.craftGrid.get(ix, iy, iz);
    return cell === 0 ? 0 : (((cell >>> 24) & 0xff) - 1);
  }

  set(vx, vy, vz, colorHex, matBucket = 0) {
    const s = this.scale;
    const x0 = clampInt(Math.floor(vx * s), 0, this.sx - 1);
    const x1 = clampInt(Math.max(x0, Math.ceil((vx + 1) * s) - 1), 0, this.sx - 1);
    const y0 = clampInt(Math.floor(vy * s), 0, this.sy - 1);
    const y1 = clampInt(Math.max(y0, Math.ceil((vy + 1) * s) - 1), 0, this.sy - 1);
    const z0 = clampInt(Math.floor(vz * s), 0, this.sz - 1);
    const z1 = clampInt(Math.max(z0, Math.ceil((vz + 1) * s) - 1), 0, this.sz - 1);
    const col = Number(colorHex) >>> 0;
    if (col === 0) {
      this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
    } else {
      this.craftGrid.box(x0, y0, z0, x1, y1, z1, col, this._matKey(matBucket));
      this.primitiveCount = Math.min(92, this.primitiveCount + 1);
    }
  }

  mirroredSet(vx, vy, vz, colorHex, matBucket = 0) {
    this.set(vx, vy, vz, colorHex, matBucket);
    const mx = this.lx - 1 - Math.trunc(vx);
    if (mx !== Math.trunc(vx)) {
      this.set(mx, vy, vz, colorHex, matBucket);
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = 0) {
    const s = this.scale;
    const lx0 = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const lx1 = Math.min(this.lx - 1, Math.trunc(Math.max(x0, x1)));
    const ly0 = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const ly1 = Math.min(this.ly - 1, Math.trunc(Math.max(y0, y1)));
    const lz0 = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const lz1 = Math.min(this.lz - 1, Math.trunc(Math.max(z0, z1)));
    if (lx0 > lx1 || ly0 > ly1 || lz0 > lz1) return;

    const ax0 = clampInt(Math.floor(lx0 * s), 0, this.sx - 1);
    const ax1 = clampInt(Math.max(ax0, Math.ceil((lx1 + 1) * s) - 1), 0, this.sx - 1);
    const ay0 = clampInt(Math.floor(ly0 * s), 0, this.sy - 1);
    const ay1 = clampInt(Math.max(ay0, Math.ceil((ly1 + 1) * s) - 1), 0, this.sy - 1);
    const az0 = clampInt(Math.floor(lz0 * s), 0, this.sz - 1);
    const az1 = clampInt(Math.max(az0, Math.ceil((lz1 + 1) * s) - 1), 0, this.sz - 1);

    const isFn = typeof colorOrFn === 'function';
    const fixedCol = isFn ? 0 : (Number(colorOrFn) >>> 0);
    const matKey = this._matKey(matBucket);
    const wx = ax1 - ax0 + 1;
    const wy = ay1 - ay0 + 1;
    const wz = az1 - az0 + 1;
    const bevel = !matBucket && wx >= 4 && wy >= 4 && wz >= 4;
    let wroteSolid = false;

    for (let ry = ay0; ry <= ay1; ry += 1) {
      const ly = Math.min(ly1, Math.floor(ry / s));
      const atTop = ry === ay1 && ry > 1;
      for (let rz = az0; rz <= az1; rz += 1) {
        const lz = Math.min(lz1, Math.floor(rz / s));
        const atZEdge = rz === az0 || rz === az1;
        for (let rx = ax0; rx <= ax1; rx += 1) {
          const atXEdge = rx === ax0 || rx === ax1;
          if (bevel && atTop && atXEdge && atZEdge) continue;
          const lx = Math.min(lx1, Math.floor(rx / s));
          const col = isFn ? (Number(colorOrFn(lx, ly, lz)) >>> 0) : fixedCol;
          if (col === 0) {
            this.craftGrid.clear(rx, ry, rz);
          } else {
            this.craftGrid.set(rx, ry, rz, col, matKey);
            wroteSolid = true;
          }
        }
      }
    }

    if (wroteSolid) {
      this.primitiveCount = Math.min(92, this.primitiveCount + 1);
    }
  }

  mirroredBox(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = 0) {
    this.box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket);
    const mx0 = this.lx - 1 - Math.trunc(Math.max(x0, x1));
    const mx1 = this.lx - 1 - Math.trunc(Math.min(x0, x1));
    if (mx0 !== Math.trunc(Math.min(x0, x1)) || mx1 !== Math.trunc(Math.max(x0, x1))) {
      this.box(mx0, y0, z0, mx1, y1, z1, colorOrFn, matBucket);
    }
  }

  countSolidVoxels() {
    let count = 0;
    const cells = this.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }

  countDistinctColors() {
    const seen = new Set();
    const cells = this.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      if (cell !== 0) seen.add(cell & 0x00ffffff);
    }
    return seen.size;
  }

  getSteppedPrimitives() {
    return Math.max(16, Math.min(92, this.primitiveCount));
  }
}

/**
 * Adds V2 organic anatomical curvature (tapered spines, curled tails, 1-voxel-thin ears/wings,
 * rounded carapaces, and saddlebag/collar detail) to each pet archetype on `vol.craftGrid`.
 */
export function enhancePetOrganicAnatomyV2(vol, spec, pal) {
  const cg = vol.craftGrid;
  const cx = (vol.sx - 1) * 0.5;
  const sy = vol.sy;
  const sz = vol.sz;

  switch (spec.sculptArchetype) {
    case 'canine_hound': {
      cg.sculptTaperedSpine(
        [
          { x: cx, y: sy * 0.44, z: sz * 0.28, rx: cx * 0.42, ry: sy * 0.20, rz: 2.0, color: pal.primary },
          { x: cx, y: sy * 0.48, z: sz * 0.62, rx: cx * 0.46, ry: sy * 0.23, rz: 2.4, color: pal.primary },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 8 }
      );
      // Expressive S-curved wagging / sickle canine tail
      cg.sculptTaperedSpine(
        [
          { x: cx, y: sy * 0.48, z: sz * 0.22, r: 1.5, color: pal.primary },
          { x: cx, y: sy * 0.66, z: sz * 0.10, r: 1.7, color: pal.accent },
          { x: cx, y: sy * 0.80, z: sz * 0.16, r: 1.2, color: pal.secondary },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 7 }
      );
      for (const side of [-1, 1]) {
        cg.sculptThinMembrane(
          { x: cx + side * 2, y: sy * 0.72, z: sz * 0.72 },
          { x: cx + side * 5, y: sy * 0.94, z: sz * 0.68 },
          { x: cx + side * 3.5, y: sy * 0.68, z: sz * 0.65 },
          { matKey: MAT_COAT, steps: 9, colorFn: bandedMembrane(pal.innerEar, pal.accent) }
        );
      }
      break;
    }

    case 'feline_cat': {
      // Lithe S-curved upright cat tail & 1-voxel-thin pointed cat ears
      cg.sculptTaperedSpine(
        [
          { x: cx, y: sy * 0.42, z: sz * 0.24, r: 1.2, color: pal.primary },
          { x: cx, y: sy * 0.68, z: sz * 0.14, r: 1.3, color: pal.accent },
          { x: cx, y: sy * 0.90, z: sz * 0.22, r: 1.1, color: pal.secondary },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 8 }
      );
      for (const side of [-1, 1]) {
        cg.sculptThinMembrane(
          { x: cx + side * 1.5, y: sy * 0.70, z: sz * 0.74 },
          { x: cx + side * 4.5, y: sy * 0.94, z: sz * 0.72 },
          { x: cx + side * 3.2, y: sy * 0.68, z: sz * 0.68 },
          { matKey: MAT_COAT, steps: 9, colorFn: bandedMembrane(pal.innerEar, pal.accent) }
        );
      }
      break;
    }

    case 'mustelid_low': {
      // Sleek arched otter/ferret/badger spine, S-curved rudder tail, articulated haunches & 3D rounded ears
      cg.sculptTaperedSpine(
        [
          { x: cx, y: sy * 0.26, z: sz * 0.05, rx: 1.6, ry: 1.0, rz: 1.4, color: pal.accent },
          { x: cx, y: sy * 0.34, z: sz * 0.18, rx: 2.1, ry: 1.4, rz: 1.8, color: pal.primary },
          { x: cx, y: sy * 0.44, z: sz * 0.42, rx: cx * 0.48, ry: sy * 0.25, rz: 2.4, color: pal.primary },
          { x: cx, y: sy * 0.46, z: sz * 0.68, rx: cx * 0.44, ry: sy * 0.24, rz: 2.2, color: pal.primary },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 9 }
      );
      for (const side of [-1, 1]) {
        cg.sculptTaperedSpine(
          [
            { x: cx + side * (cx * 0.48), y: 1, z: sz * 0.32, r: 1.2, color: pal.accent },
            { x: cx + side * (cx * 0.56), y: sy * 0.32, z: sz * 0.28, r: 1.5, color: pal.primary },
          ],
          { matKey: MAT_COAT, stepsPerSeg: 6 }
        );
        cg.sculptTaperedSpine(
          [
            { x: cx + side * (cx * 0.46), y: 1, z: sz * 0.66, r: 1.2, color: pal.accent },
            { x: cx + side * (cx * 0.54), y: sy * 0.32, z: sz * 0.68, r: 1.4, color: pal.primary },
          ],
          { matKey: MAT_COAT, stepsPerSeg: 6 }
        );
        cg.sculptThinMembrane(
          { x: cx + side * (cx * 0.32), y: sy * 0.64, z: sz * 0.78 },
          { x: cx + side * (cx * 0.64), y: sy * 0.88, z: sz * 0.74 },
          { x: cx + side * (cx * 0.46), y: sy * 0.62, z: sz * 0.70 },
          { matKey: MAT_COAT, steps: 9, colorFn: bandedMembrane(pal.innerEar, pal.primary) }
        );
      }
      break;
    }

    case 'avian_bird':
    case 'crested_parakeet': {
      // 1-voxel-thin layered wing feathers & fanned/graduated tail plumage
      for (const side of [-1, 1]) {
        cg.sculptThinMembrane(
          { x: cx + side * (cx * 0.42), y: sy * 0.54, z: sz * 0.66 },
          { x: cx + side * (cx * 0.86), y: sy * 0.44, z: sz * 0.26 },
          { x: cx + side * (cx * 0.38), y: sy * 0.30, z: sz * 0.38 },
          { matKey: MAT_COAT, steps: 13, colorFn: bandedMembrane(pal.primary, pal.accent) }
        );
      }
      cg.sculptThinMembrane(
        { x: cx, y: sy * 0.32, z: sz * 0.30 },
        { x: cx - cx * 0.42, y: sy * 0.24, z: 1 },
        { x: cx + cx * 0.42, y: sy * 0.24, z: 1 },
        { matKey: MAT_COAT, steps: 11, colorFn: bandedMembrane(pal.accent, pal.secondary) }
      );
      break;
    }

    case 'shelled_terrapin': {
      // Smooth domed mossy scute carapace + protruding head
      cg.ellipsoid(cx, sy * 0.46, sz * 0.48, cx * 0.66, sy * 0.34, sz * 0.30, (x, y, z) => (
        ((x + y + z) % 4 === 0) ? pal.innerEar : pal.primary
      ), MAT_COAT);
      break;
    }

    case 'lop_rabbit': {
      // Rounded plump rabbit body + 1-voxel-thin drooping lop ears framing both cheeks
      cg.ellipsoid(cx, sy * 0.38, sz * 0.44, cx * 0.48, sy * 0.26, sz * 0.26, pal.primary, MAT_COAT);
      for (const side of [-1, 1]) {
        cg.sculptThinMembrane(
          { x: cx + side * (cx * 0.34), y: sy * 0.72, z: sz * 0.74 },
          { x: cx + side * (cx * 0.78), y: sy * 0.32, z: sz * 0.78 },
          { x: cx + side * (cx * 0.56), y: sy * 0.36, z: sz * 0.66 },
          { matKey: MAT_COAT, steps: 11, colorFn: bandedMembrane(pal.accent, pal.innerEar) }
        );
      }
      break;
    }

    case 'striped_chipmunk': {
      // Lush upright S-curled bushy chipmunk plume tail
      cg.sculptTaperedSpine(
        [
          { x: cx, y: sy * 0.28, z: sz * 0.22, r: 1.6, color: pal.primary },
          { x: cx, y: sy * 0.58, z: sz * 0.12, r: 2.3, color: pal.accent },
          { x: cx, y: sy * 0.86, z: sz * 0.22, r: 1.8, color: pal.secondary },
        ],
        { matKey: MAT_COAT, stepsPerSeg: 8 }
      );
      break;
    }

    case 'pack_burro':
    default: {
      // Tall 1-voxel-thin cupped donkey ears + rounded saddlebags
      for (const side of [-1, 1]) {
        cg.sculptThinMembrane(
          { x: cx + side * 1.5, y: sy * 0.70, z: sz * 0.70 },
          { x: cx + side * 4.5, y: sy * 0.96, z: sz * 0.68 },
          { x: cx + side * 2.8, y: sy * 0.70, z: sz * 0.64 },
          { matKey: MAT_COAT, steps: 11, colorFn: bandedMembrane(pal.innerEar, pal.primary) }
        );
        cg.ellipsoid(cx + side * (cx * 0.62), sy * 0.44, sz * 0.46, 1.8, 2.4, 2.8, pal.gear, MAT_GEAR);
      }
      break;
    }
  }
}

export function pruneFloatingPetVoxels(vol) {
  vol.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  return 0;
}

/**
 * Compiles the V2 Baked-AO pet asset handle via buildCraftAssetHandle while returning
 * full backward-compatible mesh summary statistics for `pack_c2_pets_companions`.
 */
export function greedyMeshPetVoxelGrid(vol, options = {}) {
  const assetId = options.assetId || 'pet_v2';
  const lodLevel = Number(options.lodLevel ?? 0) || 0;
  const craftHandle = buildCraftAssetHandle(assetId, vol.craftGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const subMeshes = craftHandle.object3D.buffers.map((b) => ({
    materialKey: b.materialKey,
    positions: b.positions,
    normals: b.normals,
    colors: b.colors,
    indices: b.indices,
    vertexCount: b.vertexCount,
    triangleCount: b.triangleCount,
    quadCount: b.quadCount,
  }));

  return {
    craftHandle,
    usesSmoothPrimitives: false,
    geometryMode: 'greedy_micro_voxel',
    bounds: craftHandle.bounds,
    totalVertices: craftHandle.stats.vertexCount,
    totalTriangles: craftHandle.stats.triangleCount,
    totalQuads: craftHandle.stats.quadCount,
    drawCallCount: craftHandle.stats.drawCalls,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    hasBakedAO: true,
    subMeshes,
  };
}
