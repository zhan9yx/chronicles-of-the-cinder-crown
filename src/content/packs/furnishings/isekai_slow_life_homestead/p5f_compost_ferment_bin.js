/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p5f_compost_ferment_bin.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c6_isekai_slow_life_homestead`:
 * `c6_home_compost_ferment_bin` (堆肥发酵箱 / Twin-Bay Slatted Larch Compost Ferment Bin).
 *
 * Pure deterministic hard-voxel homestead composter (zero fluid, fabric, or flora channels;
 * humus soil, golden wheat straw, vegetable scraps, burlap sack, and iron pitchfork are all
 * sculpted in solid hard micro-voxels):
 * - Grounded damp-proof bluestone masonry piers and gravel apron (`groundOffsetY = 0`).
 * - Twin-bay aerobic slatted larch-timber compost crib with forged-iron corner straps, brass
 *   rivets, and front bottom sliding humus harvest hatches.
 * - Left bay packed with dark aged humus soil; right bay layered with golden wheat straw and
 *   colorful red/orange/green vegetable and fruit trimmings.
 * - Left sloped rain-shedding larch lid plus a separable pivot-centered kinetic right lid
 *   (`right_compost_lid`, `mode: 'actuator'`, `travel: 'rotate'`, `axis: [1, 0, 0]`,
 *   `position: {x, y, z}`, zero double-offset).
 * - Leaning ash-wood 4-tine forged-iron pitchfork and plump tied burlap humus sack on the left;
 *   hanging rustic brass-and-iron storm lantern on the right timber post (`glassPanes: 4`,
 *   `emissive_glow` flame core) plus a rear-left barn sconce for vivid front, rear, and side
 *   night visibility.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_compost_ferment_bin';

const VS = 0.02; // 50 voxels/m (~1.76m wide x 1.38m tall x 0.78m deep)
const W = 92; // 1.84m
const H = 72; // 1.44m
const D = 50; // 1.00m

// Nominal occupied center: x in [2, 88] -> 45.5; z in [6, 44] -> 25.0
const CX = 45.5;
const CZ = 25;
const LID_HINGE_Y = 51;

const LID_NODE = 'right_compost_lid';
const LID_PIVOT = Object.freeze([61, LID_HINGE_Y, 9]);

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
    id: 'sock_compost_bin_front',
    role: 'station',
    label: '掀开双格落叶松木盖投入麦秸果蔬碎叶并翻堆发酵',
    approachLocal: Object.freeze({ position: staticPos(45, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(45, 42, 42) }),
    exitLocal: Object.freeze({ position: staticPos(45, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_compost_lid_control',
    role: 'control',
    label: '开合右侧铰链防雨木盖透气或遮雨保温',
    approachLocal: Object.freeze({ position: staticPos(61, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(61, 48, 42) }),
    exitLocal: Object.freeze({ position: staticPos(61, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_compost_humus_storage',
    role: 'storage',
    label: '从底部门板与麻袋中铲取熟化黑褐腐殖肥土',
    approachLocal: Object.freeze({ position: staticPos(28, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(28, 16, 42) }),
    exitLocal: Object.freeze({ position: staticPos(28, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_compost_storm_lantern',
    role: 'light',
    label: '点亮右侧木柱挂钩上的田园暖光防风马灯',
    approachLocal: Object.freeze({ position: staticPos(84, 0, 46) }),
    contactLocal: Object.freeze({ position: staticPos(84, 56, 26) }),
    exitLocal: Object.freeze({ position: staticPos(88, 0, 50) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'isekai_slow_life_homestead',
  variantId: 'p5f_compost_ferment_bin',
  functionalSlotType: 'storage_chest',
  surfaceTopY: r4(48 * VS),
  storageProfile: Object.freeze({
    slots: 14,
    kind: 'homestead_compost_fermenter',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: LID_NODE,
    node: LID_NODE,
    label: '右侧铰链防雨落叶松木盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    angle: -1.15,
    speed: 1.1,
    phase: 0.0,
    pivot: staticVec3(LID_PIVOT[0], LID_PIVOT[1], LID_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_compost_ferment_station',
      kind: 'station',
      domain: 'farming',
      socket: 'sock_compost_bin_front',
      node: LID_NODE,
      at: staticVec3(45, 42, 25),
    }),
    Object.freeze({
      id: 'port_compost_humus_storage',
      kind: 'storage',
      socket: 'sock_compost_humus_storage',
      slots: 14,
      accepts: Object.freeze(['organic_scrap', 'wheat_straw', 'humus_fertilizer', 'wood_ash']),
      at: staticVec3(28, 22, 25),
    }),
    Object.freeze({
      id: 'port_compost_lid_surface',
      kind: 'surface',
      socket: 'sock_compost_bin_front',
      at: staticVec3(28, 50, 25),
      clearanceM: Object.freeze([0.62, 0.34, 0.56]),
      accepts: Object.freeze(['garden_trowel', 'seed_pouch', 'watering_can', 'humus_sack']),
    }),
    Object.freeze({
      id: 'port_right_lid_control',
      kind: 'control',
      socket: 'sock_compost_lid_control',
      node: LID_NODE,
      at: staticVec3(LID_PIVOT[0], LID_PIVOT[1], LID_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_homestead_lantern_light',
      kind: 'light',
      socket: 'sock_compost_storm_lantern',
      at: staticVec3(84, 56, 26),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '堆肥发酵箱',
  nameEn: 'Twin-Bay Slatted Larch Compost Ferment Bin',
  category: 'furnishing',
  familyId: 'isekai_slow_life_homestead',
  variantId: 'p5f_compost_ferment_bin',
  functionalSlotType: 'storage_chest',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  bluestoneDark: paint('ashlar', 0x454e59),
  bluestoneMid: paint('ashlar', 0x626e7c),
  bluestoneLight: paint('ashlar', 0x82909e),
  larchDark: paint('timber', 0x5c3c22),
  larchMid: paint('timber', 0x855a34),
  larchWarm: paint('timber', 0xa67446),
  ashWood: paint('timber', 0xb89668),
  ironDark: paint('metal', 0x2a2f36),
  ironMid: paint('metal', 0x48505a),
  brassMid: paint('metal', 0xc49a3c),
  brassBright: paint('metal', 0xe6bf63),
  humusDark: paint('ashlar', 0x2b1e16),
  humusMid: paint('ashlar', 0x3d2a1e),
  humusWarm: paint('ashlar', 0x523928),
  strawGold: paint('thatch', 0xd6b04b),
  strawWarm: paint('thatch', 0xb89135),
  vegGreen: paint('plaster', 0x4d8c3e),
  vegLime: paint('plaster', 0x7cb54a),
  fruitRed: paint('plaster', 0xc43d35),
  squashOrange: paint('plaster', 0xd97d2b),
  burlapDark: paint('thatch', 0x8a704c),
  burlapMid: paint('thatch', 0xb39468),
  hempRope: paint('thatch', 0xc9b082),
  lampWarm: paint('glaze', 0xffb342),
  lampCore: paint('glaze', 0xffe89e),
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

function buildStaticCompostBin(g, isLod1) {
  // 1. Damp-Proof Bluestone Masonry Piers & Grounded Courtyard Apron (y = 0..5)
  fillBox(g, 2, 0, 6, 82, 1, 44, P.bluestoneDark, 'standard');
  // Six raised bluestone piers lifting the timber crib above ground moisture
  for (const [px0, px1] of [
    [10, 20],
    [40, 50],
    [70, 80],
  ]) {
    for (const [pz0, pz1] of [
      [7, 15],
      [35, 43],
    ]) {
      fillBox(g, px0, 1, pz0, px1, 4, pz1, P.bluestoneMid, 'standard');
      fillBox(g, px0 + 1, 5, pz0 + 1, px1 - 1, 5, pz1 - 1, P.bluestoneLight, 'standard');
    }
  }
  // Base larch sill frame resting solidly on the bluestone piers (y = 5..7)
  fillBox(g, 12, 5, 8, 78, 7, 42, P.larchDark, 'standard');

  // 2. Twin-Bay Aerobic Slatted Larch-Timber Crib (x = 12..78, y = 8..50, z = 8..42)
  // Six sturdy vertical corner & center posts (rear taller y = 50, front y = 45 for rain pitch)
  for (const [px0, px1] of [
    [12, 15],
    [44, 46],
    [75, 78],
  ]) {
    fillBox(g, px0, 7, 8, px1, 50, 11, P.larchDark, 'standard'); // Rear posts
    fillBox(g, px0, 7, 39, px1, 45, 42, P.larchDark, 'standard'); // Front posts
  }
  // Forged-iron corner L-straps & brass rivets on outer posts
  for (const [bx, bz] of [
    [12, 8],
    [77, 8],
    [12, 41],
    [77, 41],
  ]) {
    fillBox(g, bx, 8, bz, bx + 1, 12, bz + 1, P.ironDark, 'metal');
    fillBox(g, bx, 40, bz, bx + 1, 44, bz + 1, P.ironDark, 'metal');
    if (!isLod1) {
      fillBox(g, bx, 10, bz, bx, 10, bz, P.brassMid, 'metal');
      fillBox(g, bx, 42, bz, bx, 42, bz, P.brassMid, 'metal');
    }
  }

  // Horizontal ventilated larch slats (3 voxels tall + 1 voxel ventilation gap) on rear, sides & center
  for (let sy = 9; sy <= 45; sy += 4) {
    const col = (sy / 4) % 2 === 0 ? P.larchMid : P.larchWarm;
    // Rear wall slats (up to y = 49)
    fillBox(g, 15, sy, 9, 75, Math.min(49, sy + 2), 10, col, 'standard');
    // Left & right side wall slats (sloped down toward front above y = 43)
    const maxZ = sy <= 41 ? 39 : 26;
    fillBox(g, 13, sy, 11, 14, sy + 2, maxZ, col, 'standard');
    fillBox(g, 76, sy, 11, 77, sy + 2, maxZ, col, 'standard');
    // Center bay divider slats
    fillBox(g, 45, sy, 11, 45, sy + 2, maxZ, P.larchDark, 'standard');
  }
  // Front wall slats above bottom harvest hatches (y = 21..44)
  for (let sy = 21; sy <= 41; sy += 4) {
    const col = (sy / 4) % 2 === 0 ? P.larchWarm : P.larchMid;
    fillBox(g, 15, sy, 40, 44, sy + 2, 41, col, 'standard');
    fillBox(g, 46, sy, 40, 75, sy + 2, 41, col, 'standard');
  }
  // Bottom front humus harvest hatches (y = 8..19, z = 40..42) with forged-iron strap handles
  for (const [hx0, hx1] of [
    [16, 43],
    [47, 74],
  ]) {
    fillBox(g, hx0, 8, 40, hx1, 19, 41, P.larchMid, 'standard');
    fillBox(g, hx0, 18, 41, hx1, 19, 41, P.ironDark, 'metal'); // Top iron lip
    const midX = Math.floor((hx0 + hx1) / 2);
    fillBox(g, midX - 3, 13, 42, midX + 3, 14, 42, P.ironMid, 'metal'); // Iron lift handle
  }

  // 3. Left Bay Organic Contents: Dark Aged Humus Compost Soil Mound (x = 16..43, y = 8..39, z = 12..38)
  fillBox(g, 15, 8, 11, 44, 33, 39, P.humusDark, 'standard');
  for (let z = 12; z <= 38; z++) {
    for (let x = 16; x <= 43; x++) {
      const dx = (x - 29.5) / 14;
      const dz = (z - 25) / 13;
      const moundH = Math.round(39 - (dx * dx + dz * dz) * 7 + Math.sin(x * 0.7) * Math.cos(z * 0.6) * 1.4);
      if (moundH >= 34) {
        const col = (x + z) % 3 === 0 ? P.humusWarm : P.humusMid;
        fillBox(g, x, 34, z, x, moundH, z, col, 'standard');
      }
    }
  }

  // 4. Right Bay Organic Contents: Golden Wheat Straw & Red/Green/Orange Vegetable Scraps (x = 47..74)
  fillBox(g, 46, 8, 11, 75, 32, 39, P.humusMid, 'standard');
  for (let z = 12; z <= 38; z++) {
    for (let x = 47; x <= 74; x++) {
      const dx = (x - 60.5) / 14;
      const dz = (z - 25) / 13;
      const moundH = Math.round(40 - (dx * dx + dz * dz) * 6.5 + Math.cos(x * 0.55 + z * 0.4) * 1.6);
      if (moundH >= 33) {
        // Layered straw with lively fruit/vegetable scraps on top surface
        fillBox(g, x, 33, z, x, moundH - 1, z, (x + z) % 2 === 0 ? P.strawGold : P.strawWarm, 'standard');
        const h = (x * 13 + z * 29) % 17;
        const topCol =
          h < 6
            ? P.strawGold
            : h < 10
              ? P.vegGreen
              : h < 12
                ? P.vegLime
                : h < 15
                  ? P.squashOrange
                  : P.fruitRed;
        fillBox(g, x, moundH, z, x, moundH, z, topCol, 'standard');
      }
    }
  }

  // 5. Left Sloped Rain-Shedding Larch Lid (static closed, x = 11..45, z = 7..44, sloping y = 52 -> 46)
  for (let z = 7; z <= 44; z++) {
    const t = (z - 7) / 37;
    const ly = Math.round(51 - t * 5);
    const col = z % 5 === 0 ? P.larchDark : P.larchWarm;
    fillBox(g, 11, ly, z, 45, ly + 1, z, col, 'standard');
  }
  // Forged-iron rear strap hinges & front lift handle on left lid
  for (const hx of [18, 38]) {
    fillBox(g, hx, 52, 8, hx + 2, 52, 16, P.ironDark, 'metal');
  }
  fillBox(g, 25, 47, 43, 31, 48, 44, P.ironMid, 'metal');

  // 6. Left Side Props: Plump Tied Burlap Humus Sack + Leaning 4-Tine Forged-Iron Pitchfork
  // Plump Burlap Fertilizer Sack grounded flush at y = 0..22 (x = 2..11, z = 25..36)
  for (let y = 0; y <= 17; y++) {
    const t = y / 17;
    const rad = t < 0.7 ? 4.4 : 4.4 - (t - 0.7) * 8;
    for (let z = 25; z <= 36; z++) {
      for (let x = 2; x <= 11; x++) {
        if (Math.hypot(x - 6.5, z - 30.5) <= rad) {
          const col = (x + y + z) % 3 === 0 ? P.burlapDark : P.burlapMid;
          fillBox(g, x, y, z, x, y, z, col, 'standard');
        }
      }
    }
  }
  // Hemp rope tie around sack neck (y = 17..18) & overflowing dark humus top (y = 19..21)
  fillBox(g, 4, 17, 28, 9, 18, 33, P.hempRope, 'standard');
  fillBox(g, 4, 19, 28, 9, 21, 33, P.humusDark, 'standard');
  fillBox(g, 5, 22, 29, 8, 22, 32, P.humusWarm, 'standard');

  // Leaning 4-Tine Forged-Iron Pitchfork (grounded at y = 0, leaning smoothly into left bin wall)
  // 4 forged-iron tines planted on bluestone apron (x = 6..8, y = 0..13, z = 14..22)
  for (const tz of [14, 17, 19, 22]) {
    fillBox(g, 6, 0, tz, 7, 13, tz, P.ironDark, 'metal');
  }
  fillBox(g, 6, 13, 14, 8, 14, 22, P.ironMid, 'metal'); // Tine shoulder crossbar
  fillBox(g, 7, 15, 17, 9, 18, 19, P.ironDark, 'metal'); // Iron socket ferrule
  // Slanted ash-wood pitchfork shaft leaning smoothly against left bin slat (x = 8 -> 12, y = 19..58)
  for (let y = 19; y <= 58; y++) {
    const t = (y - 19) / 39;
    const sx = Math.round(8 + t * 4);
    fillBox(g, sx, y, 17, sx + 1, y, 19, P.ashWood, 'standard');
  }
  // D-grip handle at top of pitchfork (y = 59..64)
  fillBox(g, 11, 59, 15, 13, 60, 21, P.larchMid, 'standard');
  fillBox(g, 11, 61, 15, 13, 63, 16, P.larchMid, 'standard');
  fillBox(g, 11, 61, 20, 13, 63, 21, P.larchMid, 'standard');
  fillBox(g, 11, 63, 16, 13, 64, 20, P.ashWood, 'standard');

  // 7. Right Timber Lantern Post & Hanging Rustic Storm Lantern (x = 76..88, y = 45..69, z = 22..29)
  fillBox(g, 76, 45, 24, 79, 68, 27, P.larchDark, 'standard');
  fillBox(g, 77, 65, 25, 86, 67, 26, P.ironDark, 'metal'); // Wrought-iron gallows arm
  fillBox(g, 79, 61, 25, 81, 64, 26, P.ironMid, 'metal'); // Diagonal iron brace
  fillBox(g, 84, 62, 25, 85, 65, 26, P.ironMid, 'metal'); // Hanging hook link
  // Hanging Brass & Iron Storm Lantern (x = 81..88, y = 49..62, z = 22..29)
  fillBox(g, 82, 60, 23, 87, 62, 28, P.ironDark, 'metal'); // Storm hood
  fillBox(g, 81, 59, 22, 88, 60, 29, P.brassMid, 'metal'); // Hood brim
  for (const [dx, dz] of [
    [82, 23],
    [87, 23],
    [82, 28],
    [87, 28],
  ]) {
    fillBox(g, dx, 52, dz, dx, 59, dz, P.brassBright, 'metal');
  }
  // Bright warm-orange lantern flame core (3x5x3 emissive_glow) visible from all 4 angles
  fillBox(g, 83, 53, 24, 86, 58, 27, P.lampWarm, 'emissive_glow');
  fillBox(g, 84, 54, 25, 85, 57, 26, P.lampCore, 'emissive_glow');
  // Brass oil fount base
  fillBox(g, 81, 49, 22, 88, 52, 29, P.brassDark, 'metal');

  // Rear-left barn sconce lantern (x = 12..16, y = 50..59, z = 5..8) for warm rear night silhouette
  fillBox(g, 12, 50, 6, 16, 52, 8, P.ironDark, 'metal');
  fillBox(g, 13, 53, 6, 15, 56, 8, P.lampWarm, 'emissive_glow');
  fillBox(g, 12, 57, 5, 16, 59, 8, P.brassMid, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.68,
    metalness: 0.22,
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

function buildRightLidGrid() {
  // Hinged sloped rain-shedding larch lid for right bay (34x9x36), rear-top hinge pivot
  const sg = new VoxelCraftGrid(34, 9, 36, { voxelSizeMeters: VS });
  for (let z = 0; z < 36; z++) {
    const t = z / 35;
    const ly = Math.round(6 - t * 5);
    const col = z % 5 === 0 ? P.larchDark : P.larchWarm;
    fillBox(sg, 0, ly, z, 33, ly + 1, z, col, 'standard');
  }
  // Twin forged-iron strap hinges along rear edge
  for (const hx of [6, 25]) {
    fillBox(sg, hx, 7, 1, hx + 2, 7, 9, P.ironDark, 'metal');
  }
  // Front iron lift handle
  fillBox(sg, 13, 2, 34, 20, 3, 35, P.ironMid, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticCompostBin(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes enclosing the hanging rustic storm lantern
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'storm_lantern_glass_front',
      position: Object.freeze([toX(84.5), toY(55.5), toZ(28.2)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'storm_lantern_glass_back',
      position: Object.freeze([toX(84.5), toY(55.5), toZ(22.8)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'storm_lantern_glass_left',
      position: Object.freeze([toX(81.8), toY(55.5), toZ(25.5)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'storm_lantern_glass_right',
      position: Object.freeze([toX(87.2), toY(55.5), toZ(25.5)]),
      size: Object.freeze([0.1, 0.12]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const lidPivotObj = { x: toX(LID_PIVOT[0]), y: toY(LID_PIVOT[1]), z: toZ(LID_PIVOT[2]) };
  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([lidPivotObj.x, lidPivotObj.y, lidPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.24,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const lidNode = buildKineticSubNode(LID_NODE, buildRightLidGrid(), lidPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'back',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    lidNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === LID_NODE) return lidNode;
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
