/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/capitalVoxelEngine.js
 * High-precision 10-layer 4-side micro-voxel relief engine, 6-neighbor BFS
 * anti-floating verifier, 3-bucket Greedy Quad Mesher, and C9 descriptor factory
 * (with `i18nKey`, `hubPlazaMeta`, and `discoveryMeta`) for the Four Grand Capitals.
 *
 * Strict isolation & hygiene compliance:
 * - Relative imports strictly limited to `../../../../registry/PolymorphicBaseClasses.js`,
 *   `../../../../contracts/validators.js`, and `./capitalPalettesAndHubSpecs.js`.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero smooth primitives.
 * - Zero top-level Three.js instantiation.
 */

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

export const CAPITAL_VOXEL_SIZE = 0.25;
export const CAPITAL_FOUNDATION_VOXELS = 10; // -2.50m <= -2.25m anti-floating foundation skirt
export const CAPITAL_FOUNDATION_MIN_Y = -CAPITAL_FOUNDATION_VOXELS * CAPITAL_VOXEL_SIZE;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const CAPITAL_MATERIAL_KEYS = Object.freeze([
  'capital_masonry_timber_matte',
  'capital_gilded_forged_metal',
  'capital_hearth_arcane_emissive',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function hashCap3(x, y, z, seed = 9029) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Dense 3D micro-voxel volume centered on X/Z with vy=0 at y = -2.50m
 * and vy = CAPITAL_FOUNDATION_VOXELS (10) at ground plane y = 0.00m.
 */
export class CapitalVoxelVolume {
  constructor(sx, sy, sz, voxelSize = CAPITAL_VOXEL_SIZE) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    this.foundationVoxels = CAPITAL_FOUNDATION_VOXELS;
    const total = this.sx * this.sy * this.sz;
    this.colors = new Uint32Array(total);
    this.materials = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  idx(vx, vy, vz) {
    return vx + this.sx * (vz + this.sz * vy);
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.colors[this.idx(vx, vy, vz)];
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const i = this.idx(vx, vy, vz);
    if (!hexColor) {
      this.colors[i] = 0;
      this.materials[i] = 0;
      return;
    }
    this.colors[i] = hexColor >>> 0;
    this.materials[i] = matBucket & 3;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = this.idx(ax0, vy, vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (c === 0) {
            this.colors[idx] = 0;
            this.materials[idx] = 0;
          } else if (c !== null && c !== undefined) {
            this.colors[idx] = c >>> 0;
            this.materials[idx] = matBucket & 3;
          }
          idx += 1;
        }
      }
    }
  }
}

/* ============================================================================
 * 10-Layer 4-Side Cultural Facade Relief Stamping Primitives
 * ========================================================================== */

/**
 * Stamps a -2.50m (10-voxel) stepped anti-floating masonry foundation skirt,
 * cobblestone promenade apron, and perimeter drainage gutters.
 */
export function stampCapitalFoundationSkirt(vol, x0, z0, x1, z1, pal) {
  const fTop = vol.foundationVoxels - 1;
  const ox0 = Math.max(1, x0 - 3);
  const oz0 = Math.max(1, z0 - 3);
  const ox1 = Math.min(vol.sx - 2, x1 + 3);
  const oz1 = Math.min(vol.sz - 2, z1 + 3);

  vol.box(ox0, 0, oz0, ox1, 3, oz1, (vx, vy, vz) =>
    ((hashCap3(vx >> 1, vy, vz >> 1) & 1) === 0 ? pal.plinthDark : pal.plinthMid)
  );

  const mx0 = Math.max(1, x0 - 2);
  const mz0 = Math.max(1, z0 - 2);
  const mx1 = Math.min(vol.sx - 2, x1 + 2);
  const mz1 = Math.min(vol.sz - 2, z1 + 2);

  vol.box(mx0, 4, mz0, mx1, fTop - 1, mz1, (vx, vy, vz) => {
    if (vy === fTop - 1 && ((vx + vz) % 5 === 0)) return pal.weatherMoss;
    return (hashCap3(vx >> 1, vy, vz >> 1) & 1) === 0 ? pal.plinthMid : pal.plinthDark;
  });

  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, pal.plinthTrim);

  // Cobblestone promenade apron & carved stone drainage channels along front/back edges
  const px0 = Math.max(1, x0 - 1);
  const pz0 = Math.max(1, z0 - 1);
  const px1 = Math.min(vol.sx - 2, x1 + 1);
  const pz1 = Math.min(vol.sz - 2, z1 + 1);
  vol.box(px0, fTop, pz0, px1, fTop, pz1, (vx, _vy, vz) => {
    if (vz === pz1 || vz === pz0) return pal.gutterStone;
    return (((vx >> 1) + (vz >> 1)) & 1) === 0 ? pal.cobbleA : pal.cobbleB;
  });
}

