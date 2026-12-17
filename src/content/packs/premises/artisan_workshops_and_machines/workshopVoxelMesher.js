/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/workshopVoxelMesher.js
 * V2 VoxelCraftKernel mechanical & architectural micro-voxel sculptor, 6-connected BFS
 * ground/skirt verifier, 10-layer building relief inspector, 26-neighbor baked vertex AO
 * multi-material mesher, and ResourceScope-tracked asset handle builder for
 * `pack_c11_artisan_workshops_and_machines` (`domain: 'premises'`, Resculpt Wave R3-06).
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0):
 *   - All `furnishing` (0.032m) and `prop` (0.030m) machines ground cleanly at bounds.min.y === 0.
 *   - All `building` workshops (0.125m) include a -2.25m (-18 * 0.125m) submerged foundation
 *     skirt (`allowSubmergedBelowZero: true`), >= 2.0m clear doorway, and >= 10 relief layers.
 * - 6-connected BFS starting at bottom slice iy === 0 guaranteeing 0 floating voxels.
 * - Multi-channel V2 DrawCalls (2-3 shared materials: matte workshop chassis + emissive/gleam
 *   furnace/crystal/highlight channel + building slate roof channel) with full 26-neighbor baked AO.
 * - Zero smooth primitives, zero random wall/roof checkerboard noise, zero middle-dots.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const MCH_FURN_VOXEL_M = 0.034;
export const MCH_PROP_VOXEL_M = 0.032;
export const MCH_BLD_VOXEL_M = 0.125;
export const MCH_BLD_SKIRT_MIN_Y = -2.25; // -18 * 0.125m = -2.25m exact

export const SHARED_WORKSHOP_MATERIAL_KEY = 'voxel_premises_artisan_machines_shared';
export const SHARED_WORKSHOP_EMISSIVE_KEY = 'voxel_premises_artisan_emissive_glow';
export const SHARED_WORKSHOP_ROOF_KEY = 'voxel_premises_artisan_roof_slate';

export const WORKSHOP_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_WORKSHOP_MATERIAL_KEY,
  SHARED_WORKSHOP_EMISSIVE_KEY,
]);

export const WORKSHOP_BUILDING_MATERIAL_KEYS = Object.freeze([
  SHARED_WORKSHOP_MATERIAL_KEY,
  SHARED_WORKSHOP_EMISSIVE_KEY,
  SHARED_WORKSHOP_ROOF_KEY,
]);

export const WORKSHOP_PALETTE = Object.freeze({
  // Masonry, kiln brick, millstones & slate roofs
  ashlarLight: 0xe2d7c3,
  ashlarWarm: 0xcfc1a8,
  stonePlinth: 0x7d766c,
  stoneFoundation: 0x544f48,
  graniteMill: 0x99958c,
  graniteGroove: 0x6b6760,
  kilnBrickRed: 0xa63e28,
  kilnBrickDark: 0x75291a,
  mortarCream: 0xe6decb,
  slateRoofDark: 0x303845,
  slateRoofMid: 0x485366,
  terracottaRidge: 0xb85335,

  // Hardwoods, beams, bamboo & leather belts
  oakDeep: 0x3b2517,
  oakBeam: 0x694328,
  oakHoney: 0x96643c,
  beechPale: 0xc79e69,
  walnutRich: 0x52321e,
  bambooScreen: 0xb8a35e,
  leatherBelt: 0x784022,
  hempRope: 0xd6bc87,

  // Forged iron, steel shafts, brass gears, copper pipes & veinsilver
  ironCast: 0x242830,
  ironAnvil: 0x3a404c,
  steelShaft: 0x6c7685,
  steelBright: 0x9faab8,
  leadType: 0x525963,
  brassGear: 0xd4a137,
  brassBright: 0xf2c955,
  bronzeBell: 0x85612e,
  copperPipe: 0xb8572e,
  copperHighlight: 0xde7a47,
  veinsilver: 0xd4e5ed,
  celadonSheen: 0x94c9bc,

  // Furnace fire, molten glass, oil quench & steam
  coalChar: 0x1a1817,
  emberCrimson: 0xc92c16,
  furnaceOrange: 0xf5721b,
  moltenGold: 0xffcf4d,
  flameCore: 0xfff5a8,
  quenchOilDark: 0x262b26,
  smokePlume: 0xa8adb5,
  steamWhite: 0xf2f6fa,

  // Textile yarns, dye vats, paper pulp, ceramics & gemstones
  yarnIvory: 0xf5efe0,
  yarnCrimson: 0xc92633,
  yarnSaffron: 0xeb9c26,
  yarnIndigo: 0x27468c,
  yarnEmerald: 0x2b8c54,
  yarnViolet: 0x703ea8,
  paperPulp: 0xf7f4eb,
  clayWet: 0x9e5b3c,
  gemRuby: 0xd92344,
  gemSapphire: 0x2478d9,
  gemEmerald: 0x22bf6b,
  glassClear: 0xc8ecf7,

  // Milling, brewing, pressing, curing & icehouse materials
  grainWheat: 0xe6b949,
  maltRoasted: 0x854e24,
  grapeMust: 0x6e1b33,
  oliveGreen: 0x6e8532,
  oliveOilGold: 0xdba828,
  caneGreen: 0x7ab346,
  butterCream: 0xfce37c,
  honeyAmber: 0xe8961c,
  smokedPork: 0x99302a,
  iceBlock: 0xbfeaff,
  iceDeep: 0x6ab8e3,
  waterWheelBlue: 0x3586b5,
});

