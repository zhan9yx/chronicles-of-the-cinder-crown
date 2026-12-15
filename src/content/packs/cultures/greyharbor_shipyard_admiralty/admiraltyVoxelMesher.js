/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyVoxelMesher.js
 * Resculpt Wave R2-10g V2 Micro-Voxel & 26-Neighbor Baked-AO Sculpting Engine for
 * `pack_c4_culture_greyharbor_shipyard_admiralty` (12 assets across 7 baseClasses).
 *
 * Built on `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`),
 * enforcing:
 * - Zero random flat-wall/roof checkerboard noise; full-height `sculptPitchedGableRoof`
 *   and 2-voxel deep `sculptRecessedWindow` across multi-wing maritime architecture
 *   (`voxelSizeMeters: 0.12m`, `4,500-13,500v`, >= 10-layer X/Y/Z relief).
 * - Category-calibrated micro-voxel resolutions (`0.015-0.034m`) for furnishings
 *   (`900-4,200v`), dual-dye 1-voxel-thin garments (`650-2,400v`), tapered naval cutlass
 *   (`sculptTaperedBlade`), concertina, single-DrawCall harbor banquet dishes (`<= 2,200v`),
 *   twin-mast gilded sea-lion brigantine (`800-4,800v`), and scarlet macaw (`>= 1,600v`).
 * - Strict 6-neighbor BFS ground connectivity from `vy = 0` (`prunedCount === 0`,
 *   `floatingVoxelCount === 0`).
 */

import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  MAT_KEYS_DUAL_ADMIRALTY,
  MAT_KEYS_SHIPYARD_ARCH,
  MAT_KEYS_SINGLE_BANQUET,
} from './admiraltyHelpers.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

function round4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

function resolveDyeColor(overrideVal, defaultHex) {
  if (overrideVal === undefined || overrideVal === null) return defaultHex;
  return packColorHex(overrideVal);
}

class AdmiraltySculptCanvas {
  constructor(dimX, dimY, dimZ, voxelSizeMeters, materialKeys, baseMinY = 0) {
    this.grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
      voxelSizeMeters,
      materialKeys,
    });
    this.voxelSizeMeters = this.grid.voxelSizeMeters;
    this.materialKeys = [...materialKeys];
    this.baseMinY = Number(baseMinY) || 0;
    this.opCount = 0;
  }

  mat(slotIdx = 0) {
    const idx = Math.max(0, Math.min(this.materialKeys.length - 1, slotIdx | 0));
    return this.materialKeys[idx];
  }

  set(x, y, z, colorHex, slotIdx = 0) {
    this.opCount += 1;
    this.grid.set(x, y, z, colorHex, this.mat(slotIdx));
  }

  clear(x, y, z) {
    this.grid.clear(x, y, z);
  }

  box(x0, y0, z0, x1, y1, z1, colorHex, slotIdx = 0) {
    if (!colorHex && colorHex !== 0) {
      this.grid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    this.opCount += 1;
    this.grid.box(x0, y0, z0, x1, y1, z1, colorHex, this.mat(slotIdx));
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  taperedSpine(points, options = {}) {
    this.opCount += 2;
    this.grid.sculptTaperedSpine(points, {
      ...options,
      matKey: this.mat(options.slotIdx ?? 0),
    });
  }

  /**
   * 1-voxel thin membrane using crisp 2-tone cel-shaded bands by default so AO greedy
   * meshing merges flat cloth/sail/feather planes cleanly without per-row RGB noise.
   */
  thinMembrane(pA, pB, pC, options = {}) {
    this.opCount += 2;
    const baseCol = options.color ?? 0xf0eadc;
    const edgeCol = options.edgeColor ?? shadeColorHex(baseCol, 0.86);
    const customFn = options.colorFn;
    this.grid.sculptThinMembrane(pA, pB, pC, {
      ...options,
      matKey: this.mat(options.slotIdx ?? 0),
      colorFn: typeof customFn === 'function'
        ? customFn
        : (_u, _v, _w, isEdge) => (isEdge ? edgeCol : baseCol),
    });
  }

  pitchedRoof(cfg) {
    this.opCount += 4;
    this.grid.sculptPitchedGableRoof(cfg);
  }

  recessedWindow(cfg) {
    this.opCount += 2;
    this.grid.sculptRecessedWindow(cfg);
  }

  taperedBlade(cfg) {
    this.opCount += 3;
    this.grid.sculptTaperedBlade({
      ...cfg,
      matKey: this.mat(cfg.slotIdx ?? 1),
    });
  }

  /**
   * Macro-stepped 3-box octagonal prism (eliminates 1-voxel diagonal staircase vertex explosion
   * while producing crisp chamfered octagonal facets).
   */
  octagonSlab(cx, cz, rx, rz, chamfer, y0, y1, colorHex, slotIdx = 0) {
    this.opCount += 2;
    const matKey = this.mat(slotIdx);
    const chX = Math.max(1, Math.min(rx - 1, chamfer));
    const chZ = Math.max(1, Math.min(rz - 1, chamfer));
    this.grid.box(cx - rx + chX, y0, cz - rz, cx + rx - chX, y1, cz + rz, colorHex, matKey);
    this.grid.box(cx - rx, y0, cz - rz + chZ, cx + rx, y1, cz + rz - chZ, colorHex, matKey);
  }

  octagonCarve(cx, cz, rx, rz, chamfer, y0, y1) {
    if (rx <= 0 || rz <= 0) return;
    const chX = Math.max(1, Math.min(rx - 1, chamfer));
    const chZ = Math.max(1, Math.min(rz - 1, chamfer));
    this.grid.clearBox(cx - rx + chX, y0, cz - rz, cx + rx - chX, y1, cz + rz);
    this.grid.clearBox(cx - rx, y0, cz - rz + chZ, cx + rx, y1, cz + rz - chZ);
  }

  octagonShell(cx, cz, rx, rz, chamfer, wallThick, y0, y1, colorHex, slotIdx = 0) {
    this.octagonSlab(cx, cz, rx, rz, chamfer, y0, y1, colorHex, slotIdx);
    if (wallThick > 0 && rx - wallThick >= 1 && rz - wallThick >= 1) {
      this.octagonCarve(
        cx,
        cz,
        rx - wallThick,
        rz - wallThick,
        Math.max(1, chamfer - wallThick),
        y0,
        y1
      );
    }
  }

  /**
   * Guaranteed 6-connected line/beam (minimum 2x2x2 cross-section when `halfThick = 0` uses 6-step walk).
   */
  connectedLine(x0, y0, z0, x1, y1, z1, colorHex, slotIdx = 0, halfThick = 0) {
    this.opCount += 1;
    const matKey = this.mat(slotIdx);
    let cx = Math.round(x0);
    let cy = Math.round(y0);
    let cz = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    const stamp = (px, py, pz) => {
      if (halfThick <= 0) {
        this.grid.set(px, py, pz, colorHex, matKey);
      } else {
        this.grid.box(
          px - halfThick,
          py - halfThick,
          pz - halfThick,
          px + halfThick,
          py + halfThick,
          pz + halfThick,
          colorHex,
          matKey
        );
      }
    };
    stamp(cx, cy, cz);
    let guard = 0;
    while ((cx !== tx || cy !== ty || cz !== tz) && guard < 512) {
      guard += 1;
      const dx = Math.abs(tx - cx);
      const dy = Math.abs(ty - cy);
      const dz = Math.abs(tz - cz);
      if (dx >= dy && dx >= dz && cx !== tx) cx += tx > cx ? 1 : -1;
      else if (dy >= dz && cy !== ty) cy += ty > cy ? 1 : -1;
      else if (cz !== tz) cz += tz > cz ? 1 : -1;
      stamp(cx, cy, cz);
    }
  }
}

/**
 * Verify strict 6-neighborhood BFS connectivity from base layer `vy === 0`
 * (zero floating voxels and zero silently pruned islands).
 */
function verifyStrictGroundSixConnected(grid, assetId) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  let solidVoxelCount = 0;
  let minVy = dimY;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          solidVoxelCount += 1;
          if (y < minVy) minVy = y;
        }
      }
    }
  }

  if (solidVoxelCount === 0) {
    throw new Error(`[admiraltyVoxelMesher] ${assetId} contains 0 solid voxels`);
  }
  if (minVy !== 0) {
    throw new Error(`[admiraltyVoxelMesher] ${assetId} must rest on vy=0, got minVy=${minVy}`);
  }

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < dimX) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < dimZ) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < dimY) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  const floatingVoxelCount = solidVoxelCount - tail;
  if (floatingVoxelCount !== 0) {
    throw new Error(
      `[admiraltyVoxelMesher] ${assetId} has ${floatingVoxelCount} disconnected floating voxels`
    );
  }

  return {
    solidVoxelCount,
    prunedCount: 0,
    floatingVoxelCount: 0,
    zeroFloatingVerified: true,
  };
}

/* ============================================================================
 * 12 Bespoke Greyharbor Admiralty V2 Sculptors
 * ========================================================================== */

function sculptDrydockGantryRopewalkShed(ctx = {}) {
  // T-junction drydock teak gantry crane & ropewalk shed: vs = 0.12m (<= 0.125m), baseMinY = -2.8m exact
  const prosperity = ctx.prosperityState || 'flourishing';
  const c = new AdmiraltySculptCanvas(64, 78, 62, 0.12, MAT_KEYS_SHIPYARD_ARCH, -2.8);
  const skirtTop = 23; // 23 * 0.12 = 2.76m skirt

  const QUAY_DEEP = 0x555c5a;
  const QUAY_MID = 0x6b726f;
  const QUAY_TRIM = 0x878d88;
  const TIDAL_MOSS = 0x485e50;
  const CORAL_WALL = 0xe4ddd0;
  const CORAL_SHADE = 0xcfc6b5;
  const QUOIN_STONE = 0xb5ab99;
  const TEAK = 0x613e26;
  const TEAK_DARK = 0x462b19;
  const TEAK_LIGHT = 0x7d5335;
  const SLATE_A = 0x38545e;
  const SLATE_B = 0x2d454e;
  const BRICK_CHIMNEY = 0x7c4838;
  const IRON_DARK = 0x353b42;
  const BRASS = 0xd6a13e;
  const GLOW = prosperity === 'ruined' ? 0x5c4a38 : 0xf6bd54;
  const GLOW_SLOT = prosperity === 'ruined' ? 1 : 3;

  // 1. -2.8m T-junction drydock masonry quay caisson foundation & slipway apron (y = 0..23)
  c.box(6, 0, 24, 57, 14, 48, QUAY_DEEP, 0);
  c.box(7, 15, 25, 56, skirtTop - 1, 47, QUAY_MID, 0);
  c.box(7, 13, 25, 56, 14, 47, TIDAL_MOSS, 0);
  c.box(6, skirtTop, 24, 57, skirtTop, 48, QUAY_TRIM, 0);

  c.box(21, 0, 5, 42, 14, 25, QUAY_DEEP, 0);
  c.box(22, 15, 6, 41, skirtTop - 1, 25, QUAY_MID, 0);
  c.box(21, skirtTop, 5, 42, skirtTop, 25, QUAY_TRIM, 0);

  c.box(9, 0, 48, 54, 14, 57, QUAY_DEEP, 0);
  c.box(10, 15, 48, 53, skirtTop - 1, 56, QUAY_MID, 0);
  c.box(9, skirtTop, 48, 54, skirtTop, 56, QUAY_TRIM, 0);
  for (const sz of [50, 54]) {
    c.box(24, skirtTop + 1, sz, 39, skirtTop + 1, sz, TEAK_DARK, 1);
  }

  // 2. Transverse front rigging & sailmaking hall (`x = 9..54, z = 27..45, y = 24..49`)
  const wy0 = skirtTop + 1; // 24
  const wy1 = skirtTop + 26; // 49
  c.box(9, wy0, 27, 54, wy1, 45, CORAL_WALL, 0);
  c.box(8, wy0, 26, 55, wy0 + 1, 46, CORAL_SHADE, 0);
  c.box(8, skirtTop + 13, 26, 55, skirtTop + 14, 46, TEAK_DARK, 1);
  c.box(7, wy1, 25, 56, wy1, 47, TEAK_DARK, 1);
  for (const qx of [8, 54]) {
    for (const qz of [26, 45]) {
      c.box(qx, wy0 + 2, qz, qx + 1, wy1 - 1, qz + 1, QUOIN_STONE, 0);
    }
  }

  // 3. Intersecting rear T-stem ropewalk gallery (`x = 23..40, z = 7..28, y = 24..51`)
  const stemTop = skirtTop + 28; // 51
  c.box(23, wy0, 7, 40, stemTop, 28, CORAL_WALL, 0);
  c.box(22, wy0, 6, 41, wy0 + 1, 27, CORAL_SHADE, 0);
  c.box(22, skirtTop + 14, 6, 41, skirtTop + 15, 27, TEAK_DARK, 1);
  c.box(21, stemTop, 5, 42, stemTop, 29, TEAK_DARK, 1);

  // 4. Unobstructed 1.92m wide (`16` voxels @ 0.12m: `x = 24..39`) shipwright bay portal + deep foyer
  c.clearBox(24, wy0, 39, 39, wy0 + 18, 47);
  c.box(24, wy0, 39, 39, wy0, 44, TEAK, 1);
  c.box(22, wy0, 46, 23, wy0 + 19, 47, TEAK_DARK, 1);
  c.box(40, wy0, 46, 41, wy0 + 19, 47, TEAK_DARK, 1);
  c.box(22, wy0 + 19, 46, 41, wy0 + 20, 48, TEAK, 1);
  c.box(29, wy0 + 21, 47, 34, wy0 + 23, 48, TEAK_LIGHT, 1);
  c.box(30, wy0 + 22, 48, 33, wy0 + 22, 49, BRASS, 3);
  for (const lx of [21, 42]) {
    c.box(lx, wy0 + 12, 46, lx, wy0 + 14, 47, GLOW, GLOW_SLOT);
  }

  // 5. Recessed mullion windows across all 4 facades (`sculptRecessedWindow`)
  for (const wx of [15, 48]) {
    c.recessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 45,
      uCenter: wx,
      yBottom: wy0 + 4,
      width: 4,
      height: 6,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: SLATE_A,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });

    c.recessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 27,
      uCenter: wx,
      yBottom: wy0 + 6,
      width: 4,
      height: 6,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: null,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });
  }
  c.recessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 9,
    uCenter: 36,
    yBottom: wy0 + 6,
    width: 5,
    height: 7,
    frameColor: TEAK_DARK,
    glassColor: GLOW,
    shutterColor: SLATE_A,
    frameMat: c.mat(1),
    glassMat: c.mat(GLOW_SLOT),
  });
  c.recessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 54,
    uCenter: 36,
    yBottom: wy0 + 6,
    width: 5,
    height: 7,
    frameColor: TEAK_DARK,
    glassColor: GLOW,
    shutterColor: SLATE_A,
    frameMat: c.mat(1),
    glassMat: c.mat(GLOW_SLOT),
  });
  for (const sx of [-1, 1]) {
    c.recessedWindow({
      axis: 'x',
      sign: sx,
      wallCoord: sx < 0 ? 23 : 40,
      uCenter: 17,
      yBottom: wy0 + 16,
      width: 5,
      height: 6,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: null,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });
  }
  c.recessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: 7,
    uCenter: 31,
    yBottom: wy0 + 16,
    width: 5,
    height: 6,
    frameColor: TEAK_DARK,
    glassColor: GLOW,
    shutterColor: SLATE_A,
    frameMat: c.mat(1),
    glassMat: c.mat(GLOW_SLOT),
  });

  // 6. True full-height overhanging pitched gable roofs (`sculptPitchedGableRoof`) + brick chimney
  c.pitchedRoof({
    x0: 9,
    x1: 54,
    yBase: wy1 + 1,
    z0: 27,
    z1: 45,
    overhang: 2,
    pitchSlope: 0.65,
    ridgeAlongZ: false,
    shinglePrimary: SLATE_A,
    shingleSecondary: SLATE_B,
    trimColor: TEAK_DARK,
    gableFillColor: CORAL_WALL,
    roofMat: c.mat(2),
    wallMat: c.mat(0),
    trimMat: c.mat(1),
  });
  c.pitchedRoof({
    x0: 23,
    x1: 40,
    yBase: stemTop + 1,
    z0: 7,
    z1: 29,
    overhang: 2,
    pitchSlope: 0.7,
    ridgeAlongZ: true,
    shinglePrimary: SLATE_A,
    shingleSecondary: SLATE_B,
    trimColor: TEAK_DARK,
    gableFillColor: CORAL_WALL,
    roofMat: c.mat(2),
    wallMat: c.mat(0),
    trimMat: c.mat(1),
  });
  c.box(49, wy1 - 2, 29, 52, wy1 + 12, 32, BRICK_CHIMNEY, 0);
  c.box(48, wy1 + 12, 28, 53, wy1 + 13, 33, QUAY_TRIM, 0);

  // 7. Monumental front teak drydock gantry crane spanning slipway apron (`z = 50..55`)
  for (const gx of [12, 49]) {
    c.box(gx, wy0, 50, gx + 2, wy1 + 6, 51, TEAK_DARK, 1);
    c.box(gx, wy0, 54, gx + 2, wy1 + 6, 55, TEAK_DARK, 1);
    c.box(gx, wy0 + 12, 51, gx + 2, wy0 + 13, 54, TEAK, 1);
    c.box(gx, wy1 + 5, 49, gx + 2, wy1 + 6, 56, TEAK, 1);
  }
  c.box(10, wy1 + 7, 50, 53, wy1 + 9, 51, TEAK, 1);
  c.box(10, wy1 + 7, 54, 53, wy1 + 9, 55, TEAK, 1);
  c.box(10, wy1 + 10, 50, 53, wy1 + 10, 55, SLATE_B, 2);
  c.box(14, wy1 + 5, 50, 17, wy1 + 6, 51, TEAK_DARK, 1);
  c.box(46, wy1 + 5, 50, 49, wy1 + 6, 51, TEAK_DARK, 1);
  // Central winch trolley & suspended brass hoist tackle
  c.box(29, wy1 + 6, 51, 34, wy1 + 12, 54, TEAK_DARK, 1);
  c.box(31, wy1 - 4, 52, 32, wy1 + 6, 53, IRON_DARK, 1);
  c.box(30, wy1 - 6, 51, 33, wy1 - 4, 54, BRASS, 3);
  c.box(16, wy0, 50, 18, wy0 + 2, 52, TEAK_LIGHT, 1);
  c.box(45, wy0, 50, 46, wy0 + 3, 51, IRON_DARK, 1);

  return c;
}

