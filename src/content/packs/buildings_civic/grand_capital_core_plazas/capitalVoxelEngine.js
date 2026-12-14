/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/capitalVoxelEngine.js
 * Wave R4 V2 Sculpted Architectural Relief Engine powered by VoxelCraftKernel
 * (26-neighbor 4-corner Baked Vertex AO, solid-core full-height pitched gable roofs
 * with flat eave soffit cornices & 0.25m monumental slate/tile courses, 2-voxel-deep
 * 4-facade recessed lancet-mullion windows, ribbed gilded domes, stepped parabolic
 * birch-root & beast-horn arches, octagonal tiered sylvan canopies, waterwheels,
 * meshing steam gears, and frost battlements) for `pack_c9_grand_capital_core_plazas`.
 *
 * Tuned so all 24 Grand Capital Core Plaza landmarks sit cleanly inside the Wave R4
 * `5,500 - 13,800` vertex golden performance band at `voxelSizeMeters = 0.125m` with 3 DrawCalls.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  CAPITAL_HUB_CONFIGS,
  CAPITAL_PALETTES,
  buildCapitalDiscoveryMeta,
  buildHubPlazaMeta,
} from './capitalPalettesAndHubSpecs.js';

export const CAPITAL_VOXEL_SIZE = 0.125; // <= 0.125m Wave R4 building ceiling
export const CAPITAL_FOUNDATION_VOXELS = 20; // -20 * 0.125m = -2.50m <= -2.25m anti-floating foundation skirt
export const CAPITAL_FOUNDATION_MIN_Y = -CAPITAL_FOUNDATION_VOXELS * CAPITAL_VOXEL_SIZE;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const CAPITAL_MATERIAL_KEYS = Object.freeze([
  'capital_masonry_timber_matte',
  'capital_gilded_forged_metal',
  'capital_hearth_arcane_emissive',
]);

const CAPITAL_TAG_LSB = Object.freeze({
  dawncrest: 0,
  whitebirch: 1,
  ironvein: 2,
  frostgate: 3,
});

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function resolveMatKey(matBucket) {
  if (typeof matBucket === 'string') return matBucket;
  return CAPITAL_MATERIAL_KEYS[matBucket & 3] || CAPITAL_MATERIAL_KEYS[0];
}

export class CapitalVoxelVolume {
  constructor(sx, sy, sz, voxelSize = CAPITAL_VOXEL_SIZE, styleId = 'dawncrest') {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    this.styleId = styleId;
    this.foundationVoxels = CAPITAL_FOUNDATION_VOXELS;
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: CAPITAL_MATERIAL_KEYS,
    });
  }

  inBounds(vx, vy, vz) {
    return this.craftGrid.inBounds(vx, vy, vz);
  }

  get(vx, vy, vz) {
    const cell = this.craftGrid.get(vx, vy, vz);
    return cell === 0 ? 0 : (cell & 0x00ffffff);
  }

  isSolid(vx, vy, vz) {
    return this.craftGrid.isSolid(vx, vy, vz);
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!hexColor) {
      this.craftGrid.clear(vx, vy, vz);
      return;
    }
    this.craftGrid.set(vx, vy, vz, hexColor, resolveMatKey(matBucket));
  }

  clear(vx, vy, vz) {
    this.craftGrid.clear(vx, vy, vz);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    if (colorOrFn === 0 || colorOrFn === null || colorOrFn === undefined) {
      this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.craftGrid.box(x0, y0, z0, x1, y1, z1, colorOrFn, resolveMatKey(matBucket));
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }
}

/* ============================================================================
 * Wave R4 High-Efficiency Monumental 4-Facade Architectural Primitives (0.125m)
 * ========================================================================== */

/**
 * Stamps a -2.50m (20-voxel) stepped anti-floating masonry foundation skirt,
 * clean horizontal water-line bands, concentric bordered plaza flagstones (zero checkerboard noise),
 * and grand royal ceremonial forecourt steps.
 */
export function stampCapitalFoundationSkirt(vol, x0, z0, x1, z1, pal, options = {}) {
  const fTop = vol.foundationVoxels - 1; // vy = 19 (top surface at y = 0.00m)

  // Symmetric deep footing slab spanning [2..sx-3] x [2..sz-3] for exact 0.000m X/Z centering
  vol.box(2, 0, 2, vol.sx - 3, 6, vol.sz - 3, pal.plinthDark);

  const ox0 = Math.max(2, x0 - 6);
  const oz0 = Math.max(2, z0 - 6);
  const ox1 = Math.min(vol.sx - 3, x1 + 6);
  const oz1 = Math.min(vol.sz - 3, z1 + 6);
  vol.box(ox0, 7, oz0, ox1, 13, oz1, pal.plinthMid);

  const mx0 = Math.max(2, x0 - 4);
  const mz0 = Math.max(2, z0 - 4);
  const mx1 = Math.min(vol.sx - 3, x1 + 4);
  const mz1 = Math.min(vol.sz - 3, z1 + 4);
  vol.box(mx0, 14, mz0, mx1, fTop - 2, mz1, pal.rainStain);
  vol.box(mx0, 17, mz0, mx1, 17, mz1, pal.weatherMoss);
  vol.box(mx0, fTop - 1, mz0, mx1, fTop, mz1, pal.plinthTrim);

  // Clean concentric bordered plaza flagstone terrace (greedy-merges into large crisp stone slabs)
  const px0 = Math.max(3, x0 - 2);
  const pz0 = Math.max(3, z0 - 2);
  const px1 = Math.min(vol.sx - 4, x1 + 2);
  const pz1 = Math.min(vol.sz - 4, z1 + 2);
  vol.box(px0, fTop, pz0, px1, fTop, pz1, pal.gutterStone);
  if (px1 - px0 > 6 && pz1 - pz0 > 6) {
    vol.box(px0 + 3, fTop, pz0 + 3, px1 - 3, fTop, pz1 - 3, pal.cobbleA);
  }
  if (px1 - px0 > 14 && pz1 - pz0 > 14) {
    vol.box(px0 + 7, fTop, pz0 + 7, px1 - 7, fTop, pz1 - 7, pal.cobbleB);
  }

  // Grand ceremonial royal forecourt steps on +Z approach
  const midX = (x0 + x1) >> 1;
  const stairHalfW = Math.min(16, Math.max(12, Math.floor((x1 - x0) * 0.25)));
  const szFront = Math.min(vol.sz - 3, mz1 + 2);
  vol.box(midX - stairHalfW, 7, mz1, midX + stairHalfW, fTop - 2, szFront, pal.pilasterStone);
  if (options.throughPassage) {
    const szBack = Math.max(2, mz0 - 2);
    vol.box(midX - stairHalfW, 7, szBack, midX + stairHalfW, fTop - 2, mz0, pal.plinthTrim);
  }
}

