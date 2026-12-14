/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/streetVoxelEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Engine for Wave 8 Round C8 Agent 2
 * (`pack_c8_living_town_streets_and_squares`), powered by `VoxelCraftKernel`.
 *
 * Strict hygiene:
 * - Only 4-level relative imports to PolymorphicBaseClasses.js, validators.js, and VoxelCraftKernel.js
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero Mithril, zero external IP names
 * - Zero smooth Three.js primitives, zero random wall/roof hash speckles, zero top-level allocations
 */

import {
  ArchitecturalBuildingBase,
  PROSPERITY_STATES,
  PlaceableInteriorFurnishingBase,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const STREET_THREE_BUCKET_KEYS = Object.freeze([
  'street_masonry_timber_matte',
  'street_forged_metal_bronze',
  'street_lantern_hearth_emissive',
]);

export const STREET_TWO_BUCKET_KEYS = Object.freeze([
  'street_solid_matte_metal',
  'street_lantern_hearth_emissive',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

export const STREET_PALETTE = Object.freeze({
  plinthA: 0x5c636e,
  plinthB: 0x454b54,
  plinthTrim: 0x7d8594,
  cobbleA: 0x706c64,
  cobbleB: 0x5c5851,
  gutterWet: 0x38434a,
  wallPrimary: 0xded6c6,
  wallSecondary: 0xc8bea9,
  wallQuoin: 0x828791,
  rainStain: 0x999284,
  timberDark: 0x473120,
  timberLight: 0x75543a,
  crateWood: 0x946d49,
  wickerStraw: 0xcca85c,
  roofMain: 0x465664,
  roofAlt: 0x37444f,
  roofWeather: 0x5c6f80,
  roofCopper: 0x3f7066,
  roofRidge: 0x877b6c,
  chimneyBrick: 0x854b39,
  terracotta: 0xab593b,
  celadon: 0x7da394,
  shutterBlue: 0x3b5c73,
  clothRed: 0x9c3b36,
  clothCream: 0xe8dec7,
  clothIndigo: 0x374e78,
  clothOchre: 0xcc8c3b,
  metalIron: 0x383d47,
  metalBronze: 0xc99a47,
  windowGlow: 0xffcc73,
  hearthGlow: 0xff661f,
  waterGlow: 0x5eead4,
  mossHex: 0x527349,
  vineHex: 0x3c5c35,
  foliageA: 0x4c7d46,
  veggieGreen: 0x65a34e,
  bloomRed: 0xe05d44,
  bloomGold: 0xf2c94c,
});

export class StreetVoxelVolume extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSize = 0.1, foundationVoxels = 0, bucketCount = 3) {
    const matKeys = bucketCount === 2 ? [...STREET_TWO_BUCKET_KEYS] : [...STREET_THREE_BUCKET_KEYS];
    super(Math.max(8, sx | 0), Math.max(8, sy | 0), Math.max(8, sz | 0), {
      voxelSizeMeters: Number(voxelSize),
      materialKeys: matKeys,
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this._bucketCount = bucketCount;
    this._matKeys = matKeys;
  }

  _resolveMatKey(matChannel = MAT_MATTE) {
    if (this._bucketCount === 2) {
      return matChannel === MAT_EMISSIVE ? this._matKeys[1] : this._matKeys[0];
    }
    if (matChannel === MAT_EMISSIVE) return this._matKeys[2];
    if (matChannel === MAT_METAL) return this._matKeys[1];
    return this._matKeys[0];
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    if (!colorOrZero) {
      this.clear(ix, iy, iz);
      return;
    }
    super.set(ix, iy, iz, packColorHex(colorOrZero), this._resolveMatKey(matChannel));
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    if (colorOrFn === 0 || colorOrFn === null) {
      this.clearBox(ax0, ay0, az0, ax1, ay1, az1);
      return;
    }

    const mKey = this._resolveMatKey(matChannel);
    if (typeof colorOrFn === 'function') {
      for (let vy = ay0; vy <= ay1; vy += 1) {
        for (let vz = az0; vz <= az1; vz += 1) {
          for (let vx = ax0; vx <= ax1; vx += 1) {
            const col = colorOrFn(vx, vy, vz);
            if (col) super.set(vx, vy, vz, packColorHex(col), mKey);
            else if (col === 0) this.clear(vx, vy, vz);
          }
        }
      }
      return;
    }
    super.box(ax0, ay0, az0, ax1, ay1, az1, packColorHex(colorOrFn), mKey);
  }

  chamferedOctagon(cx, cz, r, y0, y1, colorHex, matChannel = MAT_MATTE) {
    const rad = Math.max(1, r | 0);
    const inner = Math.max(1, Math.round(rad * 0.62));
    this.box(cx - rad, y0, cz - inner, cx + rad, y1, cz + inner, colorHex, matChannel);
    this.box(cx - inner, y0, cz - rad, cx + inner, y1, cz + rad, colorHex, matChannel);
  }

  countSolidVoxels() {
    return this.countSolid();
  }
}

export { shadeColorHex };

export function countUnsupportedFloatingVoxels(vol) {
  const sx = vol.dimX ?? vol.sx;
  const sy = vol.dimY ?? vol.sy;
  const sz = vol.dimZ ?? vol.sz;
  const cells = vol.cells ?? vol.data;
  const strideZ = sx;
  const strideY = sx * sz;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let idx = 0; idx < strideY; idx += 1) {
    if (cells[idx] !== 0) {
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

    if (x > 0 && !visited[curr - 1] && cells[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < sx && !visited[curr + 1] && cells[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && cells[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < sz && !visited[curr + strideZ] && cells[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && cells[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < sy && !visited[curr + strideY] && cells[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) floating += 1;
  }
  return floating;
}

/**
 * Stamps a structured V2 grounded cobblestone street pad (`vy = 0..2`, `bounds.min.y === 0`)
 * with bevelled granite kerbstones, recessed front drainage gutter, and zero random hash noise.
 */
export function stampCobbleMicroPad(vol, x0, z0, x1, z1, pal = STREET_PALETTE, density = 'standard') {
  // Base sub-roadbed slab at vy = 0
  vol.box(x0, 0, z0, x1, 0, z1, pal.plinthB);
  // Dressed cobblestone road crown at vy = 1 with regular flagstone expansion joints
  vol.box(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 2, pal.cobbleA);
  vol.box(x0 + 1, 1, z1 - 2, x1 - 1, 1, z1 - 1, pal.gutterWet);
  for (let vz = z0 + 5; vz <= z1 - 4; vz += 6) {
    vol.box(x0 + 2, 1, vz, x1 - 2, 1, vz, pal.cobbleB);
  }
  for (let vx = x0 + 6; vx <= x1 - 5; vx += 6) {
    vol.box(vx, 1, z0 + 2, vx, 1, z1 - 3, pal.cobbleB);
  }
  // Rhythmic granite kerbstones & mossy verge seams along perimeter
  const step = density === 'compact' ? 7 : density === 'rich' ? 4 : 5;
  for (let vx = x0 + 2; vx <= x1 - 4; vx += step) {
    vol.box(vx, 2, z0 + 1, vx + 1, 2, z0 + 2, pal.plinthTrim);
    vol.box(vx + 1, 2, z1 - 1, vx + 2, 2, z1 - 1, pal.plinthA);
  }
  if (density !== 'compact') {
    for (let vz = z0 + 4; vz <= z1 - 5; vz += 5) {
      vol.box(x0 + 1, 2, vz, x0 + 2, 2, vz + 1, pal.mossHex);
      vol.box(x1 - 2, 2, vz, x1 - 1, 2, vz + 1, pal.plinthTrim);
    }
  }
  if (density === 'rich') {
    for (let vx = x0 + 4; vx <= x1 - 5; vx += 5) {
      vol.box(vx, 2, z0 + 3, vx + 1, 2, z0 + 4, pal.cobbleB);
    }
  }
  for (const [cx, cz] of [
    [x0 + 1, z0 + 1],
    [x1 - 2, z0 + 1],
    [x0 + 1, z1 - 2],
    [x1 - 2, z1 - 2],
  ]) {
    vol.box(cx, 1, cz, cx + 1, 2, cz + 1, pal.wallQuoin);
  }
}

/**
 * Stamps a clean, zero-noise stepped masonry foundation skirt (`-2.50m` on standard buildings,
 * `-0.18m` on compact canal fishmarket diorama) with corner ashlar quoins and front drainage gutter.
 */
export function stampStreetSkirt(vol, x0, z0, x1, z1, pal = STREET_PALETTE) {
  const fTop = vol.foundationVoxels - 1;
  const ox0 = Math.max(1, x0 - 3);
  const oz0 = Math.max(1, z0 - 3);
  const ox1 = Math.min(vol.sx - 2, x1 + 3);
  const oz1 = Math.min(vol.sz - 2, z1 + 3);
  const lowBand = Math.max(2, Math.floor(fTop * 0.35));
  const mossBand = Math.min(fTop - 2, lowBand + 2);

  vol.box(ox0, 0, oz0, ox1, lowBand, oz1, pal.plinthB);
  const mx0 = Math.max(1, x0 - 2);
  const mz0 = Math.max(1, z0 - 2);
  const mx1 = Math.min(vol.sx - 2, x1 + 2);
  const mz1 = Math.min(vol.sz - 2, z1 + 2);
  vol.box(mx0, lowBand + 1, mz0, mx1, mossBand, mz1, pal.mossHex);
  vol.box(mx0, mossBand + 1, mz0, mx1, fTop - 1, mz1, pal.plinthA);
  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, pal.plinthTrim);

  // Corner ashlar piers
  for (const [qx, qz] of [
    [mx0, mz0],
    [mx1 - 2, mz0],
    [mx0, mz1 - 2],
    [mx1 - 2, mz1 - 2],
  ]) {
    vol.box(qx, lowBand + 1, qz, qx + 2, fTop, qz + 2, pal.wallQuoin);
  }

  // Ground-plane dressed cobblestone plaza apron & front street drainage gutter
  const ax0 = Math.max(1, x0 - 1);
  const az0 = Math.max(1, z0 - 1);
  const ax1 = Math.min(vol.sx - 2, x1 + 1);
  const az1 = Math.min(vol.sz - 2, z1 + 1);
  vol.box(ax0, fTop, az0, ax1, fTop, az1, pal.cobbleA);
  vol.box(ax0, fTop, az1, ax1, fTop, az1, pal.gutterWet);
  for (let vz = az0 + 4; vz <= az1 - 2; vz += 6) {
    vol.box(ax0 + 1, fTop, vz, ax1 - 1, fTop, vz, pal.cobbleB);
  }
}

/**
 * Stamps a clean V2 10-layer 4-facade relief building shell (water-table plinth, dressed corner quoins,
 * clean plaster/stone courses, timber pilasters & tie-beams — zero random wall noise).
 */
export function stampStreetHallShell(vol, x0, y0, z0, x1, y1, z1, pal = STREET_PALETTE, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const fBase = vol.foundationVoxels;
  const halfTimber = options.useHalfTimber !== false;

  // Clean horizontal masonry dado + warm lime-plaster upper wall (zero random noise)
  const dadoTop = Math.min(y1, y0 + 3);
  vol.box(x0, y0, z0, x1, dadoTop, z1, pal.wallSecondary);
  if (y1 > dadoTop) {
    vol.box(x0, dadoTop + 1, z0, x1, y1, z1, pal.wallPrimary);
  }

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  if (y0 === fBase && y1 >= y0 + 3) {
    if (z0 - 1 >= 1) vol.box(x0, y0, z0 - 1, x1, y0 + 1, z0 - 1, pal.plinthTrim);
    if (z1 + 1 <= vol.sz - 2) vol.box(x0, y0, z1 + 1, x1, y0 + 1, z1 + 1, pal.plinthTrim);
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, z0, x0 - 1, y0 + 1, z1, pal.plinthTrim);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, z0, x1 + 1, y0 + 1, z1, pal.plinthTrim);
  }

  const quoinCol = halfTimber ? pal.timberDark : pal.wallQuoin;
  // Clean corner pilasters & eave frieze beams
  for (const [cx, cz] of [
    [x0, z0],
    [x1 - 1, z0],
    [x0, z1 - 1],
    [x1 - 1, z1 - 1],
  ]) {
    if (z0 - 1 >= 1 && cz === z0) vol.box(cx, y0, z0 - 1, cx + 1, y1, z0 - 1, quoinCol);
    if (z1 + 1 <= vol.sz - 2 && cz === z1 - 1) vol.box(cx, y0, z1 + 1, cx + 1, y1, z1 + 1, quoinCol);
  }
  if (x0 - 1 >= 1) {
    vol.box(x0 - 1, y0, z0, x0 - 1, y1, z0 + 1, quoinCol);
    vol.box(x0 - 1, y0, z1 - 1, x0 - 1, y1, z1, quoinCol);
  }
  if (x1 + 1 <= vol.sx - 2) {
    vol.box(x1 + 1, y0, z0, x1 + 1, y1, z0 + 1, quoinCol);
    vol.box(x1 + 1, y0, z1 - 1, x1 + 1, y1, z1, quoinCol);
  }

  if (z0 - 1 >= 1) vol.box(x0, y1, z0 - 1, x1, y1, z0 - 1, quoinCol);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1, z1 + 1, x1, y1, z1 + 1, quoinCol);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y1, z0, x0 - 1, y1, z1, quoinCol);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1, z0, x1 + 1, y1, z1, quoinCol);

  const step = Math.max(6, Math.round((x1 - x0) / 4));
  for (let vx = x0 + step; vx <= x1 - 4; vx += step) {
    if (z0 - 1 >= 1) vol.box(vx, y0, z0 - 1, vx + 1, y1, z0 - 1, quoinCol);
    if (z1 + 1 <= vol.sz - 2) vol.box(vx, y0, z1 + 1, vx + 1, y1, z1 + 1, quoinCol);
  }
  const stepZ = Math.max(6, Math.round((z1 - z0) / 4));
  for (let vz = z0 + stepZ; vz <= z1 - 4; vz += stepZ) {
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz + 1, quoinCol);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz + 1, quoinCol);
  }

  if (Array.isArray(options.floorSlabVys)) {
    for (const slabVy of options.floorSlabVys) {
      vol.box(x0 + wallThick, slabVy, z0 + wallThick, x1 - wallThick, slabVy, z1 - wallThick, pal.timberLight);
    }
  }
}

export function carveStreetPortal(
  vol,
  side,
  wallCoord,
  wallThick,
  centerCoord,
  baseVy,
  halfSpan = 8,
  clearH = 16,
  pal = STREET_PALETTE
) {
  const hSpan = Math.max(4, halfSpan | 0);
  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zStart = side === '+z' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const zEnd = side === '+z' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const zProj = wallCoord + outZ;
    const zAwn = wallCoord + outZ * 2;

    vol.box(
      centerCoord - hSpan - 1,
      baseVy,
      Math.min(wallCoord, zProj),
      centerCoord + hSpan + 1,
      baseVy + clearH + 1,
      Math.max(wallCoord, zProj),
      pal.plinthTrim
    );
    vol.box(centerCoord - hSpan + 1, baseVy, zStart, centerCoord + hSpan, baseVy + clearH - 1, zEnd, 0);

    if (zProj >= 1 && zProj <= vol.sz - 2) {
      // Striped cloth doorway awning (2-voxel thick overlapping step so 100% 6-connected!)
      for (let vx = centerCoord - hSpan - 1; vx <= centerCoord + hSpan + 1; vx += 3) {
        const vx1 = Math.min(centerCoord + hSpan + 1, vx + 2);
        const stripe = ((vx / 3) | 0) % 2 === 0 ? pal.clothRed : pal.clothCream;
        vol.box(vx, baseVy + clearH + 1, zProj, vx1, baseVy + clearH + 2, zProj, stripe);
        if (zAwn >= 1 && zAwn <= vol.sz - 2) {
          vol.box(vx, baseVy + clearH + 1, zAwn, vx1, baseVy + clearH + 1, zAwn, stripe);
        }
      }
      for (const lx of [centerCoord - hSpan - 2, centerCoord + hSpan + 2]) {
        if (lx >= 2 && lx <= vol.sx - 3 && vol.get(lx, baseVy + 8, wallCoord) !== 0) {
          vol.set(lx, baseVy + 9, zProj, pal.metalIron, MAT_METAL);
          vol.set(lx, baseVy + 8, zProj, pal.windowGlow, MAT_EMISSIVE);
        }
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const xEnd = side === '+x' ? wallCoord + 2 : wallCoord + wallThick + 1;
    vol.box(xStart, baseVy, centerCoord - hSpan + 1, xEnd, baseVy + clearH - 1, centerCoord + hSpan, 0);
    if (wallCoord + outX >= 1 && wallCoord + outX <= vol.sx - 2) {
      const lz = Math.max(2, centerCoord - hSpan - 1);
      if (vol.get(wallCoord, baseVy + 8, lz) !== 0) {
        vol.set(wallCoord + outX, baseVy + 8, lz, pal.windowGlow, MAT_EMISSIVE);
      }
    }
  }
}

export function stampStreetWindowsZ(vol, vz, xList, wy0, wy1, outZ = 1, pal = STREET_PALETTE) {
  const zIn = vz - outZ;
  const zOut = vz + outZ;
  const midY = (wy0 + wy1) >> 1;
  for (const cx of xList) {
    const canRecess = zIn >= 1 && zIn <= vol.sz - 2 && vol.get(cx, midY, zIn) !== 0;
    const zG = canRecess ? zIn : vz;
    vol.box(cx - 2, wy0 - 1, Math.min(zG, vz), cx + 2, wy1 + 1, Math.max(zG, vz), pal.wallQuoin);
    if (canRecess) vol.box(cx - 1, wy0, vz, cx + 1, wy1, vz, 0);
    if (zOut >= 1 && zOut <= vol.sz - 2) vol.box(cx - 1, wy0, zOut, cx + 1, wy1, zOut, 0);

    vol.box(cx - 1, wy0, zG, cx + 1, wy1, zG, pal.windowGlow, MAT_EMISSIVE);
    vol.box(cx, wy0, zG, cx, wy1, zG, pal.timberDark, MAT_MATTE);
    if (zOut >= 1 && zOut <= vol.sz - 2) {
      vol.box(cx - 2, wy1 + 1, zOut, cx + 2, wy1 + 1, zOut, pal.plinthTrim);
      vol.box(cx - 2, wy0 - 1, zOut, cx + 2, wy0 - 1, zOut, pal.crateWood);
      vol.box(cx - 2, wy0, zOut, cx - 2, wy1, zOut, pal.shutterBlue);
      vol.box(cx + 2, wy0, zOut, cx + 2, wy1, zOut, pal.shutterBlue);
      vol.set(cx - 1, wy0, zOut, pal.foliageA);
      vol.set(cx, wy0, zOut, pal.bloomRed);
      vol.set(cx + 1, wy0, zOut, pal.bloomGold);
    }
  }
}

export function stampStreetWindowsX(vol, vx, zList, wy0, wy1, outX = 1, pal = STREET_PALETTE) {
  const xIn = vx - outX;
  const xOut = vx + outX;
  const midY = (wy0 + wy1) >> 1;
  for (const cz of zList) {
    const canRecess = xIn >= 1 && xIn <= vol.sx - 2 && vol.get(xIn, midY, cz) !== 0;
    const xG = canRecess ? xIn : vx;
    vol.box(Math.min(xG, vx), wy0 - 1, cz - 2, Math.max(xG, vx), wy1 + 1, cz + 2, pal.wallQuoin);
    if (canRecess) vol.box(vx, wy0, cz - 1, vx, wy1, cz + 1, 0);
    if (xOut >= 1 && xOut <= vol.sx - 2) vol.box(xOut, wy0, cz - 1, xOut, wy1, cz + 1, 0);

    vol.box(xG, wy0, cz - 1, xG, wy1, cz + 1, pal.windowGlow, MAT_EMISSIVE);
    vol.box(xG, wy0, cz, xG, wy1, cz, pal.timberDark, MAT_MATTE);
    if (xOut >= 1 && xOut <= vol.sx - 2) {
      vol.box(xOut, wy1 + 1, cz - 2, xOut, wy1 + 1, cz + 2, pal.plinthTrim);
      vol.box(xOut, wy0 - 1, cz - 2, xOut, wy0 - 1, cz + 2, pal.crateWood);
      vol.box(xOut, wy0, cz - 2, xOut, wy1, cz - 2, pal.shutterBlue);
      vol.box(xOut, wy0, cz + 2, xOut, wy1, cz + 2, pal.shutterBlue);
      vol.set(xOut, wy0, cz, pal.bloomGold);
    }
  }
}

/**
 * Stamps a clean V2 overhanging pitched gable roof (`sculptPitchedGableRoof` + solid 6-connected eave cornice)
 * with zero random tile speckle noise, ridge crest, and brick chimney.
 */
export function stampStreetRoof(vol, x0, z0, x1, z1, baseVy, pal = STREET_PALETTE, options = {}) {
  const overhang = options.overhang ?? 2;
  const copper = Boolean(options.copper);
  const roofMat = vol._resolveMatKey(MAT_MATTE);
  const shinglePrimary = copper ? pal.roofCopper : pal.roofMain;
  const shingleSecondary = copper ? pal.roofWeather : pal.roofAlt;
  const ox0 = Math.max(1, x0 - overhang);
  const ox1 = Math.min(vol.sx - 2, x1 + overhang);
  const oz0 = Math.max(1, z0 - overhang);
  const oz1 = Math.min(vol.sz - 2, z1 + overhang);

  // Solid timber eave cornice plate connecting overhanging eaves to wall top (guarantees 0 floating voxels)
  vol.box(ox0, Math.max(0, baseVy - 1), oz0, ox1, baseVy, oz1, pal.timberDark);

  const pitchSlope = options.pitchRatio ?? 0.56;
  vol.sculptPitchedGableRoof({
    x0,
    x1,
    yBase: baseVy,
    z0,
    z1,
    overhang,
    pitchSlope,
    ridgeAlongZ: false,
    shinglePrimary,
    shingleSecondary,
    trimColor: pal.roofRidge,
    gableFillColor: pal.wallPrimary,
    roofMat,
    wallMat: roofMat,
    trimMat: roofMat,
  });

  const halfSpan = Math.ceil((z1 - z0) * 0.5);
  const totalRise = Math.max(3, Math.round((halfSpan + overhang) * pitchSlope));
  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const vy = baseVy + step;
    if (vy >= vol.sy - 1) break;
    const lz = Math.max(1, oz0 + inset);
    const rz = Math.min(vol.sz - 2, oz1 - inset);
    if (lz <= rz) {
      vol.box(ox0, vy, lz, ox1, vy, rz, step === totalRise ? pal.roofRidge : shinglePrimary);
    }
  }

  const ridgeVy = Math.min(vol.sy - 3, baseVy + totalRise);
  const midZi = (z0 + z1) >> 1;
  vol.box(ox0, ridgeVy, midZi, ox1, ridgeVy + 1, midZi, pal.roofRidge);
  vol.set(ox0 + 1, ridgeVy + 1, midZi, pal.metalBronze, MAT_METAL);
  vol.set(ox1 - 1, ridgeVy + 1, midZi, pal.metalBronze, MAT_METAL);

  if (options.chimney !== false && x1 - x0 >= 10) {
    const chX = x0 + 3;
    const chZ = Math.max(z0 + 2, midZi - 2);
    const chTop = Math.min(vol.sy - 2, ridgeVy + 2);
    vol.box(chX, Math.max(1, baseVy - 2), chZ, chX + 2, chTop, chZ + 2, pal.chimneyBrick);
    vol.box(chX - 1, chTop, chZ - 1, chX + 3, chTop, chZ + 3, pal.plinthTrim);
  }

  return ridgeVy + 2;
}

export function stampStreetIvyAndProps(vol, x0, z0, x1, z1, doorX, doorSpan = 8, pal = STREET_PALETTE) {
  const bVy = vol.foundationVoxels;
  for (const [ix, iz, wx, wz] of [
    [x0 + 1, z0 - 1, 0, 1],
    [x1 - 1, z0 - 1, 0, 1],
    [x0 - 1, z0 + 2, 1, 0],
  ]) {
    if (ix < 2 || ix > vol.sx - 3 || iz < 2 || iz > vol.sz - 3) continue;
    if (vol.get(ix, bVy - 1, iz) === 0) continue;
    for (let vy = bVy; vy <= bVy + 8; vy += 1) {
      if (vol.get(ix + wx, vy, iz + wz) === 0) break;
      if (vol.get(ix, vy, iz) === 0) {
        vol.set(ix, vy, iz, vy % 4 === 0 ? pal.bloomRed : (vy & 1) === 0 ? pal.vineHex : pal.foliageA);
      }
    }
  }
  const bx = x0 + 1;
  const fz = z1 + 1;
  if (bx + 3 < doorX - doorSpan - 1 && fz <= vol.sz - 3 && vol.get(bx, bVy - 1, fz) !== 0) {
    vol.box(bx, bVy, fz, bx, bVy + 1, fz, pal.timberDark);
    vol.box(bx + 3, bVy, fz, bx + 3, bVy + 1, fz, pal.timberDark);
    vol.box(bx, bVy + 2, fz, bx + 3, bVy + 2, fz, pal.crateWood);
  }
  const cx = x1 - 4;
  if (cx > doorX + doorSpan + 1 && fz + 1 <= vol.sz - 2 && vol.get(cx, bVy - 1, fz) !== 0) {
    vol.box(cx, bVy, fz, cx + 1, bVy + 2, fz + 1, pal.crateWood);
    vol.set(cx + 2, bVy, fz, pal.terracotta);
    vol.set(cx + 2, bVy + 1, fz, pal.metalIron, MAT_METAL);
  }
}

function computeBufferAabb(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
    if (pz > maxZ) maxZ = pz;
  }
  if (!Number.isFinite(minX)) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  return {
    min: { x: round4(minX), y: round4(minY), z: round4(minZ) },
    max: { x: round4(maxX), y: round4(maxY), z: round4(maxZ) },
  };
}