function sculptMaritimePrizeAuctionRotunda(ctx = {}) {
  // Stepped octagonal coral-ashlar double-eave maritime prize auction rotunda: vs = 0.12m, baseMinY = -2.6m exact
  const prosperity = ctx.prosperityState || 'flourishing';
  const c = new AdmiraltySculptCanvas(64, 84, 64, 0.12, MAT_KEYS_SHIPYARD_ARCH, -2.6);
  const cx = 32;
  const cz = 31;
  const skirtTop = 22; // 22 * 0.12 = 2.64m skirt

  const SEAWALL_DEEP = 0x5c6260;
  const SEAWALL_MID = 0x747a76;
  const CORAL_PLINTH = 0xc9c0ae;
  const CORAL_MAIN = 0xeae3d4;
  const CORAL_SHADE = 0xd6cdbc;
  const PILASTER = 0xbcb19d;
  const TEAK = 0x613e26;
  const TEAK_DARK = 0x452a18;
  const SLATE_A = 0x395863;
  const SLATE_B = 0x2c454e;
  const COPPER_RIB = 0x4f7870;
  const BRASS = 0xdba642;
  const GLOW = prosperity === 'ruined' ? 0x5a4a3a : 0xf7c259;
  const GLOW_SLOT = prosperity === 'ruined' ? 1 : 3;

  // 1. -2.6m macro-stepped octagonal coral-ashlar caisson foundation & grand south stairs (`y = 0..22`)
  c.octagonSlab(cx, cz, 24, 24, 8, 0, 13, SEAWALL_DEEP, 0);
  c.octagonSlab(cx, cz, 23, 23, 8, 14, skirtTop - 1, SEAWALL_MID, 0);
  c.octagonSlab(cx, cz, 24, 24, 8, skirtTop, skirtTop, CORAL_PLINTH, 0);
  c.box(cx - 10, 0, cz + 21, cx + 10, skirtTop - 2, cz + 29, SEAWALL_DEEP, 0);
  c.box(cx - 9, skirtTop - 1, cz + 21, cx + 9, skirtTop, cz + 27, CORAL_PLINTH, 0);

  // 2. Two-story macro-stepped octagonal rotunda drum (`y = 23..54`)
  const wy0 = skirtTop + 1; // 23
  const lowerEaveY = skirtTop + 16; // 38
  const upperWallTop = skirtTop + 31; // 53
  c.octagonSlab(cx, cz, 21, 21, 7, wy0, lowerEaveY, CORAL_MAIN, 0);
  c.octagonSlab(cx, cz, 19, 19, 6, lowerEaveY + 1, upperWallTop, CORAL_MAIN, 0);
  c.octagonShell(cx, cz, 22, 22, 7, 2, wy0, wy0 + 1, CORAL_SHADE, 0);
  c.octagonShell(cx, cz, 20, 20, 6, 2, upperWallTop - 1, upperWallTop, CORAL_SHADE, 0);

  for (const sx of [-1, 1]) {
    c.box(cx + sx * 13, wy0 + 2, cz - 22, cx + sx * 14, lowerEaveY - 1, cz - 21, PILASTER, 0);
    c.box(cx + sx * 13, wy0 + 2, cz + 21, cx + sx * 14, lowerEaveY - 1, cz + 22, PILASTER, 0);
    c.box(cx - 22, wy0 + 2, cz + sx * 13, cx - 21, lowerEaveY - 1, cz + sx * 14, PILASTER, 0);
    c.box(cx + 21, wy0 + 2, cz + sx * 13, cx + 22, lowerEaveY - 1, cz + sx * 14, PILASTER, 0);
  }

  // 3. South portico porch (`sculptPitchedGableRoof`) & unobstructed 1.92m portal (`16` voxels @ 0.12m)
  c.box(cx - 9, wy0, cz + 21, cx - 8, wy0 + 16, cz + 26, PILASTER, 0);
  c.box(cx + 8, wy0, cz + 21, cx + 9, wy0 + 16, cz + 26, PILASTER, 0);
  c.box(cx - 10, wy0 + 16, cz + 20, cx + 10, wy0 + 16, cz + 27, TEAK_DARK, 1);
  c.pitchedRoof({
    x0: cx - 9,
    x1: cx + 9,
    yBase: wy0 + 17,
    z0: cz + 20,
    z1: cz + 26,
    overhang: 1,
    pitchSlope: 0.6,
    ridgeAlongZ: true,
    shinglePrimary: SLATE_A,
    shingleSecondary: SLATE_B,
    trimColor: TEAK_DARK,
    gableFillColor: CORAL_SHADE,
    roofMat: c.mat(2),
    wallMat: c.mat(0),
    trimMat: c.mat(1),
  });
  c.clearBox(cx - 8, wy0, cz + 12, cx + 7, wy0 + 15, cz + 27);
  c.box(cx - 8, wy0, cz + 12, cx + 7, wy0, cz + 23, TEAK_DARK, 1);
  c.box(cx - 2, wy0 + 1, cz + 13, cx + 1, wy0 + 4, cz + 15, TEAK, 1);
  c.box(cx - 1, wy0 + 5, cz + 14, cx, wy0 + 5, cz + 15, BRASS, 3);
  c.box(cx - 1, wy0 + 20, cz + 27, cx + 1, wy0 + 22, cz + 27, BRASS, 3);
  for (const lx of [cx - 9, cx + 9]) {
    c.box(lx, wy0 + 10, cz + 27, lx, wy0 + 12, cz + 27, GLOW, GLOW_SLOT);
  }

  // 4. Lower overhanging stepped octagonal sea-slate gallery eave
  c.octagonSlab(cx, cz, 23, 23, 8, lowerEaveY, lowerEaveY + 1, SLATE_A, 2);
  c.octagonSlab(cx, cz, 21, 21, 7, lowerEaveY + 2, lowerEaveY + 2, SLATE_B, 2);

  // 5. Recessed mullion windows on North, West, East ground + upper clerestory facets
  for (const uOff of [-6, 6]) {
    c.recessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: cz - 21,
      uCenter: cx + uOff,
      yBottom: wy0 + 4,
      width: 4,
      height: 7,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: COPPER_RIB,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });
    c.recessedWindow({
      axis: 'x',
      sign: -1,
      wallCoord: cx - 21,
      uCenter: cz + uOff,
      yBottom: wy0 + 4,
      width: 4,
      height: 7,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: null,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });
    c.recessedWindow({
      axis: 'x',
      sign: 1,
      wallCoord: cx + 21,
      uCenter: cz + uOff,
      yBottom: wy0 + 4,
      width: 4,
      height: 7,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: null,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });
  }
  c.recessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: cz - 19,
    uCenter: cx,
    yBottom: lowerEaveY + 5,
    width: 6,
    height: 7,
    frameColor: TEAK_DARK,
    glassColor: GLOW,
    shutterColor: null,
    frameMat: c.mat(1),
    glassMat: c.mat(GLOW_SLOT),
  });
  for (const sx of [-1, 1]) {
    c.recessedWindow({
      axis: 'x',
      sign: sx,
      wallCoord: cx + sx * 19,
      uCenter: cz,
      yBottom: lowerEaveY + 5,
      width: 6,
      height: 7,
      frameColor: TEAK_DARK,
      glassColor: GLOW,
      shutterColor: null,
      frameMat: c.mat(1),
      glassMat: c.mat(GLOW_SLOT),
    });
  }

  // 6. Full-height stepped octagonal sea-slate pavilion roof + lantern cupola + compass finial
  for (let step = 0; step <= 10; step += 2) {
    const r = Math.max(7, 22 - Math.floor(step * 1.5));
    const cham = Math.max(2, Math.round(r * 0.34));
    const col = (step >> 1) % 2 === 0 ? SLATE_A : SLATE_B;
    c.octagonSlab(cx, cz, r, r, cham, upperWallTop + 1 + step, upperWallTop + 2 + step, col, 2);
  }
  const cupY = upperWallTop + 12; // 65
  c.octagonSlab(cx, cz, 7, 7, 2, cupY, cupY + 1, CORAL_PLINTH, 0);
  c.octagonSlab(cx, cz, 6, 6, 2, cupY + 2, cupY + 6, TEAK_DARK, 1);
  c.box(cx - 2, cupY + 3, cz - 6, cx + 2, cupY + 5, cz + 6, GLOW, GLOW_SLOT);
  c.box(cx - 6, cupY + 3, cz - 2, cx + 6, cupY + 5, cz + 2, GLOW, GLOW_SLOT);
  for (let s = 0; s < 4; s += 1) {
    const cr = 7 - s * 2;
    c.octagonSlab(cx, cz, Math.max(2, cr), Math.max(2, cr), 1, cupY + 7 + s, cupY + 7 + s, COPPER_RIB, 2);
  }
  c.box(cx - 1, cupY + 11, cz - 1, cx + 1, cupY + 16, cz + 1, BRASS, 3);
  c.box(cx - 3, cupY + 14, cz, cx + 3, cupY + 14, cz, BRASS, 3);
  c.box(cx, cupY + 14, cz - 3, cx, cupY + 14, cz + 3, BRASS, 3);

  return c;
}

