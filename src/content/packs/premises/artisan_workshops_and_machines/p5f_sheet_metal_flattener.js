/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_sheet_metal_flattener.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c11_artisan_workshops_and_machines`:
 * `c11_mch_sheet_metal_flattener` (金属板碾平辊 / Synchronized Dual-Roll Sheet Flattener).
 *
 * Pure deterministic hard-voxel metallurgy rolling mill (zero fluid/cloth/hybrid flora channels):
 * - Grounded stepped granite anchor plinth (`groundOffsetY = 0`) with corner brass anchor bolts
 *   and a ribbed cast-iron machine bedplate.
 * - Twin heavy cast-iron closed-arch mill housings topped with dual threaded brass screwdown
 *   spindles and spoked brass gap-adjustment handwheels.
 * - Front and rear angled iron-and-oak feed/exit guide tables clamping a half-flattened annealed
 *   red-copper sheet right through the roll nip.
 * - Left-housing forged-iron gooseneck workshop work lamp (with 4 `glassPanes` and a `3x4x3`
 *   `emissive_glow` core) plus a front-right bedplate inspection lamp so front, back, and side
 *   night views are all vividly lit.
 * - Two counter-rotating separable pivot-centered kinetic sub-meshes (`position: {x, y, z}`
 *   object, zero double-offset, `mode: 'rotate'`, `axis: [1, 0, 0]`): upper chilled-steel roll
 *   with synchronizing gear, and lower chilled-steel drive roll with meshing gear and spoked
 *   cast-iron operator crank flywheel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_sheet_metal_flattener';

const VS = 0.025; // 40 voxels/m (~1.60m wide x 1.70m tall rolling mill)
const W = 72; // 1.80m
const H = 76; // 1.90m
const D = 56; // 1.40m

const MID_X = 36;
const MID_Z = 28;
const CX = 36;
const CZ = 28;

const ROLL_CENTER_X = 38; // spans both mill stands (16..52) + right gear/flywheel overhang (53..62)
const UPPER_ROLL_Y = 39;
const LOWER_ROLL_Y = 27;

const UPPER_NODE = 'upper_steel_roll';
const LOWER_NODE = 'lower_drive_roll';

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
    id: 'sock_flattener_operator',
    role: 'station',
    label: '摇动侧方铸铁飞轮驱动双钢辊碾平退火铜板',
    approachLocal: Object.freeze({ position: staticPos(68, 0, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(60, LOWER_ROLL_Y, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(72, 0, MID_Z) }),
  }),
  Object.freeze({
    id: 'sock_screwdown_control',
    role: 'control',
    label: '旋动顶部双黄铜丝杠手轮微调上下钢辊间隙',
    approachLocal: Object.freeze({ position: staticPos(34, 0, 50) }),
    contactLocal: Object.freeze({ position: staticPos(34, 62, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(34, 0, 54) }),
  }),
  Object.freeze({
    id: 'sock_copper_feed_table',
    role: 'surface',
    label: '在前后导料斜板送入或取下退火红铜薄板',
    approachLocal: Object.freeze({ position: staticPos(34, 0, 50) }),
    contactLocal: Object.freeze({ position: staticPos(34, 33, 41) }),
    exitLocal: Object.freeze({ position: staticPos(34, 0, 54) }),
  }),
  Object.freeze({
    id: 'sock_mill_work_lamp',
    role: 'light',
    label: '点亮或熄灭碾辊工坊鹅颈工作灯与机座检视灯',
    approachLocal: Object.freeze({ position: staticPos(6, 0, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(12, 56, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(2, 0, MID_Z) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'metallurgy_glass_horology',
  variantId: 'p5f_sheet_metal_flattener',
  functionalSlotType: 'workbench_anvil',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: UPPER_NODE,
    node: UPPER_NODE,
    label: '上置冷硬抛光钢辊与同步齿轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: -1.1,
    phase: 0.0,
    pivot: staticVec3(ROLL_CENTER_X, UPPER_ROLL_Y, MID_Z),
  }),
  Object.freeze({
    id: LOWER_NODE,
    node: LOWER_NODE,
    label: '下置驱动钢辊、啮合齿轮与摇柄铸铁飞轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.1,
    phase: 0.0,
    pivot: staticVec3(ROLL_CENTER_X, LOWER_ROLL_Y, MID_Z),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_flattener_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_flattener_operator',
      node: LOWER_NODE,
      at: staticVec3(60, LOWER_ROLL_Y, MID_Z),
    }),
    Object.freeze({
      id: 'port_upper_roll_control',
      kind: 'control',
      socket: 'sock_screwdown_control',
      node: UPPER_NODE,
      at: staticVec3(34, 62, MID_Z),
    }),
    Object.freeze({
      id: 'port_copper_feed_surface',
      kind: 'surface',
      socket: 'sock_copper_feed_table',
      at: staticVec3(34, 33, 41),
      accepts: Object.freeze(['copper', 'brass', 'cast_iron', 'plate', 'copperanvil']),
      clearanceM: Object.freeze([0.56, 0.24, 0.36]),
    }),
    Object.freeze({
      id: 'port_mill_work_lamp',
      kind: 'light',
      socket: 'sock_mill_work_lamp',
      at: staticVec3(12, 56, MID_Z),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金属板碾平辊',
  nameEn: 'Synchronized Dual-Roll Sheet Flattener',
  category: 'furnishing',
  familyId: 'metallurgy_glass_horology',
  variantId: 'p5f_sheet_metal_flattener',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  stoneDark: paint('ashlar', 0x454b54),
  stoneMid: paint('ashlar', 0x67707c),
  stoneLight: paint('ashlar', 0x8e97a3),
  ironDark: paint('metal', 0x232830),
  ironMid: paint('metal', 0x3f4754),
  steelMid: paint('metal', 0x8c97a6),
  steelMirror: paint('metal', 0xc2ccd8),
  brassDeep: paint('metal', 0x997024),
  brassGold: paint('metal', 0xdcb046),
  copperMid: paint('metal', 0xc86b3e),
  copperBright: paint('metal', 0xe58d58),
  oakDark: paint('timber', 0x523722),
  oakWarm: paint('timber', 0x825937),
  lampAmber: paint('glaze', 0xffb236),
  lampCore: paint('glaze', 0xfff0aa),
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

function setCell(g, x, y, z, color, mat = null) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = evalColor(color, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, col, mat);
  } else {
    g.set(ix, iy, iz, col);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = null) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (mat) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

function buildMillFrameGeometry(g) {
  // 1. Grounded Stepped Stone Foundation Plinth & Ribbed Cast-Iron Bedplate (y = 0..10)
  fillBox(g, 8, 0, 8, 62, 3, 48, P.stoneDark, 'stone');
  fillBox(g, 10, 4, 10, 60, 6, 46, P.stoneMid, 'ashlar');
  fillBox(g, 10, 6, 10, 60, 6, 46, P.stoneLight, 'ashlar');
  // 4 corner brass anchor bolts on plinth shoulders
  for (const [bx, bz] of [[11, 11], [59, 11], [11, 45], [59, 45]]) {
    fillBox(g, bx, 6, bz, bx + 1, 7, bz + 1, P.brassGold, 'brass');
  }
  // Ribbed cast-iron bedplate (y = 7..10)
  fillBox(g, 13, 7, 13, 55, 10, 43, P.ironDark, 'iron');
  fillBox(g, 14, 10, 14, 54, 10, 42, P.ironMid, 'forged_metal');

  // 2. Twin Heavy Cast-Iron Closed-Arch Mill Housings (Left x = 16..21, Right x = 47..52)
  for (const hx of [16, 47]) {
    // Broad base feet
    fillBox(g, hx - 1, 11, 17, hx + 6, 17, 39, P.ironDark, 'iron');
    // Front & rear vertical housing columns framing bearing window (z = 19..24 and z = 32..37)
    fillBox(g, hx, 18, 19, hx + 5, 51, 23, P.ironMid, 'forged_metal');
    fillBox(g, hx, 18, 33, hx + 5, 51, 37, P.ironMid, 'forged_metal');
    // Molded vertical rib fluting
    fillBox(g, hx + 1, 18, 18, hx + 4, 50, 18, P.ironDark, 'iron');
    fillBox(g, hx + 1, 18, 38, hx + 4, 50, 38, P.ironDark, 'iron');
    // Brass slide-way bearing chocks inside housing window
    fillBox(g, hx + 1, 23, 24, hx + 4, 43, 25, P.brassDeep, 'brass');
    fillBox(g, hx + 1, 23, 31, hx + 4, 43, 32, P.brassDeep, 'brass');
    // Heavy closed-arch crown bridge (y = 48..55, z = 19..37)
    fillBox(g, hx - 1, 48, 19, hx + 6, 54, 37, P.ironDark, 'iron');
    fillBox(g, hx, 55, 21, hx + 5, 56, 35, P.ironMid, 'forged_metal');

    // Top Brass Screwdown Spindle & Spoked Adjustment Handwheel (y = 56..66, z = MID_Z)
    const sx = hx + 2;
    fillBox(g, sx - 1, 56, MID_Z - 2, sx + 2, 58, MID_Z + 2, P.brassDeep, 'brass');
    fillBox(g, sx, 59, MID_Z - 1, sx + 1, 64, MID_Z + 1, P.brassGold, 'brass');
    // Horizontal spoked brass screwdown wheel at y = 64..65
    for (let dx = -4; dx <= 5; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx - 0.5, dz);
        if ((d >= 3.2 && d <= 4.5) || d <= 1.5 || (d < 3.6 && (Math.abs(dx - 0.5) <= 0.7 || Math.abs(dz) <= 0.7))) {
          setCell(g, sx + dx, 65, MID_Z + dz, d <= 1.6 ? P.brassDeep : P.brassGold, 'brass');
        }
      }
    }
    setCell(g, sx, 66, MID_Z, P.steelMirror, 'metal');
  }
  // Upper & lower forged-iron tie-beams linking left and right mill housings
  fillBox(g, 22, 11, 20, 46, 15, 23, P.ironDark, 'iron');
  fillBox(g, 22, 11, 33, 46, 15, 36, P.ironDark, 'iron');
  fillBox(g, 22, 50, 22, 46, 53, 25, P.ironDark, 'iron');
  fillBox(g, 22, 50, 31, 46, 53, 34, P.ironDark, 'iron');

  // 3. Front (+Z) & Rear (-Z) Angled Feed/Exit Guide Tables + Half-Flattened Red-Copper Sheet
  // Support legs seated on cast-iron bedplate
  for (const lz of [14, 42]) {
    fillBox(g, 23, 11, lz - 1, 25, 29, lz + 1, P.ironDark, 'iron');
    fillBox(g, 43, 11, lz - 1, 45, 29, lz + 1, P.ironDark, 'iron');
  }
  // Front (+Z) feed ramp (z = 35..46, sloping gently from y = 30 to y = 32 at nip)
  for (let z = 35; z <= 46; z++) {
    const ty = z <= 38 ? 31 : z <= 42 ? 30 : 29;
    fillBox(g, 22, ty, z, 46, ty + 1, z, P.oakWarm, 'timber');
    fillBox(g, 21, ty + 1, z, 22, ty + 2, z, P.ironMid, 'forged_metal');
    fillBox(g, 46, ty + 1, z, 47, ty + 2, z, P.ironMid, 'forged_metal');
  }
  // Rear (-Z) exit table (z = 10..21, flat flattened-sheet exit shelf at y = 31)
  for (let z = 10; z <= 21; z++) {
    fillBox(g, 22, 30, z, 46, 31, z, P.oakWarm, 'timber');
    fillBox(g, 21, 31, z, 22, 32, z, P.ironMid, 'forged_metal');
    fillBox(g, 46, 31, z, 47, 32, z, P.ironMid, 'forged_metal');
  }
  // Half-flattened annealed red-copper sheet feeding through roll nip (y = 32..33, z = 13..44)
  for (let z = 13; z <= 44; z++) {
    const sy = z >= 39 ? 32 : 33;
    fillBox(g, 25, sy, z, 43, sy, z, z % 3 === 0 ? P.copperBright : P.copperMid, 'metal');
  }

  // 4. Workshop Night-Illumination Fixtures (Front, Back, and Side/Night all vivid)
  // Fixture A: Left-housing forged-iron gooseneck work-lamp arching above left mill stand
  fillBox(g, 12, 46, MID_Z - 1, 16, 48, MID_Z + 1, P.ironDark, 'iron');
  fillBox(g, 11, 48, MID_Z - 1, 13, 63, MID_Z + 1, P.ironMid, 'forged_metal');
  fillBox(g, 11, 62, MID_Z - 1, 15, 64, MID_Z + 1, P.ironDark, 'iron');
  // Caged brass-and-iron workshop lantern hanging at (11, 52..61, MID_Z)
  fillBox(g, 9, 59, MID_Z - 3, 14, 60, MID_Z + 3, P.ironDark, 'iron');
  for (const [lx, lz] of [[9, MID_Z - 3], [14, MID_Z - 3], [9, MID_Z + 3], [14, MID_Z + 3]]) {
    fillBox(g, lx, 53, lz, lx, 58, lz, P.ironMid, 'forged_metal');
  }
  fillBox(g, 9, 51, MID_Z - 3, 14, 52, MID_Z + 3, P.brassGold, 'brass');
  // Flush-connected 3x4x3 emissive_glow core inside gooseneck work lamp
  fillBox(g, 10, 53, MID_Z - 1, 13, 57, MID_Z + 1, P.lampAmber, 'emissive_glow');
  fillBox(g, 11, 54, MID_Z - 1, 12, 56, MID_Z + 1, P.lampCore, 'emissive_glow');

  // Fixture B: Front-right bedplate brass inspection lamp post (x = 55..59, y = 7..18, z = 40..44)
  fillBox(g, 55, 7, 40, 59, 11, 44, P.ironDark, 'iron');
  for (const [lx, lz] of [[55, 40], [59, 40], [55, 44], [59, 44]]) {
    fillBox(g, lx, 12, lz, lx, 16, lz, P.ironMid, 'forged_metal');
  }
  fillBox(g, 55, 17, 40, 59, 18, 44, P.brassGold, 'brass');
  fillBox(g, 56, 12, 41, 58, 16, 43, P.lampAmber, 'emissive_glow');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.42,
    metalness: 0.72,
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
    if (!buf.materialKey) buf.materialKey = 'forged_metal';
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

function buildUpperRollGrid() {
  // Upper chilled-steel roll (x = 4..30) + axle stubs (x = 0..38) + right-side synchronizing gear (x = 35..37)
  const sg = new VoxelCraftGrid(40, 14, 14, { voxelSizeMeters: VS });
  const c = 6.5;

  // Steel axle spanning both bearings to the synchronizing gear
  fillBox(sg, 0, 5, 5, 38, 8, 8, P.steelMid, 'forged_metal');

  // Mirror-polished chilled-steel cylinder roll (x = 6..30, radius 5.0)
  for (let x = 6; x <= 30; x++) {
    const isBand = x === 6 || x === 30;
    for (let y = 1; y < 13; y++) {
      for (let z = 1; z < 13; z++) {
        const d = Math.hypot(y - c, z - c);
        if (d <= 5.0) {
          const col = isBand ? P.brassGold : (y + z) % 3 === 0 ? P.steelMirror : P.steelMid;
          const mat = isBand ? 'brass' : (y + z) % 3 === 0 ? 'metal' : 'forged_metal';
          setCell(sg, x, y, z, col, mat);
        }
      }
    }
  }

  // Right-side toothed cast-iron synchronizing gear (x = 35..37, radius 6.3)
  for (let y = 0; y < 14; y++) {
    for (let z = 0; z < 14; z++) {
      const d = Math.hypot(y - c, z - c);
      const ang = Math.atan2(y - c, z - c);
      const tooth = Math.sin(ang * 12) > 0.15;
      if (d <= (tooth ? 6.4 : 5.1)) {
        const col = d <= 2.2 ? P.brassGold : d > 5.1 ? P.steelMirror : P.ironDark;
        const mat = d <= 2.2 ? 'brass' : d > 5.1 ? 'forged_metal' : 'iron';
        fillBox(sg, 35, y, z, 37, y, z, col, mat);
      }
    }
  }
  return sg;
}

function buildLowerDriveRollGrid() {
  // Lower chilled-steel roll (x = 6..30) + meshing gear (x = 35..37) + spoked operator crank flywheel (x = 40..42)
  const sg = new VoxelCraftGrid(46, 22, 22, { voxelSizeMeters: VS });
  const c = 10.5;

  // Steel drive axle spanning from left bearing to outer crank flywheel
  fillBox(sg, 0, 9, 9, 42, 12, 12, P.steelMid, 'forged_metal');

  // Mirror-polished chilled-steel cylinder roll (x = 6..30, radius 5.0)
  for (let x = 6; x <= 30; x++) {
    const isBand = x === 6 || x === 30;
    for (let y = 5; y < 17; y++) {
      for (let z = 5; z < 17; z++) {
        const d = Math.hypot(y - c, z - c);
        if (d <= 5.0) {
          const col = isBand ? P.brassGold : (y + z) % 3 === 0 ? P.steelMirror : P.steelMid;
          const mat = isBand ? 'brass' : (y + z) % 3 === 0 ? 'metal' : 'forged_metal';
          setCell(sg, x, y, z, col, mat);
        }
      }
    }
  }

  // Meshing cast-iron drive gear (x = 35..37, radius 6.3)
  for (let y = 4; y < 18; y++) {
    for (let z = 4; z < 18; z++) {
      const d = Math.hypot(y - c, z - c);
      const ang = Math.atan2(y - c, z - c);
      const tooth = Math.sin(ang * 12 + Math.PI / 12) > 0.15;
      if (d <= (tooth ? 6.4 : 5.1)) {
        const col = d <= 2.2 ? P.brassGold : d > 5.1 ? P.steelMirror : P.ironDark;
        const mat = d <= 2.2 ? 'brass' : d > 5.1 ? 'forged_metal' : 'iron';
        fillBox(sg, 35, y, z, 37, y, z, col, mat);
      }
    }
  }

  // Heavy spoked cast-iron operator crank flywheel (x = 40..42, radius 10.2)
  for (let y = 0; y < 22; y++) {
    for (let z = 0; z < 22; z++) {
      const d = Math.hypot(y - c, z - c);
      if ((d >= 8.2 && d <= 10.2) || d <= 2.5 || (d < 8.6 && (Math.abs(y - c) <= 1.0 || Math.abs(z - c) <= 1.0))) {
        fillBox(sg, 40, y, z, 42, y, z, d <= 2.5 ? P.brassGold : P.ironDark, d <= 2.5 ? 'brass' : 'iron');
      }
    }
  }
  // Turned oak crank handle projecting outward (+X)
  fillBox(sg, 42, 18, 10, 45, 19, 11, P.oakWarm, 'timber');
  setCell(sg, 45, 18, 10, P.brassGold, 'brass');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildMillFrameGeometry(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 storm-glass panes enclosing the gooseneck workshop work lamp (x = 9..14, y = 53..58, z = 25..31)
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'mill_lamp_glass_front',
      position: Object.freeze([toX(11.5), toY(55.5), toZ(MID_Z + 3.2)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'mill_lamp_glass_rear',
      position: Object.freeze([toX(11.5), toY(55.5), toZ(MID_Z - 3.2)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'mill_lamp_glass_west',
      position: Object.freeze([toX(8.8), toY(55.5), toZ(MID_Z)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
    Object.freeze({
      id: 'mill_lamp_glass_east',
      position: Object.freeze([toX(14.2), toY(55.5), toZ(MID_Z)]),
      size: Object.freeze([0.12, 0.14]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xffe8b0,
      opacity: 0.36,
    }),
  ]);

  // Align left end of both roll axles cleanly inside the left mill housing (x = 17)
  const pivotUpperObj = { x: toX(17), y: toY(UPPER_ROLL_Y), z: toZ(MID_Z) };
  const pivotLowerObj = { x: toX(17), y: toY(LOWER_ROLL_Y), z: toZ(MID_Z) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([pivotUpperObj.x, pivotUpperObj.y, pivotUpperObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([pivotLowerObj.x, pivotLowerObj.y, pivotLowerObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.58,
    metalness: 0.54,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const upperNode = buildKineticSubNode(UPPER_NODE, buildUpperRollGrid(), pivotUpperObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });
  const lowerNode = buildKineticSubNode(LOWER_NODE, buildLowerDriveRollGrid(), pivotLowerObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    upperNode,
    lowerNode,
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