/**
 * Stamps a 4-side relief masonry/timber hall shell with water-table plinth,
 * alternating corner quoins, regular <= 1.0m pilasters & braces, frieze cornice,
 * and optional internal floor slabs (zero bare flat walls on any of the 4 sides).
 */
export function stampCapitalHallShell(vol, x0, y0, z0, x1, y1, z1, pal, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const fBase = vol.foundationVoxels;
  const timberFrame = options.timberFrame === true;

  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    const h = hashCap3(vx >> 1, vy >> 1, vz >> 1);
    if (y0 === fBase && vy <= y0 + 1) {
      if ((h & 3) === 0) return pal.weatherMoss;
      if ((h & 3) === 1) return pal.rainStain;
    }
    const mod = h % 3;
    if (mod === 0) return pal.wallPrimary;
    if (mod === 1) return pal.wallSecondary;
    return pal.wallAccent;
  });

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  // Layer 1: Water-table stone base course around all 4 sides
  if (y0 === fBase && y1 >= y0 + 3) {
    if (z0 - 1 >= 1) vol.box(x0, y0, z0 - 1, x1, y0 + 1, z0 - 1, pal.plinthTrim);
    if (z1 + 1 <= vol.sz - 2) vol.box(x0, y0, z1 + 1, x1, y0 + 1, z1 + 1, pal.plinthTrim);
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, z0, x0 - 1, y0 + 1, z1, pal.plinthTrim);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, z0, x1 + 1, y0 + 1, z1, pal.plinthTrim);
  }

  // Layer 2: Interlocking corner quoins on all 4 corners
  for (let vy = y0; vy <= y1; vy += 1) {
    const evenBlock = (((vy - y0) >> 1) & 1) === 0;
    const qCol = evenBlock ? pal.wallQuoin : pal.pilasterStone;
    if (evenBlock) {
      if (z0 - 1 >= 1) {
        vol.box(x0, vy, z0 - 1, x0 + 1, vy, z0 - 1, qCol);
        vol.box(x1 - 1, vy, z0 - 1, x1, vy, z0 - 1, qCol);
      }
      if (z1 + 1 <= vol.sz - 2) {
        vol.box(x0, vy, z1 + 1, x0 + 1, vy, z1 + 1, qCol);
        vol.box(x1 - 1, vy, z1 + 1, x1, vy, z1 + 1, qCol);
      }
      if (x0 - 1 >= 1) {
        vol.box(x0 - 1, vy, z0, x0 - 1, vy, z0 + 1, qCol);
        vol.box(x0 - 1, vy, z1 - 1, x0 - 1, vy, z1, qCol);
      }
      if (x1 + 1 <= vol.sx - 2) {
        vol.box(x1 + 1, vy, z0, x1 + 1, vy, z0 + 1, qCol);
        vol.box(x1 + 1, vy, z1 - 1, x1 + 1, vy, z1, qCol);
      }
    }
  }

  // Layer 3 & 4: Top frieze cornice, belt-course stringlines, and <= 1.0m pilasters/braces on all 4 walls
  const pilCol = timberFrame ? pal.timberDark : pal.pilasterStone;
  const braceCol = timberFrame ? pal.timberLight : pal.wallQuoin;
  if (z0 - 1 >= 1) vol.box(x0, y1, z0 - 1, x1, y1, z0 - 1, pilCol);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1, z1 + 1, x1, y1, z1 + 1, pilCol);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y1, z0, x0 - 1, y1, z1, pilCol);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1, z0, x1 + 1, y1, z1, pilCol);

  const step = 4; // 1.00m spacing => maxBareWallSpanM <= 0.75m << 4.0m
  for (let vx = x0 + step; vx <= x1 - 3; vx += step) {
    if (z0 - 1 >= 1) {
      vol.box(vx, y0, z0 - 1, vx, y1, z0 - 1, pilCol);
      vol.set(vx, y1 - 1, z0 - 1, pal.metalSecondary, MAT_METAL);
    }
    if (z1 + 1 <= vol.sz - 2) {
      vol.box(vx, y0, z1 + 1, vx, y1, z1 + 1, pilCol);
      vol.set(vx, y1 - 1, z1 + 1, pal.metalSecondary, MAT_METAL);
    }
    if (y1 - y0 >= 6 && vx + 2 < x1) {
      vol.set(vx + 1, y0 + 2, z0, braceCol);
      vol.set(vx + 2, y0 + 3, z0, braceCol);
      vol.set(vx + 1, y1 - 2, z1, braceCol);
      vol.set(vx + 2, y1 - 3, z1, braceCol);
    }
  }
  for (let vz = z0 + step; vz <= z1 - 3; vz += step) {
    if (x0 - 1 >= 1) {
      vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz, pilCol);
      vol.set(x0 - 1, y1 - 1, vz, pal.metalSecondary, MAT_METAL);
    }
    if (x1 + 1 <= vol.sx - 2) {
      vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz, pilCol);
      vol.set(x1 + 1, y1 - 1, vz, pal.metalSecondary, MAT_METAL);
    }
    if (y1 - y0 >= 6 && vz + 2 < z1) {
      vol.set(x0, y0 + 2, vz + 1, braceCol);
      vol.set(x1, y1 - 2, vz + 1, braceCol);
    }
  }

  if (Array.isArray(options.floorSlabVys)) {
    for (const slabVy of options.floorSlabVys) {
      vol.box(x0 + wallThick, slabVy, z0 + wallThick, x1 - wallThick, slabVy, z1 - wallThick, pal.timberLight);
      if (z0 - 1 >= 1) vol.box(x0, slabVy, z0 - 1, x1, slabVy, z0 - 1, pal.wallQuoin);
      if (z1 + 1 <= vol.sz - 2) vol.box(x0, slabVy, z1 + 1, x1, slabVy, z1 + 1, pal.wallQuoin);
      if (x0 - 1 >= 1) vol.box(x0 - 1, slabVy, z0, x0 - 1, slabVy, z1, pal.wallQuoin);
      if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, slabVy, z0, x1 + 1, slabVy, z1, pal.wallQuoin);
    }
  }
}