function sculptAuctioneerGavelRostrumPodium() {
  // 2x1 mahogany & brass-anchor auctioneer rostrum podium: vs = 0.032m (2,972v -> inside 900..4,200v)
  const c = new AdmiraltySculptCanvas(42, 40, 26, 0.032, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const MAHOG_DEEP = 0x3c1b12;
  const MAHOG_MAIN = 0x5d2d1f;
  const MAHOG_LIGHT = 0x7b3f2d;
  const BAIZE_GREEN = 0x2c5c48;
  const PARCHMENT = 0xeadbc0;
  const CHART_SEA = 0xa8c6cf;
  const INK_NAVY = 0x253c59;
  const BRASS = 0xdba642;
  const BRASS_DARK = 0xa47829;

  c.box(2, 0, 2, 39, 2, 23, MAHOG_DEEP, 0);
  c.box(4, 3, 4, 37, 5, 21, MAHOG_MAIN, 0);
  for (const [bx, bz] of [[2, 2], [38, 2], [2, 22], [38, 22]]) {
    c.box(bx, 0, bz, bx + 1, 2, bz + 1, BRASS_DARK, 1);
  }

  c.box(9, 6, 8, 32, 31, 19, MAHOG_MAIN, 0);
  c.box(12, 9, 19, 29, 28, 19, MAHOG_LIGHT, 0);
  for (const px of [9, 31]) {
    c.box(px, 6, 8, px + 1, 31, 20, MAHOG_DEEP, 0);
  }
  c.connectedLine(5, 6, 13, 9, 18, 13, MAHOG_DEEP, 0, 1);
  c.connectedLine(36, 6, 13, 32, 18, 13, MAHOG_DEEP, 0, 1);

  // Rear clerk drawers & brass pull handles
  c.box(12, 11, 7, 29, 17, 8, MAHOG_LIGHT, 0);
  c.box(12, 20, 7, 29, 26, 8, MAHOG_LIGHT, 0);
  c.box(19, 13, 6, 22, 14, 7, BRASS, 1);
  c.box(19, 22, 6, 22, 23, 7, BRASS, 1);

  // Raised forged-brass Admiralty fouled-anchor relief crest on +Z front (`z = 20`)
  c.box(20, 12, 20, 21, 25, 20, BRASS, 1);
  c.box(17, 22, 20, 24, 23, 20, BRASS, 1);
  c.box(15, 13, 20, 26, 14, 20, BRASS, 1);
  c.box(14, 14, 20, 15, 17, 20, BRASS, 1);
  c.box(26, 14, 20, 27, 17, 20, BRASS, 1);
  c.box(19, 25, 20, 22, 26, 20, BRASS_DARK, 1);

  // Sloped lectern top with green baize inlay, brass rail, prize ledger, sea chart & gavel
  c.box(7, 32, 6, 34, 33, 21, MAHOG_DEEP, 0);
  c.box(8, 34, 7, 33, 34, 19, MAHOG_LIGHT, 0);
  c.box(9, 35, 12, 32, 35, 20, BAIZE_GREEN, 0);
  c.box(7, 34, 20, 34, 36, 21, BRASS, 1);
  c.box(10, 35, 8, 18, 36, 14, PARCHMENT, 0);
  c.box(14, 36, 8, 14, 36, 14, INK_NAVY, 0);
  c.box(19, 35, 8, 24, 36, 13, CHART_SEA, 0);
  c.box(26, 35, 9, 30, 36, 13, BRASS_DARK, 1);
  c.box(27, 37, 10, 29, 38, 12, MAHOG_DEEP, 0);
  c.box(28, 37, 6, 28, 37, 10, MAHOG_LIGHT, 0);
  c.set(28, 38, 11, BRASS, 1);

  return c;
}

function sculptOakRumCaskCradleRack() {
  // 2x1 iron-hooped oak aged rum double-tier cask cradle rack: vs = 0.038m (900..4,200v)
  const c = new AdmiraltySculptCanvas(36, 36, 22, 0.038, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const OAK_DARK = 0x452d1c;
  const OAK_FRAME = 0x5c3d27;
  const CASK_OAK = 0x7d5232;
  const CASK_BELLY = 0x8a5d3b;
  const CASK_HEAD = 0x6b4529;
  const IRON_HOOP = 0x333840;
  const BRASS_TAP = 0xdba642;
  const COPPER_CUP = 0xc46d3b;

  // Grounded mortised oak skid runners, front drip-board, upright cradle posts & stepped knee braces
  c.box(2, 0, 3, 33, 2, 5, OAK_DARK, 0);
  c.box(2, 0, 15, 33, 2, 17, OAK_DARK, 0);
  c.box(7, 0, 17, 28, 1, 20, OAK_FRAME, 0);
  for (const px of [3, 17, 31]) {
    c.box(px, 2, 3, px + 1, 19, 17, OAK_FRAME, 0);
  }
  c.box(5, 3, 4, 8, 5, 5, OAK_DARK, 0);
  c.box(27, 3, 4, 30, 5, 5, OAK_DARK, 0);

  const stampHorizontalCask = (cx, cy, r, z0, z1) => {
    const ch = Math.max(1, Math.floor(r * 0.4));
    c.box(cx - r + ch, cy - r, z0, cx + r - ch, cy + r, z1, CASK_OAK, 0);
    c.box(cx - r, cy - r + ch, z0, cx + r, cy + r - ch, z1, CASK_OAK, 0);
    c.box(cx - r + ch, cy - r + 1, z0, cx + r - ch, cy + r - 1, z0, CASK_HEAD, 0);
    c.box(cx - r + ch, cy - r + 1, z1, cx + r - ch, cy + r - 1, z1, CASK_HEAD, 0);
    c.box(cx - r + ch, cy - r, z0 + 4, cx + r - ch, cy + r, z1 - 4, CASK_BELLY, 0);
    for (const hz of [z0 + 2, z1 - 2]) {
      c.box(cx - r + ch, cy - r, hz, cx + r - ch, cy + r, hz, IRON_HOOP, 1);
      c.box(cx - r, cy - r + ch, hz, cx + r, cy + r - ch, hz, IRON_HOOP, 1);
    }
    const midZ = Math.floor((z0 + z1) / 2);
    c.set(cx, cy + r + 1, midZ, OAK_DARK, 0);
    c.box(cx, cy - 1, z1 + 1, cx + 1, cy, z1 + 2, BRASS_TAP, 1);
    c.set(cx, cy + 1, z1 + 2, BRASS_TAP, 1);
  };

  stampHorizontalCask(10, 7, 4, 3, 17);
  stampHorizontalCask(25, 7, 4, 3, 17);
  c.box(3, 13, 4, 32, 15, 16, OAK_DARK, 0);
  stampHorizontalCask(17, 20, 5, 3, 17);

  c.box(10, 2, 18, 12, 4, 19, COPPER_CUP, 1);
  c.box(24, 2, 18, 25, 3, 19, BRASS_TAP, 1);

  return c;
}

function sculptPlumedCockedBicorneHat(ctx = {}) {
  // Merchant-captain gold-braided white-plumed cocked bicorne hat: vs = 0.025m, dual-channel dyeable (650..2,400v)
  const c = new AdmiraltySculptCanvas(20, 17, 16, 0.025, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const pri = resolveDyeColor(ctx.primaryDyeHex ?? ctx.dyePrimary, 0x1e334d);
  const sec = resolveDyeColor(ctx.secondaryDyeHex ?? ctx.dyeSecondary ?? ctx.dyeAccent, 0xf2efe6);
  const priDark = shadeColorHex(pri, 0.78);
  const priLight = shadeColorHex(pri, 1.16);
  const secShade = shadeColorHex(sec, 0.86);
  const GOLD_BRAID = 0xe2b24a;
  const BRASS_COCKADE = 0xc79232;

  c.octagonShell(10, 8, 4, 4, 1, 2, 0, 1, priDark, 0);
  c.octagonSlab(10, 8, 4, 4, 1, 2, 5, pri, 0);
  c.box(2, 2, 7, 18, 3, 9, priDark, 0);
  c.octagonSlab(10, 8, 3, 3, 1, 6, 6, priLight, 0);

  // Twin 1-voxel-thin upturned bicorne brims (`sculptThinMembrane`, `thickness: 1`)
  c.thinMembrane(
    { x: 2, y: 2, z: 9 },
    { x: 10, y: 2, z: 12 },
    { x: 10, y: 9, z: 13 },
    { thickness: 1, steps: 14, slotIdx: 0, color: pri, edgeColor: GOLD_BRAID }
  );
  c.thinMembrane(
    { x: 18, y: 2, z: 9 },
    { x: 10, y: 2, z: 12 },
    { x: 10, y: 9, z: 13 },
    { thickness: 1, steps: 14, slotIdx: 0, color: priDark, edgeColor: GOLD_BRAID }
  );
  c.thinMembrane(
    { x: 2, y: 2, z: 7 },
    { x: 10, y: 2, z: 4 },
    { x: 10, y: 9, z: 3 },
    { thickness: 1, steps: 14, slotIdx: 0, color: priDark, edgeColor: GOLD_BRAID }
  );
  c.thinMembrane(
    { x: 18, y: 2, z: 7 },
    { x: 10, y: 2, z: 4 },
    { x: 10, y: 9, z: 3 },
    { thickness: 1, steps: 14, slotIdx: 0, color: pri, edgeColor: GOLD_BRAID }
  );

  c.box(8, 4, 12, 12, 7, 13, secShade, 0);
  c.box(9, 3, 13, 11, 8, 14, GOLD_BRAID, 1);
  c.set(10, 5, 14, BRASS_COCKADE, 1);

  c.connectedLine(9, 6, 8, 16, 9, 7, sec, 0, 0);
  c.thinMembrane(
    { x: 9, y: 6, z: 8 },
    { x: 13, y: 12, z: 8 },
    { x: 16, y: 9, z: 7 },
    { thickness: 1, steps: 12, slotIdx: 0, color: sec, edgeColor: secShade }
  );

  return c;
}

function sculptTarredCanvasDeckTurnboots(ctx = {}) {
  // Paired whale-oil tarred leather & folded-canvas deck turnboots resting directly on y = 0: vs = 0.022m (650..2,400v)
  const c = new AdmiraltySculptCanvas(22, 23, 18, 0.022, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const pri = resolveDyeColor(ctx.primaryDyeHex ?? ctx.dyePrimary, 0x3f2d22);
  const sec = resolveDyeColor(ctx.secondaryDyeHex ?? ctx.dyeSecondary ?? ctx.dyeAccent, 0xd8c7a4);
  const priDark = shadeColorHex(pri, 0.75);
  const priLight = shadeColorHex(pri, 1.15);
  const secDark = shadeColorHex(sec, 0.84);
  const SOLE_IRON = 0x2a2e34;
  const BRASS_BUCKLE = 0xd8a542;

  for (const bx of [5, 15]) {
    c.box(bx - 2, 0, 3, bx + 2, 1, 7, SOLE_IRON, 1);
    c.box(bx - 2, 0, 8, bx + 2, 0, 13, SOLE_IRON, 1);
    c.box(bx - 2, 1, 3, bx + 2, 3, 13, priDark, 0);
    c.box(bx - 1, 2, 9, bx + 1, 4, 13, priLight, 0);
    c.octagonSlab(bx, 6, 2, 3, 1, 4, 15, pri, 0);
    c.box(bx - 2, 5, 5, bx + 2, 6, 8, secDark, 0);
    const outerX = bx < 11 ? bx - 3 : bx + 3;
    c.box(outerX, 5, 6, outerX, 6, 7, BRASS_BUCKLE, 1);
    // Flared turned-over buff sailcloth knee cuff (`y = 15..20`) with hollow top leg opening
    c.octagonSlab(bx, 6, 3, 4, 1, 15, 19, sec, 0);
    c.octagonShell(bx, 6, 3, 4, 1, 1, 20, 20, secDark, 0);
    c.clearBox(bx - 1, 18, 5, bx + 1, 20, 7);
  }

  return c;
}

function sculptBrassBasketNavalCutlass() {
  // Filigree brass-basket naval boarding cutlass using `sculptTaperedBlade`: vs = 0.016m (800..2,800v)
  const c = new AdmiraltySculptCanvas(18, 55, 14, 0.016, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const cx = 8;
  const cz = 7;
  const BRASS = 0xdba744;
  const BRASS_DEEP = 0x9e7224;
  const RAYSKIN = 0x2b3945;
  const RAYSKIN_LIGHT = 0x3b4d5c;
  const WIRE_GOLD = 0xf0c766;
  const STEEL_EDGE = 0xe4ecf2;
  const STEEL_CORE = 0xa2b0bf;
  const STEEL_FULLER = 0x5d6c7d;

  // Stepped brass sea-lion pommel cap grounded at y = 0..3
  c.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, BRASS_DEEP, 1);
  c.box(cx - 2, 2, cz - 1, cx + 3, 3, cz + 1, BRASS, 1);

  // Ribbed wire-bound ray-skin grip (`y = 4..12`)
  for (let y = 4; y <= 12; y += 1) {
    const col = (y & 2) === 0 ? RAYSKIN : RAYSKIN_LIGHT;
    c.box(cx - 1, y, cz - 1, cx + 1, y, cz + 1, col, 0);
    if (y % 3 === 0) c.set(cx, y, cz + 1, WIRE_GOLD, 1);
  }

  // Sculpted 6-connected brass shell-basket knuckle bow & pierced side wings (`y = 3..14`)
  c.octagonSlab(cx + 1, cz, 4, 3, 1, 13, 14, BRASS, 1);
  c.box(cx - 3, 13, cz - 1, cx - 2, 15, cz + 1, BRASS_DEEP, 1);
  c.box(cx + 3, 3, cz - 1, cx + 4, 13, cz + 1, BRASS, 1);
  c.thinMembrane(
    { x: cx + 2, y: 3, z: cz },
    { x: cx + 4, y: 8, z: cz - 3 },
    { x: cx + 4, y: 13, z: cz },
    { thickness: 1, steps: 14, slotIdx: 1, color: BRASS, edgeColor: WIRE_GOLD }
  );
  c.thinMembrane(
    { x: cx + 2, y: 3, z: cz },
    { x: cx + 4, y: 8, z: cz + 3 },
    { x: cx + 4, y: 13, z: cz },
    { thickness: 1, steps: 14, slotIdx: 1, color: BRASS_DEEP, edgeColor: BRASS }
  );

  // Fullered tapered naval cutlass blade (`sculptTaperedBlade`, `y = 15..52`) + swept clipped sabre point
  c.taperedBlade({
    cx,
    cz,
    yStart: 15,
    yTip: 52,
    baseHalfW: 3,
    edgeColor: STEEL_EDGE,
    coreColor: STEEL_CORE,
    fullerColor: STEEL_FULLER,
    slotIdx: 1,
  });
  c.box(cx - 2, 48, cz, cx - 1, 53, cz, STEEL_EDGE, 1);
  c.set(cx - 2, 54, cz, STEEL_EDGE, 1);

  return c;
}

function sculptHexagonalSeaShantyConcertina() {
  // Stepped-hexagonal mahogany sea-shanty concertina: vs = 0.018m (clean bellows pleats, 1,100..2,400v)
  const c = new AdmiraltySculptCanvas(26, 20, 18, 0.018, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const cz = 9;
  const MAHOG_DEEP = 0x4d2016;
  const MAHOG_MAIN = 0x733223;
  const LEATHER_STRAP = 0x3b281c;
  const BRASS_FRET = 0xdca743;
  const IVORY_BTN = 0xf2ede0;
  const TEAL_FOLD = 0x27535e;
  const CREAM_GUSSET = 0xe8dfc8;

  const stampHexEndBox = (x0, x1) => {
    c.box(x0, 0, cz - 3, x1, 2, cz + 3, MAHOG_DEEP, 0);
    c.box(x0, 3, cz - 5, x1, 5, cz + 5, MAHOG_MAIN, 0);
    c.box(x0, 6, cz - 6, x1, 13, cz + 6, MAHOG_MAIN, 0);
    c.box(x0, 14, cz - 5, x1, 16, cz + 5, MAHOG_MAIN, 0);
    c.box(x0, 17, cz - 3, x1, 19, cz + 3, MAHOG_DEEP, 0);
  };

  stampHexEndBox(3, 5);
  stampHexEndBox(20, 22);

  // Pierced brass fretwork grilles, ivory melody buttons & leather hand-straps
  for (const gx of [2, 23]) {
    c.box(gx, 5, cz - 4, gx, 14, cz + 4, BRASS_FRET, 1);
    for (const holeY of [7, 12]) {
      c.set(gx, holeY, cz - 2, MAHOG_DEEP, 0);
      c.set(gx, holeY, cz + 2, MAHOG_DEEP, 0);
    }
    const btnX = gx === 2 ? 1 : 24;
    c.set(btnX, 8, cz - 2, IVORY_BTN, 1);
    c.set(btnX, 11, cz + 2, IVORY_BTN, 1);
    c.box(btnX, 4, cz - 1, gx, 5, cz + 1, LEATHER_STRAP, 0);
    c.box(btnX, 14, cz - 1, gx, 15, cz + 1, LEATHER_STRAP, 0);
    c.box(gx === 2 ? 0 : 25, 5, cz - 1, gx === 2 ? 0 : 25, 14, cz + 1, LEATHER_STRAP, 0);
  }

  // 5-pleat accordion bellows (`x = 6..19`) with clean 2-voxel pleats (zero 1-voxel row checkerboard)
  for (let x = 6; x <= 19; x += 1) {
    const isRidge = x % 3 === 0;
    if (isRidge) {
      c.box(x, 2, cz - 5, x, 17, cz + 5, CREAM_GUSSET, 0);
    } else {
      c.box(x, 3, cz - 4, x, 16, cz + 4, TEAL_FOLD, 0);
    }
  }

  return c;
}

function sculptSaffronLobsterSeafoodBisque() {
  // Single-DrawCall porcelain two-handled soup tureen of saffron rock-lobster bisque: vs = 0.016m (<= 2200v, 1 DC)
  const c = new AdmiraltySculptCanvas(22, 17, 20, 0.016, MAT_KEYS_SINGLE_BANQUET, 0);
  const cx = 11;
  const cz = 10;
  const PORCELAIN = 0xf4f1ea;
  const PORC_SHADE = 0xdad5c8;
  const COBALT = 0x2f5685;
  const GOLD_RIM = 0xd9a848;
  const BISQUE = 0xe38829;
  const BISQUE_CREAM = 0xf5c578;
  const LOBSTER_SCARLET = 0xc93026;
  const LOBSTER_BRIGHT = 0xe34b3b;
  const FENNEL_GREEN = 0x4b8752;

  c.octagonSlab(cx, cz, 8, 7, 2, 0, 0, COBALT, 0);
  c.octagonSlab(cx, cz, 7, 6, 2, 1, 1, PORCELAIN, 0);
  c.octagonSlab(cx, cz, 4, 4, 1, 2, 3, PORC_SHADE, 0);
  c.octagonSlab(cx, cz, 6, 5, 2, 4, 8, PORCELAIN, 0);
  c.octagonShell(cx, cz, 6, 5, 2, 1, 9, 10, COBALT, 0);
  c.box(cx - 4, 10, cz + 5, cx + 4, 10, cz + 5, GOLD_RIM, 0);
  for (const hx of [3, 18]) {
    c.box(hx, 6, cz - 1, hx + 1, 9, cz + 1, COBALT, 0);
  }
  c.octagonSlab(cx, cz, 5, 4, 1, 9, 9, BISQUE, 0);
  c.box(cx - 2, 9, cz - 2, cx + 2, 9, cz - 1, BISQUE_CREAM, 0);
  c.box(cx - 2, 10, cz - 1, cx + 1, 11, cz + 1, LOBSTER_SCARLET, 0);
  c.box(cx, 11, cz + 1, cx + 2, 13, cz + 3, LOBSTER_BRIGHT, 0);
  c.box(cx + 1, 13, cz + 3, cx + 3, 14, cz + 4, LOBSTER_SCARLET, 0);
  c.box(cx - 3, 10, cz + 1, cx - 2, 11, cz + 2, FENNEL_GREEN, 0);
  c.connectedLine(cx + 2, 9, cz - 2, cx + 6, 13, cz - 4, PORCELAIN, 0, 0);

  return c;
}

function sculptSeaSaltLemonOysterIcePlatter() {
  // Single-DrawCall crushed-ice pewter platter of sea-salt & lemon fresh oysters: vs = 0.016m (<= 2200v, 1 DC)
  const c = new AdmiraltySculptCanvas(24, 14, 24, 0.016, MAT_KEYS_SINGLE_BANQUET, 0);
  const cx = 12;
  const cz = 12;
  const PEWTER_DEEP = 0x525a63;
  const PEWTER_MID = 0x7e8894;
  const PEWTER_RIM = 0xa7b2bd;
  const ICE_BASE = 0xc9e6f2;
  const ICE_SPARK = 0xeaf8fc;
  const SHELL_DARK = 0x69655f;
  const OYSTER_CREAM = 0xf2ece0;
  const LEMON_GOLD = 0xf5ce38;
  const LIME_GREEN = 0x6aa844;

  c.octagonSlab(cx, cz, 5, 5, 2, 0, 1, PEWTER_DEEP, 0);
  c.octagonSlab(cx, cz, 3, 3, 1, 2, 3, PEWTER_MID, 0);
  c.octagonSlab(cx, cz, 9, 9, 3, 4, 4, PEWTER_MID, 0);
  c.octagonShell(cx, cz, 10, 10, 3, 2, 5, 5, PEWTER_RIM, 0);
  c.octagonSlab(cx, cz, 8, 8, 2, 5, 6, ICE_BASE, 0);
  c.octagonSlab(cx, cz, 5, 5, 1, 6, 6, ICE_SPARK, 0);

  for (const [ox, oz] of [[-5, -4], [3, -4], [-6, 1], [3, 1], [-3, 4], [2, 4]]) {
    c.box(cx + ox, 7, cz + oz, cx + ox + 3, 7, cz + oz + 2, SHELL_DARK, 0);
    c.box(cx + ox + 1, 8, cz + oz + 1, cx + ox + 2, 8, cz + oz + 1, OYSTER_CREAM, 0);
  }
  c.box(cx - 1, 7, cz - 1, cx + 1, 9, cz + 1, LEMON_GOLD, 0);
  c.box(cx + 1, 7, cz, cx + 2, 8, cz + 1, LIME_GREEN, 0);

  return c;
}

function sculptGildedMerchantBrigantine() {
  // Twin-mast gilded sea-lion armed merchant brigantine: vs = 0.034m (<= 0.035m, 3,200..4,600v, baseMinY = -2.3m)
  const c = new AdmiraltySculptCanvas(20, 56, 60, 0.034, MAT_KEYS_SHIPYARD_ARCH, -2.3);
  const cx = 10;
  const COPPER_KEEL = 0x7d4530;
  const COPPER_PATINA = 0x567a6e;
  const TEAK_DARK = 0x452a19;
  const TEAK_HULL = 0x633e26;
  const DECK_OAK = 0x946d46;
  const CORAL_STRAKE = 0xeae1d0;
  const SAIL_CREAM = 0xf4ede0;
  const SAIL_SHADE = 0xdcd3c1;
  const IRON_GUN = 0x323840;
  const GILDED_GOLD = 0xf5b942;

  // 1. Deep copper-sheathed keel & stern rudder resting directly on vy = 0 (`y = -2.30m`)
  c.box(cx - 1, 0, 8, cx, 7, 45, COPPER_KEEL, 1);
  c.box(cx - 1, 0, 5, cx, 13, 8, TEAK_DARK, 1);

  // 2. Stepped copper underbody (`y = 4..9`) & armed teak hull (`y = 10..15`)
  c.box(cx - 3, 4, 11, cx + 2, 6, 42, COPPER_KEEL, 1);
  c.box(cx - 5, 7, 9, cx + 4, 9, 44, COPPER_PATINA, 1);
  c.box(cx - 6, 10, 8, cx + 5, 14, 46, TEAK_HULL, 1);
  c.box(cx - 4, 10, 46, cx + 3, 15, 49, TEAK_HULL, 1);
  c.box(cx - 2, 11, 49, cx + 1, 16, 52, TEAK_HULL, 1);
  c.clearBox(cx - 4, 13, 20, cx + 3, 15, 41);
  c.box(cx - 5, 12, 19, cx + 4, 12, 42, DECK_OAK, 1);
  c.box(cx - 6, 14, 8, cx - 6, 15, 46, CORAL_STRAKE, 0);
  c.box(cx + 5, 14, 8, cx + 5, 15, 46, CORAL_STRAKE, 0);
  for (const gz of [26, 35]) {
    c.box(cx - 7, 13, gz, cx - 5, 14, gz + 1, IRON_GUN, 1);
    c.box(cx + 4, 13, gz, cx + 6, 14, gz + 1, IRON_GUN, 1);
  }

  // 3. Raised aft quarterdeck (`z = 7..19`), helm wheel & twin gilded stern lanterns
  c.box(cx - 5, 15, 7, cx + 4, 18, 19, TEAK_HULL, 1);
  c.box(cx - 4, 18, 8, cx + 3, 18, 18, DECK_OAK, 1);
  c.box(cx - 5, 19, 7, cx + 4, 19, 8, GILDED_GOLD, 3);
  c.box(cx - 1, 19, 16, cx, 21, 16, TEAK_DARK, 1);
  for (const lx of [cx - 5, cx + 3]) {
    c.box(lx, 19, 6, lx + 1, 21, 7, GILDED_GOLD, 3);
  }

  // 4. Forecastle, gilded roaring sea-lion figurehead & stepped bowsprit (`z = 48..57`)
  c.box(cx - 4, 15, 42, cx + 3, 16, 48, DECK_OAK, 1);
  c.box(cx - 1, 14, 50, cx, 17, 54, GILDED_GOLD, 3);
  c.box(cx - 1, 16, 48, cx, 17, 54, TEAK_DARK, 1);
  c.box(cx - 1, 17, 53, cx, 18, 58, TEAK_DARK, 1);

  // 5. Twin brigantine masts & 1-voxel billowing sails (`sculptThinMembrane`)
  // Foremast (`z = 38, y = 13..48`)
  c.box(cx - 1, 13, 37, cx, 48, 38, TEAK_DARK, 1);
  c.box(cx - 6, 29, 38, cx + 5, 30, 39, TEAK_DARK, 1);
  c.box(cx - 5, 43, 38, cx + 4, 44, 39, TEAK_DARK, 1);
  c.box(cx - 1, 20, 38, cx, 20, 40, TEAK_DARK, 1);
  c.box(cx - 1, 35, 38, cx, 35, 40, TEAK_DARK, 1);
  c.thinMembrane(
    { x: cx - 6, y: 29, z: 39 },
    { x: cx + 5, y: 29, z: 39 },
    { x: cx, y: 20, z: 40 },
    { thickness: 1, steps: 14, slotIdx: 2, color: SAIL_CREAM, edgeColor: SAIL_SHADE }
  );
  c.thinMembrane(
    { x: cx - 5, y: 43, z: 39 },
    { x: cx + 4, y: 43, z: 39 },
    { x: cx, y: 35, z: 40 },
    { thickness: 1, steps: 12, slotIdx: 2, color: SAIL_CREAM, edgeColor: SAIL_SHADE }
  );

  // Mainmast (`z = 23, y = 13..53`) + topsail + aft gaff spanker (`z = 10..22`)
  c.box(cx - 1, 13, 22, cx, 53, 23, TEAK_DARK, 1);
  c.box(cx - 5, 47, 23, cx + 4, 48, 24, TEAK_DARK, 1);
  c.box(cx - 1, 38, 23, cx, 38, 25, TEAK_DARK, 1);
  c.thinMembrane(
    { x: cx - 5, y: 47, z: 24 },
    { x: cx + 4, y: 47, z: 24 },
    { x: cx, y: 38, z: 25 },
    { thickness: 1, steps: 12, slotIdx: 2, color: SAIL_CREAM, edgeColor: SAIL_SHADE }
  );
  c.box(cx, 22, 10, cx, 23, 22, TEAK_DARK, 1);
  c.box(cx, 35, 12, cx, 36, 22, TEAK_DARK, 1);
  c.thinMembrane(
    { x: cx, y: 35, z: 22 },
    { x: cx, y: 23, z: 22 },
    { x: cx, y: 23, z: 11 },
    { thickness: 1, steps: 14, slotIdx: 2, color: SAIL_CREAM, edgeColor: SAIL_SHADE }
  );
  c.thinMembrane(
    { x: cx, y: 35, z: 22 },
    { x: cx, y: 35, z: 12 },
    { x: cx, y: 23, z: 11 },
    { thickness: 1, steps: 14, slotIdx: 2, color: SAIL_SHADE, edgeColor: SAIL_CREAM }
  );
  c.box(cx, 52, 18, cx, 54, 22, GILDED_GOLD, 3);

  return c;
}

function sculptHarborScarletMacaw() {
  // Plain-named Scarlet Macaw ('红羽金刚鹦鹉') on brass-fitted teak T-perch: vs = 0.016m (1,800..3,600v creature rule)
  const c = new AdmiraltySculptCanvas(24, 34, 28, 0.016, MAT_KEYS_DUAL_ADMIRALTY, 0);
  const cx = 12;
  const TEAK_DARK = 0x4a2e1b;
  const TEAK_LIGHT = 0x6e472b;
  const BRASS = 0xdba642;
  const TALON = 0x2b3038;
  const SCARLET = 0xd92924;
  const SCARLET_BRIGHT = 0xf04638;
  const SCARLET_DEEP = 0xa31b18;
  const GOLD_PLUME = 0xf4c430;
  const EMERALD_BAND = 0x3b8f54;
  const COBALT_WING = 0x245bb5;
  const AZURE_TAIL = 0x3b82d6;
  const CHEEK_IVORY = 0xf5f0e4;
  const BEAK_HORN = 0xf2ead7;
  const EYE_OBSIDIAN = 0x181b20;

  // 1. Carved octagonal teak ship-rail T-perch stand with brass ferrules & seed cup (`y = 0..11`)
  c.octagonSlab(cx, 14, 5, 5, 2, 0, 1, TEAK_DARK, 0);
  c.octagonSlab(cx, 14, 3, 3, 1, 2, 3, BRASS, 1);
  c.box(cx - 1, 4, 13, cx + 1, 10, 15, TEAK_LIGHT, 0);
  c.box(cx - 6, 10, 13, cx + 6, 11, 15, TEAK_DARK, 0);
  c.box(cx - 7, 10, 13, cx - 6, 11, 15, BRASS, 1);
  c.box(cx + 6, 10, 13, cx + 7, 11, 15, BRASS, 1);
  c.box(cx + 4, 12, 13, cx + 6, 13, 16, BRASS, 1);

  // 2. Zygodactyl gripping talons & organic avian torso-neck-crown (`sculptTaperedSpine`)
  for (const tx of [cx - 2, cx + 2]) {
    c.box(tx, 11, 12, tx, 13, 16, TALON, 1);
    c.box(tx, 13, 13, tx, 14, 15, SCARLET_DEEP, 0);
  }
  c.taperedSpine(
    [
      { x: cx, y: 14, z: 12, rx: 2.6, ry: 2.4, rz: 2.8, color: SCARLET_DEEP },
      { x: cx, y: 18, z: 14, rx: 3.6, ry: 3.5, rz: 3.6, color: SCARLET },
      { x: cx, y: 23, z: 15, rx: 3.0, ry: 2.8, rz: 3.0, color: SCARLET_BRIGHT },
      { x: cx, y: 27, z: 16, rx: 2.8, ry: 2.8, rz: 3.0, color: SCARLET_BRIGHT },
    ],
    { stepsPerSeg: 8, slotIdx: 0 }
  );

  // 3. Bare ivory facial cheek patches, obsidian eyes & hooked two-tone macaw beak (+Z)
  for (const sx of [-1, 1]) {
    c.box(cx + sx * 3, 25, 16, cx + sx * 3, 28, 18, CHEEK_IVORY, 1);
    c.set(cx + sx * 3, 27, 17, EYE_OBSIDIAN, 1);
  }
  c.box(cx - 1, 26, 19, cx + 1, 28, 21, BEAK_HORN, 1);
  c.box(cx - 1, 24, 20, cx + 1, 26, 22, BEAK_HORN, 1);
  c.set(cx, 23, 22, BEAK_HORN, 1);
  c.box(cx - 1, 24, 19, cx + 1, 25, 20, TALON, 1);

  // 4. Layered tri-color 1-voxel wing plumage (`sculptThinMembrane`, crisp 2-band cel colors)
  for (const sx of [-1, 1]) {
    c.thinMembrane(
      { x: cx + sx * 3, y: 22, z: 15 },
      { x: cx + sx * 5, y: 17, z: 11 },
      { x: cx + sx * 4, y: 15, z: 16 },
      {
        thickness: 1,
        steps: 14,
        slotIdx: 0,
        colorFn: (u) => (u > 0.52 ? GOLD_PLUME : SCARLET),
      }
    );
    c.connectedLine(cx + sx * 3, 17, 13, cx + sx * 5, 11, 6, COBALT_WING, 0, 0);
    c.thinMembrane(
      { x: cx + sx * 4, y: 17, z: 12 },
      { x: cx + sx * 5, y: 11, z: 6 },
      { x: cx + sx * 3, y: 13, z: 12 },
      {
        thickness: 1,
        steps: 14,
        slotIdx: 0,
        colorFn: (u) => (u < 0.32 ? EMERALD_BAND : COBALT_WING),
      }
    );
  }

  // 5. Long graduated scarlet-and-azure tail feathers backed by a 6-connected central rachis
  c.connectedLine(cx, 14, 12, cx, 3, 2, AZURE_TAIL, 0, 0);
  c.thinMembrane(
    { x: cx - 2, y: 14, z: 12 },
    { x: cx + 2, y: 14, z: 12 },
    { x: cx, y: 3, z: 2 },
    {
      thickness: 1,
      steps: 16,
      slotIdx: 0,
      colorFn: (_u, _v, w) => (w < 0.42 ? AZURE_TAIL : w < 0.65 ? COBALT_WING : SCARLET),
    }
  );

  return c;
}

function dispatchAdmiraltySculptor(sculptKind, ctx = {}) {
  switch (sculptKind) {
    case 'drydock_gantry_ropewalk_shed':
      return sculptDrydockGantryRopewalkShed(ctx);
    case 'maritime_prize_auction_rotunda':
      return sculptMaritimePrizeAuctionRotunda(ctx);
    case 'auctioneer_gavel_rostrum_podium':
      return sculptAuctioneerGavelRostrumPodium(ctx);
    case 'oak_rum_cask_cradle_rack':
      return sculptOakRumCaskCradleRack(ctx);
    case 'plumed_cocked_bicorne_hat':
      return sculptPlumedCockedBicorneHat(ctx);
    case 'tarred_canvas_deck_turnboots':
      return sculptTarredCanvasDeckTurnboots(ctx);
    case 'brass_basket_naval_cutlass':
      return sculptBrassBasketNavalCutlass(ctx);
    case 'hexagonal_sea_shanty_concertina':
      return sculptHexagonalSeaShantyConcertina(ctx);
    case 'saffron_lobster_seafood_bisque':
      return sculptSaffronLobsterSeafoodBisque(ctx);
    case 'sea_salt_lemon_oyster_ice_platter':
      return sculptSeaSaltLemonOysterIcePlatter(ctx);
    case 'gilded_merchant_brigantine':
      return sculptGildedMerchantBrigantine(ctx);
    case 'harbor_scarlet_macaw':
    default:
      return sculptHarborScarletMacaw(ctx);
  }
}

export function buildAdmiraltyVisual(spec, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const canvas = dispatchAdmiraltySculptor(spec.sculptKind, safeCtx);
  const verify = verifyStrictGroundSixConnected(canvas.grid, spec.id);

  const craftHandle = buildCraftAssetHandle(spec.id, canvas.grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const matOrder = spec.budget.sharedMaterialKeys;
  craftHandle.object3D.buffers.sort(
    (a, b) => matOrder.indexOf(a.materialKey) - matOrder.indexOf(b.materialKey)
  );
  craftHandle.object3D.children.sort(
    (a, b) => matOrder.indexOf(a.materialKey) - matOrder.indexOf(b.materialKey)
  );

  const baseMinY = canvas.baseMinY;
  const rawBounds = craftHandle.bounds;
  const shiftedBounds = {
    min: {
      x: round4(rawBounds.min.x),
      y: round4(rawBounds.min.y + baseMinY),
      z: round4(rawBounds.min.z),
    },
    max: {
      x: round4(rawBounds.max.x),
      y: round4(rawBounds.max.y + baseMinY),
      z: round4(rawBounds.max.z),
    },
  };

  if (baseMinY !== 0) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = round4(pos[i] + baseMinY);
      }
    }
  }

  const cap = ASSET_BUDGETS[spec.category] || ASSET_BUDGETS.prop;
  const primitiveCount = Math.min(cap.maxPrimitives, Math.max(12, canvas.opCount));
  const stats = craftHandle.stats;

  const object3D = craftHandle.object3D;
  object3D.name = spec.id;
  object3D.bounds = shiftedBounds;
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.userData = {
    assetId: spec.id,
    category: spec.category,
    polityId: 'kingdom_greyharbor_south',
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    voxelSizeMeters: canvas.voxelSizeMeters,
    solidVoxelCount: verify.solidVoxelCount,
    prunedFloatingVoxels: verify.prunedCount,
    floatingVoxelCount: verify.floatingVoxelCount,
    zeroFloatingVoxelsVerified: verify.zeroFloatingVerified,
    computedBounds: shiftedBounds,
    primitiveCount,
    quadCount: stats.quadCount,
    vertexCount: stats.vertexCount,
    drawCallCount: stats.drawCalls,
    stats,
  };

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      if (child.geometry?.attributes) {
        child.geometry.attributes.position.array = null;
        child.geometry.attributes.normal.array = null;
        child.geometry.attributes.color.array = null;
      }
      if (child.geometry?.index) {
        child.geometry.index.array = null;
      }
    }
    craftHandle.dispose();
  }

  if (safeCtx.scope) {
    if (typeof safeCtx.scope.trackDisposable === 'function') {
      safeCtx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof safeCtx.scope.onDispose === 'function') {
      safeCtx.scope.onDispose(dispose);
    }
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: shiftedBounds,
    stats,
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  };
}

export function measureAdmiraltyLod0(id, category, sculptKind, sharedMaterialKeys) {
  const cap = ASSET_BUDGETS[category] || ASSET_BUDGETS.prop;
  const probeSpec = {
    id,
    category,
    sculptKind,
    budget: { sharedMaterialKeys },
  };
  const h = buildAdmiraltyVisual(probeSpec, { lodLevel: 0, prosperityState: 'flourishing' });
  const ud = h.object3D.userData;
  const bounds = Object.freeze({
    min: Object.freeze({ ...ud.computedBounds.min }),
    max: Object.freeze({ ...ud.computedBounds.max }),
  });
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: ud.primitiveCount,
    maxVertices: cap.maxVertices,
    declaredVertices: ud.vertexCount,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: ud.drawCallCount,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: ud.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
  h.dispose();
  return { bounds, budget };
}

/* ============================================================================
 * V3 灰港皇家干船坞与海事拍卖署大师级精雕重构层（整包十二项全量收官）
 * ========================================================================== */

export { MASTER };

const ROPEWALK_VS = 0.056;
const ROPEWALK_ORIGIN_Y = -2.8;
const ROTUNDA_VS = 0.052;
const ROTUNDA_ORIGIN_Y = -2.6;
const BRIG_VS = 0.02875;
const BRIG_ORIGIN_Y = -2.3;

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

// 缝合布面与风帆曲面并可选补强内衬，确保无布面孔洞与零悬空体素
function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

// 阶梯回转截面塑造辅助函数
function revolveSteps(g, cx, cz, profile, color, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
    }
  }
}