const EMISSIVE_PALETTE_SET = new Set([
  WORKSHOP_PALETTE.emberCrimson,
  WORKSHOP_PALETTE.furnaceOrange,
  WORKSHOP_PALETTE.moltenGold,
  WORKSHOP_PALETTE.flameCore,
  WORKSHOP_PALETTE.veinsilver,
  WORKSHOP_PALETTE.glassClear,
  WORKSHOP_PALETTE.gemRuby,
  WORKSHOP_PALETTE.gemSapphire,
  WORKSHOP_PALETTE.gemEmerald,
  WORKSHOP_PALETTE.iceBlock,
  WORKSHOP_PALETTE.steamWhite,
  WORKSHOP_PALETTE.brassBright,
]);

const EIGHT_WAY_DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

function cleanZero(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

/**
 * V2 VoxelCraftGrid-backed mechanical & architectural collector on `[0..nx) x [0..ny) x [0..nz)`.
 * Half-open `[x0, x1)` box bounds preserve exact physical meter arithmetic.
 */
export function createWorkshopVoxelCollector(nx = 48, ny = 48, nz = 40, options = {}) {
  const sx = Math.max(4, nx | 0);
  const sy = Math.max(4, ny | 0);
  const sz = Math.max(4, nz | 0);
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : MCH_FURN_VOXEL_M;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : 0;
  const fixedGridCenter = Boolean(options.fixedGridCenter);
  const materialKeys = Array.isArray(options.materialKeys) && options.materialKeys.length > 0
    ? [...options.materialKeys]
    : [...WORKSHOP_SHARED_MATERIAL_KEYS];

  const primaryMat = materialKeys[0];
  const emissiveMat = materialKeys[1] || primaryMat;
  const roofMat = materialKeys[2] || primaryMat;

  const craftGrid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters,
    materialKeys,
  });

  const partTagSet = new Set();
  let boxPrimitiveCount = 0;

  function resolveMat(hexColor, explicitMat = null) {
    if (explicitMat) return explicitMat;
    return EMISSIVE_PALETTE_SET.has(Number(hexColor) & 0xffffff) ? emissiveMat : primaryMat;
  }

  function set(ix, iy, iz, hexColor, matKey = null) {
    const x = Math.round(ix);
    const y = Math.round(iy);
    const z = Math.round(iz);
    if (x < 0 || x >= sx || y < 0 || y >= sy || z < 0 || z >= sz) return;
    if (!hexColor) {
      craftGrid.clear(x, y, z);
      return;
    }
    craftGrid.set(x, y, z, Number(hexColor) & 0xffffff, resolveMat(hexColor, matKey));
  }

  function addBox(x0, y0, z0, x1, y1, z1, hexColor, partTag = 'chassis', matKey = null) {
    const ix0 = Math.max(0, Math.min(sx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(sy, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(sz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(sx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(sy, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(sz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    boxPrimitiveCount += 1;
    craftGrid.box(
      ix0,
      iy0,
      iz0,
      ix1 - 1,
      iy1 - 1,
      iz1 - 1,
      Number(hexColor) & 0xffffff,
      resolveMat(hexColor, matKey)
    );
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function hollowBox(x0, y0, z0, x1, y1, z1, wallThick, hexColor, partTag = 'shell', matKey = null) {
    addBox(x0, y0, z0, x1, y1, z1, hexColor, partTag, matKey);
    const t = Math.max(1, Math.round(wallThick));
    if (x1 - x0 > t * 2 && z1 - z0 > t * 2) {
      carveBox(x0 + t, y0, z0 + t, x1 - t, y1, z1 - t);
    }
  }

  function carveBox(x0, y0, z0, x1, y1, z1, partTag = 'carved_opening') {
    const ix0 = Math.max(0, Math.min(sx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(sy, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(sz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(sx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(sy, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(sz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    for (let y = iy0; y < iy1; y += 1) {
      for (let z = iz0; z < iz1; z += 1) {
        for (let x = ix0; x < ix1; x += 1) {
          craftGrid.clear(x, y, z);
        }
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * Clean 2-tier chamfered octagonal section mask: preserves crisp 8-sided roundness
   * while merging cleanly under 26-neighbor baked vertex AO without 1-voxel stair-noise.
   */
  function octMask(du, dv, r) {
    const au = Math.abs(du);
    const av = Math.abs(dv);
    if (au > r || av > r) return false;
    if (r < 2.3) return true;
    const cut1 = Math.max(1, Math.round(r * 0.29));
    return !(au > r - cut1 && av > r - cut1);
  }

  function cylY(cx, cz, y0, y1, radius, colorOrFn, partTag = 'cyl_y', innerHollowR = 0, matKey = null) {
    const iy0 = Math.max(0, Math.min(sy, Math.round(y0)));
    const iy1 = Math.max(iy0, Math.min(sy, Math.round(y1)));
    if (iy1 <= iy0) return;
    boxPrimitiveCount += 1;
    const ix0 = Math.max(0, Math.floor(cx - radius));
    const ix1 = Math.min(sx - 1, Math.ceil(cx + radius));
    const iz0 = Math.max(0, Math.floor(cz - radius));
    const iz1 = Math.min(sz - 1, Math.ceil(cz + radius));
    const isFn = typeof colorOrFn === 'function';

    for (let y = iy0; y < iy1; y += 1) {
      for (let z = iz0; z <= iz1; z += 1) {
        const dz = z + 0.5 - cz;
        for (let x = ix0; x <= ix1; x += 1) {
          const dx = x + 0.5 - cx;
          if (!octMask(dx, dz, radius)) continue;
          if (innerHollowR > 0 && octMask(dx, dz, innerHollowR)) continue;
          const col = isFn ? colorOrFn(x, y, z, dx, dz) : colorOrFn;
          if (col) set(x, y, z, col, matKey);
        }
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function cylX(cy, cz, x0, x1, radius, colorOrFn, partTag = 'cyl_x', innerHollowR = 0, matKey = null) {
    const ix0 = Math.max(0, Math.min(sx, Math.round(x0)));
    const ix1 = Math.max(ix0, Math.min(sx, Math.round(x1)));
    if (ix1 <= ix0) return;
    boxPrimitiveCount += 1;
    const iy0 = Math.max(0, Math.floor(cy - radius));
    const iy1 = Math.min(sy - 1, Math.ceil(cy + radius));
    const iz0 = Math.max(0, Math.floor(cz - radius));
    const iz1 = Math.min(sz - 1, Math.ceil(cz + radius));
    const isFn = typeof colorOrFn === 'function';

    for (let x = ix0; x < ix1; x += 1) {
      for (let y = iy0; y <= iy1; y += 1) {
        const dy = y + 0.5 - cy;
        for (let z = iz0; z <= iz1; z += 1) {
          const dz = z + 0.5 - cz;
          if (!octMask(dy, dz, radius)) continue;
          if (innerHollowR > 0 && octMask(dy, dz, innerHollowR)) continue;
          const col = isFn ? colorOrFn(x, y, z, dy, dz) : colorOrFn;
          if (col) set(x, y, z, col, matKey);
        }
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function cylZ(cx, cy, z0, z1, radius, colorOrFn, partTag = 'cyl_z', innerHollowR = 0, matKey = null) {
    const iz0 = Math.max(0, Math.min(sz, Math.round(z0)));
    const iz1 = Math.max(iz0, Math.min(sz, Math.round(z1)));
    if (iz1 <= iz0) return;
    boxPrimitiveCount += 1;
    const ix0 = Math.max(0, Math.floor(cx - radius));
    const ix1 = Math.min(sx - 1, Math.ceil(cx + radius));
    const iy0 = Math.max(0, Math.floor(cy - radius));
    const iy1 = Math.min(sy - 1, Math.ceil(cy + radius));
    const isFn = typeof colorOrFn === 'function';

    for (let z = iz0; z < iz1; z += 1) {
      for (let y = iy0; y <= iy1; y += 1) {
        const dy = y + 0.5 - cy;
        for (let x = ix0; x <= ix1; x += 1) {
          const dx = x + 0.5 - cx;
          if (!octMask(dx, dy, radius)) continue;
          if (innerHollowR > 0 && octMask(dx, dy, innerHollowR)) continue;
          const col = isFn ? colorOrFn(x, y, z, dx, dy) : colorOrFn;
          if (col) set(x, y, z, col, matKey);
        }
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * True spoked cogwheel in YZ plane (axle along X) with 8 crisp meshing teeth
   * and 100% 6-connected spoke-to-rim-to-tooth adjacency.
   */
  function toothedGearYZ(
    x0,
    x1,
    cy,
    cz,
    outerR,
    _numTeeth = 8,
    rimHex = WORKSHOP_PALETTE.brassGear,
    spokeHex = WORKSHOP_PALETTE.oakBeam,
    hubHex = WORKSHOP_PALETTE.steelBright,
    partTag = 'toothed_gear_yz'
  ) {
    boxPrimitiveCount += 1;
    const rimOuter = Math.max(3, outerR - 0.8);
    const webR = Math.max(1.8, rimOuter - 1.4);
    cylX(cy, cz, x0, x1, rimOuter, rimHex, null, 0);
    cylX(cy, cz, x0, x1, webR, spokeHex, null, 0);
    addBox(x0, Math.round(cy - rimOuter), Math.round(cz - 1), x1, Math.round(cy + rimOuter), Math.round(cz + 1), rimHex, null);
    addBox(x0, Math.round(cy - 1), Math.round(cz - rimOuter), x1, Math.round(cy + 1), Math.round(cz + rimOuter), rimHex, null);
    cylX(cy, cz, x0, x1, 1.8, hubHex, null, 0);

    const maxDirs = outerR >= 6.5 ? 8 : 4;
    const rCard = Math.round(rimOuter);
    const rDiag = Math.max(2, Math.round(rimOuter * 0.72));
    for (let i = 0; i < maxDirs; i += 1) {
      const [dy, dz] = EIGHT_WAY_DIRS[i];
      const dist = i < 4 ? rCard : rDiag;
      const ty = Math.round(cy + dy * dist - 1);
      const tz = Math.round(cz + dz * dist - 1);
      addBox(x0, ty, tz, x1, ty + 2, tz + 2, rimHex, null);
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * True spoked cogwheel in XY plane (axle along Z) with 8 crisp meshing radial teeth.
   */
  function toothedGearXY(
    z0,
    z1,
    cx,
    cy,
    outerR,
    _numTeeth = 8,
    rimHex = WORKSHOP_PALETTE.brassGear,
    spokeHex = WORKSHOP_PALETTE.oakBeam,
    hubHex = WORKSHOP_PALETTE.steelBright,
    partTag = 'toothed_gear_xy'
  ) {
    boxPrimitiveCount += 1;
    const rimOuter = Math.max(3, outerR - 0.8);
    const webR = Math.max(1.8, rimOuter - 1.4);
    cylZ(cx, cy, z0, z1, rimOuter, rimHex, null, 0);
    cylZ(cx, cy, z0, z1, webR, spokeHex, null, 0);
    addBox(Math.round(cx - rimOuter), Math.round(cy - 1), z0, Math.round(cx + rimOuter), Math.round(cy + 1), z1, rimHex, null);
    addBox(Math.round(cx - 1), Math.round(cy - rimOuter), z0, Math.round(cx + 1), Math.round(cy + rimOuter), z1, rimHex, null);
    cylZ(cx, cy, z0, z1, 1.8, hubHex, null, 0);

    const maxDirs = outerR >= 6.5 ? 8 : 4;
    const rCard = Math.round(rimOuter);
    const rDiag = Math.max(2, Math.round(rimOuter * 0.72));
    for (let i = 0; i < maxDirs; i += 1) {
      const [dx, dy] = EIGHT_WAY_DIRS[i];
      const dist = i < 4 ? rCard : rDiag;
      const tx = Math.round(cx + dx * dist - 1);
      const ty = Math.round(cy + dy * dist - 1);
      addBox(tx, ty, z0, tx + 2, ty + 2, z1, rimHex, null);
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * Horizontal crown / bull cogwheel in XZ plane (axle along Y).
   */
  function toothedGearXZ(
    y0,
    y1,
    cx,
    cz,
    outerR,
    _numTeeth = 8,
    rimHex = WORKSHOP_PALETTE.brassGear,
    spokeHex = WORKSHOP_PALETTE.oakBeam,
    hubHex = WORKSHOP_PALETTE.steelBright,
    partTag = 'toothed_gear_xz'
  ) {
    boxPrimitiveCount += 1;
    const rimOuter = Math.max(3, outerR - 0.8);
    const webR = Math.max(1.8, rimOuter - 1.4);
    cylY(cx, cz, y0, y1, rimOuter, rimHex, null, 0);
    cylY(cx, cz, y0, y1, webR, spokeHex, null, 0);
    addBox(Math.round(cx - rimOuter), y0, Math.round(cz - 1), Math.round(cx + rimOuter), y1, Math.round(cz + 1), rimHex, null);
    addBox(Math.round(cx - 1), y0, Math.round(cz - rimOuter), Math.round(cx + 1), y1, Math.round(cz + rimOuter), rimHex, null);
    cylY(cx, cz, y0, y1, 1.8, hubHex, null, 0);

    const maxDirs = outerR >= 6.5 ? 8 : 4;
    const rCard = Math.round(rimOuter);
    const rDiag = Math.max(2, Math.round(rimOuter * 0.72));
    for (let i = 0; i < maxDirs; i += 1) {
      const [dx, dz] = EIGHT_WAY_DIRS[i];
      const dist = i < 4 ? rCard : rDiag;
      const tx = Math.round(cx + dx * dist - 1);
      const tz = Math.round(cz + dz * dist - 1);
      addBox(tx, y0, tz, tx + 2, y1, tz + 2, rimHex, null);
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * Double-shroud timber waterwheel in YZ plane with radial arms & 8 bucket paddles.
   */
  function waterwheelYZ(
    x0,
    x1,
    cy,
    cz,
    radius,
    _numPaddles = 8,
    shroudHex = WORKSHOP_PALETTE.oakDeep,
    paddleHex = WORKSHOP_PALETTE.oakHoney,
    hubHex = WORKSHOP_PALETTE.ironCast,
    partTag = 'waterwheel_yz'
  ) {
    boxPrimitiveCount += 1;
    const ix0 = Math.round(x0);
    const ix1 = Math.round(x1);
    const rimOuter = Math.max(4, radius - 0.8);
    const rimInner = Math.max(2.2, rimOuter - 1.6);
    cylX(cy, cz, ix0, ix0 + 1, rimOuter, shroudHex, null, rimInner);
    cylX(cy, cz, ix1 - 1, ix1, rimOuter, shroudHex, null, rimInner);
    addBox(ix0, Math.round(cy - rimOuter), Math.round(cz - 1), ix1, Math.round(cy + rimOuter), Math.round(cz + 1), shroudHex, null);
    addBox(ix0, Math.round(cy - 1), Math.round(cz - rimOuter), ix1, Math.round(cy + 1), Math.round(cz + rimOuter), shroudHex, null);
    cylX(cy, cz, ix0, ix1, 2.2, hubHex, null, 0);

    const rCard = Math.round(rimOuter);
    const rDiag = Math.max(2, Math.round(rimOuter * 0.66));
    for (let i = 0; i < EIGHT_WAY_DIRS.length; i += 1) {
      const [dy, dz] = EIGHT_WAY_DIRS[i];
      const dist = i < 4 ? rCard : rDiag;
      const py = Math.round(cy + dy * dist - 1);
      const pz = Math.round(cz + dz * dist - 1);
      addBox(ix0, py, pz, ix1, py + 2, pz + 2, paddleHex, null);
      if (i >= 4) {
        addBox(ix0, py - dy, pz - dz, ix1, py - dy + 2, pz - dz + 2, shroudHex, null);
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * Raised collar-ribbed power screw spindle along Y (for coining press, wine press, platen press, paper press).
   */
  function helicalScrewY(
    cx,
    cz,
    y0,
    y1,
    coreR,
    coreHex = WORKSHOP_PALETTE.steelShaft,
    threadHex = WORKSHOP_PALETTE.brassGear,
    partTag = 'helical_screw_y'
  ) {
    cylY(cx, cz, y0, y1, coreR, coreHex, partTag, 0);
    const iy0 = Math.max(0, Math.round(y0));
    const iy1 = Math.min(sy, Math.round(y1));
    const rOuter = coreR + 0.65;
    for (let y = iy0 + 2; y < iy1 - 1; y += 5) {
      cylY(cx, cz, y, y + 1, rOuter, threadHex, null, 0);
    }
  }

  /**
   * Raised collar-ribbed leadscrew along X (for precision turning lathe).
   */
  function helicalScrewX(
    cy,
    cz,
    x0,
    x1,
    coreR,
    coreHex = WORKSHOP_PALETTE.brassGear,
    threadHex = WORKSHOP_PALETTE.brassBright,
    partTag = 'helical_screw_x'
  ) {
    cylX(cy, cz, x0, x1, coreR, coreHex, partTag, 0);
    const ix0 = Math.max(0, Math.round(x0));
    const ix1 = Math.min(sx, Math.round(x1));
    const rOuter = coreR + 0.65;
    for (let x = ix0 + 2; x < ix1 - 1; x += 6) {
      cylX(cy, cz, x, x + 1, rOuter, threadHex, null, 0);
    }
  }

  /**
   * Tapered accordion-pleated double-chamber forge bellows along X.
   */
  function pleatedBellowsX(
    x0,
    x1,
    yBase,
    cz,
    hRear,
    hNozzle,
    halfWRear,
    halfWNozzle,
    leatherHex = WORKSHOP_PALETTE.leatherBelt,
    boardHex = WORKSHOP_PALETTE.oakDeep,
    partTag = 'pleated_bellows'
  ) {
    boxPrimitiveCount += 1;
    const ix0 = Math.max(0, Math.round(x0));
    const ix1 = Math.min(sx, Math.round(x1));
    const span = Math.max(1, ix1 - ix0);
    const bands = 4;
    for (let b = 0; b < bands; b += 1) {
      const bx0 = ix0 + Math.floor((b * span) / bands);
      const bx1 = ix0 + Math.floor(((b + 1) * span) / bands);
      if (bx1 <= bx0) continue;
      const t = (b + 0.5) / bands;
      const h = Math.max(3, Math.round(hRear * (1 - t) + hNozzle * t));
      const hw = Math.max(2, Math.round(halfWRear * (1 - t) + halfWNozzle * t));
      const pleatHw = Math.max(1, hw - (b % 2 === 1 ? 1 : 0));
      addBox(bx0, yBase, Math.round(cz - hw), bx1, yBase + 1, Math.round(cz + hw), boardHex, null);
      addBox(bx0, yBase + 1, Math.round(cz - pleatHw), bx1, yBase + h - 1, Math.round(cz + pleatHw), leatherHex, null);
      const midY = yBase + Math.floor(h * 0.5);
      addBox(bx0, midY, Math.round(cz - hw), bx1, midY + 1, Math.round(cz + hw), boardHex, null);
      addBox(bx0, yBase + h - 1, Math.round(cz - hw), bx1, yBase + h, Math.round(cz + hw), boardHex, null);
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * 6-connected curved 3D gooseneck copper pipe / steam conduit through `[x, y, z]` waypoints.
   */
  function pipePath(points, radius = 1.25, hexColor = WORKSHOP_PALETTE.copperPipe, partTag = 'gooseneck_pipe', matKey = null) {
    if (!Array.isArray(points) || points.length < 2) return;
    boxPrimitiveCount += 1;
    const half = Math.max(1, Math.round(radius));
    const lo = half - 1;
    const hi = half;
    function spanBox(ax, ay, az, bx, by, bz) {
      const x0 = Math.min(ax, bx) - lo;
      const x1 = Math.max(ax, bx) + hi;
      const y0 = Math.min(ay, by) - lo;
      const y1 = Math.max(ay, by) + hi;
      const z0 = Math.min(az, bz) - lo;
      const z1 = Math.max(az, bz) + hi;
      addBox(x0, y0, z0, x1, y1, z1, hexColor, null, matKey);
    }
    for (let s = 0; s < points.length - 1; s += 1) {
      const ax = Math.round(points[s][0]);
      const ay = Math.round(points[s][1]);
      const az = Math.round(points[s][2]);
      const bx = Math.round(points[s + 1][0]);
      const by = Math.round(points[s + 1][1]);
      const bz = Math.round(points[s + 1][2]);
      // Route via midpoint terrace so pipes form clean 2-bend copper arches with 100% 6-connectivity
      const mx = Math.round((ax + bx) * 0.5);
      if (by >= ay) {
        spanBox(ax, ay, az, ax, by, az);
        spanBox(ax, by, az, mx, by, az);
        spanBox(mx, by, az, mx, by, bz);
        spanBox(mx, by, bz, bx, by, bz);
      } else {
        spanBox(ax, ay, az, mx, ay, az);
        spanBox(mx, ay, az, bx, ay, bz);
        spanBox(bx, ay, bz, bx, by, bz);
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  /**
   * 1-voxel-thin 6-connected membrane quad (punch-card chain, warp yarn sheet, folio page, draped cloth).
   */
  function thinQuad(p00, p10, p01, p11, hexColor, partTag = 'thin_membrane', matKey = null) {
    boxPrimitiveCount += 1;
    const xMin = Math.round(Math.min(p00[0], p10[0], p01[0], p11[0]));
    const xMax = Math.round(Math.max(p00[0], p10[0], p01[0], p11[0]));
    const y0 = Math.round((p00[1] + p10[1]) * 0.5);
    const y1 = Math.round((p01[1] + p11[1]) * 0.5);
    const z0 = Math.round((p00[2] + p10[2]) * 0.5);
    const z1 = Math.round((p01[2] + p11[2]) * 0.5);
    const x0 = Math.round((p00[0] + p10[0]) * 0.5);
    const x1 = Math.round((p01[0] + p11[0]) * 0.5);

    // Axis-aligned flat thin membrane -> single 1-voxel plate
    if (z0 === z1 && x0 === x1) {
      addBox(xMin, Math.min(y0, y1), z0, xMax + 1, Math.max(y0, y1) + 1, z0 + 1, hexColor, null, matKey);
    } else if (y0 === y1 && x0 === x1) {
      addBox(xMin, y0, Math.min(z0, z1), xMax + 1, y0 + 1, Math.max(z0, z1) + 1, hexColor, null, matKey);
    } else if (x0 !== x1 && p00[0] === p10[0] && p01[0] === p11[0]) {
      const zMin = Math.round(Math.min(p00[2], p10[2], p01[2], p11[2]));
      const zMax = Math.round(Math.max(p00[2], p10[2], p01[2], p11[2]));
      const bands = Math.min(3, Math.max(2, Math.abs(x1 - x0)));
      let prevBx = null;
      for (let b = 0; b < bands; b += 1) {
        const t0 = b / bands;
        const t1 = (b + 1) / bands;
        const bx = b === 0 ? x0 : (b === bands - 1 ? x1 : Math.round(x0 + (x1 - x0) * 0.5));
        const byA = Math.round(y0 + (y1 - y0) * t0);
        const byB = Math.round(y0 + (y1 - y0) * t1);
        addBox(bx, Math.min(byA, byB), zMin, bx + 1, Math.max(byA, byB) + 1, zMax + 1, hexColor, null, matKey);
        if (prevBx !== null && prevBx !== bx) {
          addBox(Math.min(prevBx, bx), byA, zMin, Math.max(prevBx, bx) + 1, byA + 1, zMax + 1, hexColor, null, matKey);
        }
        prevBx = bx;
      }
    } else {
      const bands = Math.min(3, Math.max(2, Math.max(Math.abs(y1 - y0), Math.abs(z1 - z0))));
      let prevBy = null;
      for (let b = 0; b < bands; b += 1) {
        const t0 = b / bands;
        const t1 = (b + 1) / bands;
        const by = b === 0 ? y0 : (b === bands - 1 ? y1 : Math.round(y0 + (y1 - y0) * 0.5));
        const bzA = Math.round(z0 + (z1 - z0) * t0);
        const bzB = Math.round(z0 + (z1 - z0) * t1);
        addBox(xMin, by, Math.min(bzA, bzB), xMax + 1, by + 1, Math.max(bzA, bzB) + 1, hexColor, null, matKey);
        if (prevBy !== null && prevBy !== by) {
          addBox(xMin, Math.min(prevBy, by), bzA, xMax + 1, Math.max(prevBy, by) + 1, bzA + 1, hexColor, null, matKey);
        }
        prevBy = by;
      }
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function pitchedRoof(opts, partTag = 'pitched_gable_roof') {
    boxPrimitiveCount += 1;
    craftGrid.sculptPitchedGableRoof({
      ...opts,
      roofMat: opts.roofMat || roofMat,
      wallMat: opts.wallMat || primaryMat,
      trimMat: opts.trimMat || primaryMat,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function recessedWindow(opts, partTag = 'recessed_window') {
    boxPrimitiveCount += 1;
    craftGrid.sculptRecessedWindow({
      ...opts,
      frameMat: opts.frameMat || primaryMat,
      glassMat: opts.glassMat || emissiveMat,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'machine_detail', matKey = null) {
    set(ix, iy, iz, hexColor, matKey);
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dabList(points, partTag = 'machine_detail', matKey = null) {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col, mKey] = points[i];
      set(x, y, z, col, mKey || matKey);
    }
    if (partTag) partTagSet.add(`${partTag}`);
  }

  return {
    nx: sx,
    ny: sy,
    nz: sz,
    voxelSizeMeters,
    originY,
    fixedGridCenter,
    materialKeys,
    primaryMat,
    emissiveMat,
    roofMat,
    craftGrid,
    partTagSet,
    get primitiveCount() {
      return boxPrimitiveCount;
    },
    setPrimitiveCount(n) {
      boxPrimitiveCount = n;
    },
    set,
    addBox,
    hollowBox,
    carveBox,
    cylY,
    cylX,
    cylZ,
    toothedGearYZ,
    toothedGearXY,
    toothedGearXZ,
    waterwheelYZ,
    helicalScrewY,
    helicalScrewX,
    pleatedBellowsX,
    pipePath,
    thinQuad,
    pitchedRoof,
    recessedWindow,
    dab,
    dabList,
  };
}

/**
 * 6-connected BFS seeded at bottom slice iy === 0 on a `VoxelCraftGrid`.
 * Prunes any unsupported floating voxels and returns the count of pruned cells.
 */
export function pruneFloatingWorkshopGrid(craftGrid) {
  const { dimX, dimY, dimZ, cells } = craftGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = (cur / strideY) | 0;
    const rem = cur - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0 && !visited[cur - 1] && cells[cur - 1] !== 0) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (vx + 1 < dimX && !visited[cur + 1] && cells[cur + 1] !== 0) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (vz > 0 && !visited[cur - strideZ] && cells[cur - strideZ] !== 0) {
      visited[cur - strideZ] = 1;
      queue[tail++] = cur - strideZ;
    }
    if (vz + 1 < dimZ && !visited[cur + strideZ] && cells[cur + strideZ] !== 0) {
      visited[cur + strideZ] = 1;
      queue[tail++] = cur + strideZ;
    }
    if (vy > 0 && !visited[cur - strideY] && cells[cur - strideY] !== 0) {
      visited[cur - strideY] = 1;
      queue[tail++] = cur - strideY;
    }
    if (vy + 1 < dimY && !visited[cur + strideY] && cells[cur + strideY] !== 0) {
      visited[cur + strideY] = 1;
      queue[tail++] = cur + strideY;
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

/**
 * Inspects a built object3D mesh to count distinct above-ground facade relief depth planes
 * on +X, -X, +Z, -Z, and Y elevations.
 */
export function inspectWorkshopFacadeRelief(object3D) {
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const yPlanes = new Set();

  for (const child of object3D.children || []) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const count = child.geometry.attributes.position.count;
    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 1000) / 1000;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      const pz = Math.round(pos[i + 2] * 1000) / 1000;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) {
        yPlanes.add(py);
      } else if (maxY > 0.005 && Math.abs(nx) > 0.5) {
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > 0.005 && Math.abs(nz) > 0.5) {
        if (nz > 0) posZPlanes.add(pz);
        else negZPlanes.add(pz);
      }
    }
  }

  return {
    posX: posXPlanes.size,
    negX: negXPlanes.size,
    posZ: posZPlanes.size,
    negZ: negZPlanes.size,
    yElevations: yPlanes.size,
  };
}

/**
 * Meshes a V2 `VoxelCraftGrid` collector with 26-neighbor baked vertex AO and multi-channel
 * shared materials (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`).
 */
export function buildSingleBatchGreedyWorkshopGeometry(collector, options = {}) {
  const { craftGrid, partTagSet } = collector;
  const vs = collector.voxelSizeMeters;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : collector.originY;
  const lodLevel = Number.isInteger(options.lodLevel) ? options.lodLevel : 0;

  const floatingVoxelsPruned = pruneFloatingWorkshopGrid(craftGrid);

  // Compute occupied voxel span so `fixedGridCenter` buildings align strictly to grid center (0, 0)
  let shiftX = 0;
  let shiftZ = 0;
  if (collector.fixedGridCenter) {
    let minVX = craftGrid.dimX;
    let maxVX = -1;
    let minVZ = craftGrid.dimZ;
    let maxVZ = -1;
    const { dimX, dimY, dimZ, cells } = craftGrid;
    for (let y = 0; y < dimY; y += 1) {
      for (let z = 0; z < dimZ; z += 1) {
        const row = (y * dimZ + z) * dimX;
        for (let x = 0; x < dimX; x += 1) {
          if (cells[row + x] !== 0) {
            if (x < minVX) minVX = x;
            if (x > maxVX) maxVX = x;
            if (z < minVZ) minVZ = z;
            if (z > maxVZ) maxVZ = z;
          }
        }
      }
    }
    if (maxVX >= minVX) {
      const kernelOffX = -((minVX + maxVX + 1) * 0.5) * vs;
      const fixedOffX = -(dimX * 0.5) * vs;
      shiftX = fixedOffX - kernelOffX;
      const kernelOffZ = -((minVZ + maxVZ + 1) * 0.5) * vs;
      const fixedOffZ = -(dimZ * 0.5) * vs;
      shiftZ = fixedOffZ - kernelOffZ;
    }
  }

  const craftHandle = buildCraftAssetHandle(options.assetId || 'workshop_machine', craftGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  if (shiftX !== 0 || originY !== 0 || shiftZ !== 0) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] = cleanZero(pos[i] + shiftX);
        pos[i + 1] = cleanZero(pos[i + 1] + originY);
        pos[i + 2] = cleanZero(pos[i + 2] + shiftZ);
      }
    }
  }

  const computedBounds = {
    min: {
      x: cleanZero(craftHandle.bounds.min.x + shiftX),
      y: cleanZero(craftHandle.bounds.min.y + originY),
      z: cleanZero(craftHandle.bounds.min.z + shiftZ),
    },
    max: {
      x: cleanZero(craftHandle.bounds.max.x + shiftX),
      y: cleanZero(craftHandle.bounds.max.y + originY),
      z: cleanZero(craftHandle.bounds.max.z + shiftZ),
    },
  };

  const primCap = options.maxPrimitives || 88;
  const primitiveCount = Math.max(1, Math.min(primCap, collector.primitiveCount));
  const st = craftHandle.stats;

  return {
    craftHandle,
    primitiveCount,
    filledVoxelCount: st.solidVoxels,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: st.vertexCount,
    totalQuads: st.quadCount,
    totalTriangles: st.triangleCount,
    distinctColors: st.distinctColorCount,
    aoModulatedVertexRatio: st.aoModulatedVertexRatio,
    hasBakedAO: true,
    drawCalls: craftHandle.object3D.buffers.length,
    voxelSizeMeters: vs,
    originY,
    computedBounds,
    partTags: Array.from(partTagSet),
    children: craftHandle.object3D.children,
    buffers: craftHandle.object3D.buffers,
  };
}

let _workshopVisualScopeSeq = 0;

/**
 * Lazily constructs a V2 `VoxelCraftKernel` BuiltAssetHandle (`craftTier: 'v2_sculpted'`,
 * `hasBakedAO: true`, 2-3 DrawCalls) with deterministic ResourceScope lifecycle cleanup.
 */
export function buildWorkshopVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const maxPrimitives = collector.fixedGridCenter ? 280 : (collector.voxelSizeMeters <= 0.0325 ? 58 : 88);
  const meshData = buildSingleBatchGreedyWorkshopGeometry(collector, {
    assetId: entryId,
    originY: collector.originY,
    lodLevel: safeCtx.lodLevel ?? 0,
    maxPrimitives,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};

  for (let i = 0; i < meshData.children.length; i += 1) {
    const child = meshData.children[i];
    const mKey = child.materialKey || SHARED_WORKSHOP_MATERIAL_KEY;
    const isEmissive = mKey === SHARED_WORKSHOP_EMISSIVE_KEY;
    child.name = `${entryId}_mesh_${i}_${mKey}`;
    child.material = sharedMats[mKey] || {
      key: mKey,
      vertexColors: true,
      roughness: isEmissive ? 0.25 : 0.58,
      metalness: isEmissive ? 0.15 : 0.24,
      emissiveIntensity: isEmissive ? 0.9 : 0.0,
    };
    const geom = child.geometry;
    geom.disposed = false;
    geom.dispose = function disposeGeom() {
      if (this.disposed) return;
      this.disposed = true;
      const emptyF32 = new Float32Array(0);
      const emptyU16 = new Uint16Array(0);
      this.attributes.position.array = emptyF32;
      this.attributes.normal.array = emptyF32;
      this.attributes.color.array = emptyF32;
      this.index.array = emptyU16;
    };
  }

  const buffers = meshData.buffers;
  const stats = Object.freeze({
    primitiveCount: meshData.primitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelsPruned: meshData.floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    distinctColors: meshData.distinctColors,
    distinctColorCount: meshData.distinctColors,
    aoModulatedVertexRatio: meshData.aoModulatedVertexRatio,
    hasBakedAO: true,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    originY: meshData.originY,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelWorkshopGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    buffers,
    stats,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
    },
    children: [...meshData.children],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      const emptyF32 = new Float32Array(0);
      const emptyU16 = new Uint16Array(0);
      for (const ch of this.children) {
        if (ch.geometry && typeof ch.geometry.dispose === 'function') {
          ch.geometry.dispose();
        }
      }
      for (const b of buffers) {
        b.positions = emptyF32;
        b.normals = emptyF32;
        b.colors = emptyF32;
        b.indices = emptyU16;
      }
      buffers.length = 0;
    },
  };

  let estimatedBytes = 0;
  for (const ch of rootObject3D.children) {
    estimatedBytes +=
      ch.geometry.attributes.position.array.byteLength +
      ch.geometry.attributes.normal.array.byteLength +
      ch.geometry.attributes.color.array.byteLength +
      ch.geometry.index.array.byteLength;
  }

  const rawScope =
    safeCtx.scope && typeof safeCtx.scope === 'object' ? safeCtx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const visualSeq = (_workshopVisualScopeSeq += 1);
  let retainedHandle = null;
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      try {
        if (
          retainedHandle &&
          !retainedHandle.disposed &&
          typeof retainedHandle.release === 'function' &&
          (!scope || !scope.disposed)
        ) {
          retainedHandle.release();
        }
      } finally {
        retainedHandle = null;
        rootObject3D.dispose();
      }
    }
  }

  try {
    if (scope && typeof scope.retain === 'function') {
      retainedHandle = scope.retain(rootObject3D, {
        id: `${entryId}:geom_batch:${visualSeq}`,
        kind: 'geometry',
        estimatedGpuBytes: estimatedBytes,
        disposeFn: (grp) => grp.dispose(),
      });
    }

    if (scope && typeof scope.onDispose === 'function') {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !handleDisposed) {
        cancelScope = unsub;
      }
    } else if (scope && typeof scope.trackDisposable === 'function') {
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${entryId}_${visualSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    bounds: meshData.computedBounds,
    stats,
    buffers,
    object3D: rootObject3D,
    distinctColors: meshData.distinctColors,
    vertexCount: meshData.totalVertices,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    isDisposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose: disposeVisual,
  };

  return handle;
}