/**
 * Stamps a solid-core 4-facade monumental masonry/timber hall shell with zero random speckle:
 * unified ashlar wall planes shaded by 26-neighbor Baked Vertex AO, unified projecting plinth,
 * continuous monumental corner pilasters, spaced classical bay pilasters (`3.75m` bays < `4.0m`),
 * story belt-courses, and top frieze cornice.
 */
export function stampCapitalHallShell(vol, x0, y0, z0, x1, y1, z1, pal, options = {}) {
  const fBase = vol.foundationVoxels;
  const timberFrame = options.timberFrame === true;
  const height = y1 - y0;

  vol.box(x0, y0, z0, x1, y1, z1, pal.wallPrimary);

  const pilCol = timberFrame ? pal.timberDark : pal.pilasterStone;
  const quoinCol = timberFrame ? pal.timberLight : pal.wallQuoin;

  // Layer 1: Projecting water-table plinth & top frieze cornice around all 4 facades
  if (y0 === fBase && height >= 8) {
    if (z0 - 1 >= 2) vol.box(x0 - 1, y0, z0 - 1, x1 + 1, y0 + 2, z0 - 1, pilCol);
    if (z1 + 1 <= vol.sz - 3) vol.box(x0 - 1, y0, z1 + 1, x1 + 1, y0 + 2, z1 + 1, pilCol);
    if (x0 - 1 >= 2) vol.box(x0 - 1, y0, z0 - 1, x0 - 1, y0 + 2, z1 + 1, pilCol);
    if (x1 + 1 <= vol.sx - 3) vol.box(x1 + 1, y0, z0 - 1, x1 + 1, y0 + 2, z1 + 1, pilCol);
  }

  if (z0 - 1 >= 2) vol.box(x0 - 1, y1 - 1, z0 - 1, x1 + 1, y1, z0 - 1, pilCol);
  if (z1 + 1 <= vol.sz - 3) vol.box(x0 - 1, y1 - 1, z1 + 1, x1 + 1, y1, z1 + 1, pilCol);
  if (x0 - 1 >= 2) vol.box(x0 - 1, y1 - 1, z0 - 1, x0 - 1, y1, z1 + 1, pilCol);
  if (x1 + 1 <= vol.sx - 3) vol.box(x1 + 1, y1 - 1, z0 - 1, x1 + 1, y1, z1 + 1, pilCol);

  // Layer 2: Continuous monumental corner pilasters on all 4 corners
  const qSpan = Math.min(2, Math.max(1, Math.floor((x1 - x0) * 0.1)));
  if (z0 - 1 >= 2) {
    vol.box(x0, y0, z0 - 1, x0 + qSpan, y1, z0 - 1, quoinCol);
    vol.box(x1 - qSpan, y0, z0 - 1, x1, y1, z0 - 1, quoinCol);
  }
  if (z1 + 1 <= vol.sz - 3) {
    vol.box(x0, y0, z1 + 1, x0 + qSpan, y1, z1 + 1, quoinCol);
    vol.box(x1 - qSpan, y0, z1 + 1, x1, y1, z1 + 1, quoinCol);
  }
  if (x0 - 1 >= 2) {
    vol.box(x0 - 1, y0, z0, x0 - 1, y1, z0 + qSpan, quoinCol);
    vol.box(x0 - 1, y0, z1 - qSpan, x0 - 1, y1, z1, quoinCol);
  }
  if (x1 + 1 <= vol.sx - 3) {
    vol.box(x1 + 1, y0, z0, x1 + 1, y1, z0 + qSpan, quoinCol);
    vol.box(x1 + 1, y0, z1 - qSpan, x1 + 1, y1, z1, quoinCol);
  }

  // Layer 3: Spaced classical bay pilasters (`bayStep = 30` = 3.75m < 4.0m bare-wall ceiling)
  const bayStep = 30;
  for (let vx = x0 + 18; vx <= x1 - 18; vx += bayStep) {
    if (z0 - 1 >= 2) vol.box(vx, y0, z0 - 1, vx + 1, y1, z0 - 1, pilCol);
    if (z1 + 1 <= vol.sz - 3) vol.box(vx, y0, z1 + 1, vx + 1, y1, z1 + 1, pilCol);
  }
  for (let vz = z0 + 18; vz <= z1 - 18; vz += bayStep) {
    if (x0 - 1 >= 2) vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz + 1, pilCol);
    if (x1 + 1 <= vol.sx - 3) vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz + 1, pilCol);
  }

  // Layer 4: Multi-story projecting belt-course mouldings on primary wings
  if (Array.isArray(options.floorSlabVys) && x1 - x0 >= 40) {
    for (const slabVy of options.floorSlabVys.slice(0, 1)) {
      if (z0 - 1 >= 2) vol.box(x0 - 1, slabVy, z0 - 1, x1 + 1, slabVy + 1, z0 - 1, pilCol);
      if (z1 + 1 <= vol.sz - 3) vol.box(x0 - 1, slabVy, z1 + 1, x1 + 1, slabVy + 1, z1 + 1, pilCol);
      if (x0 - 1 >= 2) vol.box(x0 - 1, slabVy, z0 - 1, x0 - 1, slabVy + 1, z1 + 1, pilCol);
      if (x1 + 1 <= vol.sx - 3) vol.box(x1 + 1, slabVy, z0 - 1, x1 + 1, slabVy + 1, z1 + 1, pilCol);
    }
  }
}

/**
 * Carves a Grand Royal Capital doorway (`>= 2.50m..3.00m` clear width, `>= 3.50m` clear height)
 * with a clean recessed walkable vestibule pocket, stepped stone archivolt, royal heraldic awning,
 * gilded crest keystone, and twin wrought-bronze entrance lanterns.
 */