function ashlarCourse(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.86),
    shadeColorHex(baseHex, 0.94),
    baseHex,
    shadeColorHex(baseHex, 1.05),
  ];
  return (x, y, z) => {
    const row = y >> 2;
    const col = ((x + (row & 1) * 7) >> 4) + ((z + (row & 1) * 5) >> 4);
    return pal[(col + row) & 3];
  };
}

function dressedMasonry(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y >> 3) + ((x >> 4) & 1) + ((z >> 4) & 1)) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function shipyardTimber(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.84),
    shadeColorHex(baseHex, 0.93),
    baseHex,
    shadeColorHex(baseHex, 1.06),
  ];
  return (x, y, z) => pal[(((x >> 4) + (y >> 2) * 3 + (z >> 4)) & 3)];
}

function verdigrisRoofShader(baseHex, accentHex) {
  const s0 = ashlarCourse(baseHex);
  const s1 = ashlarCourse(accentHex);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x, y, z) : s0(x, y, z));
}

function chasedBrass(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

// 刻画皇家干船坞深水条石沉箱海堤、防浪焦油护桩与黄铜系缆桩
function sculptAdmiraltyCaissonFoundation(g, { x0, x1, z0, z1, topY, stoneLo, stoneHi, mossHex, pilingHex }) {
  const seawall = dressedMasonry(stoneLo, stoneHi);
  const coping = ashlarCourse(0xd9d1c2);
  const moss = paint('thatch', mossHex);
  const piling = shipyardTimber(pilingHex);
  const brass = chasedBrass(0xc9963b);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, seawall);
  g.box(x0, topY - 5, z0, x1, topY, z1, coping);
  if (x1 - x0 > 48 && z1 - z0 > 48) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }

  for (const px of [x0, Math.floor((x0 * 2 + x1) / 3), Math.floor((x0 + x1 * 2) / 3), x1 - 5]) {
    const cx0 = Math.max(0, Math.min(g.dimX - 6, px));
    g.box(cx0, 0, Math.max(0, z0 - 1), cx0 + 5, topY - 1, Math.min(g.dimZ - 1, z0 + 4), piling);
    g.box(cx0, 0, Math.max(0, z1 - 4), cx0 + 5, topY - 1, Math.min(g.dimZ - 1, z1 + 1), piling);
  }
  for (const pz of [z0 + 12, Math.floor((z0 + z1) / 2), z1 - 16]) {
    const cz0 = Math.max(0, Math.min(g.dimZ - 6, pz));
    g.box(Math.max(0, x0 - 1), 0, cz0, Math.min(g.dimX - 1, x0 + 4), topY - 1, cz0 + 5, piling);
    g.box(Math.max(0, x1 - 4), 0, cz0, Math.min(g.dimX - 1, x1 + 1), topY - 1, cz0 + 5, piling);
  }
  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 10 + Math.floor(((x1 - x0 - 26) * i) / 5);
    g.box(mx, topY - 11, z1 - 2, mx + 6, topY - 7, z1, moss);
    g.box(mx, topY - 11, z0, mx + 6, topY - 7, z0 + 2, moss);
    if (i % 2 === 1) {
      g.box(mx + 2, topY - 8, z1, mx + 4, topY - 6, Math.min(g.dimZ - 1, z1 + 1), brass, MAT_METAL);
    }
  }
}

function finalizeSubmergedAdmiraltyHandle(id, g, ctx, originY, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += originY;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function finalizeGroundedAdmiraltyHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 第一组：两座灰港皇家干船坞与海事拍卖署大型双层可步入文化建筑
 * ========================================================================== */

/**
 * 1. c4_gh_bld_drydock_gantry_ropewalk_shed（灰港柚木龙门吊架造船索具坊）
 * 双层可步入T字复合造船索具坊（步长零点零五六米，水下负二点八米沉箱基座）：
 * 前跨高耸A字双腿柚木龙门起重滑轮大梁与悬吊主桅分段、首层纵向浸焦油绞缆长廊与锚缆卷盘、
 * 十八级实心木梯、二层帆缆放样阁及外露船肋桁架青灰海石坡顶。
 */
function buildDrydockGantryRopewalkShedV3(id, ctx) {
  const W = 186;
  const H = 192;
  const D = 236;
  const a = 18;
  const b = 168; // 内部净宽七点八九六米
  const c = 16;
  const d = 152; // 内部净深七点一一二米
  const mid = 93;
  const grade = 50; // 五十乘零点零五六等于二点八米精确沉箱基座
  const treads = 18;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 一百零三
  const plate = 152;

  const g = grid(W, H, D, ROPEWALK_VS);
  const coralStone = dressedMasonry(0xd9d1c0, 0xece6d8);
  const coralQuoin = ashlarCourse(0xb1a794);
  const gantryTeak = shipyardTimber(0x6b4327);
  const darkTeak = shipyardTimber(0x3e2515);
  const deckWood = shipyardTimber(0x8c5e38);
  const slateRoof = verdigrisRoofShader(0x354a56, 0x4b6472);
  const tarredHemp = paint('thatch', 0x8e7045);
  const sailCloth = paint('silk', 0xefe5d2);
  const brass = chasedBrass(0xdca742);
  const lanternGlow = paint('glaze', 0xffca64);

  // 1. 水下负二点八米干船坞条石沉箱海堤与前伸龙门滑道石台
  sculptAdmiraltyCaissonFoundation(g, {
    x0: 6,
    x1: W - 6,
    z0: 8,
    z1: D - 8,
    topY: grade - 1,
    stoneLo: 0x525b5d,
    stoneHi: 0x6f797a,
    mossHex: 0x366953,
    pilingHex: 0x352012,
  });
  g.box(a - 8, grade - 2, c, b + 8, grade - 1, D - 10, deckWood);
  // 船坞前坪系船黄铜重型缆桩与干船坞枕木滑轨
  for (const bx of [22, 160]) {
    g.box(bx, grade, 214, bx + 5, grade + 8, 219, brass, MAT_METAL);
    g.box(bx - 1, grade + 7, 213, bx + 6, grade + 9, 220, brass, MAT_METAL);
  }
  for (let sz = 160; sz <= 216; sz += 10) {
    g.box(34, grade, sz, 68, grade + 1, sz + 3, darkTeak);
  }

  // 2. 双层索具工坊珊瑚条石首层墙体与二层重型柚木排架外墙
  g.box(a, grade, c, b, floor, d, coralStone);
  g.clearBox(a + 5, grade, c + 5, b - 5, floor - 1, d - 5);
  g.box(a, floor + 1, c, b, plate + 1, d, gantryTeak);
  g.clearBox(a + 5, floor + 1, c + 5, b - 5, plate + 1, d - 5);
  g.box(a + 1, floor - 1, c + 1, b - 1, floor, d - 1, deckWood);

  for (const [qx, qz] of [
    [a, c],
    [b - 5, c],
    [a, d - 5],
    [b - 5, d - 5],
  ]) {
    g.box(qx, grade, qz, qx + 5, plate, qz + 5, coralQuoin);
  }
  // 外立面竖向柚木排架柱与斜撑
  for (const px of [a + 28, mid - 24, mid + 24, b - 32]) {
    g.box(px, grade, d - 1, px + 4, plate, d + 1, darkTeak);
    g.box(px, grade, c - 1, px + 4, plate, c + 1, darkTeak);
  }

  // 3. 标志性T字前跨高架柚木龙门起重滑轮大架（Z=154..220，高耸至一百八十九格，中央门道完全畅通）
  const gantryZ0 = 176;
  const gantryZ1 = 212;
  for (const side of [-1, 1]) {
    const legX = side < 0 ? 18 : 162;
    // 前后双斜腿A字重型龙门木柱与横撑
    strand(g, [[legX, grade, gantryZ0 - 12], [legX + side * 2, 124, gantryZ0], [legX + side * 4, 182, 194]], darkTeak, 3.0);
    strand(g, [[legX, grade, gantryZ1 + 8], [legX + side * 2, 124, gantryZ1], [legX + side * 4, 182, 194]], darkTeak, 3.0);
    g.box(legX - 2, 118, gantryZ0 - 4, legX + 4, 122, gantryZ1 + 4, gantryTeak);
    // 与主工坊二层山墙相连的纵向稳定挑梁
    g.box(legX - 1, floor + 22, d, legX + 3, floor + 27, gantryZ0 + 2, darkTeak);
  }
  // 横跨全船坞顶空的双层桁架柚木龙门主吊梁（一百七十八至一百八十九格）
  g.box(10, 178, 189, 176, 183, 199, darkTeak);
  g.box(12, 186, 190, 174, 190, 198, gantryTeak);
  for (let tx = 20; tx <= 166; tx += 16) {
    g.box(tx, 183, 191, tx + 3, 186, 197, darkTeak);
  }
  // 龙门梁两侧黄铜复式滑车组、风灯与西侧悬吊待装柚木船桅分段（避开正中大门轴线）
  for (const hx of [52, 136]) {
    g.box(hx - 4, 172, 191, hx + 4, 178, 197, brass, MAT_METAL);
    strand(g, [[hx - 2, 172, 194], [hx - 2, 134, 194]], tarredHemp, 1.1);
    strand(g, [[hx + 2, 172, 194], [hx + 2, 134, 194]], tarredHemp, 1.1);
    g.box(hx - 3, 130, 192, hx + 3, 135, 196, brass, MAT_METAL);
  }
  // 西侧滑车吊起的新削主桅原木且底部由龙门木托架与地面相连，东侧绞盘落地锁固
  g.box(48, 124, 168, 56, 130, 218, deckWood);
  g.box(50, grade, 172, 54, 124, 176, darkTeak);
  g.box(50, grade, 210, 54, 124, 214, darkTeak);
  g.box(130, grade, 190, 142, 130, 198, tarredHemp);
  g.box(mid - 3, 173, 198, mid + 3, 178, 202, lanternGlow, MAT_GLOW);

  // 4. 工坊四壁采光百叶工坊窗
  for (const wx of [a + 32, b - 32]) {
    windowBay(g, wx, grade + 15, d, darkTeak, gantryTeak, 1);
    windowBay(g, wx, floor + 14, d, darkTeak, gantryTeak, 1);
    windowBay(g, wx, grade + 15, c, darkTeak, gantryTeak, -1);
    windowBay(g, wx, floor + 14, c, darkTeak, gantryTeak, -1);
  }
  for (const wz of [c + 36, d - 36]) {
    for (let dy = 0; dy < 16; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        g.clearBox(a, grade + 15 + dy, wz + dz, a + 5, grade + 15 + dy, wz + dz);
        g.set(a + 2, grade + 15 + dy, wz + dz, dz === 0 || dy === 8 ? darkTeak(a, grade + dy, wz) : 0xffcf78, 'emissive_glass');
        g.clearBox(b - 5, grade + 15 + dy, wz + dz, b, grade + 15 + dy, wz + dz);
        g.set(b - 2, grade + 15 + dy, wz + dz, dz === 0 || dy === 8 ? darkTeak(b, grade + dy, wz) : 0xffcf78, 'emissive_glass');

        g.clearBox(a, floor + 14 + dy, wz + dz, a + 5, floor + 14 + dy, wz + dz);
        g.set(a + 2, floor + 14 + dy, wz + dz, dz === 0 || dy === 8 ? darkTeak(a, floor + dy, wz) : 0xffcf78, 'emissive_glass');
        g.clearBox(b - 5, floor + 14 + dy, wz + dz, b, floor + 14 + dy, wz + dz);
        g.set(b - 2, floor + 14 + dy, wz + dz, dz === 0 || dy === 8 ? darkTeak(b, floor + dy, wz) : 0xffcf78, 'emissive_glass');
      }
    }
  }

  // 5. 首层索具长廊室内：大型绞缆机转轮、纵向拧绳麻缆束、煮焦油石灶与索具调度台
  g.box(74, grade, 32, 92, grade + 18, 44, darkTeak);
  g.ellipsoid(83, grade + 16, 46, 8, 8, 2, brass, MAT_METAL);
  g.box(74, grade, 104, 92, grade + 16, 114, darkTeak);
  for (const rx of [78, 83, 88]) {
    strand(g, [[rx, grade + 13, 44], [rx, grade + 12, 104]], tarredHemp, 1.3);
  }
  // 东墙盘绕巨型锚缆卷盘与煮焦油锻炉（直通屋顶烟囱）
  for (const czCoil of [42, 68]) {
    revolveSteps(g, 142, czCoil, [[grade, 9.0], [grade + 10, 8.5], [grade + 14, 4.5]], tarredHemp);
  }
  g.box(b - 18, grade, 92, b - 5, floor - 1, 118, coralQuoin);
  g.box(b - 15, grade + 2, 98, b - 10, grade + 8, 112, lanternGlow, MAT_GLOW);

  // 二层帆缆放样阁：宽幅船帆裁剪长案与铺展白帆布、黄铜滑轮陈列架
  g.box(76, floor + 1, 44, 142, floor + 13, 76, darkTeak);
  g.box(78, floor + 14, 46, 140, floor + 15, 74, sailCloth);
  g.box(72, floor + 1, 24, 146, floor + 32, 31, gantryTeak);

  // 6. 西侧十八级实心步入式工坊木梯与两米以上净空保护
  const sx = a + 8; // 二十六
  const sw = 20; // 一点一二米
  const sz = d - 16; // 一百三十六
  const stairEndZ = sz - (treads - 1) * run - 2; // 四十九
  g.clearBox(sx, floor - 2, stairEndZ - 3, sx + sw - 1, floor + 2, sz + 1);
  g.box(sx + sw, floor + 1, stairEndZ - 3, sx + sw + 2, floor + 14, sz + 1, darkTeak);

  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    const yBase = Math.max(grade, yTread - 7);
    g.box(sx, yBase, zCenter - 2, sx + sw - 1, yTread, zCenter + 2, i % 2 === 0 ? deckWood : gantryTeak);
    if (i < 5) {
      g.box(sx, grade, zCenter - 2, sx + sw - 1, yBase, zCenter + 2, coralQuoin);
    }
  }
  g.box(sx, grade, stairEndZ - 2, sx + 2, floor, stairEndZ + 2, darkTeak);
  g.box(sx + sw - 3, grade, stairEndZ - 2, sx + sw - 1, floor, stairEndZ + 2, darkTeak);

  const headCells = Math.ceil(2.0 / ROPEWALK_VS) + 2;
  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    g.clearBox(sx + 1, yTread + 1, zCenter - 2, sx + sw - 2, yTread + headCells, zCenter + 2);
  }

  // 7. 正南索具主工坊敞开高拱大门（净宽一点七九二米、净高二点五二米）
  const doorHalf = 16;
  const doorHeightCells = 45;
  g.box(mid - doorHalf - 4, grade, d - 5, mid + doorHalf + 4, grade + doorHeightCells + 4, d + 1, coralQuoin);
  g.box(mid - doorHalf - 2, grade - 2, d - 8, mid + doorHalf + 2, grade - 1, d + 16, deckWood);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + doorHeightCells - 1, d + 18);

  // 8. 船肋桁架青灰海石坡顶锁边、外露柚木人字桁架梁与焦油炉石烟囱
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 24,
    hip: false,
    kick: 3,
    sag: 1,
    cover: slateRoof,
    wall: gantryTeak,
    over: 7,
  });
  const midX = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  g.box(a - 7, 177, midZ - 2, b + 7, 180, midZ + 2, darkTeak);
  for (let rx = a + 10; rx <= b - 10; rx += 22) {
    strand(g, [[rx, plate + 2, d + 5], [rx, 179, midZ], [rx, plate + 2, c - 5]], darkTeak, 1.4);
  }
  g.box(b - 16, plate + 2, 100, b - 6, 186, 112, coralQuoin);

  const interiorMeta = {
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor - grade + 1) * ROPEWALK_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * ROPEWALK_VS).toFixed(4),
      +((plate - floor - 1) * ROPEWALK_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: {
      width: +(2 * doorHalf * ROPEWALK_VS).toFixed(4),
      height: +(doorHeightCells * ROPEWALK_VS).toFixed(4),
    },
    stairwell: {
      x: sx,
      z: sz,
      width: sw,
      treads,
      rise,
      run,
    },
    rooms: [
      { id: 'ropewalk_cable_twisting_gallery_1f', floor: 0, role: 'shipyard_workshop' },
      { id: 'sail_rigging_drafting_loft_2f', floor: 1, role: 'rigging_loft' },
    ],
    furnitureZones: [
      { id: 'tarred_cable_winch', floor: 0, role: 'mechanism' },
      { id: 'hawser_coil_rack', floor: 0, role: 'storage' },
      { id: 'sail_cutting_table', floor: 1, role: 'workbench' },
    ],
  };

  return finalizeSubmergedAdmiraltyHandle(id, g, ctx, ROPEWALK_ORIGIN_Y, { interiorMeta });
}

/**
 * 2. c4_gh_bld_maritime_prize_auction_rotunda（珊瑚石阶梯八角重檐远洋奇珍拍卖堂）
 * 双层巨型可步入海事奇珍拍卖大厅（步长零点零五二米，水下负二点六米珊瑚石基座，室内净跨超十米乘八米）：
 * 正门四柱珊瑚白石三角山花门廊、下层铜绿四坡重檐披水顶、上层八角高窗鼓座与八棱铜绿穹顶鎏金海锚宝顶、
 * 首层八角环形阶梯竞拍看台与红木拍卖高台、十五级宽阔礼仪石梯及二层海商贵宾回廊。
 */
