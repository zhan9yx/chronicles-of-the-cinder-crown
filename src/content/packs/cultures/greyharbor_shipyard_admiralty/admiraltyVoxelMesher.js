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