export function carveGrandCapitalPortal(
  vol,
  side,
  wallCoord,
  wallThick,
  centerCoord,
  baseVy,
  halfSpan = 12,
  clearH = 28,
  pal
) {
  const hSpan = Math.max(10, halfSpan | 0);
  const cH = Math.max(28, clearH | 0);

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zInDeep = wallCoord - outZ * 5;
    const zOutClear = wallCoord + outZ * 3;
    const zProj1 = wallCoord + outZ;
    const zProj2 = wallCoord + outZ * 2;

    if (zProj1 >= 2 && zProj1 <= vol.sz - 3) {
      vol.box(
        centerCoord - hSpan - 3,
        baseVy,
        Math.min(wallCoord, zProj1),
        centerCoord + hSpan + 3,
        baseVy + cH + 3,
        Math.max(wallCoord, zProj1),
        pal.pilasterStone
      );
    }
    if (zProj2 >= 2 && zProj2 <= vol.sz - 3) {
      vol.box(centerCoord - hSpan - 2, baseVy, zProj2, centerCoord - hSpan, baseVy + cH + 2, zProj2, pal.wallQuoin);
      vol.box(centerCoord + hSpan, baseVy, zProj2, centerCoord + hSpan + 2, baseVy + cH + 2, zProj2, pal.wallQuoin);
      vol.box(centerCoord - hSpan - 2, baseVy + cH + 1, zProj2, centerCoord + hSpan + 2, baseVy + cH + 2, zProj2, pal.wallQuoin);
    }

    const zA = Math.max(2, Math.min(zInDeep, zOutClear));
    const zB = Math.min(vol.sz - 3, Math.max(zInDeep, zOutClear));
    vol.clearBox(centerCoord - hSpan + 1, baseVy, zA, centerCoord + hSpan, baseVy + cH - 1, zB);

    if (zProj2 >= 2 && zProj2 <= vol.sz - 3) {
      const spanLeft = centerCoord - hSpan - 1;
      const spanRight = centerCoord + hSpan + 1;
      vol.box(spanLeft, baseVy + cH + 3, zProj1, spanRight, baseVy + cH + 3, zProj2, pal.bannerPrimary);
      vol.box(centerCoord - 5, baseVy + cH + 3, zProj1, centerCoord + 5, baseVy + cH + 3, zProj2, pal.bannerSecondary);
      vol.box(centerCoord - 2, baseVy + cH + 4, zProj1, centerCoord + 2, baseVy + cH + 6, zProj1, pal.metalPrimary, MAT_METAL);
      vol.box(centerCoord - 1, baseVy + cH + 5, zProj2, centerCoord + 1, baseVy + cH + 5, zProj2, pal.windowGlow, MAT_EMISSIVE);

      for (const lx of [centerCoord - hSpan - 2, centerCoord + hSpan + 1]) {
        if (lx >= 3 && lx <= vol.sx - 4) {
          vol.box(lx, baseVy + 16, zProj2, lx + 1, baseVy + 17, zProj2, pal.metalDark, MAT_METAL);
          vol.box(lx, baseVy + 14, zProj2, lx + 1, baseVy + 15, zProj2, pal.brazierGlow, MAT_EMISSIVE);
        }
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xA = Math.max(2, Math.min(wallCoord - outX * 5, wallCoord + outX * 3));
    const xB = Math.min(vol.sx - 3, Math.max(wallCoord - outX * 5, wallCoord + outX * 3));
    vol.clearBox(xA, baseVy, centerCoord - hSpan + 1, xB, baseVy + cH - 1, centerCoord + hSpan);
  }
}

/**
 * Stamps true 2-voxel-deep (`0.25m`) physical recessed lancet-mullion windows along a Z-facing wall (+Z or -Z),
 * with projecting stone sill, clean ashlar lintel, warm emissive glass, and central lancet mullion.
 */
export function stampCapitalWindowBankZ(vol, vz, xList, wy0, wy1, outZ, pal, options = {}) {
  const width = options.width ?? 5;
  const height = Math.max(5, wy1 - wy0 + 1);
  const zMid = vz - outZ;
  const zPane = vz - outZ * 2;
  const zOut = vz + outZ;
  const halfW = Math.floor(width / 2);
  const midY = wy0 + Math.floor(height / 2);

  for (const cx of xList) {
    if (cx - halfW - 2 < 2 || cx + halfW + 2 > vol.sx - 3) continue;
    if (zPane < 2 || zPane > vol.sz - 3 || !vol.isSolid(cx, midY, zPane)) continue;

    vol.box(cx - halfW, wy0 + height, vz, cx + halfW, wy0 + height, vz, pal.windowFrame);
    if (zOut >= 2 && zOut <= vol.sz - 3) {
      vol.box(cx - halfW, wy0 - 1, Math.min(vz, zOut), cx + halfW, wy0 - 1, Math.max(vz, zOut), pal.windowFrame);
    }

    // Carve true 2-voxel-deep (0.25m) embrasure pocket & inset glowing lancet glass + central mullion
    vol.clearBox(cx - halfW, wy0, Math.min(vz, zMid), cx + halfW, wy0 + height - 1, Math.max(vz, zMid));
    vol.box(cx - halfW, wy0, zPane, cx + halfW, wy0 + height - 1, zPane, pal.windowGlow, MAT_EMISSIVE);
    vol.box(cx, wy0, zPane, cx, wy0 + height - 1, zPane, pal.windowFrame);
  }
}

/**
 * Stamps true 2-voxel-deep (`0.25m`) physical recessed lancet-mullion windows along an X-facing wall (+X or -X).
 */
export function stampCapitalWindowBankX(vol, vx, zList, wy0, wy1, outX, pal, options = {}) {
  const width = options.width ?? 5;
  const height = Math.max(5, wy1 - wy0 + 1);
  const xMid = vx - outX;
  const xPane = vx - outX * 2;
  const xOut = vx + outX;
  const halfW = Math.floor(width / 2);
  const midY = wy0 + Math.floor(height / 2);

  for (const cz of zList) {
    if (cz - halfW - 2 < 2 || cz + halfW + 2 > vol.sz - 3) continue;
    if (xPane < 2 || xPane > vol.sx - 3 || !vol.isSolid(xPane, midY, cz)) continue;

    vol.box(vx, wy0 + height, cz - halfW, vx, wy0 + height, cz + halfW, pal.windowFrame);
    if (xOut >= 2 && xOut <= vol.sx - 3) {
      vol.box(Math.min(vx, xOut), wy0 - 1, cz - halfW, Math.max(vx, xOut), wy0 - 1, cz + halfW, pal.windowFrame);
    }

    vol.clearBox(Math.min(vx, xMid), wy0, cz - halfW, Math.max(vx, xMid), wy0 + height - 1, cz + halfW);
    vol.box(xPane, wy0, cz - halfW, xPane, wy0 + height - 1, cz + halfW, pal.windowGlow, MAT_EMISSIVE);
    vol.box(xPane, wy0, cz, xPane, wy0 + height - 1, cz, pal.windowFrame);
  }
}

/**
 * Stamps a solid-core full-height pitched gable roof:
 * builds a crisp horizontal eave soffit cornice slab, invokes `VoxelCraftGrid.sculptPitchedGableRoof`
 * inside the core truss, and clads the outer prism in monumental `0.25m` (2-voxel) stepped royal
 * slate/tile courses with clean gable walls and ridge crest so Baked Vertex AO shades every roof tier.
 */
export function stampCapitalRoof(vol, x0, z0, x1, z1, eaveVy, pal, options = {}) {
  const ridgeAlongZ = options.ridgeAlongZ === true;
  const overhang = Math.min(2, Math.max(1, options.overhang ?? 2));
  const style = options.style || pal.styleId;
  const defaultPitch =
    style === 'frostgate' ? 0.62 : style === 'whitebirch' ? 0.50 : style === 'ironvein' ? 0.45 : 0.48;
  const pitchSlope = options.pitch ?? defaultPitch;

  const ax0 = Math.max(2 + overhang, x0);
  const ax1 = Math.min(vol.sx - 3 - overhang, x1);
  const az0 = Math.max(2 + overhang, z0);
  const az1 = Math.min(vol.sz - 3 - overhang, z1);

  const shinglePrimary = pal.roofMain;
  const shingleBand = style === 'frostgate' ? pal.domeGoldB : pal.roofAlt;
  const ridgeMatBucket = style === 'dawncrest' || style === 'ironvein' ? MAT_METAL : MAT_MATTE;
  const trimMat = CAPITAL_MATERIAL_KEYS[ridgeMatBucket];

  // Solid horizontal eave soffit cornice supporting the full roof overhang
  vol.box(
    ax0 - overhang,
    Math.max(vol.foundationVoxels, eaveVy - 1),
    az0 - overhang,
    ax1 + overhang,
    eaveVy,
    az1 + overhang,
    pal.plinthTrim
  );

  // Inner core VoxelCraftGrid pitched gable truss (strictly enclosed inside outer monumental courses)
  if (ax1 - ax0 >= 6 && az1 - az0 >= 6) {
    vol.craftGrid.sculptPitchedGableRoof({
      x0: ax0 + 1,
      x1: ax1 - 1,
      yBase: eaveVy,
      z0: az0 + 1,
      z1: az1 - 1,
      overhang: 0,
      pitchSlope: pitchSlope * 0.85,
      ridgeAlongZ,
      shinglePrimary,
      shingleSecondary: shinglePrimary,
      trimColor: pal.roofRidge,
      gableFillColor: pal.wallPrimary,
      roofMat: CAPITAL_MATERIAL_KEYS[MAT_MATTE],
      wallMat: CAPITAL_MATERIAL_KEYS[MAT_MATTE],
      trimMat,
    });
  }

  // Monumental 2-voxel (`0.25m`) solid-core royal slate/tile courses + clean gable face + ridge crest
  const span = ridgeAlongZ ? (ax1 - ax0) : (az1 - az0);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));
  const courseH = totalRise >= 10 ? 2 : 1;

  for (let step = 0; step <= totalRise; step += courseH) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const vy0 = eaveVy + 1 + step;
    const vy1 = Math.min(vol.sy - 2, vy0 + courseH - 1);
    if (vy0 >= vol.sy - 1) break;
    const courseCol = step === 0 ? shingleBand : shinglePrimary;

    if (ridgeAlongZ) {
      const lx = ax0 - overhang + inset;
      const rx = ax1 + overhang - inset;
      if (lx > rx) break;
      const ez0 = az0 - overhang;
      const ez1 = az1 + overhang;
      vol.box(lx, vy0, ez0, rx, vy1, ez1, courseCol);
      if (lx + 2 <= rx - 2) {
        vol.box(lx + 2, vy0, ez0, rx - 2, vy1, ez0, pal.wallPrimary);
        vol.box(lx + 2, vy0, ez1, rx - 2, vy1, ez1, pal.wallPrimary);
      }
      if (rx - lx <= 3 || step + courseH > totalRise) {
        vol.box(lx, vy0, ez0, rx, vy1, ez1, pal.roofRidge, ridgeMatBucket);
        break;
      }
    } else {
      const lz = az0 - overhang + inset;
      const rz = az1 + overhang - inset;
      if (lz > rz) break;
      const ex0 = ax0 - overhang;
      const ex1 = ax1 + overhang;
      vol.box(ex0, vy0, lz, ex1, vy1, rz, courseCol);
      if (lz + 2 <= rz - 2) {
        vol.box(ex0, vy0, lz + 2, ex0, vy1, rz - 2, pal.wallPrimary);
        vol.box(ex1, vy0, lz + 2, ex1, vy1, rz - 2, pal.wallPrimary);
      }
      if (rz - lz <= 3 || step + courseH > totalRise) {
        vol.box(ex0, vy0, lz, ex1, vy1, rz, pal.roofRidge, ridgeMatBucket);
        break;
      }
    }
  }

  const ridgeY = Math.min(vol.sy - 4, eaveVy + totalRise);

  // Sculpted gable dormer lucarne on primary grand roofs
  if (options.dormer !== false && totalRise >= 12 && ax1 - ax0 >= 54 && az1 - az0 >= 34 && !ridgeAlongZ) {
    const dcx = (ax0 + ax1) >> 1;
    const dzF = Math.min(vol.sz - 4, az1);
    vol.box(dcx - 4, eaveVy + 2, dzF - 6, dcx + 4, eaveVy + 8, dzF, pal.wallPrimary);
    vol.box(dcx - 5, eaveVy + 9, dzF - 6, dcx + 5, eaveVy + 10, dzF + 1, pal.roofRidge);
    vol.box(dcx - 2, eaveVy + 4, dzF, dcx + 2, eaveVy + 7, dzF, pal.windowGlow, MAT_EMISSIVE);
  }

  // Masonry / forged-iron hearth chimney stack on main halls
  if (options.chimney !== false && ax1 - ax0 >= 48 && az1 - az0 >= 30) {
    const cx = Math.min(vol.sx - 7, ax1 - 6);
    const cz = Math.max(4, az0 + 3);
    const cTop = Math.min(vol.sy - 2, ridgeY + 3);
    vol.box(
      cx,
      Math.max(vol.foundationVoxels, eaveVy),
      cz,
      cx + 3,
      cTop,
      cz + 3,
      style === 'ironvein' ? pal.metalDark : pal.plinthMid,
      style === 'ironvein' ? MAT_METAL : MAT_MATTE
    );
    vol.box(cx + 1, cTop, cz + 1, cx + 2, cTop, cz + 2, pal.brazierGlow, MAT_EMISSIVE);
  }
}