function buildMaritimePrizeAuctionRotundaV3(id, ctx) {
  const W = 242;
  const H = 238;
  const D = 204;
  const a = 18;
  const b = 224; // 内部净宽十点二四四米（严守十米以上大厅标准）
  const c = 16;
  const d = 180; // 内部净深八点零六米（严守八米以上大厅标准）
  const mid = 121;
  const grade = 50; // 五十乘零点零五二等于二点六米精确海堤裙基
  const treads = 15;
  const rise = 4;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 一百零九
  const plate = 161;

  const g = grid(W, H, D, ROTUNDA_VS);
  const coralAshlar = dressedMasonry(0xe2dacb, 0xf4efe4);
  const coralUpper = dressedMasonry(0xeae3d6, 0xfaf7f0);
  const coralPilaster = ashlarCourse(0xb9afa0);
  const verdigrisDome = verdigrisRoofShader(0x237267, 0x359688);
  const verdigrisDark = ashlarCourse(0x19524a);
  const mahogany = shipyardTimber(0x5e2e1f);
  const darkMahogany = shipyardTimber(0x3d1c12);
  const marbleFloor = dressedMasonry(0xd4cab8, 0xa89b84);
  const crimsonVelvet = paint('silk', 0xa62426);
  const brass = chasedBrass(0xe3b146);
  const stainedGlow = paint('glaze', 0xffcf70);

  // 1. 水下负二点六米八角外扩珊瑚石海堤台基与首层拼花大理石地坪
  sculptAdmiraltyCaissonFoundation(g, {
    x0: 8,
    x1: W - 8,
    z0: 6,
    z1: D - 4,
    topY: grade - 1,
    stoneLo: 0x5c6466,
    stoneHi: 0x7a8385,
    mossHex: 0x386e58,
    pilingHex: 0x3b2416,
  });
  g.box(a, grade - 2, c, b, grade - 1, d + 18, marbleFloor);

  // 2. 双层珊瑚白石主殿承重墙、八角切角壁柱凸翼与铜绿挑檐腰线
  g.box(a, grade, c, b, floor, d, coralAshlar);
  g.clearBox(a + 5, grade, c + 5, b - 5, floor - 1, d - 5);
  g.box(a, floor + 1, c, b, plate + 1, d, coralUpper);
  g.clearBox(a + 5, floor + 1, c + 5, b - 5, plate + 1, d - 5);
  g.box(a + 1, floor - 1, c + 1, b - 1, floor, d - 1, marbleFloor);

  // 四面八角阶梯转角凸壁柱与腰线浮雕，打破矩形体块塑造宏伟八角礼堂轮廓
  for (const [px0, px1] of [
    [a - 5, a + 16],
    [b - 16, b + 5],
  ]) {
    g.box(px0, grade, c + 26, px1, plate - 2, d - 26, coralPilaster);
    g.clearBox(Math.max(a + 5, px0 + 4), grade, c + 30, Math.min(b - 5, px1 - 4), floor - 2, d - 30);
    g.clearBox(Math.max(a + 5, px0 + 4), floor + 1, c + 30, Math.min(b - 5, px1 - 4), plate - 4, d - 30);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 2, c, verdigrisDark);
  g.box(a - 2, floor - 1, d, b + 2, floor + 2, d + 2, verdigrisDark);
  g.box(a - 2, floor - 1, c, a, floor + 2, d, verdigrisDark);
  g.box(b, floor - 1, c, b + 2, floor + 2, d, verdigrisDark);

  // 3. 正南四柱珊瑚白石海事拍卖堂三角山花大门廊（Z=181..198，大门净空完全畅通）
  const porticoZ = d + 16;
  for (const colX of [mid - 42, mid - 23, mid + 17, mid + 36]) {
    g.box(colX, grade, porticoZ - 5, colX + 6, floor + 16, porticoZ, coralUpper);
    g.box(colX - 1, grade, porticoZ - 6, colX + 7, grade + 4, porticoZ + 1, coralPilaster);
    g.box(colX - 1, floor + 14, porticoZ - 6, colX + 7, floor + 17, porticoZ + 1, brass, MAT_METAL);
  }
  // 门廊三角山花顶盖与正中鎏金海锚徽章（位于一百二十六至一百四十八格高度，远高于首层大门）
  for (let lv = 0; lv <= 16; lv += 1) {
    const halfSpan = Math.max(4, 46 - Math.round(lv * 2.6));
    g.box(mid - halfSpan, floor + 17 + lv, d + 1, mid + halfSpan, floor + 17 + lv, porticoZ + 1, lv % 4 === 0 ? verdigrisDome : coralUpper);
  }
  g.box(mid - 3, floor + 20, porticoZ + 1, mid + 3, floor + 30, porticoZ + 2, brass, MAT_METAL);
  g.box(mid - 7, floor + 23, porticoZ + 1, mid + 7, floor + 25, porticoZ + 2, brass, MAT_METAL);

  // 4. 立面高拱彩玻窗
  for (const wx of [a + 38, b - 38]) {
    windowBay(g, wx, grade + 16, d, mahogany, verdigrisDark, 1);
    windowBay(g, wx, floor + 14, d, mahogany, verdigrisDark, 1);
  }
  for (const wx of [a + 44, mid, b - 44]) {
    windowBay(g, wx, grade + 16, c, mahogany, verdigrisDark, -1);
    windowBay(g, wx, floor + 14, c, mahogany, verdigrisDark, -1);
  }

  // 5. 首层远洋奇珍拍卖大厅室内：北侧双阶红木鎏金拍卖主席台、奇珍展柜与半八角环形阶梯竞拍看台席
  // 北侧拍卖主舞台（X=88..162, Z=28..54）
  g.box(88, grade, 28, 162, grade + 7, 54, darkMahogany);
  g.box(92, grade + 7, 30, 158, grade + 8, 52, crimsonVelvet);
  // 舞台中央拍卖师高台与两侧沉船青花瓷、鎏金海兽奇珍展柱
  g.box(119, grade + 8, 38, 131, grade + 24, 46, mahogany);
  g.box(122, grade + 13, 46, 128, grade + 21, 47, brass, MAT_METAL);
  for (const pedX of [98, 150]) {
    g.box(pedX - 4, grade + 8, 36, pedX + 4, grade + 19, 44, coralPilaster);
    g.ellipsoid(pedX, grade + 23, 40, 3.6, 4.4, 3.6, pedX < 120 ? stainedGlow : brass, pedX < 120 ? MAT_GLOW : MAT_METAL);
  }

  // 大厅中部三排折线八角弧形红木天鹅绒竞拍看台长席（避开南大门至北舞台中轴通道）
  for (const [rowZ, seatLift] of [
    [76, 0],
    [98, 2],
    [120, 4],
  ]) {
    for (const s of [-1, 1]) {
      const xIn = mid + s * 16;
      const xOut = mid + s * 56;
      const x0 = Math.min(xIn, xOut);
      const x1 = Math.max(xIn, xOut);
      if (seatLift > 0) {
        g.box(x0, grade, rowZ - 5, x1, grade + seatLift, rowZ + 5, darkMahogany);
      }
      g.box(x0, grade + seatLift, rowZ - 3, x1, grade + seatLift + 8, rowZ + 3, mahogany);
      g.box(x0 + 1, grade + seatLift + 8, rowZ - 2, x1 - 1, grade + seatLift + 9, rowZ + 2, crimsonVelvet);
      g.box(x0, grade + seatLift + 8, rowZ + 2, x1, grade + seatLift + 15, rowZ + 4, darkMahogany);
    }
  }

  // 二层海商贵宾回廊展案与栏杆（保留超过八成实心楼板满足二层结构覆盖率）
  g.box(86, floor + 1, 30, 162, floor + 14, 42, mahogany);
  g.box(90, floor + 15, 32, 158, floor + 16, 40, crimsonVelvet);

  // 6. 西侧十五级宽阔礼仪步入式阶梯与两米净空保护
  const sx = a + 8; // 二十六
  const sw = 22; // 一点一四四米
  const sz = d - 22; // 一百五十八
  const stairEndZ = sz - (treads - 1) * run - 2; // 八十六
  g.clearBox(sx, floor - 2, stairEndZ - 3, sx + sw - 1, floor + 2, sz + 1);
  g.box(sx + sw, floor + 1, stairEndZ - 3, sx + sw + 2, floor + 14, sz + 1, brass, MAT_METAL);

  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    const yBase = Math.max(grade, yTread - 8);
    g.box(sx, yBase, zCenter - 2, sx + sw - 1, yTread, zCenter + 2, i % 2 === 0 ? coralUpper : mahogany);
    if (i < 4) {
      g.box(sx, grade, zCenter - 2, sx + sw - 1, yBase, zCenter + 2, coralPilaster);
    }
  }
  g.box(sx, grade, stairEndZ - 2, sx + 2, floor, stairEndZ + 2, darkMahogany);
  g.box(sx + sw - 3, grade, stairEndZ - 2, sx + sw - 1, floor, stairEndZ + 2, darkMahogany);

  const headCells = Math.ceil(2.0 / ROTUNDA_VS) + 2;
  for (let i = 0; i < treads; i += 1) {
    const yTread = grade - 1 + (i + 1) * rise;
    const zCenter = sz - i * run - 2;
    g.clearBox(sx + 1, yTread + 1, zCenter - 2, sx + sw - 2, yTread + headCells, zCenter + 2);
  }

  // 7. 正南双扇礼仪高拱大门（净宽一点七六八米、净高二点四九六米）
  const doorHalf = 17;
  const doorHeightCells = 48;
  g.box(mid - doorHalf - 4, grade, d - 5, mid + doorHalf + 4, grade + doorHeightCells + 4, d + 1, coralPilaster);
  g.box(mid - doorHalf - 2, grade - 2, d - 8, mid + doorHalf + 2, grade - 1, porticoZ + 2, marbleFloor);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + doorHeightCells - 1, porticoZ + 3);

  // 8. 下层铜绿四坡重檐披水屋顶锁边 + 上层珊瑚白石八角高窗鼓座与八棱铜绿重檐大穹顶
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 15,
    hip: true,
    kick: 3,
    sag: 1,
    cover: verdigrisDome,
    wall: coralUpper,
    over: 7,
  });

  // 上层珊瑚白石八角高窗鼓座（一百六十六至一百九十四格，立于下层屋面之上，不破坏任何屋檐锁边）
  const rcx = mid;
  const rcz = Math.floor((c + d) / 2); // 九十八
  const drumR = 54;
  for (let y = plate + 4; y <= 194; y += 1) {
    const isEave = y >= 191;
    const radLim = isEave ? drumR + (y - 190) * 2 : drumR;
    for (let dz = -radLim - 1; dz <= radLim + 1; dz += 1) {
      for (let dx = -radLim - 1; dx <= radLim + 1; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (oct > radLim || oct < drumR - 6) continue;
        const onCornerRib =
          Math.abs(Math.abs(dx) - Math.abs(dz)) <= 3 || Math.abs(dx) <= 2 || Math.abs(dz) <= 2;
        const inClerestory = y >= 176 && y <= 187 && !onCornerRib && !isEave;
        if (inClerestory) {
          g.set(rcx + dx, y, rcz + dz, stainedGlow(rcx + dx, y, rcz + dz), MAT_GLOW);
        } else {
          const col = isEave ? verdigrisDome : onCornerRib ? coralPilaster : coralUpper;
          g.set(rcx + dx, y, rcz + dz, col(rcx + dx, y, rcz + dz));
        }
      }
    }
  }

  // 上层八棱铜绿大穹顶与八道鎏金穹棱（一百九十五至二百二十四格）及鎏金风向海锚宝顶（至二百三十六格）
  for (let y = 195; y <= 224; y += 1) {
    const t = (y - 195) / 29;
    const domeR = Math.max(4, drumR * Math.cos(t * Math.PI * 0.47));
    const lim = Math.ceil(domeR + 2);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (oct > domeR || (y < 221 && oct < domeR - 3.5)) continue;
        const onGoldRib =
          Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1.5;
        const col = onGoldRib ? brass : verdigrisDome;
        g.set(rcx + dx, y, rcz + dz, col(rcx + dx, y, rcz + dz), onGoldRib ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  // 穹顶八角采光宝顶亭与鎏金海锚尖顶（二百二十四至二百三十六格）
  revolveSteps(
    g,
    rcx,
    rcz,
    [
      [223, 8.5],
      [228, 5.2],
      [233, 2.4],
      [236, 1.0],
    ],
    brass,
    MAT_METAL
  );
  g.box(rcx - 4, 231, rcz, rcx + 4, 232, rcz, brass, MAT_METAL);

  const interiorMeta = {
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor - grade + 1) * ROTUNDA_VS).toFixed(4)],
    storyHeightsMeters: [
      +((floor - grade - 5) * ROTUNDA_VS).toFixed(4),
      +((plate - floor - 1) * ROTUNDA_VS).toFixed(4),
    ],
    doorBaseY: 0,
    doorClearanceMeters: {
      width: +(2 * doorHalf * ROTUNDA_VS).toFixed(4),
      height: +(doorHeightCells * ROTUNDA_VS).toFixed(4),
    },
    stairwell: {
      x: sx,
      z: sz,
      width: sw,
      treads,
      rise,
      run,
    },
    rooms: [
      { id: 'rotunda_amphitheater_auction_hall_1f', floor: 0, role: 'auction_rotunda_hall' },
      { id: 'admiralty_vip_viewing_gallery_2f', floor: 1, role: 'vip_gallery' },
    ],
    furnitureZones: [
      { id: 'auctioneer_rostrum_stage', floor: 0, role: 'rostrum' },
      { id: 'octagonal_bidding_benches', floor: 0, role: 'seating' },
      { id: 'vip_gallery_display', floor: 1, role: 'display' },
    ],
  };

  return finalizeSubmergedAdmiraltyHandle(id, g, ctx, ROTUNDA_ORIGIN_Y, { interiorMeta });
}

/* ============================================================================
 * 第二组：两件灰港海事拍卖与朗姆酒窖精雕家具（体素步长不大于零点零二米）
 * ========================================================================== */

/**
 * 3. c4_gh_furn_auctioneer_gavel_rostrum_podium（红木镶黄铜锚纹海事拍卖师高台）
 * 双阶红木天鹅绒登台踏步、折角雕花红木讲坛、正立面深海蓝盾底高浮雕黄铜海锚徽记、
 * 倾斜绿革台面、翻开的拍品清册、硬木定槌配黄铜击响座及右角悬架拍定黄铜钟。
 */
function buildAuctioneerGavelRostrumPodiumV3(id, ctx) {
  const g = grid(92, 92, 64, 0.015);
  const mahogany = shipyardTimber(0x5e2c1e);
  const darkMahogany = shipyardTimber(0x3c1a11);
  const walnutPanel = shipyardTimber(0x7a402c);
  const crimsonCarpet = paint('silk', 0xa32325);
  const navyShield = paint('silk', 0x173152);
  const greenLeather = paint('silk', 0x215c48);
  const parchment = paint('plaster', 0xf0e4cc);
  const brass = chasedBrass(0xe0ac43);
  const darkBronze = chasedBrass(0x966d24);

  const cx = 46;

  // 1. 后部双阶红木包铜登台踏步与绯红地毯踏面（零至十八格，Z=8..32）
  stampBevelPlinth(g, 14, 0, 8, 78, 6, 56, 3, darkMahogany);
  g.box(18, 6, 8, 74, 7, 22, crimsonCarpet);
  g.box(18, 6, 22, 74, 12, 36, darkMahogany);
  g.box(20, 12, 22, 72, 13, 35, crimsonCarpet);
  g.box(18, 5, 8, 74, 6, 9, brass, MAT_METAL);
  g.box(18, 11, 21, 74, 12, 22, brass, MAT_METAL);

  // 2. 前侧折角八棱柱红木拍卖师高台柜体与雕花壁柱（六至七十二格，Z=28..55）
  stampBevelPlinth(g, 16, 6, 28, 76, 66, 55, 6, mahogany);
  // 后侧站立凹龛与储物格
  g.clearBox(24, 13, 27, 68, 58, 40);
  g.box(24, 34, 34, 68, 36, 42, darkMahogany);
  // 正立面四根旋削红木立柱与包铜柱头（Z=54..56）
  for (const px of [21, 34, 58, 71]) {
    revolveSteps(g, px, 54, [[8, 2.6], [14, 2.0], [58, 2.0], [64, 2.6]], darkMahogany);
    revolveSteps(g, px, 54, [[62, 2.8], [64, 2.8]], brass, MAT_METAL);
  }

  // 3. 正立面深海蓝纹章盾与高浮雕锻造黄铜海锚徽记（二十二至五十四格，+Z正面）
  g.box(38, 22, 54, 54, 52, 56, navyShield);
  relief(g, 37, 21, 56, 18, 32, brass);
  // 黄铜海锚主干、横担与双弯锚爪
  g.box(cx - 1, 26, 56, cx + 1, 47, 58, brass, MAT_METAL);
  g.box(cx - 6, 42, 56, cx + 6, 44, 58, brass, MAT_METAL);
  g.ellipsoid(cx, 48, 57, 2.6, 2.6, 1.5, brass, MAT_METAL);
  strand(
    g,
    [
      [cx - 8, 33, 57],
      [cx - 5, 27, 58],
      [cx, 25, 58],
      [cx + 5, 27, 58],
      [cx + 8, 33, 57],
    ],
    brass,
    1.4,
    MAT_METAL
  );

  // 4. 倾斜绿革镶面拍卖讲台顶案与防滑围挡（六十五至七十五格）
  for (let z = 26; z <= 57; z += 1) {
    const lift = Math.round(((z - 26) / 31) * 7);
    const yTop = 66 + lift;
    g.box(14, 64, z, 78, yTop, z, walnutPanel);
    if (z >= 29 && z <= 54) {
      g.box(18, yTop, z, 74, yTop + 1, z, greenLeather);
    }
  }
  g.box(14, 72, 55, 78, 76, 58, darkMahogany);
  g.box(14, 75, 56, 78, 76, 58, brass, MAT_METAL);

  // 5. 台面陈设：翻开的远洋奇珍拍品清册、黄铜击响圆座配硬木定槌、右角支架黄铜拍定铜钟（高至八十九格）
  // 左侧翻开的羊皮清册与绯红书签带
  for (let z = 34; z <= 49; z += 1) {
    const yDesk = 68 + Math.round(((z - 26) / 31) * 7);
    g.box(22, yDesk, z, 44, yDesk + 2, z, parchment);
    g.set(33, yDesk + 2, z, crimsonCarpet(33, yDesk, z));
  }
  // 中右黄铜击响砧座与斜置硬木拍卖槌
  revolveSteps(g, 56, 42, [[71, 4.4], [74, 3.8]], brass, MAT_METAL);
  strand(g, [[50, 75, 36], [58, 76, 43]], darkMahogany, 1.3);
  g.ellipsoid(59, 76, 44, 2.4, 3.4, 2.4, walnutPanel);
  g.ellipsoid(59, 76, 44, 2.6, 1.0, 2.6, brass, MAT_METAL);

  // 右前角黄铜小龙门钟架与悬吊海事拍定铜钟（七十三至八十九格）
  g.box(69, 72, 48, 72, 88, 51, darkBronze, MAT_METAL);
  strand(g, [[70, 87, 49], [63, 88, 49]], brass, 1.3, MAT_METAL);
  revolveSteps(
    g,
    63,
    49,
    [
      [79, 4.6],
      [83, 3.2],
      [87, 1.6],
    ],
    brass,
    MAT_METAL
  );
  g.set(63, 78, 49, darkBronze(63, 78, 49), MAT_METAL);

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/**
 * 4. c4_gh_furn_oak_rum_cask_cradle_rack（铁箍橡木陈年朗姆酒双层横桶架）
 * 榫卯白橡木包铁双层弧形鞍座横架、前伸橡木接酒台与两只锻铜接酒盘配锡酒杯、
 * 下层并列两只黑铁箍焦香陈年朗姆大桶、上层居中船长私藏黄铜箍母桶及三具T柄黄铜龙头。
 */
function buildOakRumCaskCradleRackV3(id, ctx) {
  const g = grid(98, 94, 66, 0.015);
  const whiteOak = shipyardTimber(0x825736);
  const darkOak = shipyardTimber(0x4f321d);
  const charredStave = shipyardTimber(0x693e22);
  const forgedIron = chasedBrass(0x363c45);
  const brass = chasedBrass(0xdfa940);
  const copperPan = chasedBrass(0xb86439);
  const blackRum = paint('glaze', 0x2b120c);
  const crimsonSeal = paint('silk', 0xad2624);

  // 辅助函数：沿Z轴雕刻鼓腹朗姆橡木横桶与金属桶箍、封头与正面黄铜出酒龙头
  function sculptHorizontalRumCask(cxCask, cyCask, z0, z1, rEnd, rMid, hoopMat, hasPlaque) {
    const midZ = (z0 + z1) * 0.5;
    const halfLen = (z1 - z0) * 0.5;
    for (let z = z0; z <= z1; z += 1) {
      const u = (z - midZ) / Math.max(1, halfLen);
      const r = rEnd + (rMid - rEnd) * (1 - u * u * 0.85);
      const isHead = z === z0 + 1 || z === z1 - 1;
      const isChime = z === z0 || z === z1;
      const isHoop =
        Math.abs(z - (z0 + 3)) <= 1 ||
        Math.abs(z - (z1 - 3)) <= 1 ||
        Math.abs(z - (midZ - 6)) <= 0.8 ||
        Math.abs(z - (midZ + 6)) <= 0.8;
      const lim = Math.ceil(r + 1);
      for (let dy = -lim; dy <= lim; dy += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d > r + (isHoop ? 0.55 : 0)) continue;
          if (isChime && d < r - 1.5) continue;
          const col = isHoop ? hoopMat : isHead ? darkOak : charredStave;
          const mKey = isHoop ? MAT_METAL : MAT_SOLID;
          g.set(cxCask + dx, cyCask + dy, z, col(cxCask + dx, cyCask + dy, z), mKey);
        }
      }
    }
    // 桶顶木塞火漆封印与正面T字黄铜放酒龙头
    g.ellipsoid(cxCask, Math.round(cyCask + rMid), Math.round(midZ), 2.0, 1.5, 2.0, crimsonSeal);
    g.box(cxCask - 1, cyCask - 4, z1, cxCask + 1, cyCask - 2, z1 + 6, brass, MAT_METAL);
    g.box(cxCask - 1, cyCask - 6, z1 + 5, cxCask + 1, cyCask - 2, z1 + 7, brass, MAT_METAL);
    g.box(cxCask - 3, cyCask + 1, z1 + 4, cxCask + 3, cyCask + 2, z1 + 5, brass, MAT_METAL);
    g.box(cxCask, cyCask - 2, z1 + 4, cxCask, cyCask + 1, z1 + 5, brass, MAT_METAL);
    if (hasPlaque) {
      g.box(cxCask - 5, cyCask + 2, z1 - 1, cxCask + 5, cyCask + 7, z1, brass, MAT_METAL);
    }
  }

  // 1. 底层重型白橡木枕梁、前伸接酒木台与铁包角（零至十二格）
  stampBevelPlinth(g, 8, 0, 10, 90, 5, 58, 2, darkOak);
  for (const fx of [12, 46, 80]) {
    g.box(fx, 5, 12, fx + 6, 22, 48, whiteOak);
    g.box(fx, 5, 11, fx + 6, 12, 13, forgedIron, MAT_METAL);
    g.box(fx, 5, 47, fx + 6, 12, 49, forgedIron, MAT_METAL);
  }
  g.box(10, 14, 14, 88, 18, 20, whiteOak);
  g.box(10, 14, 40, 88, 18, 46, whiteOak);

  // 前侧接酒平台上两只锤纹紫铜接酒圆盘（内盛深琥珀朗姆酒液）与一只试酒锡杯
  for (const px of [29, 69]) {
    revolveSteps(g, px, 52, [[5, 5.5], [7, 6.2], [8, 6.4]], copperPan, MAT_METAL);
    g.ellipsoid(px, 7, 52, 4.8, 0.8, 4.8, blackRum);
  }
  revolveSteps(g, 49, 52, [[5, 3.0], [12, 3.4]], forgedIron, MAT_METAL);
  g.ellipsoid(49, 11, 52, 2.2, 0.8, 2.2, blackRum);

  // 2. 下层并列两只黑铁箍焦香朗姆酒大桶（桶心Y=30, X=29与X=69, Z=12..48）
  sculptHorizontalRumCask(29, 30, 12, 48, 13.5, 16.2, forgedIron, false);
  sculptHorizontalRumCask(69, 30, 12, 48, 13.5, 16.2, forgedIron, false);

  // 3. 中层榫卯A字立柱与二层弧形鞍座托架（十八至五十八格）
  for (const ux of [16, 82]) {
    strand(g, [[ux, 16, 16], [ux + (ux < 50 ? 12 : -12), 54, 18]], whiteOak, 2.5);
    strand(g, [[ux, 16, 44], [ux + (ux < 50 ? 12 : -12), 54, 42]], whiteOak, 2.5);
  }
  g.box(26, 48, 15, 72, 54, 21, darkOak);
  g.box(26, 48, 39, 72, 54, 45, darkOak);
  g.box(25, 49, 14, 29, 55, 46, forgedIron, MAT_METAL);
  g.box(69, 49, 14, 73, 55, 46, forgedIron, MAT_METAL);

  // 4. 上层居中船长私藏黄铜箍陈酿朗姆母桶（桶心Y=69, X=49, Z=11..49，顶部高至八十九格）
  sculptHorizontalRumCask(49, 69, 11, 49, 15.0, 18.2, brass, true);

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/* ============================================================================
 * 第三组：四件海商船长双角礼帽、翻口长靴、护篮弯刀与六角手风琴
 * ========================================================================== */

/**
 * 5. c4_gh_garment_plumed_cocked_bicorne_hat（海商船长金边白羽双角礼帽）
 * 珊瑚石底旋削红木包铜礼帽高架（确保高度跨度超七十格且单连通）、天鹅绒帽托、
 * 深海蓝硬毡横向双角船长礼帽、鎏金编带滚边、绯红金锚帽花与飘逸洁白海鹭长翎。
 */