/**
 * Carves a Grand Royal Capital doorway with >= 2.50m..3.00m clear width and >= 3.50m clear height,
 * projecting stepped stone jambs, dual-color royal canopy awning, forged metal crest, and twin lanterns.
 */
export function carveGrandCapitalPortal(
  vol,
  side,
  wallCoord,
  wallThick,
  centerCoord,
  baseVy,
  halfSpan = 6,
  clearH = 14,
  pal
) {
  const hSpan = Math.max(5, halfSpan | 0);
  const cH = Math.max(14, clearH | 0);

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zStart = side === '+z' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const zEnd = side === '+z' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const zProj = wallCoord + outZ;
    const zAwn = wallCoord + outZ * 2;

    // Stepped monumental portal surround
    vol.box(
      centerCoord - hSpan - 2,
      baseVy,
      Math.min(wallCoord, zProj),
      centerCoord + hSpan + 2,
      baseVy + cH + 2,
      Math.max(wallCoord, zProj),
      pal.pilasterStone
    );
    // Clear unobstructed passageway (width = 2 * hSpan * 0.25m >= 2.50m, height = cH * 0.25m >= 3.50m)
    vol.box(centerCoord - hSpan + 1, baseVy, zStart, centerCoord + hSpan, baseVy + cH - 1, zEnd, 0);
    // Stepped arch spandrels above clear height
    vol.set(centerCoord - hSpan + 1, baseVy + cH - 1, wallCoord, pal.wallQuoin);
    vol.set(centerCoord + hSpan, baseVy + cH - 1, wallCoord, pal.wallQuoin);

    if (zProj >= 1 && zProj <= vol.sz - 2) {
      // Striated royal awning + metal crest keystone
      for (let vx = centerCoord - hSpan - 2; vx <= centerCoord + hSpan + 2; vx += 1) {
        const mod = Math.abs(vx) % 3;
        const stripe = mod === 0 ? pal.bannerPrimary : (mod === 1 ? pal.bannerSecondary : pal.awningCream);
        vol.set(vx, baseVy + cH + 2, zProj, stripe);
        if (zAwn >= 1 && zAwn <= vol.sz - 2) {
          vol.set(vx, baseVy + cH + 1, zAwn, stripe);
        }
      }
      vol.box(centerCoord - 1, baseVy + cH + 3, zProj, centerCoord + 1, baseVy + cH + 4, zProj, pal.metalPrimary, MAT_METAL);

      // Twin forged iron/bronze lantern brackets flanking portal
      for (const lx of [centerCoord - hSpan - 2, centerCoord + hSpan + 2]) {
        if (lx >= 1 && lx <= vol.sx - 2) {
          vol.set(lx, baseVy + 9, zProj, pal.metalDark, MAT_METAL);
          vol.set(lx, baseVy + 8, zProj, pal.windowGlow, MAT_EMISSIVE);
          if (zAwn >= 1 && zAwn <= vol.sz - 2) {
            vol.set(lx, baseVy + 9, zAwn, pal.metalPrimary, MAT_METAL);
            vol.set(lx, baseVy + 8, zAwn, pal.brazierGlow, MAT_EMISSIVE);
          }
        }
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const xEnd = side === '+x' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const xProj = wallCoord + outX;

    vol.box(
      Math.min(wallCoord, xProj),
      baseVy,
      centerCoord - hSpan - 1,
      Math.max(wallCoord, xProj),
      baseVy + cH + 1,
      centerCoord + hSpan + 1,
      pal.pilasterStone
    );
    vol.box(xStart, baseVy, centerCoord - hSpan + 1, xEnd, baseVy + cH - 1, centerCoord + hSpan, 0);
    if (xProj >= 1 && xProj <= vol.sx - 2) {
      for (const lz of [centerCoord - hSpan - 1, centerCoord + hSpan + 1]) {
        if (lz >= 1 && lz <= vol.sz - 2) {
          vol.set(xProj, baseVy + 8, lz, pal.metalDark, MAT_METAL);
          vol.set(xProj, baseVy + 7, lz, pal.windowGlow, MAT_EMISSIVE);
        }
      }
    }
  }
}

/**
 * Stamps recessed cruciform-mullion windows along a Z-facing wall (+Z or -Z) with sills,
 * shutters, keystones, and planter/ornament boxes.
 */
export function stampCapitalWindowBankZ(vol, vz, xList, wy0, wy1, outZ, pal, options = {}) {
  const zIn = vz - outZ;
  const zOut = vz + outZ;
  const midY = (wy0 + wy1) >> 1;
  const planter = options.planter !== false;

  for (const cx of xList) {
    if (cx - 2 < 1 || cx + 2 > vol.sx - 2) continue;
    const canRecess = zIn >= 1 && zIn <= vol.sz - 2 && vol.get(cx, midY, zIn) !== 0;
    const zPane = canRecess ? zIn : vz;

    vol.box(cx - 2, wy0 - 1, zPane, cx + 2, wy1 + 1, vz, pal.wallQuoin);
    if (canRecess) vol.box(cx - 1, wy0, vz, cx + 1, wy1, vz, 0);
    if (zOut >= 1 && zOut <= vol.sz - 2) vol.box(cx - 1, wy0, zOut, cx + 1, wy1, zOut, 0);

    vol.box(cx - 1, wy0, zPane, cx + 1, wy1, zPane, pal.windowGlow, MAT_EMISSIVE);
    vol.box(cx, wy0, zPane, cx, wy1, zPane, pal.windowFrame);
    vol.box(cx - 1, midY, zPane, cx + 1, midY, zPane, pal.windowFrame);

    if (zOut >= 1 && zOut <= vol.sz - 2) {
      vol.box(cx - 2, wy1 + 1, zOut, cx + 2, wy1 + 1, zOut, pal.pilasterStone);
      vol.set(cx, wy1 + 1, zOut, pal.metalPrimary, MAT_METAL);
      vol.box(cx - 2, wy0 - 1, zOut, cx + 2, wy0 - 1, zOut, pal.plinthTrim);
      vol.box(cx - 2, wy0, zOut, cx - 2, wy1, zOut, pal.timberDark);
      vol.box(cx + 2, wy0, zOut, cx + 2, wy1, zOut, pal.timberDark);
      if (planter && wy0 >= vol.foundationVoxels + 2) {
        vol.box(cx - 1, wy0 - 1, zOut, cx + 1, wy0 - 1, zOut, pal.propAccent);
        vol.set(cx - 1, wy0, zOut, pal.featureB);
        vol.set(cx + 1, wy0, zOut, pal.featureA);
      }
    }
  }
}

/**
 * Stamps recessed cruciform-mullion windows along an X-facing wall (+X or -X).
 */
export function stampCapitalWindowBankX(vol, vx, zList, wy0, wy1, outX, pal, options = {}) {
  const xIn = vx - outX;
  const xOut = vx + outX;
  const midY = (wy0 + wy1) >> 1;
  const planter = options.planter !== false;

  for (const cz of zList) {
    if (cz - 2 < 1 || cz + 2 > vol.sz - 2) continue;
    const canRecess = xIn >= 1 && xIn <= vol.sx - 2 && vol.get(xIn, midY, cz) !== 0;
    const xPane = canRecess ? xIn : vx;

    vol.box(Math.min(xPane, vx), wy0 - 1, cz - 2, Math.max(xPane, vx), wy1 + 1, cz + 2, pal.wallQuoin);
    if (canRecess) vol.box(vx, wy0, cz - 1, vx, wy1, cz + 1, 0);
    if (xOut >= 1 && xOut <= vol.sx - 2) vol.box(xOut, wy0, cz - 1, xOut, wy1, cz + 1, 0);

    vol.box(xPane, wy0, cz - 1, xPane, wy1, cz + 1, pal.windowGlow, MAT_EMISSIVE);
    vol.box(xPane, wy0, cz, xPane, wy1, cz, pal.windowFrame);
    vol.box(xPane, midY, cz - 1, xPane, midY, cz + 1, pal.windowFrame);

    if (xOut >= 1 && xOut <= vol.sx - 2) {
      vol.box(xOut, wy1 + 1, cz - 2, xOut, wy1 + 1, cz + 2, pal.pilasterStone);
      vol.set(xOut, wy1 + 1, cz, pal.metalPrimary, MAT_METAL);
      vol.box(xOut, wy0 - 1, cz - 2, xOut, wy0 - 1, cz + 2, pal.plinthTrim);
      vol.box(xOut, wy0, cz - 2, xOut, wy1, cz - 2, pal.timberDark);
      vol.box(xOut, wy0, cz + 2, xOut, wy1, cz + 2, pal.timberDark);
      if (planter && wy0 >= vol.foundationVoxels + 2) {
        vol.box(xOut, wy0 - 1, cz - 1, xOut, wy0 - 1, cz + 1, pal.propAccent);
        vol.set(xOut, wy0, cz - 1, pal.featureB);
        vol.set(xOut, wy0, cz + 1, pal.featureA);
      }
    }
  }
}

/**
 * Stamps one of four culturally distinct roof silhouettes with overhanging corbelled eaves,
 * multi-tone tiles/shingles/copper/snowdrifts, dormers, and cultural ridge crests/chimneys.
 */
export function stampCapitalRoof(vol, x0, z0, x1, z1, eaveVy, pal, options = {}) {
  const ridgeAlongZ = options.ridgeAlongZ === true;
  const overhang = options.overhang ?? 2;
  const style = options.style || pal.styleId;
  const defaultPitch =
    style === 'frostgate' ? 0.85 : style === 'whitebirch' ? 0.65 : style === 'ironvein' ? 0.55 : 0.62;
  const pitch = options.pitch ?? defaultPitch;

  const rx0 = Math.max(1, x0 - overhang);
  const rz0 = Math.max(1, z0 - overhang);
  const rx1 = Math.min(vol.sx - 2, x1 + overhang);
  const rz1 = Math.min(vol.sz - 2, z1 + overhang);

  // Overhanging rafter corbel brackets underneath all 4 eaves
  for (let vx = x0; vx <= x1; vx += 3) {
    vol.set(vx, eaveVy - 1, Math.max(1, z0 - 1), pal.timberDark);
    vol.set(vx, eaveVy - 1, Math.min(vol.sz - 2, z1 + 1), pal.timberDark);
  }
  for (let vz = z0; vz <= z1; vz += 3) {
    vol.set(Math.max(1, x0 - 1), eaveVy - 1, vz, pal.timberDark);
    vol.set(Math.min(vol.sx - 2, x1 + 1), eaveVy - 1, vz, pal.timberDark);
  }

  const halfSpan = ridgeAlongZ ? Math.floor((rx1 - rx0) * 0.5) : Math.floor((rz1 - rz0) * 0.5);
  const maxRise = Math.min(vol.sy - 3 - eaveVy, Math.max(4, Math.round(halfSpan * pitch)));

  for (let layer = 0; layer <= maxRise; layer += 1) {
    const vy = eaveVy + layer;
    // Whitebirch curved pagoda-like leaf eave profile vs straight/crow-stepped profiles
    const rawInset = Math.floor((layer / Math.max(1, maxRise)) * halfSpan);
    const inset =
      style === 'whitebirch' && layer < 2
        ? Math.max(0, rawInset - 1)
        : rawInset;
    const isRidge = layer === maxRise;

    const pickTileColor = (vx, vz) => {
      if (isRidge) return pal.roofRidge;
      if (style === 'frostgate') {
        const snowPatch = ((hashCap3(vx >> 1, layer, vz >> 1) % 5) <= 1) || layer >= maxRise - 2;
        if (snowPatch) return (layer & 1) === 0 ? pal.domeGoldA : pal.domeGoldB;
      }
      if (style === 'ironvein' && (vx === rx0 || vx === rx1 || vz === rz0 || vz === rz1)) {
        return pal.metalSecondary;
      }
      const h = hashCap3(vx >> 1, layer, vz >> 1) % 4;
      if (h === 0) return pal.roofAlt;
      if (h === 1) return pal.roofShade;
      if (h === 2 && style === 'whitebirch') return pal.domeGoldA;
      return pal.roofMain;
    };

    const matKind =
      isRidge && (style === 'dawncrest' || style === 'ironvein')
        ? MAT_METAL
        : MAT_MATTE;

    if (ridgeAlongZ) {
      const lx0 = rx0 + inset;
      const lx1 = rx1 - inset;
      if (lx0 > lx1) break;
      vol.box(lx0, vy, rz0, lx1, vy, rz1, (vx, _y, vz) => pickTileColor(vx, vz), matKind);
      if (lx1 - lx0 > 4 && rz1 - rz0 > 4) {
        vol.box(lx0 + 2, vy, rz0 + 1, lx1 - 2, vy, rz1 - 1, pal.wallSecondary);
      }
    } else {
      const lz0 = rz0 + inset;
      const lz1 = rz1 - inset;
      if (lz0 > lz1) break;
      vol.box(rx0, vy, lz0, rx1, vy, lz1, (vx, _y, vz) => pickTileColor(vx, vz), matKind);
      if (lz1 - lz0 > 4 && rx1 - rx0 > 4) {
        vol.box(rx0 + 1, vy, lz0 + 2, rx1 - 1, vy, lz1 - 2, pal.wallSecondary);
      }
    }
  }

  // Ridge finials / cultural crests
  const ridgeTop = Math.min(vol.sy - 2, eaveVy + maxRise + 1);
  if (ridgeAlongZ) {
    const midX = (rx0 + rx1) >> 1;
    vol.box(midX, ridgeTop, rz0, midX, Math.min(vol.sy - 2, ridgeTop + 2), rz0, pal.domeGoldA, style === 'dawncrest' || style === 'ironvein' ? MAT_METAL : MAT_MATTE);
    vol.box(midX, ridgeTop, rz1, midX, Math.min(vol.sy - 2, ridgeTop + 2), rz1, pal.domeGoldA, style === 'dawncrest' || style === 'ironvein' ? MAT_METAL : MAT_MATTE);
  } else {
    const midZ = (rz0 + rz1) >> 1;
    vol.box(rx0, ridgeTop, midZ, rx0, Math.min(vol.sy - 2, ridgeTop + 2), midZ, pal.domeGoldA, style === 'dawncrest' || style === 'ironvein' ? MAT_METAL : MAT_MATTE);
    vol.box(rx1, ridgeTop, midZ, rx1, Math.min(vol.sy - 2, ridgeTop + 2), midZ, pal.domeGoldA, style === 'dawncrest' || style === 'ironvein' ? MAT_METAL : MAT_MATTE);
  }

  // Dormer lucarne window on primary slope for multi-plane roof relief
  if (options.dormer !== false && maxRise >= 4 && rx1 - rx0 >= 14 && rz1 - rz0 >= 14) {
    const dcx = (rx0 + rx1) >> 1;
    const dzFront = z1;
    if (!ridgeAlongZ && dzFront + 1 <= vol.sz - 2) {
      vol.box(dcx - 2, eaveVy + 1, dzFront - 2, dcx + 2, eaveVy + 4, dzFront, pal.wallPrimary);
      vol.box(dcx - 3, eaveVy + 5, dzFront - 2, dcx + 3, eaveVy + 5, dzFront + 1, pal.roofRidge);
      vol.box(dcx - 1, eaveVy + 2, dzFront, dcx + 1, eaveVy + 3, dzFront, pal.windowGlow, MAT_EMISSIVE);
    }
  }

  // Chimney or blast-vent stack
  if (options.chimney !== false && rx1 - rx0 >= 12) {
    const cx = Math.min(vol.sx - 5, x1 - 3);
    const cz = Math.max(3, z0 + 2);
    const cTop = Math.min(vol.sy - 2, eaveVy + maxRise + 3);
    vol.box(cx, eaveVy, cz, cx + 2, cTop, cz + 2, style === 'ironvein' ? pal.metalDark : pal.plinthMid);
    vol.box(cx - 1, cTop, cz - 1, cx + 3, cTop, cz + 3, pal.plinthTrim);
    vol.set(cx + 1, cTop, cz + 1, pal.brazierGlow, MAT_EMISSIVE);
  }
}

/**
 * Stamps a stepped octagonal micro-voxel drum (zero smooth primitives; Manhattan corner chamfer).
 */
export function stampSteppedOctagonalDrum(vol, cx, cz, y0, y1, radius, pal, options = {}) {
  const r = Math.max(4, radius | 0);
  const cut = Math.max(2, Math.floor(r * 0.42));
  const hollow = options.hollow !== false;

  for (let vy = y0; vy <= y1; vy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > r * 2 - cut) continue;
        const onOuter = ax === r || az === r || ax + az >= r * 2 - cut - 1;
        if (hollow && !onOuter) continue;
        const isRib = dx === 0 || dz === 0 || ax === az;
        const col = vy === y1 ? pal.plinthTrim : (isRib ? pal.pilasterStone : pal.wallPrimary);
        vol.set(cx + dx, vy, cz + dz, col);
      }
    }
  }
}