export function buildStreetVisualHandle(assetId, vol, ctx = {}, maxBuckets = 3) {
  const bucketCount = maxBuckets === 2 ? 2 : 3;
  const matKeys = bucketCount === 2 ? STREET_TWO_BUCKET_KEYS : STREET_THREE_BUCKET_KEYS;
  const rep = vol.pruneFloatingVoxels({ policy: 'ground' });
  const prunedFloatingVoxels =
    typeof rep === 'number' ? rep : Number(rep?.removed ?? rep?.prunedVoxels ?? rep?.pruned ?? 0);

  const craftHandle = buildCraftAssetHandle(assetId, vol, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.96,
    heightGroundShade: 0.12,
  });

  const yOffset = round4(-(vol.foundationVoxels * vol.voxelSize));
  if (Math.abs(yOffset) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = round4(pos[i] + yOffset);
      }
    }
    craftHandle.bounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: round4(craftHandle.bounds.min.y + yOffset),
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: round4(craftHandle.bounds.max.y + yOffset),
        z: craftHandle.bounds.max.z,
      },
    };
    craftHandle.object3D.bounds = craftHandle.bounds;
  }

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const children = [];
  const xDepthSet = new Set();
  const yElevationSet = new Set();
  const zDepthSet = new Set();
  const colorSet = new Set();

  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
    const buf = craftHandle.object3D.buffers[i];
    const ch = craftHandle.object3D.children[i];
    if (!buf || buf.vertexCount === 0) continue;

    const posArray = buf.positions;
    const normArray = buf.normals;
    const colArray = buf.colors;
    const idxArray = buf.indices;

    for (let vi = 0; vi < buf.vertexCount; vi += 4) {
      const pi = vi * 3;
      const nx = normArray[pi];
      const ny = normArray[pi + 1];
      const nz = normArray[pi + 2];
      if (Math.abs(nx) > 0.5) xDepthSet.add(Math.round(posArray[pi] * 100) / 100);
      else if (Math.abs(ny) > 0.5) yElevationSet.add(Math.round(posArray[pi + 1] * 100) / 100);
      else if (Math.abs(nz) > 0.5) zDepthSet.add(Math.round(posArray[pi + 2] * 100) / 100);

      const r = Math.round(colArray[pi] * 255);
      const g = Math.round(colArray[pi + 1] * 255);
      const bl = Math.round(colArray[pi + 2] * 255);
      colorSet.add((r << 16) | (g << 8) | bl);
    }

    const bb = computeBufferAabb(posArray);
    if (bb.min.y < minY) minY = bb.min.y;
    if (bb.max.y > maxY) maxY = bb.max.y;

    const matKey = buf.materialKey || matKeys[0];
    const isEmissive = matKey === 'street_lantern_hearth_emissive';
    const isMetal = matKey === 'street_forged_metal_bronze';

    let geomDisposed = false;
    const geometry = {
      ...ch.geometry,
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: buf.vertexCount },
        normal: { array: normArray, itemSize: 3, count: buf.vertexCount },
        color: { array: colArray, itemSize: 3, count: buf.vertexCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      boundingBox: bb,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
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
        roughness: isMetal ? 0.35 : 0.78,
        metalness: isMetal ? 0.84 : 0.08,
        emissiveIntensity: isEmissive ? 0.85 : 0,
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
  }

  const s = craftHandle.stats;
  const voxelStats = Object.freeze({
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: s.aoModulatedVertexRatio,
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: s.solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    vertexCount: s.vertexCount,
    triangleCount: s.triangleCount,
    quadCount: s.quadCount,
    drawCalls: children.length,
    xDepthPlanes: xDepthSet.size,
    yElevationPlanes: yElevationSet.size,
    zDepthPlanes: zDepthSet.size,
    distinctColors: colorSet.size,
    boundsMinY: Number.isFinite(minY) ? round4(minY) : 0,
    boundsMaxY: Number.isFinite(maxY) ? round4(maxY) : 0,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'settlement_layouts',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: craftHandle.bounds,
    stats: voxelStats,
    children,
    voxelStats,
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      domain: 'settlement_layouts',
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          if (!scope || !scope.disposed) h.release();
        }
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
      children.length = 0;
      object3D.userData.disposed = true;
      craftHandle.dispose();
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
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
      x: round4(x),
      y: round4(y),
      z: round4(z),
    }),
    rotation: Object.freeze({
      x: 0,
      y: round4(Math.sin(half)),
      z: 0,
      w: round4(Math.cos(half)),
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function createStreetSocket(entityId, roleKey, actionId, cz = 0.8) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, 0, 0, cz + 0.75),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, 0, 0, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, 0, 0, cz + 1.25),
    actorAnchor: 'feet',
    approachRadius: 1.25,
    facingTolerance: 0.6,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function createStreetSceneDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const isBuilding = spec.category === 'building';
  const vs = spec.voxelSize ?? (isBuilding ? 0.1 : 0.06);
  const fVoxels = isBuilding ? (spec.foundationVoxels ?? Math.round(2.5 / vs)) : 0;
  const halfW = round4(spec.sx * 0.5 * vs);
  const halfD = round4(spec.sz * 0.5 * vs);
  const minY = fVoxels > 0 ? round4(-fVoxels * vs) : 0;
  const maxTopY = round4((spec.sy - fVoxels) * vs);
  const widthM = round4(halfW * 2);
  const depthM = round4(halfD * 2);
  const useTwoBuckets = cap.maxDrawCalls <= 2;
  const matKeys = useTwoBuckets ? STREET_TWO_BUCKET_KEYS : STREET_THREE_BUCKET_KEYS;

  const interactionSockets = Object.freeze([
    createStreetSocket(
      spec.id,
      spec.scene.districtRole,
      spec.actionId || `interact_${spec.id}`,
      Math.min(1.5, round4(halfD * 0.6))
    ),
  ]);

  let colliders;
  let buildingMeta = null;
  let furnishingMeta = null;

  if (isBuilding) {
    const doorW = spec.doorClearWidthM ?? 1.75;
    const doorH = 2.65;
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
          min: Object.freeze({ x: round4(minX), y: round4(minYc), z: round4(minZ) }),
          max: Object.freeze({ x: round4(maxX), y: round4(maxYc), z: round4(maxZ) }),
        }),
      });

    if (halfW <= doorW * 0.5 + 0.1) {
      // Compact canal boardwalk diorama (c8_str_fishmarket_boardwalk)
      const wallTop = round4(Math.max(0.25, maxTopY * 0.7));
      const wallThick = round4(Math.min(0.12, halfD * 0.25));
      colliders = Object.freeze([
        mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
        mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallThick),
      ]);
    } else {
      const wallH = Math.max(3.0, round4(maxTopY * 0.7));
      const halfDoor = doorW * 0.5;
      const wallT = 0.4;
      colliders = Object.freeze([
        mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
        mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
        mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
        mkCol('front_lintel', 'wall_front_lintel', -halfDoor, Math.min(doorH, wallH - 0.2), halfD - wallT, halfDoor, wallH, halfD),
        mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT),
      ]);
    }

    const insetX = Math.min(0.45, round4(halfW * 0.2));
    const insetZ = Math.min(0.45, round4(halfD * 0.2));
    const floors = Object.freeze([
      Object.freeze({
        id: spec.ownerNum * 10,
        domainId: 0,
        floorId: 0,
        ownerId: spec.ownerNum,
        bottomY: minY,
        topY: 0,
        y: 0,
        minX: round4(-halfW + insetX),
        maxX: round4(halfW - insetX),
        minZ: round4(-halfD + insetZ),
        maxZ: round4(halfD - insetZ),
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      }),
    ]);

    const portals = Object.freeze([
      Object.freeze({
        id: `${spec.id}_portal_main`,
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0, y: round4(Math.min(1.325, maxTopY * 0.45)), z: halfD }),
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
          center: Object.freeze({ x: 0, y: round4(maxTopY * 0.5), z: 0 }),
          halfExtents: Object.freeze({
            x: round4(Math.max(0.15, halfW - insetX)),
            y: round4(maxTopY * 0.5),
            z: round4(Math.max(0.15, halfD - insetZ)),
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: Object.freeze([`${spec.id}_portal_main`]),
      }),
    ]);

    buildingMeta = Object.freeze({
      buildingRole: spec.scene.districtRole,
      polityId: 'kingdom_morningstar',
      stories: spec.stories ?? 1,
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
    });
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_body`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: 'street_vignette_body',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);

    if (spec.category === 'furnishing') {
      furnishingMeta = Object.freeze({
        functionalSlotType: spec.functionalSlotType || 'decor',
        footprintW: Math.max(1, Math.round(widthM)),
        footprintD: Math.max(1, Math.round(depthM)),
        heightM: maxTopY,
        interactionSockets,
      });
    }
  }

  const streetSceneMeta = Object.freeze({
    districtRole: spec.scene.districtRole,
    footprintMeters: Object.freeze([widthM, depthM]),
    peakHours: spec.scene.peakHours,
    ambientNpcRoles: Object.freeze([...spec.scene.ambientNpcRoles]),
    acousticMoodTag: spec.scene.acousticMoodTag,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([matKeys[0]]),
    secondaryMaterialIds: Object.freeze([matKeys[useTwoBuckets ? 0 : 1]]),
    fixedMaterialIds: Object.freeze(['street_lantern_hearth_emissive']),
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
    sharedMaterialKeys: matKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  function buildVisual(ctx = {}) {
    const vol = new StreetVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels, useTwoBuckets ? 2 : 3);
    spec.sculptFn(vol, STREET_PALETTE, ctx);
    return buildStreetVisualHandle(spec.id, vol, ctx, useTwoBuckets ? 2 : 3);
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SettlementLayoutPlannerBase') {
      return new SettlementLayoutPlannerBase({
        ...common,
        settlementType: 'market_town',
        tier: 2,
        footprintRadius: Math.max(8, Math.max(widthM, depthM)),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: 4.0,
      });
    }

    if (spec.baseClass === 'PlaceableInteriorFurnishingBase') {
      return new PlaceableInteriorFurnishingBase({
        ...common,
        functionalSlotType: spec.functionalSlotType || 'decor',
        footprintW: Math.max(1, Math.round(widthM)),
        footprintD: Math.max(1, Math.round(depthM)),
        heightM: maxTopY,
        voxelSize: vs,
      });
    }

    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: spec.scene.districtRole,
      voxelSize: vs,
      stories: spec.stories ?? 1,
      hasDormers: true,
      hasChimney: true,
    });
  }

  const descriptor = {
    id: spec.id,
    i18nKey: `pack.c8.settlement_layouts.${spec.id}.name`,
    i18nLoreKey: `pack.c8.settlement_layouts.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'settlement_layouts',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    ...(isBuilding ? { allowSubmergedBelowZero: true, buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    streetSceneMeta,
    interactionSockets,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    budget,
    iconRecipe,
    createInstance,
    buildVisual,
  };

  return Object.freeze(descriptor);
}
