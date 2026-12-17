/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_mortar_dosing_desk.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c8_interior_shops_and_guild_rooms`:
 * `c8_shop_furn_mortar_dosing_desk` (药臼配平桌 / Apothecary Mortar & Balance Dosing Desk).
 *
 * Pure deterministic hard-voxel apothecary workstation (zero fluid, fabric, or flora channels;
 * crushed emerald herbs, colored glass potion bottles, folded paper powder packets, and dried
 * herb bundles are all sculpted in pure solid hard micro-voxels):
 * - Grounded six-legged dark-walnut apothecary desk (`groundOffsetY = 0`) with brass ferrules,
 *   slatted lower shelf holding ceramic herb crocks, under-counter drawers, and an inlaid white
 *   veined-marble grinding slab.
 * - Two-tier stepped rear multi-grid herb drawer hutch (36 labeled miniature apothecary drawers)
 *   with dried herb bundles and open reagent cubbies.
 * - Heavy white-marble mortar and pestle brimming with emerald crushed herbs at center, mahogany
 *   calibration weight box on left, ruby/cobalt/amber glass reagent bottles and folded paper dose
 *   packets on right.
 * - Upper-hutch corner brass apothecary warm-glow glass lamp (`glassPanes: 4`, `emissive_glow`)
 *   plus a left-hutch apothecary lantern for vivid front, rear, and side night illumination.
 * - Separable pivot-centered kinetic sub-mesh (`dosing_balance_beam`, `mode: 'oscillate'`,
 *   `axis: [0, 0, 1]`, `position: {x, y, z}`, zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_mortar_dosing_desk';

const VS = 0.02; // 50 voxels/m (~1.72m wide x 1.68m tall x 0.84m deep)
const W = 92; // 1.84m
const H = 86; // 1.72m
const D = 48; // 0.96m

// Nominal occupied center: x in [3, 88] -> 46.0; z in [3, 44] -> 24.0
const CX = 46;
const CZ = 24;
const DESK_TOP_Y = 43;

const BALANCE_NODE = 'dosing_balance_beam';
const BALANCE_PIVOT = Object.freeze([23, 62, 27]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_mortar_dosing_front',
    role: 'station',
    label: '在白大理石研磨板与重型药臼前捣碎草药并分包配剂',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(46, DESK_TOP_Y, 40) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_balance_scale_control',
    role: 'control',
    label: '调节左侧黄铜双盘天平与砝码盒精准称量草药克数',
    approachLocal: Object.freeze({ position: staticPos(23, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(23, 56, 36) }),
    exitLocal: Object.freeze({ position: staticPos(23, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_herb_drawer_storage',
    role: 'storage',
    label: '拉开背后百格草药小抽屉柜取用干药材与玻璃试剂瓶',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(46, 58, 22) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_apothecary_desk_lamp',
    role: 'light',
    label: '点亮上柜台角黄铜药师暖光玻璃台灯照亮配药台面',
    approachLocal: Object.freeze({ position: staticPos(80, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(81, 74, 18) }),
    exitLocal: Object.freeze({ position: staticPos(84, 0, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'interior_shops_and_guild_rooms',
  variantId: 'p5f_mortar_dosing_desk',
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: r4(DESK_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'apothecary_herb_drawer_hutch',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BALANCE_NODE,
    node: BALANCE_NODE,
    label: '左侧精密黄铜双盘药秤摇臂',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.3,
    phase: 0.25,
    pivot: staticVec3(BALANCE_PIVOT[0], BALANCE_PIVOT[1], BALANCE_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_apothecary_dosing_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_mortar_dosing_front',
      node: BALANCE_NODE,
      at: staticVec3(46, DESK_TOP_Y, 32),
    }),
    Object.freeze({
      id: 'port_marble_grinding_surface',
      kind: 'surface',
      socket: 'sock_mortar_dosing_front',
      at: staticVec3(46, DESK_TOP_Y, 32),
      clearanceM: Object.freeze([0.78, 0.34, 0.44]),
      accepts: Object.freeze(['herb_bundle', 'reagent_vial', 'powder_packet', 'mortar_pestle']),
    }),
    Object.freeze({
      id: 'port_herb_hutch_storage',
      kind: 'storage',
      socket: 'sock_herb_drawer_storage',
      slots: 12,
      accepts: Object.freeze(['dried_herb', 'medicinal_root', 'powder_packet', 'reagent_vial']),
      at: staticVec3(46, 58, 12),
    }),
    Object.freeze({
      id: 'port_balance_scale_control',
      kind: 'control',
      socket: 'sock_balance_scale_control',
      node: BALANCE_NODE,
      at: staticVec3(BALANCE_PIVOT[0], BALANCE_PIVOT[1], BALANCE_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_apothecary_lamp_light',
      kind: 'light',
      socket: 'sock_apothecary_desk_lamp',
      at: staticVec3(81, 74, 18),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '药臼配平桌',
  nameEn: 'Apothecary Mortar and Balance Dosing Desk',
  category: 'furnishing',
  familyId: 'interior_shops_and_guild_rooms',
  variantId: 'p5f_mortar_dosing_desk',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  walnutDark: paint('timber', 0x332016),
  walnutMid: paint('timber', 0x4f3322),
  walnutWarm: paint('timber', 0x6b462e),
  mahogany: paint('timber', 0x6e2820),
  marbleLight: paint('ashlar', 0xe8e4dc),
  marbleMid: paint('ashlar', 0xd1ccc0),
  marbleVein: paint('ashlar', 0x9ca1a8),
  brassDark: paint('metal', 0x8a6726),
  brassMid: paint('metal', 0xc4983c),
  brassBright: paint('metal', 0xebca6e),
  herbGreen: paint('plaster', 0x368c48),
  herbBright: paint('plaster', 0x5cbd57),
  herbDried: paint('thatch', 0x7d8a4b),
  lavenderDried: paint('plaster', 0x8763a8),
  vialRuby: paint('glaze', 0xbd2c3b),
  vialCobalt: paint('glaze', 0x2e64b0),
  vialAmber: paint('glaze', 0xd98726),
  vialEmerald: paint('glaze', 0x2a9465),
  glassRim: paint('glaze', 0xb6dbe0),
  cork: paint('timber', 0xa88254),
  parchment: paint('plaster', 0xebe0c6),
  crimsonTie: paint('silk', 0xa8222a),
  ceramic: paint('glaze', 0xcfc4b0),
  lampWarm: paint('glaze', 0xffb645),
  lampCore: paint('glaze', 0xffeba8),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'standard') {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, 0, 'standard');
      }
    }
  }
}

function fillBottle(g, x, y, z, bodyH, bodyColor, neckH = 2) {
  fillBox(g, x, y, z, x + 2, y + bodyH - 1, z + 2, bodyColor, 'standard');
  fillBox(g, x + 1, y + bodyH, z + 1, x + 1, y + bodyH + neckH - 1, z + 1, P.glassRim, 'standard');
  fillBox(g, x + 1, y + bodyH + neckH, z + 1, x + 1, y + bodyH + neckH, z + 1, P.cork, 'standard');
}

function buildStaticDosingDesk(g, isLod1) {
  // 1. Six-Legged Dark-Walnut Apothecary Desk Frame & Lower Shelf (y = 0..40)
  for (const [lx0, lx1] of [
    [5, 8],
    [44, 47],
    [83, 86],
  ]) {
    for (const [lz0, lz1] of [
      [5, 8],
      [39, 42],
    ]) {
      fillBox(g, lx0, 0, lz0, lx1, 2, lz1, P.brassDark, 'metal');
      fillBox(g, lx0, 3, lz0, lx1, 40, lz1, P.walnutDark, 'standard');
    }
  }
  // Full rear walnut back panel & side stretchers
  fillBox(g, 5, 8, 5, 86, 40, 7, P.walnutDark, 'standard');
  fillBox(g, 5, 8, 8, 7, 10, 40, P.walnutMid, 'standard');
  fillBox(g, 84, 8, 8, 86, 10, 40, P.walnutMid, 'standard');
  // Slatted lower storage shelf (y = 8..10, z = 8..39)
  for (let sz = 10; sz <= 38; sz += 4) {
    fillBox(g, 8, 9, sz, 83, 10, sz + 2, P.walnutMid, 'standard');
  }
  // Ceramic herb crocks & dried herb bundles on lower shelf
  for (const cx of [14, 24, 64, 74]) {
    fillBox(g, cx, 11, 20, cx + 6, 20, 26, P.ceramic, 'standard');
    fillBox(g, cx + 1, 21, 21, cx + 5, 22, 25, P.brassMid, 'metal');
  }
  // Under-counter 4-drawer apothecary apron (y = 32..40, z = 7..41)
  fillBox(g, 5, 32, 7, 86, 40, 41, P.walnutMid, 'standard');
  for (const [dx0, dx1] of [
    [9, 25],
    [28, 43],
    [48, 63],
    [66, 82],
  ]) {
    fillBox(g, dx0, 33, 41, dx1, 39, 41, P.walnutWarm, 'standard');
    const mx = Math.floor((dx0 + dx1) / 2);
    fillBox(g, mx - 2, 36, 42, mx + 2, 37, 42, P.brassBright, 'metal');
    if (!isLod1) {
      fillBox(g, mx - 3, 38, 42, mx + 3, 38, 42, P.parchment, 'standard'); // Drawer label slip
    }
  }

  // 2. Walnut Countertop with Inlaid Veined White-Marble Grinding Slab (y = 41..43)
  fillBox(g, 3, 41, 3, 88, 43, 44, P.walnutDark, 'standard');
  fillBox(g, 5, 43, 5, 86, 43, 42, P.walnutWarm, 'standard');
  // Inlaid white marble grinding slab at center (x = 28..64, z = 19..41, y = 43)
  for (let z = 19; z <= 41; z++) {
    for (let x = 28; x <= 64; x++) {
      const vein = (x + z * 2) % 11 === 0;
      const col = vein ? P.marbleVein : (x + z) % 3 === 0 ? P.marbleMid : P.marbleLight;
      fillBox(g, x, 43, z, x, 43, z, col, 'standard');
    }
  }
  // Brass perimeter spill-guard edging along sides & front corners
  fillBox(g, 3, 43, 3, 4, 44, 44, P.brassMid, 'metal');
  fillBox(g, 87, 43, 3, 88, 44, 44, P.brassMid, 'metal');

  // 3. Stepped Rear Multi-Grid Apothecary Herb Drawer Hutch (x = 4..87, y = 44..81, z = 4..17)
  // Lower cabinet tier: 3 rows x 8 columns = 24 herb drawers (y = 44..64, z = 4..16)
  fillBox(g, 4, 44, 4, 87, 64, 16, P.walnutDark, 'standard');
  fillBox(g, 3, 64, 3, 88, 65, 17, P.walnutMid, 'standard');
  for (let row = 0; row < 3; row++) {
    const dy0 = 46 + row * 6;
    for (let col = 0; col < 8; col++) {
      const dx0 = 7 + col * 10;
      fillBox(g, dx0, dy0, 16, dx0 + 7, dy0 + 4, 16, P.walnutWarm, 'standard');
      // Brass knob pull + tiny ivory herb label tag
      fillBox(g, dx0 + 3, dy0 + 1, 17, dx0 + 4, dy0 + 2, 17, P.brassBright, 'metal');
      if (!isLod1) {
        fillBox(g, dx0 + 2, dy0 + 3, 17, dx0 + 5, dy0 + 3, 17, P.parchment, 'standard');
      }
    }
  }
  // Upper stepped tier: central 2x6 = 12 spice drawers (x = 18..73, y = 66..78, z = 4..12)
  fillBox(g, 18, 66, 4, 73, 78, 12, P.walnutDark, 'standard');
  for (let row = 0; row < 2; row++) {
    const dy0 = 67 + row * 5;
    for (let col = 0; col < 6; col++) {
      const dx0 = 20 + col * 9;
      fillBox(g, dx0, dy0, 12, dx0 + 6, dy0 + 3, 12, P.walnutWarm, 'standard');
      fillBox(g, dx0 + 3, dy0 + 1, 13, dx0 + 3, dy0 + 1, 13, P.brassBright, 'metal');
    }
  }
  // Stepped walnut crown cornice atop upper drawer chest (y = 79..81)
  fillBox(g, 16, 79, 3, 75, 80, 13, P.walnutMid, 'standard');
  fillBox(g, 17, 81, 4, 74, 81, 12, P.brassMid, 'metal');
  // Dried sage & lavender herb bundles resting atop crown shelf (y = 82..84)
  fillBox(g, 24, 82, 6, 36, 84, 10, P.herbDried, 'standard');
  fillBox(g, 29, 82, 6, 31, 84, 10, P.crimsonTie, 'standard');
  fillBox(g, 54, 82, 6, 66, 84, 10, P.lavenderDried, 'standard');
  fillBox(g, 59, 82, 6, 61, 84, 10, P.crimsonTie, 'standard');

  // 4. Center Tabletop: Heavy White-Marble Mortar & Pestle with Emerald Herb Powder (x = 40..52, z = 25..37)
  const mcx = 46;
  const mcz = 31;
  for (let y = 44; y <= 51; y++) {
    const rad = y <= 45 ? 4.4 : 5.6;
    for (let z = 25; z <= 37; z++) {
      for (let x = 40; x <= 52; x++) {
        const d = Math.hypot(x - mcx, z - mcz);
        if (d <= rad && (y <= 46 || d >= 3.8)) {
          const col = (x + y) % 7 === 0 ? P.marbleVein : P.marbleLight;
          fillBox(g, x, y, z, x, y, z, col, 'standard');
        }
      }
    }
  }
  // Vibrant emerald-green crushed medicinal herbs filling mortar bowl (y = 47..50)
  for (let z = 27; z <= 35; z++) {
    for (let x = 42; x <= 50; x++) {
      if (Math.hypot(x - mcx, z - mcz) <= 3.7) {
        fillBox(g, x, 47, z, x, 50, z, (x + z) % 2 === 0 ? P.herbGreen : P.herbBright, 'standard');
      }
    }
  }
  // Angled white-marble pestle resting diagonally inside mortar (y = 48..56)
  for (let i = 0; i <= 7; i++) {
    fillBox(g, 46 + Math.floor(i * 0.5), 48 + i, 31 - Math.floor(i * 0.25), 47 + Math.floor(i * 0.5), 49 + i, 32 - Math.floor(i * 0.25), P.marbleMid, 'standard');
  }

  // 5. Left Tabletop: Brass Balance Stand Pedestal & Mahogany Calibration Weight Box
  // Stationary Brass Balance Column & Pedestal (x = 19..27, y = 44..62, z = 23..31)
  fillBox(g, 19, 44, 23, 27, 45, 31, P.walnutDark, 'standard');
  fillBox(g, 21, 46, 25, 25, 47, 29, P.brassDark, 'metal');
  fillBox(g, 22, 48, 26, 24, 61, 28, P.brassBright, 'metal');
  fillBox(g, 22, 62, 26, 24, 63, 28, P.brassMid, 'metal'); // Fulcrum saddle
  // Open Mahogany Calibration Weight Box with graduated brass weights (x = 9..19, y = 44..48, z = 34..41)
  fillBox(g, 9, 44, 34, 19, 46, 41, P.mahogany, 'standard');
  fillBox(g, 10, 46, 35, 18, 46, 40, P.crimsonTie, 'standard'); // Velvet lining
  fillBox(g, 11, 47, 36, 12, 49, 38, P.brassBright, 'metal');
  fillBox(g, 14, 47, 36, 15, 48, 38, P.brassBright, 'metal');
  fillBox(g, 17, 47, 37, 17, 48, 38, P.brassBright, 'metal');

  // 6. Right Tabletop: Colored Glass Reagent Bottles & Folded Parchment Dose Packets
  // Walnut reagent bottle tray (x = 67..84, y = 44..45, z = 20..32)
  fillBox(g, 67, 44, 20, 84, 45, 32, P.walnutDark, 'standard');
  fillBottle(g, 69, 46, 22, 6, P.vialRuby, 2);
  fillBottle(g, 74, 46, 21, 7, P.vialCobalt, 2);
  fillBottle(g, 79, 46, 22, 6, P.vialAmber, 2);
  fillBottle(g, 71, 46, 28, 5, P.vialEmerald, 2);
  fillBottle(g, 77, 46, 28, 6, P.vialRuby, 2);
  // Folded crisp parchment powder dose packets tied with crimson cord (x = 60..76, y = 44..46, z = 34..41)
  for (const px of [60, 66, 72]) {
    fillBox(g, px, 44, 35, px + 4, 45, 40, P.parchment, 'standard');
    fillBox(g, px + 2, 45, 35, px + 2, 46, 40, P.crimsonTie, 'standard');
  }

  // 7. Upper-Hutch Corner Brass Apothecary Warm-Glow Glass Desk Lamp (Right x = 76..86, y = 66..84, z = 7..17)
  fillBox(g, 77, 66, 8, 85, 68, 16, P.brassDark, 'metal');
  fillBox(g, 78, 69, 9, 84, 70, 15, P.brassMid, 'metal');
  for (const [lx, lz] of [
    [78, 9],
    [84, 9],
    [78, 15],
    [84, 15],
  ]) {
    fillBox(g, lx, 71, lz, lx, 79, lz, P.brassBright, 'metal');
  }
  // Bright warm-orange lamp flame core (3x5x3 emissive_glow) visible from front, right, and rear!
  fillBox(g, 80, 72, 11, 82, 77, 13, P.lampWarm, 'emissive_glow');
  fillBox(g, 81, 73, 12, 81, 76, 12, P.lampCore, 'emissive_glow');
  // Flared brass chimney hood
  fillBox(g, 77, 79, 8, 85, 81, 16, P.brassDark, 'metal');
  fillBox(g, 79, 82, 10, 83, 84, 14, P.brassBright, 'metal');

  // Matching Left-Hutch Apothecary Warm Glass Lantern (x = 6..14, y = 66..80, z = 7..15) for balanced left/rear glow
  fillBox(g, 7, 66, 8, 13, 68, 14, P.brassDark, 'metal');
  for (const [lx, lz] of [
    [7, 8],
    [13, 8],
    [7, 14],
    [13, 14],
  ]) {
    fillBox(g, lx, 69, lz, lx, 76, lz, P.brassMid, 'metal');
  }
  fillBox(g, 9, 70, 10, 11, 75, 12, P.lampWarm, 'emissive_glow');
  fillBox(g, 10, 71, 11, 10, 74, 11, P.lampCore, 'emissive_glow');
  fillBox(g, 7, 76, 8, 13, 78, 14, P.brassDark, 'metal');
  fillBox(g, 9, 79, 10, 11, 80, 12, P.brassBright, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.4,
    metalness: 0.78,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildBalanceBeamGrid() {
  // Precision twin-pan brass apothecary balance beam (24x14x8), top-center fulcrum pivot
  const sg = new VoxelCraftGrid(24, 14, 8, { voxelSizeMeters: VS });
  fillBox(sg, 2, 11, 3, 21, 12, 4, P.brassBright, 'metal');
  fillBox(sg, 11, 12, 3, 12, 13, 4, P.brassDark, 'metal'); // Pointer needle
  fillBox(sg, 3, 4, 3, 3, 10, 4, P.brassMid, 'metal');
  fillBox(sg, 20, 4, 3, 20, 10, 4, P.brassMid, 'metal');
  // Twin concave brass weighing pans
  fillBox(sg, 1, 2, 1, 5, 3, 6, P.brassMid, 'metal');
  fillBox(sg, 2, 3, 2, 4, 3, 5, P.brassBright, 'metal');
  fillBox(sg, 18, 2, 1, 22, 3, 6, P.brassMid, 'metal');
  fillBox(sg, 19, 3, 2, 21, 3, 5, P.brassBright, 'metal');
  // Emerald herb pinch on left pan, brass gram weight on right pan
  fillBox(sg, 2, 4, 3, 4, 5, 4, P.herbBright, 'standard');
  fillBox(sg, 19, 4, 3, 21, 5, 4, P.brassDark, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticDosingDesk(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 beveled glass panes enclosing the upper-right apothecary brass desk lamp
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'apothecary_lamp_glass_front',
      position: Object.freeze([toX(81), toY(74.5), toZ(15.2)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'apothecary_lamp_glass_back',
      position: Object.freeze([toX(81), toY(74.5), toZ(8.8)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'apothecary_lamp_glass_left',
      position: Object.freeze([toX(77.8), toY(74.5), toZ(12)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'apothecary_lamp_glass_right',
      position: Object.freeze([toX(84.2), toY(74.5), toZ(12)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const balancePivotObj = { x: toX(BALANCE_PIVOT[0]), y: toY(BALANCE_PIVOT[1]), z: toZ(BALANCE_PIVOT[2]) };
  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([balancePivotObj.x, balancePivotObj.y, balancePivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.58,
    metalness: 0.36,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const balanceNode = buildKineticSubNode(BALANCE_NODE, buildBalanceBeamGrid(), balancePivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    balanceNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === BALANCE_NODE) return balanceNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