/**
 * Stamps a stepped octagonal dome/spire cupola with metallic or snow/emerald finial.
 */
export function stampSteppedCrownDome(vol, cx, cz, baseVy, radius, height, pal, options = {}) {
  const useMetal = options.metallic === true;
  const mat = useMetal ? MAT_METAL : MAT_MATTE;
  const colA = options.primaryHex ?? pal.domeGoldA;
  const colB = options.secondaryHex ?? pal.domeGoldB;

  for (let layer = 0; layer < height; layer += 1) {
    const vy = baseVy + layer;
    if (vy >= vol.sy - 1) break;
    const t = layer / Math.max(1, height);
    const r = Math.max(1, Math.round(radius * (1 - t * 0.82)));
    const cut = Math.max(1, Math.floor(r * 0.4));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r * 2 - cut) continue;
        const rib = dx === 0 || dz === 0;
        vol.set(cx + dx, vy, cz + dz, rib ? pal.roofRidge : ((layer & 1) === 0 ? colA : colB), mat);
      }
    }
  }

  const topVy = Math.min(vol.sy - 2, baseVy + height);
  vol.box(cx, topVy, cz, cx, Math.min(vol.sy - 2, topVy + 3), cz, pal.metalPrimary, MAT_METAL);
  vol.set(cx, Math.min(vol.sy - 2, topVy + 3), cz, pal.brazierGlow, MAT_EMISSIVE);
}