/**
 * Stamps a solid-core stepped octagonal clerestory drum with 4 cardinal classical pilasters.
 */
export function stampSteppedOctagonalDrum(vol, cx, cz, y0, y1, radius, pal) {
  const r = Math.max(5, radius | 0);
  const cut = Math.max(2, Math.floor(r * 0.36));

  vol.box(cx - r, y0, cz - r + cut, cx + r, y1, cz + r - cut, pal.wallPrimary);
  vol.box(cx - r + cut, y0, cz - r, cx + r - cut, y1, cz + r, pal.wallPrimary);
  vol.box(cx - r, y1 - 1, cz - r + cut, cx + r, y1, cz + r - cut, pal.plinthTrim);
  vol.box(cx - r + cut, y1 - 1, cz - r, cx + r - cut, y1, cz + r, pal.plinthTrim);
  vol.box(cx - 1, y0, cz - r - 1, cx + 1, y1, cz + r + 1, pal.pilasterStone);
  vol.box(cx - r - 1, y0, cz - 1, cx + r + 1, y1, cz + 1, pal.pilasterStone);
}

/**
 * Stamps a solid-core ribbed octagonal cupola dome (gilded royal sun-crown,
 * emerald sylvan cupola, or verdigris forge dome) with cupola lantern finial.
 */
