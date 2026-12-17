/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p5f_riveted_strongbox_vault_counter.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c3_culture_commonwealth_copperanvil`:
 * `c3_ca_furn_riveted_strongbox_vault_counter` (玄武岩基铁木铆铜金库掌柜台 / Basalt & Riveted Copper Strongbox Vault Counter).
 *
 * Pure deterministic hard-voxel guild vault counter (zero fluid, fabric, or flora channels):
 * - Grounded stepped black basalt plinth (`groundOffsetY = 0`) with corner bronze anchor shoes.
 * - Dark ironwood cabinet hull armored with riveted red-copper plates, heavy wrought-iron ribs,
 *   a recessed front strongbox vault door with arcane rune lock seal (`emissive_rune`), and a
 *   rear teller kneehole flanked by lockable cash drawers.
 * - Red-copper banded ironwood and basalt countertop topped with a front brass security grille
 *   screen, central arched teller deal wicket, and 4 beveled glass panes (`glassPanes`).
 * - Detailed banking tabletop props: brass assay scale, stacked gold bullion ingot and coin tray,
 *   open thick leather-bound guild ledger with inkwell, corner emerald-shade brass banker's lamp
 *   (`emissive_glow`), and left-corner brass assay lantern (`emissive_glow` + `emissive_rune`)
 *   for vivid front, rear, and side night illumination.
 * - Two pivot-centered kinetic sub-meshes (`position: {x, y, z}`, zero double-offset):
 *   `vault_combination_dial` (`mode: 'rotate'`) and `secret_bullion_drawer` (`mode: 'actuator'`,
 *   `travel: 'translate'`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ca_furn_riveted_strongbox_vault_counter';

const VS = 0.02; // 50 voxels/m (~1.88m wide x 1.50m tall x 0.84m deep)
const W = 98; // 1.96m
const H = 78; // 1.56m
const D = 46; // 0.92m

// Nominal occupied center: x in [2, 95] -> 49.0; z in [2, 43] -> 23.0
const CX = 49;
const CZ = 23;
const COUNTER_TOP_Y = 49;

const DIAL_NODE = 'vault_combination_dial';
const DRAWER_NODE = 'secret_bullion_drawer';

const DIAL_PIVOT = Object.freeze([28, 26, 41]);
const DRAWER_PIVOT = Object.freeze([77, 30, 5]);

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
    id: 'sock_teller_rear',
    role: 'station',
    label: '在掌柜台后方清点金锭、核对账簿并接待储户',
    approachLocal: Object.freeze({ position: staticPos(49, 0, -14) }),
    contactLocal: Object.freeze({ position: staticPos(49, COUNTER_TOP_Y, 6) }),
    exitLocal: Object.freeze({ position: staticPos(49, 0, -18) }),
  }),
  Object.freeze({
    id: 'sock_customer_front',
    role: 'surface',
    label: '在正面黄铜防护栅栏递物口前办理存兑与称金',
    approachLocal: Object.freeze({ position: staticPos(49, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(49, COUNTER_TOP_Y, 40) }),
    exitLocal: Object.freeze({ position: staticPos(49, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_vault_dial_control',
    role: 'control',
    label: '旋动金库铁门黄铜四辐密码转盘解锁重型暗锁',
    approachLocal: Object.freeze({ position: staticPos(28, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(28, 26, 42) }),
    exitLocal: Object.freeze({ position: staticPos(28, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_secret_bullion_drawer',
    role: 'storage',
    label: '拉开后侧暗格金锭抽屉存取联邦储备金库财物',
    approachLocal: Object.freeze({ position: staticPos(77, 0, -12) }),
    contactLocal: Object.freeze({ position: staticPos(77, 30, 4) }),
    exitLocal: Object.freeze({ position: staticPos(77, 0, -16) }),
  }),
  Object.freeze({
    id: 'sock_banker_lamp',
    role: 'light',
    label: '点亮台角绿罩黄铜账房灯与检金提灯',
    approachLocal: Object.freeze({ position: staticPos(83, 0, -10) }),
    contactLocal: Object.freeze({ position: staticPos(83, 60, 21) }),
    exitLocal: Object.freeze({ position: staticPos(87, 0, -14) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'commonwealth_copperanvil_banking',
  variantId: 'p5f_riveted_strongbox_vault_counter',
  functionalSlotType: 'counter',
  surfaceTopY: r4(COUNTER_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'copperanvil_strongbox_vault',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DIAL_NODE,
    node: DIAL_NODE,
    label: '金库铁门黄铜四辐密码转盘',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.75,
    phase: 0.0,
    pivot: staticVec3(DIAL_PIVOT[0], DIAL_PIVOT[1], DIAL_PIVOT[2]),
  }),
  Object.freeze({
    id: DRAWER_NODE,
    node: DRAWER_NODE,
    label: '后侧铆铜暗格金锭抽屉',
    mode: 'actuator',
    travel: 'translate',
    axis: Object.freeze([0, 0, -1]),
    distance: 0.22,
    speed: 0.9,
    phase: 0.0,
    pivot: staticVec3(DRAWER_PIVOT[0], DRAWER_PIVOT[1], DRAWER_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_vault_teller_station',
      kind: 'station',
      domain: 'commerce',
      socket: 'sock_teller_rear',
      node: DIAL_NODE,
      at: staticVec3(49, COUNTER_TOP_Y, 16),
    }),
    Object.freeze({
      id: 'port_counter_counting_surface',
      kind: 'surface',
      socket: 'sock_customer_front',
      at: staticVec3(49, COUNTER_TOP_Y, 32),
      clearanceM: Object.freeze([0.72, 0.34, 0.42]),
      accepts: Object.freeze(['coin_pouch', 'gold_ingot', 'guild_ledger', 'contract_scroll']),
    }),
    Object.freeze({
      id: 'port_strongbox_storage',
      kind: 'storage',
      socket: 'sock_secret_bullion_drawer',
      node: DRAWER_NODE,
      slots: 12,
      accepts: Object.freeze(['coin_pouch', 'gold_ingot', 'gemstone', 'guild_ledger']),
      at: staticVec3(77, 30, 5),
    }),
    Object.freeze({
      id: 'port_vault_dial_control',
      kind: 'control',
      socket: 'sock_vault_dial_control',
      node: DIAL_NODE,
      at: staticVec3(28, 26, 41),
    }),
    Object.freeze({
      id: 'port_banker_lamp_light',
      kind: 'light',
      socket: 'sock_banker_lamp',
      at: staticVec3(83, 60, 21),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '玄武岩基铁木铆铜金库掌柜台',
  nameEn: 'Basalt and Riveted Copper Strongbox Vault Counter',
  category: 'furnishing',
  familyId: 'commonwealth_copperanvil_banking',
  variantId: 'p5f_riveted_strongbox_vault_counter',
  functionalSlotType: 'counter',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  basaltDark: paint('ashlar', 0x262a31),
  basaltMid: paint('ashlar', 0x3b414a),
  basaltLight: paint('ashlar', 0x555d69),
  ironwoodDark: paint('timber', 0x2f1f17),
  ironwoodMid: paint('timber', 0x472f22),
  ironwoodWarm: paint('timber', 0x61412f),
  ironPlate: paint('metal', 0x272c34),
  ironMid: paint('metal', 0x434b57),
  ironRivet: paint('metal', 0x6c7685),
  copperDark: paint('metal', 0x854328),
  copperMid: paint('metal', 0xb8603a),
  copperBright: paint('metal', 0xdb8052),
  brassDark: paint('metal', 0x8a6929),
  brassMid: paint('metal', 0xc2983f),
  brassBright: paint('metal', 0xe8c366),
  goldIngot: paint('metal', 0xf2c94c),
  goldHighlight: paint('metal', 0xffe485),
  emeraldShade: paint('glaze', 0x1d7a4c),
  emeraldBright: paint('glaze', 0x2ca868),
  ledgerLeather: paint('fur', 0x6b262a),
  parchment: paint('plaster', 0xe2d5b7),
  inkDark: paint('glaze', 0x1d2430),
  lampWarm: paint('glaze', 0xffb84d),
  lampCore: paint('glaze', 0xffe9a6),
  runeCyan: paint('glaze', 0x4ee8ff),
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
        g.clear(x, y, z);
      }
    }
  }
}

function buildStaticVaultCounter(g, isLod1) {
  // 1. Heavy Stepped Black Basalt Foundation Plinth (y = 0..6, grounded flush at y = 0)
  fillBox(g, 2, 0, 2, 95, 3, 43, P.basaltDark, 'standard');
  fillBox(g, 4, 4, 4, 93, 6, 41, P.basaltMid, 'standard');
  fillBox(g, 5, 6, 5, 92, 6, 40, P.basaltLight, 'standard');
  // Four corner bronze anchor shoes clamped onto basalt plinth
  for (const [bx, bz] of [
    [2, 2],
    [91, 2],
    [2, 39],
    [91, 39],
  ]) {
    fillBox(g, bx, 0, bz, bx + 4, 4, bz + 4, P.brassDark, 'metal');
    fillBox(g, bx + 1, 4, bz + 1, bx + 3, 6, bz + 3, P.copperMid, 'metal');
  }
  // Basalt relief ribs along front plinth apron
  if (!isLod1) {
    for (let rx = 14; rx <= 84; rx += 10) {
      fillBox(g, rx, 1, 43, rx + 2, 3, 43, P.basaltLight, 'standard');
      fillBox(g, rx, 1, 2, rx + 2, 3, 2, P.basaltLight, 'standard');
    }
  }

  // 2. Dark Ironwood & Riveted Red-Copper Armored Vault Cabinet Hull (y = 7..45, x = 5..92, z = 5..40)
  fillBox(g, 5, 7, 5, 92, 45, 40, P.ironwoodMid, 'standard');

  // Corner vertical wrought-iron & copper armor pilasters
  for (const [px0, px1] of [
    [5, 8],
    [45, 48],
    [89, 92],
  ]) {
    fillBox(g, px0, 7, 38, px1, 45, 40, P.copperDark, 'metal');
    fillBox(g, px0 + 1, 7, 40, px1 - 1, 45, 40, P.copperMid, 'metal');
  }
  // Top and bottom riveted red-copper armor bands wrapping all 4 sides
  for (const by of [7, 43]) {
    fillBox(g, 5, by, 5, 92, by + 2, 40, P.copperDark, 'metal');
    fillBox(g, 5, by + 1, 40, 92, by + 1, 40, P.copperBright, 'metal');
    fillBox(g, 5, by + 1, 5, 92, by + 1, 5, P.copperBright, 'metal');
  }
  // Side armor straps & forged brass ring handles (x = 4 and x = 93)
  for (const sx of [4, 93]) {
    fillBox(g, sx, 10, 8, sx, 42, 10, P.ironPlate, 'metal');
    fillBox(g, sx, 10, 35, sx, 42, 37, P.ironPlate, 'metal');
    fillBox(g, sx, 24, 15, sx, 27, 30, P.copperMid, 'metal');
    fillBox(g, sx, 25, 19, sx, 26, 26, P.brassBright, 'metal');
  }

  // Front (+Z) Left Bay: Heavy Armored Strongbox Vault Door Frame (x = 12..42, y = 10..42, z = 39..41)
  fillBox(g, 11, 10, 39, 43, 42, 41, P.ironPlate, 'metal');
  fillBox(g, 14, 13, 39, 40, 39, 40, P.ironMid, 'metal');
  // Recessed dark inner bevel around vault door slab
  fillBox(g, 16, 15, 40, 38, 37, 40, P.ironPlate, 'metal');
  // Heavy forged brass strap hinges on left edge of vault door
  fillBox(g, 11, 16, 40, 17, 19, 41, P.brassMid, 'metal');
  fillBox(g, 11, 33, 40, 17, 36, 41, P.brassMid, 'metal');
  // Arcane rune security seal bar above vault dial (emissive_rune, visible from front & sides)
  fillBox(g, 24, 38, 40, 32, 40, 41, P.runeCyan, 'emissive_rune');
  // Copper corner rivet studs around vault door frame
  if (!isLod1) {
    for (let ry = 12; ry <= 40; ry += 7) {
      fillBox(g, 12, ry, 41, 12, ry, 41, P.copperBright, 'metal');
      fillBox(g, 42, ry, 41, 42, ry, 41, P.copperBright, 'metal');
    }
  }

  // Front (+Z) Right Bay: Riveted Copper Coffer Panel & Commonwealth Anvil-and-Gear Emblem (x = 51..86)
  fillBox(g, 51, 11, 39, 86, 41, 40, P.ironwoodDark, 'standard');
  fillBox(g, 53, 13, 40, 84, 39, 40, P.copperDark, 'metal');
  fillBox(g, 55, 15, 40, 82, 37, 40, P.ironwoodMid, 'standard');
  // Embossed brass Commonwealth minting anvil-and-gear emblem (x = 61..76, y = 19..33)
  fillBox(g, 63, 20, 40, 74, 22, 41, P.brassMid, 'metal'); // Anvil base
  fillBox(g, 66, 23, 40, 71, 26, 41, P.brassDark, 'metal'); // Anvil waist
  fillBox(g, 61, 27, 40, 76, 30, 41, P.brassBright, 'metal'); // Anvil horn & face
  fillBox(g, 67, 31, 40, 70, 33, 41, P.goldIngot, 'metal'); // Crown gear crest
  // Copper corner studs
  if (!isLod1) {
    for (const [rx, ry] of [
      [54, 14],
      [83, 14],
      [54, 38],
      [83, 38],
    ]) {
      fillBox(g, rx, ry, 41, rx, ry, 41, P.brassBright, 'metal');
    }
  }

  // Rear (-Z) Teller Side: Recessed Kneehole + Left/Right Teller Drawer Stacks
  clearBox(g, 35, 7, 5, 62, 37, 15);
  // Brass footrest crossbar inside teller kneehole
  fillBox(g, 35, 10, 12, 62, 11, 13, P.brassMid, 'metal');
  // Left rear teller drawers (x = 8..32, z = 5)
  for (const [dy0, dy1] of [
    [11, 18],
    [20, 27],
    [29, 37],
  ]) {
    fillBox(g, 8, dy0, 5, 32, dy1, 5, P.ironwoodWarm, 'standard');
    const my = Math.floor((dy0 + dy1) / 2);
    fillBox(g, 18, my, 4, 22, my + 1, 4, P.brassBright, 'metal');
  }
  // Right rear teller cabinet + recessed pocket for kinetic secret bullion drawer (y = 26..34)
  fillBox(g, 65, 11, 5, 89, 23, 5, P.ironwoodWarm, 'standard');
  fillBox(g, 75, 16, 4, 79, 18, 4, P.brassBright, 'metal');
  // Recess pocket for kinetic `secret_bullion_drawer` at x = 67..87, y = 26..34, z = 5..12
  clearBox(g, 67, 26, 5, 87, 34, 11);
  // Brass trim around secret drawer bay
  fillBox(g, 66, 25, 5, 88, 25, 6, P.copperMid, 'metal');
  fillBox(g, 66, 35, 5, 88, 35, 6, P.copperMid, 'metal');

  // 3. Red-Copper Banded Ironwood & Basalt Countertop (y = 46..49, x = 3..94, z = 3..42)
  fillBox(g, 3, 46, 3, 94, 48, 42, P.ironwoodDark, 'standard');
  fillBox(g, 5, 49, 5, 92, 49, 40, P.ironwoodMid, 'standard');
  // Honed basalt counting inlay slab on center-front tabletop
  fillBox(g, 12, 49, 10, 85, 49, 36, P.basaltMid, 'standard');
  // Beveled red-copper perimeter band around countertop
  fillBox(g, 3, 47, 3, 94, 49, 4, P.copperMid, 'metal');
  fillBox(g, 3, 47, 41, 94, 49, 42, P.copperMid, 'metal');
  fillBox(g, 3, 47, 3, 4, 49, 42, P.copperMid, 'metal');
  fillBox(g, 93, 47, 3, 94, 49, 42, P.copperMid, 'metal');
  for (const [cx0, cz0] of [
    [3, 3],
    [92, 3],
    [3, 40],
    [92, 40],
  ]) {
    fillBox(g, cx0, 46, cz0, cx0 + 2, 49, cz0 + 2, P.brassBright, 'metal');
  }

  // 4. Front Brass Security Grille Window & Central Teller Deal Wicket (y = 50..75, z = 37..40)
  // Four upright pilasters framing left grille, central wicket, and right grille
  for (const [px0, px1] of [
    [6, 8],
    [34, 36],
    [61, 63],
    [89, 91],
  ]) {
    fillBox(g, px0, 50, 37, px1, 70, 40, P.ironwoodDark, 'standard');
    fillBox(g, px0, 50, 38, px1, 52, 40, P.brassMid, 'metal');
    fillBox(g, px0, 68, 38, px1, 70, 40, P.brassBright, 'metal');
  }
  // Stepped brass-and-copper security cornice beam across top (y = 70..73)
  fillBox(g, 5, 70, 36, 92, 71, 41, P.copperMid, 'metal');
  fillBox(g, 6, 72, 37, 91, 73, 40, P.brassMid, 'metal');
  // Central Commonwealth guild crest finial (y = 74..76)
  fillBox(g, 44, 74, 38, 53, 75, 39, P.brassBright, 'metal');
  fillBox(g, 47, 76, 38, 50, 76, 39, P.goldIngot, 'metal');

  // Vertical turned brass security bars in left (x = 11..31) & right (x = 66..86) grille bays
  const barStep = isLod1 ? 5 : 4;
  for (let bx = 11; bx <= 31; bx += barStep) {
    fillBox(g, bx, 50, 38, bx, 69, 39, P.brassBright, 'metal');
  }
  for (let bx = 66; bx <= 86; bx += barStep) {
    fillBox(g, bx, 50, 38, bx, 69, 39, P.brassBright, 'metal');
  }
  // Horizontal brass mid-transom bars
  fillBox(g, 9, 59, 38, 33, 60, 39, P.brassMid, 'metal');
  fillBox(g, 64, 59, 38, 88, 60, 39, P.brassMid, 'metal');
  // Central deal wicket arch top (y = 65..69) + recessed brass coin pass-through tray (y = 50)
  fillBox(g, 37, 67, 38, 60, 69, 39, P.copperBright, 'metal');
  fillBox(g, 37, 64, 38, 40, 66, 39, P.brassMid, 'metal');
  fillBox(g, 57, 64, 38, 60, 66, 39, P.brassMid, 'metal');
  fillBox(g, 42, 50, 36, 55, 50, 41, P.brassBright, 'metal');

  // 5. Countertop Banking Props (y = 50..66)
  // (a) Brass Assay Balance Scale (x = 18..30, y = 50..64, z = 19..27)
  fillBox(g, 21, 50, 20, 27, 51, 26, P.brassDark, 'metal');
  fillBox(g, 23, 52, 22, 25, 62, 24, P.brassBright, 'metal');
  fillBox(g, 18, 62, 22, 30, 63, 24, P.brassBright, 'metal'); // Balance beam
  fillBox(g, 24, 64, 23, 24, 65, 23, P.copperBright, 'metal'); // Pointer needle
  // Left & right hanging rods + brass pans
  fillBox(g, 19, 56, 23, 19, 61, 23, P.brassMid, 'metal');
  fillBox(g, 29, 56, 23, 29, 61, 23, P.brassMid, 'metal');
  fillBox(g, 17, 54, 21, 21, 55, 25, P.copperBright, 'metal');
  fillBox(g, 27, 54, 21, 31, 55, 25, P.copperBright, 'metal');
  // Stacked gold coins on left pan
  fillBox(g, 18, 56, 22, 20, 57, 24, P.goldIngot, 'metal');

  // (b) Gold Bullion Ingot & Coin Tray (x = 41..56, y = 50..55, z = 17..28)
  fillBox(g, 41, 50, 17, 56, 51, 28, P.ironwoodDark, 'standard');
  fillBox(g, 41, 51, 17, 56, 51, 17, P.copperMid, 'metal');
  fillBox(g, 41, 51, 28, 56, 51, 28, P.copperMid, 'metal');
  // Pyramidal stack of gleaming gold bullion ingots
  fillBox(g, 43, 52, 19, 48, 53, 22, P.goldIngot, 'metal');
  fillBox(g, 43, 52, 24, 48, 53, 26, P.goldIngot, 'metal');
  fillBox(g, 44, 54, 21, 47, 55, 24, P.goldHighlight, 'metal');
  // Tall stacks of gold sovereign coins beside ingots
  fillBox(g, 51, 52, 19, 53, 55, 21, P.goldHighlight, 'metal');
  fillBox(g, 52, 52, 23, 54, 54, 25, P.goldIngot, 'metal');

  // (c) Open Thick Leather-Bound Guild Ledger Book & Brass Inkwell (x = 61..74, y = 50..55, z = 14..26)
  fillBox(g, 61, 50, 15, 73, 51, 25, P.ledgerLeather, 'standard');
  fillBox(g, 62, 52, 16, 66, 53, 24, P.parchment, 'standard');
  fillBox(g, 68, 52, 16, 72, 53, 24, P.parchment, 'standard');
  fillBox(g, 67, 51, 16, 67, 52, 24, P.ledgerLeather, 'standard'); // Book spine crease
  // Brass inkpot & dark ink well beside ledger
  fillBox(g, 74, 50, 14, 76, 52, 16, P.brassMid, 'metal');
  fillBox(g, 75, 53, 15, 75, 55, 15, P.parchment, 'standard'); // Quill shaft

  // (d) Right-Corner Iconic Emerald-Shade Brass Banker's Lamp (x = 78..88, y = 50..66, z = 15..25)
  fillBox(g, 80, 50, 17, 86, 52, 23, P.brassDark, 'metal');
  fillBox(g, 82, 53, 19, 84, 62, 21, P.brassBright, 'metal');
  // Flared emerald-green glazed banker's shade (x = 78..88, y = 62..65, z = 16..24)
  fillBox(g, 78, 63, 16, 88, 64, 24, P.emeraldShade, 'standard');
  fillBox(g, 79, 65, 17, 87, 65, 23, P.emeraldBright, 'standard');
  fillBox(g, 82, 66, 19, 84, 66, 21, P.brassBright, 'metal'); // Brass finial cap
  // Bright warm-orange filament bulb (3x3x3 emissive_glow) hanging openly beneath emerald shade
  fillBox(g, 81, 59, 19, 85, 62, 21, P.lampWarm, 'emissive_glow');
  fillBox(g, 82, 60, 20, 84, 61, 20, P.lampCore, 'emissive_glow');

  // (e) Left-Corner Brass Assay Lantern (x = 8..14, y = 50..63, z = 13..19) for balanced side/rear night glow
  fillBox(g, 8, 50, 13, 14, 52, 19, P.brassDark, 'metal');
  fillBox(g, 9, 53, 14, 13, 53, 18, P.runeCyan, 'emissive_rune');
  // Four corner lantern posts
  for (const [lx, lz] of [
    [8, 13],
    [14, 13],
    [8, 19],
    [14, 19],
  ]) {
    fillBox(g, lx, 53, lz, lx, 60, lz, P.brassMid, 'metal');
  }
  // Glowing lantern core (3x4x3 emissive_glow)
  fillBox(g, 10, 54, 15, 12, 58, 17, P.lampWarm, 'emissive_glow');
  fillBox(g, 11, 55, 16, 11, 57, 16, P.lampCore, 'emissive_glow');
  // Stepped copper lantern hood
  fillBox(g, 8, 60, 13, 14, 61, 19, P.copperMid, 'metal');
  fillBox(g, 10, 62, 15, 12, 63, 17, P.brassBright, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.42,
    metalness: 0.76,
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

function buildVaultDialGrid(isLod1) {
  // 4-spoke heavy brass combination handwheel (16x16x5) rotating around Z
  const sg = new VoxelCraftGrid(16, 16, 5, { voxelSizeMeters: VS });
  const cx = 8;
  const cy = 8;
  // Center spindle hub
  fillBox(sg, cx - 2, cy - 2, 0, cx + 1, cy + 1, 4, P.copperMid, 'metal');
  fillBox(sg, cx - 1, cy - 1, 3, cx, cy, 4, P.brassBright, 'metal');
  // Outer brass combination ring (radius 6.2) + 4 radial spokes
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d >= 4.6 && d <= 6.4) {
        fillBox(sg, cx + dx, cy + dy, 2, cx + dx, cy + dy, 3, P.brassMid, 'metal');
      } else if (d < 4.8 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
        fillBox(sg, cx + dx, cy + dy, 2, cx + dx, cy + dy, 3, P.brassDark, 'metal');
      }
    }
  }
  // 4 outer grip knobs around wheel perimeter
  const knobs = isLod1 ? 4 : 8;
  for (let k = 0; k < knobs; k++) {
    const ang = (k / knobs) * Math.PI * 2;
    const kx = Math.round(cx + Math.cos(ang) * 6.8);
    const ky = Math.round(cy + Math.sin(ang) * 6.8);
    fillBox(sg, kx, ky, 3, kx, ky, 4, P.goldIngot, 'metal');
  }
  return sg;
}

function buildSecretDrawerGrid() {
  // Rear-right riveted ironwood-and-copper secret bullion drawer (20x8x8) sliding along -Z
  const sg = new VoxelCraftGrid(20, 8, 8, { voxelSizeMeters: VS });
  // Outer drawer box
  fillBox(sg, 0, 0, 0, 19, 7, 7, P.ironwoodWarm, 'standard');
  clearBox(sg, 1, 2, 1, 18, 7, 6);
  // Front (-Z) riveted copper face plate & brass pull handle
  fillBox(sg, 0, 0, 0, 19, 7, 0, P.copperMid, 'metal');
  fillBox(sg, 1, 1, 0, 18, 6, 0, P.ironwoodDark, 'standard');
  fillBox(sg, 7, 3, 0, 12, 4, 0, P.brassBright, 'metal');
  // Stashed gold bullion bars resting inside the secret drawer
  fillBox(sg, 3, 2, 2, 8, 4, 5, P.goldIngot, 'metal');
  fillBox(sg, 11, 2, 2, 16, 4, 5, P.goldHighlight, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticVaultCounter(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 beveled glass panes: left & right security grille glass + left assay lantern front/rear panes
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'grille_glass_left',
      position: Object.freeze([toX(21), toY(60), toZ(38.5)]),
      size: Object.freeze([0.5, 0.38]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd4edf2,
      opacity: 0.24,
    }),
    Object.freeze({
      id: 'grille_glass_right',
      position: Object.freeze([toX(76), toY(60), toZ(38.5)]),
      size: Object.freeze([0.5, 0.38]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd4edf2,
      opacity: 0.24,
    }),
    Object.freeze({
      id: 'assay_lantern_glass_front',
      position: Object.freeze([toX(11), toY(56.5), toZ(19.2)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe9b5,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'assay_lantern_glass_back',
      position: Object.freeze([toX(11), toY(56.5), toZ(12.8)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe9b5,
      opacity: 0.34,
    }),
  ]);

  const dialPivotObj = { x: toX(DIAL_PIVOT[0]), y: toY(DIAL_PIVOT[1]), z: toZ(DIAL_PIVOT[2]) };
  const drawerPivotObj = { x: toX(DRAWER_PIVOT[0]), y: toY(DRAWER_PIVOT[1]), z: toZ(DRAWER_PIVOT[2]) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([dialPivotObj.x, dialPivotObj.y, dialPivotObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([drawerPivotObj.x, drawerPivotObj.y, drawerPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.56,
    metalness: 0.52,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const dialNode = buildKineticSubNode(DIAL_NODE, buildVaultDialGrid(isLod1), dialPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'back',
  });
  const drawerNode = buildKineticSubNode(DRAWER_NODE, buildSecretDrawerGrid(), drawerPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'back',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    dialNode,
    drawerNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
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