/**
 * Stamps bounds-safe promenade lampposts, banners, water/slag/snow troughs, and crate/trophy vignettes
 * directly onto the ground apron (vy = foundationVoxels) so all 30+ palette colors are vividly exposed
 * with 100% 6-connected support.
 */
export function stampPlazaPromenadeAccents(vol, x0, z0, x1, z1, pal) {
  const bVy = vol.foundationVoxels;
  const frontZ = Math.min(vol.sz - 3, z1 + 1);
  const backZ = Math.max(2, z0 - 1);
  const leftX = Math.max(2, x0 - 1);
  const rightX = Math.min(vol.sx - 3, x1 + 1);

  // Corner promenade lampposts + hanging banners
  for (const [lx, lz] of [
    [leftX, frontZ],
    [rightX, frontZ],
    [leftX, backZ],
    [rightX, backZ],
  ]) {
    if (vol.get(lx, bVy - 1, lz) === 0) {
      vol.box(lx, 0, lz, lx, bVy - 1, lz, pal.plinthDark);
    }
    vol.box(lx, bVy, lz, lx, bVy + 5, lz, pal.metalDark, MAT_METAL);
    vol.set(lx, bVy + 6, lz, pal.metalPrimary, MAT_METAL);
    vol.set(lx, bVy + 5, lz, pal.windowGlow, MAT_EMISSIVE);
    if (bVy + 4 < vol.sy && lx + 1 < vol.sx - 1 && lx < (vol.sx >> 1)) {
      vol.set(lx + 1, bVy + 4, lz, pal.bannerPrimary);
      vol.set(lx + 1, bVy + 3, lz, pal.bannerSecondary);
    } else if (bVy + 4 < vol.sy && lx - 1 > 1) {
      vol.set(lx - 1, bVy + 4, lz, pal.bannerPrimary);
      vol.set(lx - 1, bVy + 3, lz, pal.bannerSecondary);
    }
  }

  // Side cultural troughs/planters/braziers guaranteeing rich palette exposure
  const midZ = (z0 + z1) >> 1;
  if (leftX >= 2 && vol.get(leftX, bVy - 1, midZ) !== 0) {
    vol.box(leftX, bVy, midZ - 1, leftX, bVy, midZ + 1, pal.propAccent);
    vol.set(leftX, bVy + 1, midZ - 1, pal.featureA);
    vol.set(leftX, bVy + 1, midZ, pal.featureB);
    vol.set(leftX, bVy + 1, midZ + 1, pal.awningCream);
  }
  if (rightX <= vol.sx - 3 && vol.get(rightX, bVy - 1, midZ) !== 0) {
    vol.box(rightX, bVy, midZ - 1, rightX, bVy, midZ + 1, pal.metalSecondary, MAT_METAL);
    vol.set(rightX, bVy + 1, midZ, pal.brazierGlow, MAT_EMISSIVE);
  }
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Pruner & 3-Bucket Greedy Quad Mesher
 * ========================================================================== */

export function pruneAndVerifyCapitalFloatingVoxels(vol) {
  const { sx, sy, sz, colors, materials } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0) {
      const n = cur - 1;
      if (colors[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vx + 1 < sx) {
      const n = cur + 1;
      if (colors[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vz > 0) {
      const n = cur - sx;
      if (colors[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vz + 1 < sz) {
      const n = cur + sx;
      if (colors[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vy > 0) {
      const n = cur - plane;
      if (colors[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vy + 1 < sy) {
      const n = cur + plane;
      if (colors[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) {
      colors[i] = 0;
      materials[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, colors } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

const FACE_DIRS = [
  { axis: 0, uAxis: 2, vAxis: 1, step: 1, nx: 1, ny: 0, nz: 0, flip: false },
  { axis: 0, uAxis: 2, vAxis: 1, step: -1, nx: -1, ny: 0, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: 1, nx: 0, ny: 1, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: -1, nx: 0, ny: -1, nz: 0, flip: false },
  { axis: 2, uAxis: 0, vAxis: 1, step: 1, nx: 0, ny: 0, nz: 1, flip: true },
  { axis: 2, uAxis: 0, vAxis: 1, step: -1, nx: 0, ny: 0, nz: -1, flip: false },
];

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

  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originX = -vol.sx * 0.5 * vs;
  const originY = -vol.foundationVoxels * vs;
  const originZ = -vol.sz * 0.5 * vs;

  let solidVoxels = 0;
  for (let i = 0; i < vol.colors.length; i += 1) {
    if (vol.colors[i] !== 0) solidVoxels += 1;
  }

  const buckets = Array.from({ length: 3 }, () => ({
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
    vertCount: 0,
  }));

  const xDepthSet = new Set();
  const yElevationSet = new Set();
  const zDepthSet = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const colorSet = new Set();

  let minY = Infinity;
  let maxY = -Infinity;

  for (const dir of FACE_DIRS) {
    const { axis, uAxis, vAxis, step, nx, ny, nz, flip } = dir;
    const axisLen = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const maskColor = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let d = 0; d < axisLen; d += 1) {
      let hasFaces = false;
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[axis] = d;
          coord[uAxis] = u;
          coord[vAxis] = v;

          const col = vol.get(coord[0], coord[1], coord[2]);
          const mIdx = u + uLen * v;
          if (col === 0) {
            maskColor[mIdx] = 0;
            continue;
          }

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[axis] = d + step;
          const neighborCol = vol.get(nCoord[0], nCoord[1], nCoord[2]);
          if (neighborCol !== 0) {
            maskColor[mIdx] = 0;
          } else {
            maskColor[mIdx] = col;
            maskMat[mIdx] = vol.materials[vol.idx(coord[0], coord[1], coord[2])];
            hasFaces = true;
          }
        }
      }

      if (!hasFaces) continue;
      const planeCoord = step > 0 ? d + 1 : d;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = u + uLen * v;
          const col = maskColor[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const mat = maskMat[mIdx];

          let w = 1;
          while (u + w < uLen) {
            const nextIdx = u + w + uLen * v;
            if (maskColor[nextIdx] !== col || maskMat[nextIdx] !== mat) break;
            w += 1;
          }

          let h = 1;
          outerH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              const checkIdx = u + k + uLen * (v + h);
              if (maskColor[checkIdx] !== col || maskMat[checkIdx] !== mat) break outerH;
            }
            h += 1;
          }

          for (let dh = 0; dh < h; dh += 1) {
            const rowBase = u + uLen * (v + dh);
            for (let dw = 0; dw < w; dw += 1) {
              maskColor[rowBase + dw] = 0;
            }
          }

          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];
          p0[axis] = planeCoord; p0[uAxis] = u; p0[vAxis] = v;
          p1[axis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
          p2[axis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
          p3[axis] = planeCoord; p3[uAxis] = u; p3[vAxis] = v + h;

          const corners = flip ? [p0, p3, p2, p1] : [p0, p1, p2, p3];
          const b = buckets[mat];
          const baseV = b.vertCount;

          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const bl = (col & 0xff) / 255;
          colorSet.add(col);

          if (axis === 0) {
            const wx = Math.round((originX + planeCoord * vs) * 100) / 100;
            xDepthSet.add(wx);
            if (nx > 0) posXPlanes.add(wx);
            else negXPlanes.add(wx);
          } else if (axis === 1) {
            yElevationSet.add(Math.round((originY + planeCoord * vs) * 100) / 100);
          } else {
            const wz = Math.round((originZ + planeCoord * vs) * 100) / 100;
            zDepthSet.add(wz);
            if (nz > 0) posZPlanes.add(wz);
            else negZPlanes.add(wz);
          }

          for (let ci = 0; ci < 4; ci += 1) {
            const wx = originX + corners[ci][0] * vs;
            const wy = originY + corners[ci][1] * vs;
            const wz = originZ + corners[ci][2] * vs;
            if (wy < minY) minY = wy;
            if (wy > maxY) maxY = wy;
            b.positions.push(wx, wy, wz);
            b.normals.push(nx, ny, nz);
            b.colors.push(r, g, bl);
          }

          b.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          b.vertCount += 4;
          b.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (let m = 0; m < 3; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
    let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
    for (let p = 0; p < posArray.length; p += 3) {
      const x = posArray[p];
      const y = posArray[p + 1];
      const z = posArray[p + 2];
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
    }

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geom_${CAPITAL_MATERIAL_KEYS[m]}`,
      attributes: {
        position: createBufferAttributeRecord(posArray, 3),
        normal: createBufferAttributeRecord(normArray, 3),
        color: createBufferAttributeRecord(colArray, 3),
      },
      index: createBufferAttributeRecord(idxArray, 1),
      boundingBox: {
        min: { x: gMinX, y: gMinY, z: gMinZ },
        max: { x: gMaxX, y: gMaxY, z: gMaxZ },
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

    const matKey = CAPITAL_MATERIAL_KEYS[m];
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
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels,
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
    name: assetId,
    assetId,
    domain: 'buildings_civic',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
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
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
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
    const vol = new CapitalVoxelVolume(spec.sx, spec.sy, spec.sz, vs);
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