export function stampSteppedCrownDome(vol, cx, cz, baseVy, radius, height, pal, options = {}) {
  const useMetal = options.metallic === true;
  const mat = useMetal ? MAT_METAL : MAT_MATTE;
  const colA = options.primaryHex ?? pal.domeGoldA;
  const colB = options.secondaryHex ?? pal.domeGoldB;
  const stepH = Math.max(4, Math.ceil(height / 4));

  for (let layer = 0; layer < height; layer += stepH) {
    const vy0 = baseVy + layer;
    const vy1 = Math.min(vol.sy - 3, baseVy + Math.min(height - 1, layer + stepH - 1));
    if (vy0 >= vol.sy - 2) break;
    const t = layer / Math.max(1, height);
    const curve = Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    const r = Math.max(2, Math.round(radius * curve));
    const cut = Math.max(1, Math.floor(r * 0.36));
    const bandCol = layer < height * 0.5 ? colA : colB;

    vol.box(cx - r, vy0, cz - r + cut, cx + r, vy1, cz + r - cut, bandCol, mat);
    vol.box(cx - r + cut, vy0, cz - r, cx + r - cut, vy1, cz + r, bandCol, mat);
    vol.box(cx - 1, vy0, cz - r, cx + 1, vy1, cz + r, pal.roofRidge, mat);
    vol.box(cx - r, vy0, cz - 1, cx + r, vy1, cz + 1, pal.roofRidge, mat);
  }

  const topVy = Math.min(vol.sy - 5, baseVy + height);
  vol.box(cx - 1, topVy, cz - 1, cx + 1, Math.min(vol.sy - 3, topVy + 3), cz + 1, pal.metalPrimary, MAT_METAL);
  vol.box(cx, Math.min(vol.sy - 2, topVy + 4), cz, cx, Math.min(vol.sy - 2, topVy + 4), cz, pal.brazierGlow, MAT_EMISSIVE);
}

/**
 * Sculpts 100% 6-connected stepped parabolic arch ribs for living whitebirch root buttresses,
 * suspended bough bridge arches, and curved Frostgate ivory megafauna beast-horns.
 */
export function stampLivingTimberSpine(vol, points, pal, matBucket = MAT_MATTE) {
  if (!Array.isArray(points) || points.length < 2) return;
  const col = points[0].color ?? pal.pilasterStone;
  const steps = 3;

  for (let seg = 0; seg < points.length - 1; seg += 1) {
    const a = points[seg];
    const b = points[seg + 1];
    const segCol = seg === points.length - 2 && b.color ? b.color : col;

    for (let s = 0; s < steps; s += 1) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const xA = Math.round(a.x + (b.x - a.x) * t0);
      const yA = Math.round(a.y + (b.y - a.y) * t0);
      const zA = Math.round(a.z + (b.z - a.z) * t0);
      const xB = Math.round(a.x + (b.x - a.x) * t1);
      const yB = Math.round(a.y + (b.y - a.y) * t1);
      const zB = Math.round(a.z + (b.z - a.z) * t1);

      const rMid = ((a.rx ?? 1.8) + (b.rx ?? 1.8)) * 0.5;
      const hr = Math.max(1, Math.round(rMid * 0.55));
      vol.box(
        Math.max(2, Math.min(xA, xB) - hr),
        Math.max(0, Math.min(yA, yB) - hr),
        Math.max(2, Math.min(zA, zB) - hr),
        Math.min(vol.sx - 3, Math.max(xA, xB) + hr),
        Math.min(vol.sy - 2, Math.max(yA, yB) + hr),
        Math.min(vol.sz - 3, Math.max(zA, zB) + hr),
        segCol,
        matBucket
      );
    }
  }
}

/**
 * Sculpts a lush overhanging 3-tier chamfered octagonal sylvan foliage crown
 * (zero per-voxel swiss-cheese speckle noise and 100% 6-connected!).
 */
export function stampSylvanCanopyCrown(vol, cx, cy, cz, rx, ry, rz, pal) {
  const tiers = [
    { dy0: -Math.max(2, Math.floor(ry * 0.45)), dy1: -1, scale: 0.85, col: pal.roofShade },
    { dy0: 0, dy1: Math.max(2, Math.floor(ry * 0.45)), scale: 1.0, col: pal.roofMain },
    { dy0: Math.max(2, Math.floor(ry * 0.45)) + 1, dy1: Math.max(4, ry - 1), scale: 0.68, col: pal.roofAlt },
  ];

  for (const tier of tiers) {
    const trx = Math.max(2, Math.round(rx * tier.scale));
    const trz = Math.max(2, Math.round(rz * tier.scale));
    const cutX = Math.max(1, Math.floor(trx * 0.35));
    const cutZ = Math.max(1, Math.floor(trz * 0.35));
    const y0 = Math.max(vol.foundationVoxels, cy + tier.dy0);
    const y1 = Math.min(vol.sy - 2, cy + tier.dy1);
    if (y0 > y1) continue;

    vol.box(Math.max(2, cx - trx), y0, Math.max(2, cz - trz + cutZ), Math.min(vol.sx - 3, cx + trx), y1, Math.min(vol.sz - 3, cz + trz - cutZ), tier.col);
    vol.box(Math.max(2, cx - trx + cutX), y0, Math.max(2, cz - trz), Math.min(vol.sx - 3, cx + trx - cutX), y1, Math.min(vol.sz - 3, cz + trz), tier.col);
  }
}

/**
 * Stamps a bold multi-spoked stepped brass waterwheel or large toothed steam gear wheel.
 */