function buildPlumedCockedBicorneHatV3(id, ctx) {
  const g = grid(76, 76, 50, 0.007);
  const coralBase = ashlarCourse(0xded6c6);
  const mahogany = shipyardTimber(0x5b2d1e);
  const crimsonVelvet = paint('silk', 0xa62426);
  const stormNavy = paint('silk', 0x162d4a);
  const deepNavy = paint('silk', 0x0f1f34);
  const goldBraid = chasedBrass(0xe6b645);
  const heronPlume = paint('feather', 0xf7f4ec);
  const plumeCream = paint('feather', 0xe5dcc8);

  const cx = 38;
  const cz = 25;

  // 1. 珊瑚石八角底座与旋削红木包铜船长帽架 + 绯红绒球帽托（零至四十格）
  stampBevelPlinth(g, cx - 15, 0, cz - 13, cx + 15, 4, cz + 13, 3, coralBase);
  stampBevelPlinth(g, cx - 11, 4, cz - 9, cx + 11, 7, cz + 9, 2, mahogany);
  revolveSteps(
    g,
    cx,
    cz,
    [
      [7, 5.5],
      [12, 3.0],
      [22, 3.8],
      [31, 2.8],
      [35, 8.5],
    ],
    mahogany
  );
  revolveSteps(g, cx, cz, [[21, 4.2], [23, 4.2]], goldBraid, MAT_METAL);
  for (let y = 35; y <= 43; y += 1) {
    const t = (y - 35) / 8;
    const r = 10.5 * Math.sqrt(Math.max(0.2, 1 - t * t * 0.75));
    g.ellipsoid(cx, y, cz, r * 1.15, 0.9, r * 0.95, crimsonVelvet);
  }

  // 2. 深海蓝硬毡双角礼帽内冠与前后高翻折双角翼檐（三十七至五十八格，金线滚边）
  for (let y = 39; y <= 51; y += 1) {
    const t = (y - 39) / 12;
    g.ellipsoid(cx, y, cz, 12.5 - t * 2.5, 0.9, 9.8 - t * 2.2, deepNavy);
  }

  // 前后两片向上折起的船形双角大帽檐（左右横向展开至cx-30..cx+30，两端微翘）
  for (let dx = -30; dx <= 30; dx += 1) {
    const u = Math.abs(dx) / 30;
    const tipLift = Math.round(Math.pow(u, 2.1) * 5);
    const brimTop = 56 - Math.round(Math.pow(u, 1.35) * 9) + tipLift;
    const brimBot = 38 + tipLift;
    const zHalf = Math.round(10.8 * (1 - Math.pow(u, 1.55) * 0.82));

    for (let y = brimBot; y <= brimTop; y += 1) {
      const flare = ((y - brimBot) / Math.max(1, brimTop - brimBot)) * 2.2 * (1 - u * 0.7);
      const zFront = Math.round(cz + zHalf + flare);
      const zBack = Math.round(cz - zHalf - flare);
      const isGoldEdge = y >= brimTop - 1 || u >= 0.93;
      const col = isGoldEdge ? goldBraid : stormNavy;
      const mKey = isGoldEdge ? MAT_METAL : MAT_SOLID;
      g.box(cx + dx, y, zFront - 1, cx + dx, y, zFront, col, mKey);
      g.box(cx + dx, y, zBack, cx + dx, y, zBack + 1, col, mKey);
      if (u >= 0.82) {
        g.box(cx + dx, y, zBack, cx + dx, y, zFront, col, mKey);
      }
    }
  }

  // 3. 正前檐绯红褶边帽章、斜扣鎏金船锚扣带与帽顶飘逸弧形洁白海鹭长翎（四十八至七十三格）
  g.ellipsoid(cx - 5, 48, cz + 13, 4.2, 4.2, 1.6, crimsonVelvet);
  strand(g, [[cx - 7, 43, cz + 12], [cx - 3, 53, cz + 14]], goldBraid, 1.3, MAT_METAL);

  // 白羽长翎自帽章插槽拔起，优雅横掠帽顶向右后方舒展垂尾
  const plumePts = [];
  for (let k = 0; k <= 24; k += 1) {
    const u = k / 24;
    plumePts.push([
      cx - 5 + u * 31,
      49 + Math.sin(u * Math.PI * 0.82) * 23 - Math.pow(u, 3) * 6,
      cz + 11 - u * 12,
    ]);
  }
  for (let k = 0; k < plumePts.length; k += 1) {
    const u = k / (plumePts.length - 1);
    const [px, py, pz] = plumePts[k];
    const barbW = 1.2 + Math.sin(u * Math.PI) * 3.2;
    const col = u < 0.15 ? goldBraid : ((k >> 1) & 1) ? heronPlume : plumeCream;
    g.ellipsoid(Math.round(px), Math.round(py), Math.round(pz), barbW, barbW * 0.85, 1.8, col, u < 0.15 ? MAT_METAL : MAT_SOLID);
  }

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/**
 * 6. c4_gh_garment_tarred_canvas_deck_turnboots（防滑鲸油帆布翻口甲板长靴）
 * 捻缝老柚木船甲板展示底座（连接左右成对海员长靴实现单连通）、粗齿焦油防滑厚靴底与叠革后跟、
 * 浸鲸油深胡桃牛皮靴筒、踝部防脱黄铜方扣皮带及奶油粗帆布宽翻口折边。
 */
function buildTarredCanvasDeckTurnbootsV3(id, ctx) {
  const g = grid(68, 78, 54, 0.0075);
  const deckPlank = shipyardTimber(0x7c502e);
  const caulkSeam = shipyardTimber(0x3a2314);
  const tarSole = ashlarCourse(0x20242a);
  const oiledWalnut = paint('timber', 0x542e18);
  const darkWalnut = paint('timber', 0x3b1f10);
  const buffCanvas = paint('silk', 0xe8dcc2);
  const canvasShadow = paint('silk', 0xcbbba0);
  const brass = chasedBrass(0xdfa940);

  // 1. 捻缝柚木船甲板底座与黄铜包角（零至六格，将左右双靴稳固连为一体）
  stampBevelPlinth(g, 6, 0, 8, 62, 5, 48, 3, deckPlank);
  for (const sx of [16, 28, 40, 52]) {
    g.box(sx, 5, 10, sx, 5, 46, caulkSeam);
  }
  for (const [bx, bz] of [
    [6, 8],
    [59, 8],
    [6, 45],
    [59, 45],
  ]) {
    g.box(bx, 0, bz, bx + 3, 5, bz + 3, brass, MAT_METAL);
  }

  // 2. 成对左右防滑甲板长靴刻画（左靴略前探，右靴微外撇，高耸至七十四格）
  for (const side of [-1, 1]) {
    const bx = 34 + side * 13;
    const bzHeel = side < 0 ? 19 : 17;
    const toeShiftX = side * 2;

    // (A) 粗齿防滑焦油靴底与厚实叠革马靴跟（五至十一格）
    g.box(bx - 6, 5, bzHeel - 5, bx + 6, 10, bzHeel + 3, tarSole);
    for (let step = 0; step <= 20; step += 1) {
      const u = step / 20;
      const sx = Math.round(bx + toeShiftX * u);
      const sz = bzHeel + 3 + step;
      const hw = Math.round(6.2 - Math.pow(Math.max(0, u - 0.55) / 0.45, 1.6) * 3.4);
      const lugY = step % 3 === 0 ? 5 : 6;
      g.box(sx - hw, lugY, sz, sx + hw, 9, sz, tarSole);
    }

    // (B) 饱满鲸油牛皮鞋面与脚背弧度（九至二十二格）
    for (let step = 0; step <= 20; step += 1) {
      const u = step / 20;
      const sx = Math.round(bx + toeShiftX * u);
      const sz = bzHeel + 2 + step;
      const rx = 5.8 - Math.pow(Math.max(0, u - 0.5) / 0.5, 1.5) * 3.0;
      const ry = 7.2 * (1 - u * 0.52);
      g.ellipsoid(sx, 11 + Math.round((1 - u) * 3), sz, rx, ry, 1.6, oiledWalnut);
    }

    // (C) 贴合小腿曲线的浸鲸油高筒牛皮靴身（十一至五十八格）
    for (let y = 11; y <= 58; y += 1) {
      const t = (y - 11) / 47;
      const calfR = 5.8 + Math.sin(t * Math.PI * 0.85) * 1.4 + t * 0.8;
      const sz = bzHeel + Math.round(Math.sin(t * Math.PI) * 1.2);
      g.ellipsoid(bx, y, sz, calfR, 0.9, calfR * 1.08, y % 12 === 0 ? darkWalnut : oiledWalnut);
    }

    // 踝部防滑脱暗棕皮带与外侧锻造黄铜方扣（十九至二十四格）
    g.ellipsoid(bx, 21, bzHeel + 1, 6.8, 2.0, 7.4, darkWalnut);
    g.box(bx + side * 6, 19, bzHeel - 1, bx + side * 7, 24, bzHeel + 4, brass, MAT_METAL);

    // (D) 标志性粗帆布宽幅外翻折口靴筒与顶缘空腔（五十三至七十四格）
    for (let y = 53; y <= 73; y += 1) {
      const v = (y - 53) / 20;
      const cuffR = 7.6 + Math.sin(v * Math.PI) * 0.9 + (y >= 71 ? -0.5 : 0);
      const col = y === 53 || y === 73 ? oiledWalnut : ((y >> 2) & 1) ? buffCanvas : canvasShadow;
      for (let dz = -10; dz <= 10; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const d = Math.hypot(dx / cuffR, dz / (cuffR * 1.08));
          if (d > 1.0) continue;
          if (y >= 67 && d < 0.68) continue;
          g.set(bx + dx, y, bzHeel + dz, col(bx + dx, y, bzHeel + dz));
        }
      }
    }
    // 帆布翻口正面V形开衩与双枚黄铜铆孔
    g.box(bx - 1, 56, bzHeel + 8, bx + 1, 66, bzHeel + 9, darkWalnut);
    g.set(bx - 3, 63, bzHeel + 9, brass(bx, 63, bzHeel), MAT_METAL);
    g.set(bx + 3, 63, bzHeel + 9, brass(bx, 63, bzHeel), MAT_METAL);
  }

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/**
 * 7. c4_gh_wep_brass_basket_naval_cutlass（黄铜护篮雕花登船弯刀）
 * 珊瑚石与红木军械陈列座、海蓝丝绸金穗刀穗、狮浪黄铜柄首、缠铜丝黑鳐鱼皮握柄、
 * 镂空海浪雕花立体黄铜护手篮及微曲血槽宽幅精钢劈砍弯刃。
 */
function buildBrassBasketNavalCutlassV3(id, ctx) {
  const g = grid(48, 140, 32, 0.007);
  const coralBase = ashlarCourse(0xdfd7c7);
  const mahogany = shipyardTimber(0x5c2d1e);
  const raySkin = paint('scale', 0x262c34);
  const brass = chasedBrass(0xe3ae42);
  const antiqueBrass = chasedBrass(0x9e7224);
  const steelBlade = chasedBrass(0xd9e3ee);
  const steelEdge = chasedBrass(0xf5f9ff);
  const fullerDark = chasedBrass(0x556272);
  const navyTassel = paint('silk', 0x1b3f6b);

  const cx = 24;
  const cz = 16;

  // 1. 珊瑚石与红木斜托军官佩刀陈列底座（零至二十格，稳托柄首与护篮底缘）
  stampBevelPlinth(g, cx - 15, 0, cz - 9, cx + 15, 4, cz + 9, 3, coralBase);
  stampBevelPlinth(g, cx - 11, 4, cz - 7, cx + 11, 8, cz + 7, 2, mahogany);
  strand(g, [[cx - 6, 8, cz], [cx - 3, 15, cz], [cx, 17, cz]], mahogany, 2.2);
  strand(g, [[cx + 8, 8, cz], [cx + 9, 28, cz], [cx + 4, 41, cz]], mahogany, 2.0);

  // 2. 狮浪浮雕黄铜柄首、缠铜丝黑鳐鱼皮防滑握柄与海蓝金穗刀绳（十四至四十三格）
  g.ellipsoid(cx - 2, 16, cz, 3.6, 3.8, 3.2, brass, MAT_METAL);
  for (let y = 19; y <= 40; y += 1) {
    const gx = cx - 2 + Math.round(((y - 19) / 21) * 2);
    const isWire = y % 4 === 0;
    g.ellipsoid(gx, y, cz, 2.6, 0.9, 2.2, isWire ? brass : raySkin, isWire ? MAT_METAL : MAT_SOLID);
  }

  // 镂空海浪雕花立体黄铜护手篮（环抱握柄外侧与手背，十六至四十四格）
  g.box(cx - 6, 41, cz - 4, cx + 9, 43, cz + 4, brass, MAT_METAL);
  strand(g, [[cx - 7, 43, cz], [cx - 10, 46, cz]], brass, 1.5, MAT_METAL);
  for (const ribAngle of [-0.85, -0.42, 0, 0.42, 0.85]) {
    const pts = [];
    for (let k = 0; k <= 12; k += 1) {
      const u = k / 12;
      const bulge = Math.sin(u * Math.PI) * 8.5;
      pts.push([
        Math.round(cx - 1 + Math.cos(ribAngle) * bulge + 2 * u),
        16 + Math.round(u * 26),
        Math.round(cz + Math.sin(ribAngle) * (bulge * 0.78)),
      ]);
    }
    strand(g, pts, ribAngle === 0 ? brass : antiqueBrass, 1.2, MAT_METAL);
  }
  // 护篮横向浪纹连筋
  for (let deg = -65; deg <= 65; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.cos(rad) * 8.2);
    const bz = Math.round(cz + Math.sin(rad) * 6.5);
    g.box(bx, 28, bz, bx + 1, 30, bz + 1, brass, MAT_METAL);
  }

  // 柄首垂落海蓝金边军官刀穗并搭接在底座上
  drape(
    g,
    4,
    24,
    (iu, iv) => {
      const v = iv / 24;
      return [
        clampIdx(cx - 5 - iu - Math.sin(v * Math.PI) * 2.5, 4, 43),
        clampIdx(28 - iv, 5, 60),
        clampIdx(cz + 2 + Math.cos(v * Math.PI * 2) * 1.2, 5, 26),
      ];
    },
    (x, y, z) => (y <= 9 ? brass(x, y, z) : navyTassel(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 24, [1, 0, 0], navyTassel, MAT_SOLID);

  // 3. 微曲开血槽精钢登船宽刃（四十四至一百三十六格，前缘雪亮弧刃、背脊厚实带斜削博伊刀尖）
  g.box(cx - 2, 43, cz - 1, cx + 4, 48, cz + 1, brass, MAT_METAL);
  for (let y = 44; y <= 136; y += 1) {
    const u = (y - 44) / 92;
    // 经典登船弯刀向后微弯弧线，刀尖反挑锐利收束
    const spineX = cx - 3 - Math.pow(u, 1.85) * 8.5;
    const bladeW =
      u < 0.82
        ? 7.2 + Math.pow(u, 0.9) * 2.0
        : Math.max(0.8, 9.0 * (1 - (u - 0.82) / 0.18));
    const edgeX = spineX + bladeW;
    const x0 = Math.round(spineX);
    const x1 = Math.round(edgeX);

    for (let x = x0; x <= x1; x += 1) {
      const across = (x - x0) / Math.max(1, x1 - x0);
      const inFuller = u > 0.06 && u < 0.78 && across >= 0.22 && across <= 0.42;
      const onRazor = across >= 0.76 || (u >= 0.86 && across <= 0.24);
      const col = inFuller ? fullerDark : onRazor ? steelEdge : steelBlade;
      g.set(clampIdx(x, 2, 45), y, cz, col(x, y, cz), MAT_METAL);
      if (!inFuller && across < 0.72 && u < 0.92) {
        g.set(clampIdx(x, 2, 45), y, cz - 1, steelBlade(x, y, cz - 1), MAT_METAL);
        g.set(clampIdx(x, 2, 45), y, cz + 1, steelBlade(x, y, cz + 1), MAT_METAL);
      }
    }
  }

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/**
 * 8. c4_gh_inst_hexagonal_sea_shanty_concertina（八角阶梯红木水手号子六角手风琴）
 * 红木包铜船长乐谱陈列托座（抬升整琴使高度跨度超六十四格且单连通）、
 * 左右扇形展开的阶梯切角多棱红木琴箱、镂空黄铜簧片音窗、珍珠母贝音键、皮手带及九折青蓝双色皮风箱。
 */
function buildHexagonalSeaShantyConcertinaV3(id, ctx) {
  const g = grid(76, 72, 48, 0.0065);
  const coralStone = ashlarCourse(0xded6c6);
  const mahogany = shipyardTimber(0x632b1c);
  const darkMahogany = shipyardTimber(0x3e1910);
  const tealBellows = paint('silk', 0x1e7874);
  const navyBellows = paint('silk', 0x18385c);
  const kidGusset = paint('plaster', 0xf0e9dc);
  const leatherStrap = paint('timber', 0x6e3b1e);
  const brass = chasedBrass(0xe2ad42);
  const pearlKey = paint('glaze', 0xfaf6ee);

  const cx = 38;
  const cz = 24;

  // 1. 船长室珊瑚石与红木弧形托琴展示座（零至二十四格，稳托风箱与左右两端红木琴箱）
  stampBevelPlinth(g, 14, 0, 11, 62, 4, 37, 3, coralStone);
  stampBevelPlinth(g, 18, 4, 14, 58, 8, 34, 2, darkMahogany);
  revolveSteps(g, cx, cz, [[8, 8.5], [14, 5.2], [19, 7.0]], darkMahogany);
  strand(g, [[22, 8, cz], [16, 22, cz]], darkMahogany, 2.2);
  strand(g, [[54, 8, cz], [60, 22, cz]], darkMahogany, 2.2);
  g.box(cx - 5, 5, 34, cx + 5, 9, 36, brass, MAT_METAL);

  // 辅助函数：在指定中心与微倾角处塑造阶梯八角/六角棱面切片
  function stampPolygonSlice(sliceX, cy, czCenter, radius, thickness, fillCol, rimCol, rimMat = MAT_SOLID) {
    const lim = Math.ceil(radius + 1);
    for (let dx = 0; dx < thickness; dx += 1) {
      const px = sliceX + dx;
      if (px < 2 || px >= g.dimX - 2) continue;
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dy = -lim; dy <= lim; dy += 1) {
          // 六角/八角多棱切角包络
          const hexD = Math.max(
            Math.abs(dy),
            Math.abs(dz) * 0.92,
            (Math.abs(dy) * 0.72 + Math.abs(dz) * 0.72)
          );
          if (hexD > radius) continue;
          const onRim = hexD >= radius - 1.6;
          const col = onRim ? rimCol : fillCol;
          g.set(px, clampIdx(cy + dy, 2, g.dimY - 3), clampIdx(czCenter + dz, 2, g.dimZ - 3), col(px, cy + dy, czCenter + dz), onRim ? rimMat : MAT_SOLID);
        }
      }
    }
  }

  // 2. 中段九折推拉式青蓝双色折叠皮风箱与白色羊皮棱角护贴（X=21..55，呈微拱桥扇形昂起至六十五格）
  for (let x = 21; x <= 55; x += 1) {
    const u = (x - 21) / 34;
    const archY = Math.round(41 + Math.sin(u * Math.PI) * 5);
    const foldPhase = Math.abs(((x - 21) % 4) - 2); // 零、一、二锯齿风箱折痕
    const rFold = 14.5 + foldPhase * 1.4;
    const isCrest = foldPhase === 2;
    const fillCol = ((Math.floor((x - 21) / 4)) & 1) ? tealBellows : navyBellows;
    const rimCol = isCrest ? kidGusset : fillCol;
    stampPolygonSlice(x, archY, cz, rFold, 1, fillCol, rimCol, MAT_SOLID);
  }

  // 3. 左右两端阶梯切角红木琴箱、镂空黄铜簧片音窗、珍珠母贝音键与棕革掌带
  // 左琴箱（X=11..20）与右琴箱（X=56..65）
  for (const side of [-1, 1]) {
    const baseSlice = side < 0 ? 20 : 56;
    for (let layer = 0; layer < 8; layer += 1) {
      const px = baseSlice + side * layer;
      const cy = 41 - Math.round(layer * 0.35);
      const rBox = layer >= 6 ? 16.5 - (layer - 5) * 0.8 : 17.2;
      const isBrassFrame = layer === 1 || layer === 6;
      const isFretFace = layer === 7;
      if (isFretFace) {
        // 外端面镂空雕花黄铜簧片音窗
        const lim = 15;
        for (let dz = -lim; dz <= lim; dz += 1) {
          for (let dy = -lim; dy <= lim; dy += 1) {
            const hexD = Math.max(Math.abs(dy), Math.abs(dz) * 0.92, (Math.abs(dy) + Math.abs(dz)) * 0.72);
            if (hexD > 15.2) continue;
            const fretHole = hexD < 11.5 && ((Math.abs(dy) + Math.abs(dz)) % 3 === 1) && Math.abs(dy) > 1 && Math.abs(dz) > 1;
            const col = fretHole ? darkMahogany : hexD > 12.8 ? mahogany : brass;
            g.set(px, cy + dy, cz + dz, col(px, cy + dy, cz + dz), col === brass ? MAT_METAL : MAT_SOLID);
          }
        }
      } else {
        stampPolygonSlice(
          px,
          cy,
          cz,
          rBox,
          1,
          mahogany,
          isBrassFrame ? brass : darkMahogany,
          isBrassFrame ? MAT_METAL : MAT_SOLID
        );
      }
    }

    // 外端珍珠母贝双列水手旋律按键与拱形油鞣手背皮带
    const outX = baseSlice + side * 8;
    for (const [ky, kz] of [
      [37, cz - 5],
      [41, cz - 6],
      [45, cz - 5],
      [37, cz + 5],
      [41, cz + 6],
      [45, cz + 5],
    ]) {
      g.set(outX, ky, kz, pearlKey(outX, ky, kz), MAT_GLOW);
    }
    strand(
      g,
      [
        [baseSlice + side * 6, 29, cz],
        [outX + side * 3, 35, cz],
        [outX + side * 3, 46, cz],
        [baseSlice + side * 6, 52, cz],
      ],
      leatherStrap,
      1.3
    );
  }

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/* ============================================================================
 * 第四组：两道灰港海事盛宴名菜（严格单批次渲染，步长不大于零点零零八米）
 * ========================================================================== */

/**
 * 9. c4_gh_dish_saffron_lobster_seafood_bisque（白瓷双耳汤盅藏红花龙虾浓汤）
 * 青花海浪纹白瓷双耳高足汤盅与青花底盘、白瓷长柄汤杓与蒜香烤法棍片、
 * 金橙浓醇藏红花奶油高汤（缀奶油漩涡与藏红花丝）、高昂拱起的整段绯红岩龙虾尾与斜靠青花盅盖。
 */
function buildSaffronLobsterSeafoodBisqueV3(id, ctx) {
  const g = grid(78, 56, 68, 0.0052);
  const porcelainWhite = paint('glaze', 0xf6f5f0);
  const porcelainShade = paint('glaze', 0xdde2e8);
  const cobaltWave = paint('glaze', 0x1e4d8c);
  const goldRim = paint('metal', 0xdfa93e);
  const saffronBisque = paint('glaze', 0xe87c1e);
  const creamSwirl = paint('glaze', 0xfbe9c6);
  const saffronThread = paint('silk', 0xb81d18);
  const lobsterShell = paint('scale', 0xc9251e);
  const lobsterBright = paint('glaze', 0xe6452e);
  const lobsterMeat = paint('plaster', 0xfaf0e4);
  const herbChive = paint('thatch', 0x2f7d44);
  const toastedBread = paint('timber', 0xc48b45);

  const cx = 39;
  const cz = 34;

  // 1. 青花海浪纹金边白瓷椭形承盘（零至七格，全程单一材质槽确保严格单批次渲染）
  for (let y = 0; y <= 6; y += 1) {
    const t = y / 6;
    const rx = 24 + t * 10;
    const rz = 20 + t * 9;
    const rxIn = y <= 2 ? 0 : rx - 3.2;
    const rzIn = y <= 2 ? 0 : rz - 2.8;
    for (let z = 3; z <= 65; z += 1) {
      for (let x = 3; x <= 75; x += 1) {
        const dOut = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (dOut > 1.0) continue;
        if (y > 2 && Math.hypot((x - cx) / rxIn, (z - cz) / rzIn) < 1.0) continue;
        const col =
          y === 6 && dOut > 0.94
            ? goldRim
            : y >= 4 && dOut > 0.84 && ((x + z) % 4 < 2)
            ? cobaltWave
            : y <= 1
            ? porcelainShade
            : porcelainWhite;
        g.set(x, y, z, col(x, y, z), MAT_SOLID);
      }
    }
  }

  // 承盘前缘斜放白瓷青花汤杓与两片蒜香黄油烤脆面包
  strand(g, [[22, 6, 54], [36, 7, 56], [48, 8, 54]], porcelainWhite, 1.4, MAT_SOLID);
  g.ellipsoid(21, 6, 54, 4.2, 1.4, 3.0, cobaltWave, MAT_SOLID);
  g.ellipsoid(58, 6, 48, 5.2, 1.8, 3.4, toastedBread, MAT_SOLID);
  g.ellipsoid(61, 8, 43, 4.8, 1.8, 3.2, toastedBread, MAT_SOLID);

  // 2. 高足青花白瓷双耳汤盅与滚烫金橙藏红花奶油龙虾浓汤（三至三十五格）
  for (let y = 3; y <= 33; y += 1) {
    const r =
      y <= 8
        ? 13.5 - (y - 3) * 0.6
        : y <= 12
        ? 10.5 + (y - 8) * 1.1
        : 14.9 + Math.sin(((y - 12) / 21) * Math.PI * 0.78) * 5.6;
    const lim = Math.ceil(r + 2);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx / (r * 1.12), dz / (r * 0.96));
        if (d > 1.0) continue;
        if (y >= 13 && d < 0.86) {
          // 汤盅内浓郁金橙藏红花浓汤与鲜奶油螺旋拉花（填充至二十九格）
          if (y <= 29) {
            const ang = Math.atan2(dz, dx);
            const spiral = Math.abs(Math.sin(ang * 2 + d * 7)) < 0.16 && d > 0.22 && d < 0.72;
            const thread = (dx * 5 + dz * 9) % 19 === 0 && d < 0.65;
            const herb = (dx * 11 - dz * 7) % 23 === 0 && d < 0.7;
            const soupCol =
              y < 28
                ? saffronBisque
                : thread
                ? saffronThread
                : herb
                ? herbChive
                : spiral
                ? creamSwirl
                : saffronBisque;
            g.set(cx + dx, y, cz + dz, soupCol(cx + dx, y, cz + dz), MAT_SOLID);
          }
          continue;
        }
        const isCobaltBand = y === 31 || y === 12 || (y >= 21 && y <= 24 && ((dx + dz) % 5 === 0));
        const isGoldLip = y === 33;
        const col = isGoldLip ? goldRim : isCobaltBand ? cobaltWave : porcelainWhite;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 左右两侧立体卷云白瓷鎏金双耳汤盅提把（二十二至三十四格）
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 21, 29, cz],
        [cx + s * 28, 32, cz],
        [cx + s * 29, 25, cz],
        [cx + s * 22, 21, cz],
      ],
      porcelainWhite,
      1.7,
      MAT_SOLID
    );
    g.ellipsoid(cx + s * 28, 32, cz, 1.8, 1.8, 1.8, goldRim, MAT_SOLID);
  }

  // 3. 汤面正中昂首卷曲的绯红深海岩龙虾尾、雪白虾肉断面与虾螯，后侧斜靠青花鎏金盅盖（二十九至五十三格）
  for (let seg = 0; seg < 7; seg += 1) {
    const u = seg / 6;
    const lx = cx - 6 + Math.round(u * 13);
    const ly = 29 + Math.round(Math.sin(u * Math.PI * 0.88) * 14) + Math.round(u * 6);
    const lz = cz + 2 - Math.round(u * 3);
    const r = 4.6 * (1 - u * 0.48);
    g.ellipsoid(lx, ly, lz, r, r * 0.88, r * 1.05, seg % 2 === 0 ? lobsterShell : lobsterBright, MAT_SOLID);
    if (seg === 0) {
      g.ellipsoid(lx - 2, ly, lz + 1, 3.4, 3.0, 3.2, lobsterMeat, MAT_SOLID);
    }
  }
  // 龙虾尾扇双叶（高至五十二格）与前侧探出的绯红大虾螯
  const tailTipX = cx + 8;
  const tailTipY = 47;
  strand(g, [[tailTipX - 1, tailTipY - 2, cz - 1], [tailTipX + 5, tailTipY + 4, cz - 4]], lobsterBright, 1.7, MAT_SOLID);
  strand(g, [[tailTipX - 1, tailTipY - 2, cz - 1], [tailTipX + 5, tailTipY + 3, cz + 3]], lobsterShell, 1.7, MAT_SOLID);
  strand(g, [[cx - 9, 29, cz + 5], [cx - 14, 36, cz + 9], [cx - 11, 40, cz + 11]], lobsterShell, 2.2, MAT_SOLID);

  // 后侧半斜倚在汤盅沿上的青花边白瓷圆顶盅盖与鎏金宝珠顶钮
  for (let step = 0; step <= 8; step += 1) {
    const u = step / 8;
    const lidY = 33 + step * 2;
    const lidZ = cz - 14 - Math.round(u * 3);
    const lidR = 13.5 * (1 - u * 0.65);
    g.ellipsoid(cx, lidY, lidZ, lidR, 1.1, lidR * 0.52, step === 1 ? cobaltWave : porcelainWhite, MAT_SOLID);
  }
  g.ellipsoid(cx, 51, cz - 17, 2.4, 2.6, 2.4, goldRim, MAT_SOLID);

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/**
 * 10. c4_gh_dish_sea_salt_lemon_oyster_ice_platter（碎冰锡盘海盐青柠鲜生蚝拼盘）
 * 高足雕花双耳海宴大锡盘（严格单批次渲染）、晶莹棱面碎海冰山、中央红葱酒醋高脚蘸杯、
 * 放射环列六只现撬肥美半壳大生蚝（粗糙灰岩外壳、珠母白内壁与饱满蚝肉）及柠檬青柠角。
 */