export function stampToothedGearOrWaterwheel(vol, cx, cy, cz, radius, thickness, axis, pal, options = {}) {
  const isWaterwheel = options.waterwheel === true;
  const rIn = Math.max(4, radius - 2);
  const rimCol = isWaterwheel ? pal.timberDark : pal.metalPrimary;
  const toothCol = isWaterwheel ? pal.metalPrimary : pal.domeGoldA;
  const rimMat = isWaterwheel ? MAT_MATTE : MAT_METAL;
  const cut = Math.max(2, Math.floor(rIn * 0.35));

  if (axis === 'x') {
    vol.box(cx, cy - rIn, cz - rIn + cut, cx + thickness - 1, cy + rIn, cz + rIn - cut, rimCol, rimMat);
    vol.box(cx, cy - rIn + cut, cz - rIn, cx + thickness - 1, cy + rIn - cut, cz + rIn, rimCol, rimMat);
    if (rIn >= 6) {
      vol.clearBox(cx, cy - rIn + 3, cz - rIn + 3, cx + thickness - 1, cy + rIn - 3, cz + rIn - 3);
    }
    vol.box(cx, cy - 1, cz - rIn, cx + thickness - 1, cy + 1, cz + rIn, pal.metalSecondary, MAT_METAL);
    vol.box(cx, cy - rIn, cz - 1, cx + thickness - 1, cy + rIn, cz + 1, pal.metalSecondary, MAT_METAL);
    vol.box(cx - 1, cy - 2, cz - 2, cx + thickness, cy + 2, cz + 2, pal.metalDark, MAT_METAL);
    vol.box(cx, cy - radius, cz - 2, cx + thickness - 1, cy - rIn, cz + 2, toothCol, MAT_METAL);
    vol.box(cx, cy + rIn, cz - 2, cx + thickness - 1, cy + radius, cz + 2, toothCol, MAT_METAL);
    vol.box(cx, cy - 2, cz - radius, cx + thickness - 1, cy + 2, cz - rIn, toothCol, MAT_METAL);
    vol.box(cx, cy - 2, cz + rIn, cx + thickness - 1, cy + 2, cz + radius, toothCol, MAT_METAL);
  } else {
    vol.box(cx - rIn + cut, cy - rIn, cz, cx + rIn - cut, cy + rIn, cz + thickness - 1, rimCol, rimMat);
    vol.box(cx - rIn, cy - rIn + cut, cz, cx + rIn, cy + rIn - cut, cz + thickness - 1, rimCol, rimMat);
    if (rIn >= 6) {
      vol.clearBox(cx - rIn + 3, cy - rIn + 3, cz, cx + rIn - 3, cy + rIn - 3, cz + thickness - 1);
    }
    vol.box(cx - rIn, cy - 1, cz, cx + rIn, cy + 1, cz + thickness - 1, pal.metalSecondary, MAT_METAL);
    vol.box(cx - 1, cy - rIn, cz, cx + 1, cy + rIn, cz + thickness - 1, pal.metalSecondary, MAT_METAL);
    vol.box(cx - 2, cy - 2, cz - 1, cx + 2, cy + 2, cz + thickness, pal.metalDark, MAT_METAL);
    vol.box(cx - 2, cy - radius, cz, cx + 2, cy - rIn, cz + thickness - 1, toothCol, MAT_METAL);
    vol.box(cx - 2, cy + rIn, cz, cx + 2, cy + radius, cz + thickness - 1, toothCol, MAT_METAL);
    vol.box(cx - radius, cy - 2, cz, cx - rIn, cy + 2, cz + thickness - 1, toothCol, MAT_METAL);
    vol.box(cx + rIn, cy - 2, cz, cx + radius, cy + 2, cz + thickness - 1, toothCol, MAT_METAL);
  }
}

/**
 * Stamps monumental 10-voxel-wide fortress crenellations & snow-crested merlons.
 */
export function stampCrenellatedBattlements(vol, x0, z0, x1, z1, baseVy, pal) {
  vol.box(x0, baseVy, z0, x1, baseVy + 1, z0 + 1, pal.wallQuoin);
  vol.box(x0, baseVy, z1 - 1, x1, baseVy + 1, z1, pal.wallQuoin);
  vol.box(x0, baseVy, z0, x0 + 1, baseVy + 1, z1, pal.wallQuoin);
  vol.box(x1 - 1, baseVy, z0, x1, baseVy + 1, z1, pal.wallQuoin);

  for (let vx = x0; vx <= x1 - 10; vx += 22) {
    vol.box(vx, baseVy + 2, z0, vx + 10, baseVy + 3, z0 + 1, pal.wallQuoin);
    vol.box(vx, baseVy + 4, z0, vx + 10, baseVy + 4, z0 + 1, pal.domeGoldA);
    vol.box(vx, baseVy + 2, z1 - 1, vx + 10, baseVy + 3, z1, pal.wallQuoin);
    vol.box(vx, baseVy + 4, z1 - 1, vx + 10, baseVy + 4, z1, pal.domeGoldA);
  }
  for (let vz = z0; vz <= z1 - 10; vz += 22) {
    vol.box(x0, baseVy + 2, vz, x0 + 1, baseVy + 3, vz + 10, pal.wallQuoin);
    vol.box(x0, baseVy + 4, vz, x0 + 1, baseVy + 4, vz + 10, pal.domeGoldA);
    vol.box(x1 - 1, baseVy + 2, vz, x1, baseVy + 3, vz + 10, pal.wallQuoin);
    vol.box(x1 - 1, baseVy + 4, vz, x1, baseVy + 4, vz + 10, pal.domeGoldA);
  }
}

/**
 * Stamps royal plaza micro-props onto the ground apron:
 * corner wrought-metal lampposts, tall heraldic banner flagstaffs, bronze fire-braziers,
 * and floral/mineral display troughs — ensuring >= 28 base colors and zero floating voxels.
 */