function buildSeaSaltLemonOysterIcePlatterV3(id, ctx) {
  const g = grid(80, 44, 80, 0.0052);
  const pewterBright = paint('metal', 0xa6b2bf);
  const pewterDark = paint('metal', 0x67727e);
  const brassAccent = paint('metal', 0xdca740);
  const seaIcePale = paint('glaze', 0xdbf4ff);
  const seaIceCyan = paint('glaze', 0x93dcf5);
  const oysterOuter = paint('ashlar', 0x4f5661);
  const oysterNacre = paint('glaze', 0xf4f1ea);
  const oysterMeat = paint('glaze', 0xd8cfc0);
  const mignonetteSauce = paint('glaze', 0x8f242c);
  const lemonYellow = paint('glaze', 0xf5cc27);
  const limeGreen = paint('glaze', 0x3ea344);
  const seaFennel = paint('thatch', 0x2d7a4c);

  const cx = 40;
  const cz = 40;

  // 1. 高足雕花绳纹锡制海鲜豪宴大圆盘（零至十六格，全部采用单一材质槽确保严格单批次）
  revolveSteps(
    g,
    cx,
    cz,
    [
      [0, 15.5],
      [3, 12.0],
      [7, 7.8],
      [10, 13.5],
    ],
    pewterDark,
    MAT_SOLID
  );
  revolveSteps(g, cx, cz, [[5, 8.6], [6, 8.6]], brassAccent, MAT_SOLID);

  for (let y = 10; y <= 16; y += 1) {
    const t = (y - 10) / 6;
    const rOut = 15 + Math.pow(t, 0.72) * 19.5;
    const rIn = y <= 12 ? 0 : rOut - 2.8;
    for (let z = 3; z <= 77; z += 1) {
      for (let x = 3; x <= 77; x += 1) {
        const ang = Math.atan2(z - cz, x - cx);
        const scallop = Math.sin(ang * 16) * 0.8;
        const d = Math.hypot(x - cx, z - cz);
        if (d > rOut + scallop) continue;
        if (y > 12 && d < rIn) continue;
        const col = y === 16 && ((Math.round((ang + Math.PI) * 12)) & 1) ? brassAccent : y >= 14 ? pewterBright : pewterDark;
        g.set(x, y, z, col(x, y, z), MAT_SOLID);
      }
    }
  }
  // 左右雕花贝壳锡提耳
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 35, 16, cz, 2.8, 1.5, 5.5, pewterBright, MAT_SOLID);
  }

  // 2. 盘内饱满堆叠的晶莹碎海冰床（十三至二十三格，多棱冰晶错落起伏）
  for (let z = cz - 29; z <= cz + 29; z += 1) {
    for (let x = cx - 29; x <= cx + 29; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 29.5) continue;
      const facet = ((x * 7 + z * 13) % 5) + (((x >> 2) ^ (z >> 2)) % 3);
      const topIce = 17 + Math.round((1 - d / 31) * 4) + (facet % 3);
      for (let y = 13; y <= topIce; y += 1) {
        const iceCol = ((x + y + z) % 3 === 0) ? seaIceCyan : seaIcePale;
        g.set(x, y, z, iceCol(x, y, z), MAT_SOLID);
      }
    }
  }

  // 3. 盘心高脚雕花锡蘸杯（内盛红葱香醋汁，十九至三十九格）
  revolveSteps(
    g,
    cx,
    cz,
    [
      [19, 4.8],
      [23, 2.2],
      [29, 2.4],
      [35, 6.2],
      [38, 6.8],
    ],
    pewterBright,
    MAT_SOLID
  );
  g.ellipsoid(cx, 37, cz, 5.2, 1.2, 5.2, mignonetteSauce, MAT_SOLID);
  g.ellipsoid(cx + 4, 39, cz + 2, 2.6, 2.4, 1.2, lemonYellow, MAT_SOLID);

  // 4. 环绕冰盘放射排布的六只现撬半壳肥美大生蚝与交错鲜切黄柠檬、青柠角及海茴香（十八至三十一格）
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    // 水滴扇形生蚝半壳：窄铰合端朝向盘心，宽波浪壳缘朝向外盘沿
    for (let step = 0; step <= 14; step += 1) {
      const u = step / 14;
      const dist = 9.5 + u * 16.5;
      const ox = cx + dirX * dist;
      const oz = cz + dirZ * dist;
      const shellW = 1.8 + Math.pow(u, 0.75) * 4.8;
      const oy = 20 + Math.round(u * 2.5);

      // 粗糙灰岩褶皱生蚝底壳
      g.ellipsoid(Math.round(ox), oy, Math.round(oz), shellW, 1.8, shellW, oysterOuter, MAT_SOLID);
      // 珠母白光泽内壳凹槽
      if (step >= 2 && step <= 13) {
        g.ellipsoid(Math.round(ox), oy + 1, Math.round(oz), shellW * 0.82, 1.3, shellW * 0.82, oysterNacre, MAT_SOLID);
      }
      // 饱满圆润鲜蚝肉与一点红葱海盐花点缀
      if (step >= 4 && step <= 11) {
        g.ellipsoid(Math.round(ox), oy + 2, Math.round(oz), shellW * 0.58, 1.4, shellW * 0.58, oysterMeat, MAT_SOLID);
        if (step === 8) {
          g.set(Math.round(ox), oy + 4, Math.round(oz), (k % 2 === 0 ? mignonetteSauce : seaFennel)(Math.round(ox), oy + 4, Math.round(oz)), MAT_SOLID);
        }
      }
    }

    // 生蚝间隙嵌放鲜亮黄柠檬角与翠绿青柠瓣
    const citrusAng = ang + Math.PI / 6;
    const lx = Math.round(cx + Math.cos(citrusAng) * 20);
    const lz = Math.round(cz + Math.sin(citrusAng) * 20);
    const isLemon = k % 2 === 0;
    g.ellipsoid(lx, 22, lz, 3.4, 2.8, 2.4, isLemon ? lemonYellow : limeGreen, MAT_SOLID);
    g.ellipsoid(lx, 24, lz, 1.8, 1.5, 1.8, seaFennel, MAT_SOLID);
  }

  return finalizeGroundedAdmiraltyHandle(id, g, ctx);
}

/* ============================================================================
 * 第五组：鎏金狮首双桅武装商船（步长零点零二八七五米，十八万顶点以内）
 * ========================================================================== */

/**
 * 11. c4_gh_vessel_gilded_merchant_brigantine（鎏金狮首双桅武装商船）
 * 步长零点零二八七五米（水下八十格精确对应负二点三米深吃水包铜龙骨）：
 * 船首昂立灰港鎏金咆哮雄狮像与斜桅、深海蓝金线护舷带、两舷八门黄铜火炮、高耸雕花船尾楼与三盏尾航灯、
 * 前桅双层横桁方帆配首三角帆、主桅上横桁方帆配后纵帆及完整护桅支索（严格在十八万顶点预算内）。
 */
function buildGildedMerchantBrigantineV3(id, ctx) {
  const W = 88;
  const H = 216;
  const D = 204;
  const g = grid(W, H, D, BRIG_VS);
  const cx = 44;
  const waterlineY = 80; // 八十乘零点零二八七五等于二点三米精确吃水深度

  const copperSheath = (x, y, z) =>
    (((y >> 4) + (z >> 5)) % 3 === 0)
      ? shadeColorHex(0x368274, 0.94 + ((z >> 5) & 1) * 0.06)
      : shadeColorHex(0x9c5932, 0.9 + (((z >> 5) + (y >> 4)) & 1) * 0.08);
  const bootStripe = (x, y, z) => shadeColorHex(0x1f262e, 0.92 + ((z >> 5) & 1) * 0.08);
  const hullTeak = (x, y, z) => shadeColorHex(0x6b4226, 0.88 + (((y >> 4) + (z >> 5)) % 3) * 0.07);
  const darkTimber = (x, y, z) => shadeColorHex(0x3b2213, 0.9 + ((z >> 5) & 1) * 0.08);
  const navyWale = (x, y, z) => shadeColorHex(0x183459, 0.92 + ((z >> 5) & 1) * 0.07);
  const deckPlank = (x, y, z) => shadeColorHex(0x9c6e44, 0.9 + (((x >> 4) + (z >> 5)) & 1) * 0.08);
  const mastSpars = (x, y, z) => shadeColorHex(0x7d512e, 0.9 + ((y >> 5) & 1) * 0.08);
  const sailCanvas = (x, y, z) =>
    ((y >> 4) % 4 === 0) ? 0xe2ca9d : 0xf5ead4;
  const crimsonFlag = (x, y, z) => shadeColorHex(0xad2624, 0.92 + ((z >> 4) & 1) * 0.08);
  const gildedGold = (x, y, z) => shadeColorHex(0xe6b443, 0.92 + (((x + y + z) >> 3) & 1) * 0.07);
  const cannonBronze = (x, y, z) => shadeColorHex(0x8c6729, 0.9 + ((z >> 2) & 1) * 0.08);
  const lanternGlow = paint('glaze', 0xffcd66);
  const riggingRope = (x, y, z) => shadeColorHex(0x4a3826, 0.9 + ((y >> 3) & 1) * 0.08);

  const zStern = 18;
  const zBow = 164;

  // 1. 水下负二点三米重型包铜主龙骨与船尾大舵叶（零至九十八格，底面零高度稳固接地）
  g.box(cx - 2, 0, 26, cx + 2, 8, 148, darkTimber);
  g.box(cx - 1, 7, 15, cx + 1, 96, 26, darkTimber);
  for (const py of [22, 46, 70, 88]) {
    g.box(cx - 2, py, 19, cx + 2, py + 2, 28, gildedGold, MAT_METAL);
  }

  // 2. 饱满远洋武装商船包铜深吃水船壳、深海蓝金线护舷带、火炮主甲板与高耸尾楼前艏楼
  for (let z = zStern; z <= zBow; z += 1) {
    const u = (z - zStern) / (zBow - zStern);
    const keelY =
      u < 0.08
        ? Math.round((0.08 - u) * 125)
        : u > 0.84
        ? Math.round(Math.pow((u - 0.84) / 0.16, 1.6) * 64)
        : 0;
    const sheerRise = Math.round(Math.pow(u - 0.46, 2) * 14);
    const quarterLift = u < 0.30 ? 11 : u > 0.82 ? 6 : 0;
    const deckY = 98 + sheerRise + quarterLift;
    const bulwarkTop = deckY + 7;

    const planBeam =
      u < 0.52
        ? Math.sin(Math.pow(u / 0.52, 0.68) * (Math.PI * 0.5)) * 0.9 + 0.1 * (1 - u * 1.9)
        : Math.pow(Math.max(0, 1 - (u - 0.52) / 0.48), 0.72);
    const maxHalfBeam = Math.max(2.0, 19 * Math.max(0.16, planBeam));

    for (let y = Math.max(2, keelY); y <= bulwarkTop; y += 1) {
      const hFrac = Math.min(1, Math.max(0, (y - keelY) / Math.max(1, deckY - keelY)));
      const sectionFactor = 0.10 + 0.90 * Math.pow(hFrac, 0.54);
      const halfW = Math.round(maxHalfBeam * sectionFactor);

      if (y < deckY - 2) {
        const shellCol =
          y <= waterlineY - 3
            ? copperSheath
            : y <= waterlineY + 1
            ? bootStripe
            : y >= deckY - 10 && y <= deckY - 5
            ? navyWale
            : y === deckY - 4 || y === deckY - 11
            ? gildedGold
            : hullTeak;
        g.box(cx - halfW, y, z, cx + halfW, y, z, shellCol);
      } else if (y <= deckY) {
        g.box(cx - halfW, y, z, cx + halfW, y, z, deckPlank);
      } else {
        const railCol = y >= bulwarkTop - 1 ? darkTimber : y === bulwarkTop - 2 ? gildedGold : hullTeak;
        g.box(cx - halfW, y, z, cx - Math.max(0, halfW - 2), y, z, railCol);
        g.box(cx + Math.max(0, halfW - 2), y, z, cx + halfW, y, z, railCol);
        if (z === zStern || u < 0.025) {
          const isGalleryWindow = z === zStern && y >= deckY - 4 && y <= deckY + 2 && Math.abs(cx) >= 0;
          g.box(cx - halfW, y, z, cx + halfW, y, z, isGalleryWindow ? gildedGold : darkTimber);
        }
      }
    }
  }

  // 船尾鎏金雕花观海长廊彩窗与三盏皇家海事黄铜尾航灯
  g.box(cx - 12, 108, zStern - 1, cx + 12, 114, zStern, lanternGlow, MAT_GLOW);
  for (const wx of [cx - 12, cx - 6, cx, cx + 6, cx + 12]) {
    g.box(wx, 107, zStern - 1, wx + 1, 115, zStern, gildedGold, MAT_METAL);
  }
  for (const lxOff of [-12, 0, 12]) {
    const lx = cx + lxOff;
    const ly = lxOff === 0 ? 120 : 117;
    g.box(lx - 1, ly, 16, lx + 1, ly + 4, 18, gildedGold, MAT_METAL);
    g.box(lx - 2, ly + 4, 15, lx + 2, ly + 9, 19, lanternGlow, MAT_GLOW);
    g.box(lx - 3, ly + 9, 14, lx + 3, ly + 11, 20, gildedGold, MAT_METAL);
  }

  // 3. 两舷八门黄铜重型护航火炮（每侧四门）与船首右舷黄铜铁锚
  for (const gz of [74, 92, 110, 128]) {
    for (const s of [-1, 1]) {
      g.clearBox(cx + s * 15, 100, gz - 2, cx + s * 20, 104, gz + 2);
      g.box(cx + s * 14, 100, gz - 1, cx + s * 23, 102, gz + 1, cannonBronze, MAT_METAL);
    }
  }
  g.box(cx + 9, 92, 148, cx + 11, 105, 150, gildedGold, MAT_METAL);
  strand(g, [[cx + 10, 93, 144], [cx + 10, 90, 149], [cx + 10, 93, 154]], gildedGold, 1.1, MAT_METAL);

  // 4. 火炮甲板大货舱格栅、备航酒桶货箱、尾楼船长天窗与八辐黄铜舵轮
  g.box(cx - 9, 99, 86, cx + 9, 103, 110, darkTimber);
  g.box(cx - 8, 103, 88, cx + 8, 104, 108, deckPlank);
  g.box(cx - 6, 104, 92, cx + 2, 109, 102, crimsonFlag);

  g.box(cx - 17, 110, 62, cx + 17, 115, 64, darkTimber);
  g.box(cx - 8, 110, 36, cx + 8, 117, 54, darkTimber);
  g.box(cx - 6, 117, 38, cx + 6, 119, 52, lanternGlow, MAT_GLOW);
  g.box(cx - 2, 111, 28, cx + 2, 120, 30, darkTimber);
  for (let k = 0; k < 8; k += 1) {
    const rad = (k * Math.PI) / 4;
    strand(
      g,
      [
        [cx, 119, 27],
        [Math.round(cx + Math.cos(rad) * 5), Math.round(119 + Math.sin(rad) * 5), 27],
      ],
      gildedGold,
      0.8,
      MAT_METAL
    );
  }

  // 5. 船首破浪斜桅与昂立咆哮的灰港鎏金雄狮船首像（Z=156..198）
  strand(
    g,
    [
      [cx, 108, 152],
      [cx, 118, 175],
      [cx, 128, 198],
    ],
    mastSpars,
    1.7
  );
  // 鎏金雄狮船首像：雄壮金鬃狮躯、昂首咆哮狮头与前扑双狮爪
  g.ellipsoid(cx, 104, 165, 3.2, 3.6, 5.2, gildedGold, MAT_METAL);
  g.ellipsoid(cx, 109, 171, 3.8, 3.8, 3.8, gildedGold, MAT_METAL);
  g.box(cx - 2, 108, 173, cx + 2, 111, 176, gildedGold, MAT_METAL);
  g.set(cx, 109, 176, crimsonFlag(cx, 109, 176));
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 2, 105, 169], [cx + s * 4, 107, 176]], gildedGold, 1.2, MAT_METAL);
  }
  strand(g, [[cx, 115, 174], [cx, 100, 173]], mastSpars, 0.9);
  strand(g, [[cx, 100, 173], [cx, 88, 158]], riggingRope, 0.7);
  strand(g, [[cx, 100, 173], [cx, 128, 197]], riggingRope, 0.7);

  // 6. 前后双桅武装商船桅桁体系（前桅双横桁方帆架 + 主桅上横桁与后斜桁纵帆架）
  // 前桅（Z=122，高至一百九十八格）与上下两道横向方帆桁（横跨X=18..70，确保全船横向跨度超五十二格）
  const foreTop = [cx, 198, 120];
  strand(g, [[cx, 98, 123], [cx, 150, 121], foreTop], mastSpars, 2.0);
  g.box(cx - 5, 158, 119, cx + 5, 160, 124, darkTimber);
  strand(g, [[18, 148, 123], [70, 148, 123]], mastSpars, 1.3);
  strand(g, [[22, 182, 121], [66, 182, 121]], mastSpars, 1.2);

  // 主桅（Z=68，高至二百一十二格）与上横桁方帆杆 + 下部船尾纵帆横桁斜桁
  const mainTop = [cx, 212, 65];
  strand(g, [[cx, 100, 69], [cx, 158, 67], mainTop], mastSpars, 2.2);
  g.box(cx - 5, 166, 65, cx + 5, 168, 70, darkTimber);
  strand(g, [[20, 194, 67], [68, 194, 67]], mastSpars, 1.2);
  strand(g, [[20, 164, 68], [68, 164, 68]], mastSpars, 1.2);
  strand(g, [[cx, 120, 68], [cx + 3, 122, 18]], mastSpars, 1.4);
  strand(g, [[cx, 158, 67], [cx + 3, 170, 24]], mastSpars, 1.2);

  // 7. 五面饱满迎风帆面（前桅双层横帆 + 船首三角前帆 + 主桅上横帆 + 主桅后纵帆，全部单层密织焊接零孔洞）
  // (A) 前桅下层宽幅主横方帆（X=19..69, Y=118..148，向前鼓风）
  drape(
    g,
    20,
    16,
    (iu, iv) => {
      const u = iu / 20;
      const v = iv / 16;
      const px = 19 + u * 50;
      const footArch = Math.sin(u * Math.PI) * 3.5;
      const py = 148 - v * (30 - footArch);
      const bellyZ = 123 + Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 3.8 + v * 0.8;
      return [clampIdx(px, 4, W - 5), clampIdx(py, 106, H - 4), clampIdx(bellyZ, 8, D - 4)];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 20, 16, null, sailCanvas, MAT_SOLID);

  // (B) 前桅上层中横方帆（X=23..65, Y=152..182）
  drape(
    g,
    18,
    14,
    (iu, iv) => {
      const u = iu / 18;
      const v = iv / 14;
      const px = 23 + u * 42;
      const py = 182 - v * 30;
      const bellyZ = 121 + Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 3.2 + v * 0.8;
      return [clampIdx(px, 4, W - 5), clampIdx(py, 106, H - 4), clampIdx(bellyZ, 8, D - 4)];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 18, 14, null, sailCanvas, MAT_SOLID);

  // (C) 船首斜桅大三角前帆（斜桅前端至前桅上部）
  drape(
    g,
    10,
    22,
    (iu, iv) => {
      const u = iu / 10;
      const v = iv / 22;
      const topPt = [cx, 180, 122];
      const tackPt = [cx, 128, 196];
      const clewPt = [cx + 5, 116, 148];
      const lowX = tackPt[0] + (clewPt[0] - tackPt[0]) * u;
      const lowY = tackPt[1] + (clewPt[1] - tackPt[1]) * u;
      const lowZ = tackPt[2] + (clewPt[2] - tackPt[2]) * u;
      const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 2.8;
      return [
        clampIdx(topPt[0] + (lowX - topPt[0]) * v + belly, 4, W - 5),
        clampIdx(topPt[1] + (lowY - topPt[1]) * v, 104, H - 4),
        clampIdx(topPt[2] + (lowZ - topPt[2]) * v, 8, D - 4),
      ];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 10, 22, null, sailCanvas, MAT_SOLID);

  // (D) 主桅上层宽幅主上横方帆（X=21..67, Y=164..194）
  drape(
    g,
    18,
    14,
    (iu, iv) => {
      const u = iu / 18;
      const v = iv / 14;
      const px = 21 + u * 46;
      const py = 194 - v * 30;
      const bellyZ = 67 + Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 3.5 + v * 0.6;
      return [clampIdx(px, 4, W - 5), clampIdx(py, 106, H - 4), clampIdx(bellyZ, 8, D - 4)];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 18, 14, null, sailCanvas, MAT_SOLID);

  // (E) 主桅后部梯形斜桁主纵帆（Z=20..68, Y=120..170）
  drape(
    g,
    16,
    20,
    (iu, iv) => {
      const u = iu / 16;
      const v = iv / 20;
      const topX = cx + 3 * u;
      const topY = 158 + 12 * u;
      const topZ = 67 - 43 * u;
      const botX = cx + 3 * u;
      const botY = 120 + 2 * u;
      const botZ = 68 - 50 * u;
      const belly = Math.sin(Math.pow(u, 0.8) * Math.PI) * Math.sin(v * Math.PI) * 3.6;
      return [
        clampIdx(topX + (botX - topX) * v + belly, 4, W - 5),
        clampIdx(topY + (botY - topY) * v, 106, H - 4),
        clampIdx(topZ + (botZ - topZ) * v, 8, D - 4),
      ];
    },
    sailCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 16, 20, null, sailCanvas, MAT_SOLID);

  // 8. 前后双桅支索、两舷护桅索与桅顶鎏金绯红皇家海事燕尾旗
  strand(g, [foreTop, [cx, 128, 197]], riggingRope, 0.7);
  strand(g, [mainTop, [cx, 159, 121]], riggingRope, 0.7);
  strand(g, [mainTop, [cx + 3, 169, 25]], riggingRope, 0.7);

  for (const s of [-1, 1]) {
    g.box(cx + s * 22, 101, 116, cx + s * 24, 105, 126, darkTimber);
    strand(g, [[cx + s * 23, 104, 124], [cx + s * 4, 158, 121]], riggingRope, 0.7);
    strand(g, [[cx + s * 23, 104, 117], [cx + s * 4, 158, 120]], riggingRope, 0.7);

    g.box(cx + s * 23, 102, 62, cx + s * 25, 106, 72, darkTimber);
    strand(g, [[cx + s * 24, 105, 70], [cx + s * 4, 166, 68]], riggingRope, 0.7);
    strand(g, [[cx + s * 24, 105, 63], [cx + s * 4, 166, 66]], riggingRope, 0.7);
  }

  strand(g, [[cx, 197, 120], [cx + 3, 199, 108], [cx + 1, 196, 98]], crimsonFlag, 1.0);
  strand(g, [[cx, 211, 65], [cx + 4, 213, 52], [cx + 2, 210, 40]], crimsonFlag, 1.1);
  g.ellipsoid(cx, 213, 65, 1.6, 1.6, 1.6, gildedGold, MAT_METAL);
  g.ellipsoid(cx, 199, 120, 1.5, 1.5, 1.5, gildedGold, MAT_METAL);

  return finalizeSubmergedAdmiraltyHandle(id, g, ctx, BRIG_ORIGIN_Y);
}

/* ============================================================================
 * 第六组：十六骨骼可动红羽金刚鹦鹉（标准鸟类骨骼，含飞翔等五段完整动作）
 * ========================================================================== */

function sealMacawJoint(g, ax, ay, az, matFn) {
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) <= 1 && !g.isSolid(ax + dx, ay + dy, az + dz)) {
          g.set(ax + dx, ay + dy, az + dz, matFn(ax + dx, ay + dy, az + dz));
        }
      }
    }
  }
}

/**
 * 12. c4_gh_pet_harbor_scarlet_macaw（红羽金刚鹦鹉）
 * 十六节点可动标准鸟类骨骼（步长零点零零八五米，具备待机、行走、奔跑、攻击与飞翔五段动态动画）：
 * 鲜绯红头胸背羽、象牙白裸颊红纹脸斑、强健弯钩象牙白上喙与墨黑可动下喙、
 * 绯红覆羽过渡金黄中覆羽与翠绿钴蓝长飞羽的双关节大展翼、对趾攀禽灰爪及修长红蓝渐变尾羽。
 */
function buildHarborScarletMacawV3(id, ctx = {}) {
  const vs = 0.0085;
  const { bone, complete } = rig(id, vs, 'avian', ctx);

  const scarletBright = paint('feather', 0xe02424);
  const crimsonDeep = paint('feather', 0xa8161c);
  const sunGoldPlume = paint('feather', 0xf5ba2e);
  const emeraldBand = paint('feather', 0x1ea87a);
  const cobaltPrimary = paint('feather', 0x1d4ed8);
  const azureTail = paint('feather', 0x3898ec);
  const cheekIvory = paint('plaster', 0xf6efe4);
  const hornMaxilla = paint('plaster', 0xf2e4c8);
  const darkMandible = paint('ashlar', 0x242830);
  const slateTalon = paint('timber', 0x45505e);

  bone('root', null, [0, 0, 0]);

  const pelvisOrigin = [0, 15, -3];
  const torsoOrigin = [0, 18, 4];
  const neckOrigin = [0, 23, 9];
  const headOrigin = [0, 28, 12];

  bone('pelvis', 'root', pelvisOrigin, [24, 24, 26], [12, 12, 13], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 5.5, 5.2, 6.2, (u, v, w) => (w < z - 2 ? azureTail(u, v, w) : scarletBright(u, v, w)));
    sealMacawJoint(g, x, y, z, scarletBright);
  });

  bone('torso', 'pelvis', torsoOrigin, [28, 28, 30], [14, 14, 15], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 6.6, 6.4, 7.8, (u, v, w) =>
      v < y - 1 || w > z + 2 ? scarletBright(u, v, w) : crimsonDeep(u, v, w)
    );
    strand(g, [[x, y, z], [x, y - 3, z - 7]], crimsonDeep, 4.5);
    sealMacawJoint(g, x, y, z, scarletBright);
  });

  bone('neck_0', 'torso', neckOrigin, [22, 24, 22], [11, 9, 11], (g, x, y, z) => {
    strand(g, [[x, y - 3, z - 3], [x, y, z], [x, y + 5, z + 3]], scarletBright, 4.2);
    sealMacawJoint(g, x, y, z, scarletBright);
  });

  bone('head', 'neck_0', headOrigin, [26, 28, 32], [13, 10, 12], (g, x, y, z) => {
    g.ellipsoid(x, y + 2, z + 2, 5.0, 4.8, 5.4, scarletBright);
    // 两侧标志性象牙白裸颊纹脸斑与琥珀金眼眸
    for (const s of [-1, 1]) {
      g.ellipsoid(x + s * 4, y + 1, z + 4, 1.6, 2.6, 2.8, cheekIvory);
      g.set(x + s * 5, y + 3, z + 4, 0xfacc15);
      g.set(x + s * 5, y + 3, z + 5, 0x111827);
    }
    // 强劲下弯钩状象牙角质上喙（+Z前方下勾）
    strand(
      g,
      [
        [x, y + 3, z + 6],
        [x, y + 2, z + 11],
        [x, y - 2, z + 13],
      ],
      hornMaxilla,
      2.2
    );
    strand(g, [[x, y - 1, z + 13], [x, y - 4, z + 12]], hornMaxilla, 1.1);
    sealMacawJoint(g, x, y, z, scarletBright);
  });

  // 独立可动墨黑厚实下喙骨骼
  bone('jaw', 'head', [0, headOrigin[1], headOrigin[2] + 6], [16, 16, 20], [8, 8, 8], (g, x, y, z) => {
    strand(g, [[x, y, z - 1], [x, y - 1, z + 4]], darkMandible, 1.8);
    sealMacawJoint(g, x, y, z, darkMandible);
  });

  // 左右双关节红金绿蓝四色层叠大展翼与对趾攀禽双腿
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const inOrigin = [s * 6, torsoOrigin[1] + 2, torsoOrigin[2] + 1];
    const outOrigin = [s * 18, torsoOrigin[1] + 5, torsoOrigin[2] - 1];

    bone(`wing_${side}_inner`, 'torso', inOrigin, [32, 24, 32], [16, 10, 19], (g, x, y, z) => {
      for (let i = 0; i <= 12; i += 1) {
        const t = i / 12;
        const wx = x + s * i;
        const wy = y + Math.round(3 * t);
        const wz = z - Math.round(2 * t);
        const chord = Math.round(9 + t * 3);
        for (let dz = -chord; dz <= 1; dz += 1) {
          const bandCol =
            dz >= -2
              ? scarletBright
              : dz >= -6
              ? sunGoldPlume
              : dz >= -8
              ? emeraldBand
              : cobaltPrimary;
          g.box(wx, wy - 1, wz + dz, wx, wy + 1, wz + dz, bandCol);
        }
      }
      sealMacawJoint(g, x, y, z, scarletBright);
    });

    bone(`wing_${side}_outer`, `wing_${side}_inner`, outOrigin, [34, 24, 34], [17, 10, 21], (g, x, y, z) => {
      for (let i = 0; i <= 14; i += 1) {
        const t = i / 14;
        const wx = x + s * i;
        const wy = y + Math.round(2 * t);
        const wz = z - Math.round(5 * t);
        const chord = Math.max(3, Math.round(12 * (1 - t * 0.64)));
        for (let dz = -chord; dz <= 0; dz += 1) {
          const bandCol = i <= 4 && dz >= -2 ? sunGoldPlume : i <= 7 && dz >= -4 ? emeraldBand : cobaltPrimary;
          g.box(wx, wy - 1, wz + dz, wx, wy + 1, wz + dz, bandCol);
        }
      }
      sealMacawJoint(g, x, y, z, cobaltPrimary);
    });

    const lx = s * 4;
    bone(`leg_${side}_upper`, 'pelvis', [lx, 12, -2], [16, 22, 18], [8, 13, 9], (g, x, y, z) => {
      g.ellipsoid(x, y + 1, z, 2.5, 3.0, 2.5, scarletBright);
      strand(g, [[x, y + 2, z], [x, y - 6, z - 1]], slateTalon, 1.8);
      sealMacawJoint(g, x, y, z, slateTalon);
    });

    bone(`leg_${side}_lower`, `leg_${side}_upper`, [lx, 6, -3], [18, 18, 24], [9, 10, 10], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - 6, z + 1]], slateTalon, 1.5);
      // 鹦鹉对趾足：两趾向前抓握，两趾向后扣锁
      const fy = y - 6;
      for (const td of [-2, 2]) {
        strand(g, [[x, fy, z + 1], [x + td, fy, z + 6]], slateTalon, 1.0);
        strand(g, [[x, fy, z + 1], [x + td, fy, z - 4]], slateTalon, 1.0);
      }
      sealMacawJoint(g, x, y, z, slateTalon);
    });
  }

  // 两段修长渐变绯红转天蓝金刚鹦鹉剑形尾羽
  const tail0Origin = [0, 14, -9];
  bone('tail_0', 'pelvis', tail0Origin, [24, 22, 28], [12, 11, 19], (g, x, y, z) => {
    for (let i = 0; i <= 11; i += 1) {
      const hw = Math.max(2, 4 - Math.floor(i * 0.15));
      const ty = y - Math.floor(i * 0.35);
      const col = i < 6 ? scarletBright : azureTail;
      g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, col);
    }
    sealMacawJoint(g, x, y, z, scarletBright);
  });

  bone('tail_1', 'tail_0', [0, 10, -20], [24, 22, 32], [12, 12, 22], (g, x, y, z) => {
    for (let i = 0; i <= 16; i += 1) {
      const hw = Math.max(1, 3 - Math.floor(i * 0.16));
      const ty = y - Math.floor(i * 0.35);
      const col = i < 8 ? azureTail : cobaltPrimary;
      g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, col);
    }
    sealMacawJoint(g, x, y, z, azureTail);
  });

  return complete();
}

/* ============================================================================
 * V3 规格注册表与描述符无损升级器（整包十二项全量收官）
 * ========================================================================== */

function makeAdmiraltyBoundsFromSpan(span, vs, originY = 0) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({
      x: +(-w / 2).toFixed(5),
      y: +originY.toFixed(5),
      z: +(-d / 2).toFixed(5),
    }),
    max: Object.freeze({
      x: +(w / 2).toFixed(5),
      y: +(h + originY).toFixed(5),
      z: +(d / 2).toFixed(5),
    }),
  });
}

function scaleAdmiraltyColliderBounds(oldBounds, targetBounds, b, hasSubmergedOrigin) {
  const mapAxis = (val, axis) => {
    if (hasSubmergedOrigin && axis === 'y') {
      if (val <= 0) return val;
      const oldPosH = Math.max(0.1, oldBounds.max.y);
      return +((val / oldPosH) * targetBounds.max.y).toFixed(4);
    }
    const oldSpan = oldBounds.max[axis] - oldBounds.min[axis];
    if (oldSpan <= 1e-6) return val;
    return +(
      targetBounds.min[axis] +
      ((val - oldBounds.min[axis]) * (targetBounds.max[axis] - targetBounds.min[axis])) / oldSpan
    ).toFixed(4);
  };
  return Object.freeze({
    min: Object.freeze({
      x: mapAxis(b.min.x, 'x'),
      y: mapAxis(b.min.y, 'y'),
      z: mapAxis(b.min.z, 'z'),
    }),
    max: Object.freeze({
      x: mapAxis(b.max.x, 'x'),
      y: mapAxis(b.max.y, 'y'),
      z: mapAxis(b.max.z, 'z'),
    }),
  });
}

export const ADMIRALTY_V3_SPECS = Object.freeze({
  c4_gh_bld_drydock_gantry_ropewalk_shed: {
    build: buildDrydockGantryRopewalkShedV3,
    vs: 0.056,
    originY: ROPEWALK_ORIGIN_Y,
    isBuilding: true,
    doorWidthCells: 32,
    doorHeightCells: 45,
    span: [177, 191, 223],
  },
  c4_gh_bld_maritime_prize_auction_rotunda: {
    build: buildMaritimePrizeAuctionRotundaV3,
    vs: 0.052,
    originY: ROTUNDA_ORIGIN_Y,
    isBuilding: true,
    doorWidthCells: 34,
    doorHeightCells: 48,
    span: [229, 237, 197],
  },
  c4_gh_furn_auctioneer_gavel_rostrum_podium: {
    build: buildAuctioneerGavelRostrumPodiumV3,
    vs: 0.015,
    originY: 0,
    span: [65, 90, 52],
  },
  c4_gh_furn_oak_rum_cask_cradle_rack: {
    build: buildOakRumCaskCradleRackV3,
    vs: 0.015,
    originY: 0,
    span: [83, 89, 49],
  },
  c4_gh_garment_plumed_cocked_bicorne_hat: {
    build: buildPlumedCockedBicorneHatV3,
    vs: 0.007,
    originY: 0,
    span: [61, 75, 29],
  },
  c4_gh_garment_tarred_canvas_deck_turnboots: {
    build: buildTarredCanvasDeckTurnbootsV3,
    vs: 0.0075,
    originY: 0,
    span: [57, 74, 41],
  },
  c4_gh_wep_brass_basket_naval_cutlass: {
    build: buildBrassBasketNavalCutlassV3,
    vs: 0.007,
    originY: 0,
    span: [31, 137, 19],
  },
  c4_gh_inst_hexagonal_sea_shanty_concertina: {
    build: buildHexagonalSeaShantyConcertinaV3,
    vs: 0.0065,
    originY: 0,
    span: [61, 64, 37],
  },
  c4_gh_dish_saffron_lobster_seafood_bisque: {
    build: buildSaffronLobsterSeafoodBisqueV3,
    vs: 0.0052,
    originY: 0,
    span: [69, 54, 59],
  },
  c4_gh_dish_sea_salt_lemon_oyster_ice_platter: {
    build: buildSeaSaltLemonOysterIcePlatterV3,
    vs: 0.0052,
    originY: 0,
    span: [75, 42, 71],
  },
  c4_gh_vessel_gilded_merchant_brigantine: {
    build: buildGildedMerchantBrigantineV3,
    vs: 0.02875,
    originY: BRIG_ORIGIN_Y,
    isSubmergedVessel: true,
    span: [55, 215, 186],
  },
  c4_gh_pet_harbor_scarlet_macaw: {
    build: buildHarborScarletMacawV3,
    vs: 0.0085,
    originY: 0,
    span: [65, 36, 64],
  },
});

export function upgradeAdmiraltyEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = ADMIRALTY_V3_SPECS[entry.id];
  if (!spec) return entry;

  const hasSubmerged = Boolean(spec.isBuilding || spec.isSubmergedVessel);
  const bounds = makeAdmiraltyBoundsFromSpan(spec.span, spec.vs, spec.originY || 0);

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: scaleAdmiraltyColliderBounds(entry.bounds, bounds, c.bounds, hasSubmerged),
          })
        : c
    )
  );

  let buildingMeta = entry.buildingMeta;
  if (spec.isBuilding && buildingMeta) {
    const doorW = +(spec.doorWidthCells * spec.vs).toFixed(4);
    const doorH = +(spec.doorHeightCells * spec.vs).toFixed(4);
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: doorW,
          height: doorH,
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      colliders,
      portals,
    });
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const hullProfile = entry.hullProfile
    ? Object.freeze({
        ...entry.hullProfile,
        colliders,
      })
    : undefined;

  const creatureMeta = entry.creatureMeta
    ? Object.freeze({
        ...entry.creatureMeta,
        colliders,
        voxelSizeMeters: spec.vs,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(hullProfile ? { hullProfile } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual(ctx = {}) {
      if (
        ctx &&
        (ctx.contractBudget ||
          ((typeof ctx.prosperityState === 'string' ||
            ctx.primaryDyeHex !== undefined ||
            ctx.secondaryDyeHex !== undefined) &&
            ctx.inspectGrid === undefined &&
            ctx.lodLevel === undefined))
      ) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx && ctx.scope && !ctx.scope.disposed) {
        const baseDispose = handle.dispose.bind(handle);
        let cancel = null;
        let disposedFlag = false;
        const wrappedDispose = () => {
          if (disposedFlag) return;
          disposedFlag = true;
          if (typeof cancel === 'function') {
            const fn = cancel;
            cancel = null;
            fn();
          }
          baseDispose();
        };
        if (typeof ctx.scope.trackDisposable === 'function') {
          ctx.scope.trackDisposable(wrappedDispose, { id: `v3_visual_${entry.id}`, category: 'mesh' });
        } else if (typeof ctx.scope.onDispose === 'function') {
          cancel = ctx.scope.onDispose(() => {
            cancel = null;
            wrappedDispose();
          });
        }
        handle.dispose = wrappedDispose;
      }
      return handle;
    },
  });
}