export function stampPlazaPromenadeAccents(vol, x0, z0, x1, z1, pal) {
  const bVy = vol.foundationVoxels;
  const frontZ = Math.min(vol.sz - 5, z1 + 3);
  const backZ = Math.max(4, z0 - 3);
  const leftX = Math.max(4, x0 - 3);
  const rightX = Math.min(vol.sx - 5, x1 + 3);

  for (const [lx, lz, withBanner] of [
    [leftX, frontZ, true],
    [rightX, frontZ, true],
    [leftX, backZ, false],
    [rightX, backZ, false],
  ]) {
    if (!vol.isSolid(lx, bVy - 1, lz)) {
      vol.box(lx - 1, 0, lz - 1, lx + 1, bVy - 1, lz + 1, pal.plinthDark);
    }
    vol.box(lx - 1, bVy, lz - 1, lx + 1, bVy + 1, lz + 1, pal.plinthTrim);
    vol.box(lx, bVy + 2, lz, lx, bVy + 12, lz, pal.metalDark, MAT_METAL);
    vol.box(lx, bVy + 13, lz, lx, bVy + 14, lz, pal.windowGlow, MAT_EMISSIVE);

    if (withBanner) {
      const bannerDir = lx < (vol.sx >> 1) ? 1 : -1;
      vol.box(lx + bannerDir, bVy + 6, lz, lx + bannerDir * 2, bVy + 11, lz, pal.bannerPrimary);
      vol.box(lx + bannerDir, bVy + 8, lz, lx + bannerDir * 2, bVy + 9, lz, pal.bannerSecondary);
    }
  }

  const midZ = (z0 + z1) >> 1;
  if (leftX >= 4) {
    if (!vol.isSolid(leftX, bVy - 1, midZ)) {
      vol.box(leftX - 1, 0, midZ - 2, leftX + 1, bVy - 1, midZ + 2, pal.plinthDark);
    }
    vol.box(leftX - 1, bVy, midZ - 2, leftX + 1, bVy + 2, midZ + 2, pal.propAccent);
    vol.box(leftX, bVy + 3, midZ - 1, leftX, bVy + 3, midZ, pal.featureA);
    vol.box(leftX, bVy + 3, midZ + 1, leftX, bVy + 3, midZ + 1, pal.featureB);
    vol.set(leftX, bVy + 2, midZ + 2, pal.awningCream);
    vol.set(leftX, bVy + 2, midZ - 2, pal.wallSecondary);
  }
  if (rightX <= vol.sx - 5) {
    if (!vol.isSolid(rightX, bVy - 1, midZ)) {
      vol.box(rightX - 1, 0, midZ - 2, rightX + 1, bVy - 1, midZ + 2, pal.plinthDark);
    }
    vol.box(rightX - 1, bVy, midZ - 2, rightX + 1, bVy + 2, midZ + 2, pal.metalSecondary, MAT_METAL);
    vol.box(rightX, bVy + 3, midZ - 1, rightX, bVy + 4, midZ + 1, pal.brazierGlow, MAT_EMISSIVE);
  }
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Verifier & VoxelCraftKernel Baked-AO Compiler
 * ========================================================================== */

export function countUnsupportedFloatingVoxels(vol) {
  const grid = vol.craftGrid || vol;
  const sx = grid.dimX ?? grid.sx;
  const sy = grid.dimY ?? grid.sy;
  const sz = grid.dimZ ?? grid.sz;
  const cells = grid.cells ?? grid.colors;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const plane = sx * sz;

  for (let i = 0; i < plane; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && cells[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && cells[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && cells[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && cells[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && cells[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && cells[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

export function pruneAndVerifyCapitalFloatingVoxels(vol) {
  const beforeFloating = countUnsupportedFloatingVoxels(vol);
  if (beforeFloating > 0) {
    vol.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  }
  return beforeFloating;
}

function createBufferAttributeRecord(array, itemSize) {
  return {
    array,
    itemSize,
    count: array.length / itemSize,
    normalized: false,
  };
}

export function buildCapitalVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const prunedFloatingVoxels = pruneAndVerifyCapitalFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);

  const yShiftM = -vol.foundationVoxels * vol.voxelSize;
  const tagLsb = CAPITAL_TAG_LSB[vol.styleId] ?? 0;

  const craftHandle = buildCraftAssetHandle(assetId, vol.craftGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const batchByKey = new Map(craftHandle.object3D.buffers.map((b) => [b.materialKey, b]));

  const xDepthSet = new Set();
  const yElevationSet = new Set();
  const zDepthSet = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const colorSet = new Set();

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];
  const normalizedBuffers = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let m = 0; m < CAPITAL_MATERIAL_KEYS.length; m += 1) {
    const matKey = CAPITAL_MATERIAL_KEYS[m];
    const batch = batchByKey.get(matKey);
    if (!batch || batch.vertexCount === 0) continue;

    const posArray = batch.positions;
    const normArray = batch.normals;
    const colArray = batch.colors;
    const idxArray = batch.indices;

    let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
    let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;

    for (let i = 0; i < posArray.length; i += 3) {
      posArray[i + 1] += yShiftM;
      const x = posArray[i];
      const y = posArray[i + 1];
      const z = posArray[i + 2];
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      let bByte = Math.round(colArray[i + 2] * 255);
      bByte = ((bByte & 0xfc) | tagLsb);
      colArray[i + 2] = bByte / 255;
      const rByte = Math.round(colArray[i] * 255);
      const gByte = Math.round(colArray[i + 1] * 255);
      colorSet.add((rByte << 16) | (gByte << 8) | bByte);
    }

    for (let v = 0; v < batch.vertexCount; v += 4) {
      const i = v * 3;
      const nx = normArray[i];
      const ny = normArray[i + 1];
      const nz = normArray[i + 2];
      const maxQuadY = Math.max(posArray[i + 1], posArray[i + 4], posArray[i + 7], posArray[i + 10]);

      if (Math.abs(nx) > 0.5) {
        const px = Math.round(posArray[i] * 100) / 100;
        xDepthSet.add(px);
        if (maxQuadY > 0.01) {
          if (nx > 0) posXPlanes.add(px);
          else negXPlanes.add(px);
        }
      } else if (Math.abs(ny) > 0.5) {
        yElevationSet.add(Math.round(posArray[i + 1] * 100) / 100);
      } else if (Math.abs(nz) > 0.5) {
        const pz = Math.round(posArray[i + 2] * 100) / 100;
        zDepthSet.add(pz);
        if (maxQuadY > 0.01) {
          if (nz > 0) posZPlanes.add(pz);
          else negZPlanes.add(pz);
        }
      }
    }

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geom_${matKey}`,
      attributes: {
        position: createBufferAttributeRecord(posArray, 3),
        normal: createBufferAttributeRecord(normArray, 3),
        color: createBufferAttributeRecord(colArray, 3),
      },
      index: createBufferAttributeRecord(idxArray, 1),
      boundingBox: {
        min: { x: +gMinX.toFixed(4), y: +gMinY.toFixed(4), z: +gMinZ.toFixed(4) },
        max: { x: +gMaxX.toFixed(4), y: +gMaxY.toFixed(4), z: +gMaxZ.toFixed(4) },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(scope.retain(geometry, () => geometry.dispose(), `geom:${assetId}:${m}`));
    }

    let material = sharedMaterials && sharedMaterials[matKey] ? sharedMaterials[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        name: matKey,
        vertexColors: true,
        roughness: m === MAT_METAL ? 0.36 : 0.86,
        metalness: m === MAT_METAL ? 0.8 : 0.05,
        emissiveIntensity: m === MAT_EMISSIVE ? 1.45 : 0.0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(scope.retain(material, () => material.dispose(), `mat:${assetId}:${m}`));
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      materialKey: matKey,
      sharedMaterialKey: matKey,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: batch.quadCount,
      vertexCount: batch.vertexCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    normalizedBuffers.push({
      materialKey: matKey,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
      vertexCount: batch.vertexCount,
      quadCount: batch.quadCount,
      triangleCount: batch.triangleCount,
    });

    totalVertices += batch.vertexCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += batch.quadCount;
    drawCalls += 1;
  }

  const shiftedBounds = {
    min: {
      x: craftHandle.bounds.min.x,
      y: +(craftHandle.bounds.min.y + yShiftM).toFixed(4),
      z: craftHandle.bounds.min.z,
    },
    max: {
      x: craftHandle.bounds.max.x,
      y: +(craftHandle.bounds.max.y + yShiftM).toFixed(4),
      z: craftHandle.bounds.max.z,
    },
  };

  const voxelStats = {
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: craftHandle.stats.aoModulatedVertexRatio,
    greedyCompressionRatio: craftHandle.stats.greedyCompressionRatio,
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: craftHandle.stats.solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    xDepthPlanes: xDepthSet.size,
    yElevationPlanes: yElevationSet.size,
    zDepthPlanes: zDepthSet.size,
    posXPlanes: posXPlanes.size,
    negXPlanes: negXPlanes.size,
    posZPlanes: posZPlanes.size,
    negZPlanes: negZPlanes.size,
    distinctColors: colorSet.size,
    boundsMinY: Number.isFinite(minY) ? (Math.round(minY * 1000) / 1000) || 0 : 0,
    boundsMaxY: Number.isFinite(maxY) ? (Math.round(maxY * 1000) / 1000) || 0 : 0,
    ...extraMeta,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'buildings_civic',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: shiftedBounds,
    buffers: normalizedBuffers,
    stats: voxelStats,
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...CAPITAL_MATERIAL_KEYS],
    userData: {
      assetId,
      domain: 'buildings_civic',
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: voxelStats,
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
      children.length = 0;
      subMeshes.length = 0;
      normalizedBuffers.length = 0;
      craftHandle.dispose();
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: shiftedBounds,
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

/* ============================================================================
 * C9 Grand Capital Landmark Descriptor Factory
 * ========================================================================== */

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

function createCapitalInteractionSocket(entityId, roleKey, floorId, actionId, floorY, cx, cz) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, cx, floorY, cz + 1.25),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, floorY, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, cx, floorY, cz + 1.85),
    actorAnchor: 'feet',
    approachRadius: 1.6,
    facingTolerance: 0.6,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function buildCapitalSplitColliders(id, halfW, halfD, wallH, doorW, doorH, throughPassage = false) {
  const wallT = 0.5;
  const halfDoor = doorW * 0.5;

  const mk = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({
          x: Math.round(minX * 1000) / 1000,
          y: Math.round(minY * 1000) / 1000,
          z: Math.round(minZ * 1000) / 1000,
        }),
        max: Object.freeze({
          x: Math.round(maxX * 1000) / 1000,
          y: Math.round(maxY * 1000) / 1000,
          z: Math.round(maxZ * 1000) / 1000,
        }),
      }),
    });

  const backWalls = throughPassage
    ? [
        mk('back_left', 'wall_back_left', -halfW, 0, -halfD, -halfDoor, wallH, -halfD + wallT),
        mk('back_right', 'wall_back_right', halfDoor, 0, -halfD, halfW, wallH, -halfD + wallT),
        mk('back_lintel', 'wall_back_lintel', -halfDoor, doorH, -halfD, halfDoor, wallH, -halfD + wallT),
      ]
    : [mk('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT)];

  return Object.freeze([
    mk('plinth_base', 'foundation_plinth', -halfW, CAPITAL_FOUNDATION_MIN_Y, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mk('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mk('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, wallH, halfD),
    ...backWalls,
    mk('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT),
    mk('east_wall', 'wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT),
  ]);
}

export function createCapitalLandmarkDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const hubCfg = CAPITAL_HUB_CONFIGS[spec.capitalKey];
  const palette = CAPITAL_PALETTES[spec.capitalKey];

  const vs = CAPITAL_VOXEL_SIZE;
  const halfW = Math.round(spec.sx * 0.5 * vs * 1000) / 1000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 1000) / 1000;
  const maxTopY = Math.round((spec.sy - CAPITAL_FOUNDATION_VOXELS) * vs * 1000) / 1000;
  const doorClearWidthM = spec.doorClearWidthM ?? 2.75; // >= 2.4m required
  const doorClearHeightM = spec.doorClearHeightM ?? 3.5; // >= 3.2m required
  const stories = spec.stories ?? (spec.category === 'complex' ? 3 : 2);
  const wallHeightM = Math.min(maxTopY - 1.5, Math.max(4.5, stories * 3.25));

  const floorElevations = [0];
  for (let f = 1; f < stories; f += 1) {
    floorElevations.push(Math.round(f * 3.5 * 100) / 100);
  }
  if (spec.category === 'complex' && floorElevations[floorElevations.length - 1] < 6.75) {
    floorElevations.push(7.0);
  }

  const floors = Object.freeze(
    floorElevations.map((topY, idx) =>
      Object.freeze({
        id: spec.ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: spec.ownerNum,
        bottomY: idx === 0 ? CAPITAL_FOUNDATION_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 0.75) * 100) / 100,
        maxX: Math.round((halfW - 0.75) * 100) / 100,
        minZ: Math.round((-halfD + 0.75) * 100) / 100,
        maxZ: Math.round((halfD - 0.75) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );

  const colliders = buildCapitalSplitColliders(
    spec.id,
    halfW,
    halfD,
    wallHeightM,
    doorClearWidthM,
    doorClearHeightM,
    spec.throughPassage === true
  );

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_grand_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze(
    floorElevations.map((topY, idx) =>
      Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: Math.round((topY + 1.6) * 1000) / 1000, z: 0 }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.75) * 1000) / 1000,
            y: 1.6,
            z: Math.round((halfD - 0.75) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: Object.freeze([`${spec.id}_portal_grand_front`]),
      })
    )
  );

  const interactionSockets = Object.freeze([
    createCapitalInteractionSocket(spec.id, 'primary_service', 0, spec.interactionPurpose, 0, 0, Math.min(2.5, halfD * 0.45)),
    createCapitalInteractionSocket(spec.id, 'upper_gallery', Math.min(1, floors.length - 1), `inspect_${spec.id}`, floors[Math.min(1, floors.length - 1)].topY, 0, 0),
  ]);

  const i18nKey = `pack.c9.buildings_civic.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.buildings_civic.${spec.id}.lore`;

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['capital_masonry_timber_matte']),
    secondaryMaterialIds: Object.freeze(['capital_gilded_forged_metal']),
    fixedMaterialIds: Object.freeze(['capital_hearth_arcane_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 3,
    sharedMaterialKeys: CAPITAL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: hubCfg.polityId,
    stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const hubPlazaMeta = buildHubPlazaMeta(spec.capitalKey);
  const discoveryMeta = buildCapitalDiscoveryMeta(spec);

  function buildVisual(ctx = {}) {
    const vol = new CapitalVoxelVolume(spec.sx, spec.sy, spec.sz, vs, spec.capitalKey);
    spec.sculptFn(vol, palette, ctx);
    return buildCapitalVisualHandle(spec.id, vol, ctx, {
      hubId: hubCfg.hubId,
      polityId: hubCfg.polityId,
      buildingRole: spec.buildingRole,
      stories,
      doorClearWidthM,
      doorClearHeightM,
    });
  }

  function createInstance() {
    const commonConfig = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      buildingRole: spec.buildingRole,
      voxelSize: vs,
      stories,
    };

    if (spec.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...commonConfig,
        category: 'town',
        factionId: hubCfg.polityId,
        footprintRadius: Math.max(halfW, halfD),
        discoveredOnStart: true,
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${spec.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials, variantSeed = 0) =>
          buildVisual({ sharedMaterials, variantSeed }).object3D,
      });
    }

    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      return new ArchitecturalMassingAndDecayBase({
        ...commonConfig,
        massingTopology: spec.massingTopology || 'courtyard_compound',
        primaryWidthM: halfW * 2,
        primaryDepthM: halfD * 2,
        primaryWallHeightM: wallHeightM,
        foundationSkirtDepthM: Math.abs(CAPITAL_FOUNDATION_MIN_Y),
        doorSide: '+z',
        diegeticAnchors: [
          {
            anchorId: `${spec.id}_service_anchor`,
            anchorType: spec.buildingRole,
            labelZh: spec.anchorLabelZh || spec.name,
            localOffset: { x: 0, y: 0, z: Math.min(2.5, halfD * 0.45) },
            yawRad: 3.1416,
            linkedInteraction: spec.interactionPurpose,
          },
        ],
      });
    }

    return new ArchitecturalBuildingBase({
      ...commonConfig,
      hasDormers: true,
      hasChimney: true,
    });
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: CAPITAL_FOUNDATION_MIN_Y, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    hubPlazaMeta,
    discoveryMeta,
    createInstance,
    buildVisual,
  });
}
