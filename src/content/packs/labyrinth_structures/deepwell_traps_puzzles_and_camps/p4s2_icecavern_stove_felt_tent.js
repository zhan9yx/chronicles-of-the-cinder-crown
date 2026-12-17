/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_icecavern_stove_felt_tent.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c11_deepwell_traps_puzzles_and_camps`:
 * `c11_trp_icecavern_stove_felt_tent` (冰窟暖炉毡帐 / Ice Cavern Stove Felt Shelter).
 *
 * Deepwell ice-cavern expedition shelter architecture:
 * - Solid grounded frost-resistant slate-ashlar plinth, guy-post anchor blocks, and stepped
 *   front approach facing +Z from y = 0 (`groundOffsetY = 0`).
 * - Multi-layer thick wool-felt main tent with heavy larch timber ribs, ironthorn crimson felt
 *   bands, projecting front windbreak snow-vestibule with carved arch, West split-firewood and
 *   coal shelter, East ice-pick gear rack and heated snow-melt stone basin, and Rear buttressed
 *   fur-drying windbreak wall.
 * - Dry-carved east snow-melt stone basin and insulated copper boiler spout driven by strict v2
 *   `waterLayout` (2 pools + 1 warm meltwater pour flow, zero baked static water voxels).
 * - Walkable single-story interior (`icecavern_stove_camp_hall`) with central masonry hearth pad,
 *   cast-iron heating stove (`emissive_glow` ember core + continuous insulated chimney flue through
 *   the ridge collar), twin fur-lined larch sleeping bunks, hot-drink ration counter, expedition
 *   logbook stand, iron-bound supply chest, low warming benches, and flush-connected ridge lantern.
 * - Eight frost-trimmed double-frame observation windows (`glassPanes`), eight heavy felt door
 *   curtains and ironthorn wind-pennants (`clothParts`), flush-connected storm lanterns
 *   (`emissive_glow`) and frost-ward arch rune (`emissive_rune`), plus 3 separable kinetic
 *   sub-meshes (zero double-offset): rotary forged-iron chimney wind-cowl turbine, hinged
 *   insulated vestibule door leaf, and swaying brass vestibule wind-lantern.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_icecavern_stove_felt_tent';

const VS = 0.08; // 12.5 voxels/m
const W = 140; // 11.20m
const H = 104; // 8.32m
const D = 128; // 10.24m

const A = 24;
const B = 116;
const C = 18;
const D_WALL = 96;
const MID_X = 70;
const MID_Z = 57;

const FLOOR_Y = 10; // 0.80m grounded frost-stone plinth
const PLATE_Y = 56; // 4.48m eave plate
const RIDGE_Y = 82; // 6.56m ridge crest
const VEST_Z1 = 112; // front snow-vestibule outer face

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 70;
const CZ = 67;

const TURBINE_NODE = 'icecavern_chimney_turbine';
const DOOR_NODE = 'icecavern_vestibule_door';
const LANTERN_NODE = 'icecavern_wind_lantern';

const r3 = (n) => Number(n.toFixed(3));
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

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'icecavern_stove_camp_hall',
      name: '中央铸铁暖炉取暖与毛皮休整主帐厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 4,
        x1: B - 4,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_vestibule_portal',
      face: '+z',
      x0: MID_X - 10,
      x1: MID_X + 10,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 30,
      z: VEST_Z1,
      widthMeters: r3(20 * VS),
      heightMeters: r3(30 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_vestibule_door',
    role: 'door',
    label: '推开加厚防风门廊木门进入暖炉毡帐',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, VEST_Z1 + 6) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 12, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, D_WALL - 8) }),
  }),
  Object.freeze({
    id: 'sock_cast_iron_stove',
    role: 'station',
    label: '在中央铸铁暖炉旁烤火并熬煮热饮',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 12) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 10, MID_Z + 6) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 16) }),
  }),
  Object.freeze({
    id: 'sock_fur_sleeping_bunk',
    role: 'rest',
    label: '在厚毛皮远征睡铺上歇息恢复体温',
    approachLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(38, FLOOR_Y + 7, 36) }),
    exitLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, 42) }),
  }),
  Object.freeze({
    id: 'sock_expedition_supply_chest',
    role: 'storage',
    label: '开启铁箍远征干粮与柴炭补给箱',
    approachLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 74) }),
    contactLocal: Object.freeze({ position: staticPos(100, FLOOR_Y + 6, 74) }),
    exitLocal: Object.freeze({ position: staticPos(88, FLOOR_Y, 70) }),
  }),
  Object.freeze({
    id: 'sock_snowmelt_warm_basin',
    role: 'water',
    label: '于东侧融雪温水石盆舀取温热饮水',
    approachLocal: Object.freeze({ position: staticPos(126, 2, 94) }),
    contactLocal: Object.freeze({ position: staticPos(125, 11, 78) }),
    exitLocal: Object.freeze({ position: staticPos(126, 2, 98) }),
  }),
  Object.freeze({
    id: 'sock_frost_ward_lanterns',
    role: 'light',
    label: '添油拨亮防风暖橙营灯与御寒符文核心',
    approachLocal: Object.freeze({ position: staticPos(MID_X - 14, FLOOR_Y, VEST_Z1 + 4) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X - 14, FLOOR_Y + 18, VEST_Z1 + 1) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X - 16, FLOOR_Y, VEST_Z1 + 8) }),
  }),
  Object.freeze({
    id: 'sock_expedition_logbook',
    role: 'text',
    label: '翻阅冰窟深井层深勘探与补给日志',
    approachLocal: Object.freeze({ position: staticPos(94, FLOOR_Y, 42) }),
    contactLocal: Object.freeze({ position: staticPos(94, FLOOR_Y + 12, 32) }),
    exitLocal: Object.freeze({ position: staticPos(90, FLOOR_Y, 46) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_icecavern_shelter',
  variantId: 'p4s2_icecavern_stove_felt_tent',
  storageProfile: Object.freeze({
    kind: 'expedition_camp_supply_chest',
    slots: 16,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: TURBINE_NODE,
    node: TURBINE_NODE,
    label: '屋脊烟囱锻铁防风旋转排烟帽',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.35,
    phase: 0.0,
    pivot: staticVec3(MID_X, 95, MID_Z),
  }),
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '前门廊加厚包铁毛毡保温木门',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.4]),
    speed: 2.2,
    phase: 0.0,
    pivot: staticVec3(MID_X + 9.5, FLOOR_Y, D_WALL + 0.5),
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '门廊拱顶悬挂黄铜防风摇曳营灯',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.75,
    phase: 0.4,
    pivot: staticVec3(MID_X, FLOOR_Y + 34, VEST_Z1 - 4),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_vestibule_door',
      kind: 'door',
      socket: 'sock_vestibule_door',
      node: DOOR_NODE,
      at: staticVec3(MID_X + 9.5, FLOOR_Y, D_WALL + 0.5),
    }),
    Object.freeze({
      id: 'port_cast_iron_stove',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_cast_iron_stove',
      at: staticVec3(MID_X, FLOOR_Y + 10, MID_Z + 6),
    }),
    Object.freeze({
      id: 'port_fur_sleeping_bunk',
      kind: 'rest',
      socket: 'sock_fur_sleeping_bunk',
      at: staticVec3(38, FLOOR_Y + 7, 36),
    }),
    Object.freeze({
      id: 'port_expedition_supply_chest',
      kind: 'storage',
      socket: 'sock_expedition_supply_chest',
      at: staticVec3(100, FLOOR_Y + 6, 74),
      slots: 16,
      accepts: Object.freeze(['dried_rations', 'firewood', 'coal_chunks', 'cold_gear']),
    }),
    Object.freeze({
      id: 'port_snowmelt_warm_basin',
      kind: 'water',
      socket: 'sock_snowmelt_warm_basin',
      at: staticVec3(125, 11, 78),
    }),
    Object.freeze({
      id: 'port_frost_ward_lanterns',
      kind: 'light',
      socket: 'sock_frost_ward_lanterns',
      node: LANTERN_NODE,
      at: staticVec3(MID_X, FLOOR_Y + 30, VEST_Z1 - 4),
    }),
    Object.freeze({
      id: 'port_expedition_logbook',
      kind: 'text',
      socket: 'sock_expedition_logbook',
      at: staticVec3(94, FLOOR_Y + 12, 32),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '冰窟暖炉毡帐',
  nameEn: 'Ice Cavern Stove Felt Shelter',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'deepwell_icecavern_shelter',
  variantId: 'p4s2_icecavern_stove_felt_tent',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(20 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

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

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'bottom', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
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
    buf.name = buf.materialKey || name;
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function addLanternBracket(g, x, y, z, dxWall, dzWall, ironDark, brassTrim, emberGlow) {
  // Flush-connected wrought-iron bracket arm into the wall
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 3, z0, x1, y + 4, z1, ironDark);
  // Top brass cap and bottom iron base
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, brassTrim);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  // Corner iron cage bars connecting cap to base
  g.box(x - 1, y - 1, z - 1, x - 1, y + 2, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 2, z + 1, ironDark);
  // >= 2x2x2 warm-amber emissive_glow core flush-connected inside cage
  g.box(x, y, z, x + 1, y + 1, z + 1, emberGlow, 'emissive_glow');
}

function carveDoubleFrameWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 3 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 3;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Frost-stone sill & timber corbels
  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.frostTrim);
  g.box(wx - halfW - 1, wy - 4, zWall, wx - halfW, wy - 3, zOut1, pal.timberDark);
  g.box(wx + halfW, wy - 4, zWall, wx + halfW + 1, wy - 3, zOut1, pal.timberDark);

  // Outer larch jambs & snow-shedding hood lintel
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.timberDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.timberDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zOut2, pal.timberDark);
  g.box(wx - halfW - 3, wy + height + 3, zWall, wx + halfW + 3, wy + height + 3, zOut2, pal.feltCrimson);

  // Center timber mullion cross
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.timberMid);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.timberMid);

  windowDefs.push({
    id,
    axis: 'z',
    x0: wx - halfW + 1,
    x1: wx + halfW - 1,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: zWall - dirZ,
    z1: zWall - dirZ,
  });
}

function carveDoubleFrameWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 3 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 3;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  // Frost-stone sill & timber corbels
  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.frostTrim);
  g.box(xWall, wy - 4, wz - halfW - 1, xOut1, wy - 3, wz - halfW, pal.timberDark);
  g.box(xWall, wy - 4, wz + halfW, xOut1, wy - 3, wz + halfW + 1, pal.timberDark);

  // Outer larch jambs & hood lintel
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.timberDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.timberDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 2, wz + halfW + 2, pal.timberDark);
  g.box(xWall, wy + height + 3, wz - halfW - 3, xOut2, wy + height + 3, wz + halfW + 3, pal.feltCrimson);

  // Center timber mullion cross
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.timberMid);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.timberMid);

  windowDefs.push({
    id,
    axis: 'x',
    x0: xWall - dirX,
    x1: xWall - dirX,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: wz - halfW + 1,
    z1: wz + halfW - 1,
  });
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediate integer-evaluated painted surface palette (legal surfaces, high color richness)
  const frostStoneDark = paint('ashlar', 0x3b4856);
  const frostStoneWall = paint('ashlar', 0x58697c);
  const frostTrim = paint('ashlar', 0x8b9eb0);
  const snowCap = paint('plaster', 0xdde7ef);
  const timberDark = paint('timber', 0x553925);
  const timberMid = paint('timber', 0x805a39);
  const timberFloor = paint('timber', 0x6c4c33);
  const feltCream = paint('fur', 0xd8ccb8);
  const feltRoof = paint('fur', 0xc2b39b);
  const feltCrimson = paint('silk', 0x82302b);
  const furPelt = paint('fur', 0x6a4a33);
  const ironDark = paint('metal', 0x2d323a);
  const copperPipe = paint('metal', 0xa8643c);
  const brassTrim = paint('metal', 0xc49444);
  const glazeMug = paint('glaze', 0x4c7d8e);
  const emberGlow = 0xff9a36;
  const frostRune = 0x5ce0ff;

  const pal = {
    frostStoneDark,
    frostStoneWall,
    frostTrim,
    snowCap,
    timberDark,
    timberMid,
    timberFloor,
    feltCream,
    feltRoof,
    feltCrimson,
    furPelt,
    ironDark,
    copperPipe,
    brassTrim,
    glazeMug,
  };

  const windowDefs = [];

  // 1. Solid Grounded Frost-Resistant Stone Ring Plinth & Exterior Footings (y = 0..FLOOR_Y-1)
  g.box(A - 4, 0, C - 4, B + 4, 3, D_WALL + 4, frostStoneDark);
  g.box(A - 2, 4, C - 2, B + 2, FLOOR_Y - 2, D_WALL + 2, frostStoneWall);
  g.box(A - 3, FLOOR_Y - 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, frostTrim);
  // Warm planked larch interior floor flush at y = FLOOR_Y - 1
  g.box(A + 3, FLOOR_Y - 1, C + 3, B - 3, FLOOR_Y - 1, D_WALL - 3, timberFloor);

  // Projecting Front Snow-Vestibule Plinth & Stepped Frost-Stone Approach (+Z)
  g.box(MID_X - 18, 0, D_WALL, MID_X + 18, FLOOR_Y - 1, VEST_Z1 + 2, frostStoneWall);
  g.box(MID_X - 19, 0, D_WALL, MID_X + 19, 3, VEST_Z1 + 3, frostStoneDark);
  g.box(MID_X - 16, FLOOR_Y - 1, D_WALL - 1, MID_X + 16, FLOOR_Y - 1, VEST_Z1 + 1, timberFloor);

  // Smooth 1:2 rise/run frost-stone entrance steps down to y = 0 (z = 113..122)
  for (let s = 0; s < 5; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = VEST_Z1 + 3 + s * 2;
    const z1 = z0 + 1;
    g.box(MID_X - 13, 0, z0, MID_X + 13, Math.max(0, stepTop), z1, s % 2 === 0 ? frostTrim : frostStoneWall);
  }
  // Cheek walls flanking the front steps
  g.box(MID_X - 16, 0, VEST_Z1 + 3, MID_X - 14, FLOOR_Y + 2, VEST_Z1 + 12, frostStoneDark);
  g.box(MID_X + 14, 0, VEST_Z1 + 3, MID_X + 16, FLOOR_Y + 2, VEST_Z1 + 12, frostStoneDark);
  g.box(MID_X - 16, FLOOR_Y + 3, VEST_Z1 + 3, MID_X - 14, FLOOR_Y + 3, VEST_Z1 + 12, frostTrim);
  g.box(MID_X + 14, FLOOR_Y + 3, VEST_Z1 + 3, MID_X + 16, FLOOR_Y + 3, VEST_Z1 + 12, frostTrim);

  // 2. Main Felt Tent Walls (Multi-layer Insulated Wool Felt + Frost-Stone Dado + Larch Timber Ribs)
  const WALL_T = 3;
  // Frost-stone lower windbreak dado (y = FLOOR_Y..FLOOR_Y+9)
  g.box(A, FLOOR_Y, C, B, FLOOR_Y + 9, C + WALL_T, frostStoneWall);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 9, D_WALL, frostStoneWall);
  g.box(A, FLOOR_Y, C, A + WALL_T, FLOOR_Y + 9, D_WALL, frostStoneWall);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 9, D_WALL, frostStoneWall);
  // Frost-trim molding band
  g.box(A - 1, FLOOR_Y + 10, C - 1, B + 1, FLOOR_Y + 11, C + WALL_T, frostTrim);
  g.box(A - 1, FLOOR_Y + 10, D_WALL - WALL_T, B + 1, FLOOR_Y + 11, D_WALL + 1, frostTrim);
  g.box(A - 1, FLOOR_Y + 10, C - 1, A + WALL_T, FLOOR_Y + 11, D_WALL + 1, frostTrim);
  g.box(B - WALL_T, FLOOR_Y + 10, C - 1, B + 1, FLOOR_Y + 11, D_WALL + 1, frostTrim);

  // Thick wool-felt upper walls (y = FLOOR_Y+12..PLATE_Y)
  g.box(A, FLOOR_Y + 12, C, B, PLATE_Y, C + WALL_T, feltCream);
  g.box(A, FLOOR_Y + 12, D_WALL - WALL_T, B, PLATE_Y, D_WALL, feltCream);
  g.box(A, FLOOR_Y + 12, C, A + WALL_T, PLATE_Y, D_WALL, feltCream);
  g.box(B - WALL_T, FLOOR_Y + 12, C, B, PLATE_Y, D_WALL, feltCream);

  // Ironthorn crimson decorative felt bands (upper & mid belt)
  g.box(A - 1, FLOOR_Y + 12, C - 1, B + 1, FLOOR_Y + 15, C, feltCrimson);
  g.box(A - 1, FLOOR_Y + 12, D_WALL, B + 1, FLOOR_Y + 15, D_WALL + 1, feltCrimson);
  g.box(A - 1, FLOOR_Y + 12, C - 1, A, FLOOR_Y + 15, D_WALL + 1, feltCrimson);
  g.box(B, FLOOR_Y + 12, C - 1, B + 1, FLOOR_Y + 15, D_WALL + 1, feltCrimson);

  g.box(A - 1, PLATE_Y - 5, C - 1, B + 1, PLATE_Y - 2, C, feltCrimson);
  g.box(A - 1, PLATE_Y - 5, D_WALL, B + 1, PLATE_Y - 2, D_WALL + 1, feltCrimson);
  g.box(A - 1, PLATE_Y - 5, C - 1, A, PLATE_Y - 2, D_WALL + 1, feltCrimson);
  g.box(B, PLATE_Y - 5, C - 1, B + 1, PLATE_Y - 2, D_WALL + 1, feltCrimson);

  // Heavy Larch Timber Corner Posts & Vertical Structural Tent Ribs (4 facades)
  const ribXs = [A, A + 22, MID_X - 20, MID_X + 20, B - 22, B];
  for (const rx of ribXs) {
    g.box(rx - 1, FLOOR_Y, C - 1, rx + 1, PLATE_Y, C + 1, timberDark);
    g.box(rx - 1, FLOOR_Y, D_WALL - 1, rx + 1, PLATE_Y, D_WALL + 1, timberDark);
  }
  const ribZs = [C, C + 20, MID_Z, D_WALL - 20, D_WALL];
  for (const rz of ribZs) {
    g.box(A - 1, FLOOR_Y, rz - 1, A + 1, PLATE_Y, rz + 1, timberDark);
    g.box(B - 1, FLOOR_Y, rz - 1, B + 1, PLATE_Y, rz + 1, timberDark);
  }

  // Grounded Larch Guy-Rope Anchor Stakes at 4 outer corners (y = 0..16)
  const stakeCorners = [
    [A - 6, C - 6],
    [B + 6, C - 6],
    [A - 6, D_WALL + 6],
    [B + 6, D_WALL + 6],
  ];
  for (const [sx, sz] of stakeCorners) {
    g.box(sx - 2, 0, sz - 2, sx + 2, 4, sz + 2, frostStoneDark);
    g.box(sx - 1, 4, sz - 1, sx + 1, 14, sz + 1, timberDark);
    g.box(sx - 1, 13, sz - 1, sx + 1, 14, sz + 1, ironDark);
  }

  // Rear Buttressed Frost-Stone Windbreak Piers (-Z facade relief)
  const rearFrame = wallFrame(g, 'rear', C);
  steppedPier(rearFrame, {
    center: MID_X - 24,
    base: 0,
    spring: FLOOR_Y + 26,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });
  steppedPier(rearFrame, {
    center: MID_X + 24,
    base: 0,
    spring: FLOOR_Y + 26,
    half: 3,
    stone: frostStoneWall,
    trim: frostTrim,
  });

  // 3. Steep High-Ridge Snow-Shedding Felt Roof with Heavy Larch Collar & Ridgepole
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + 4; // 43
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const roofCol = dz % 6 === 0 ? timberDark : dz < 7 ? snowCap : feltRoof;
    if (zN >= C - 4) {
      g.box(A - 4, ry, zN, B + 4, ry + 2, zN, roofCol);
    }
    if (zS <= D_WALL + 4) {
      g.box(A - 4, ry, zS, B + 4, ry + 2, zS, roofCol);
    }
  }
  // Fill East & West Gable Triangles (thick wool felt + larch bargeboards)
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    const z0 = MID_Z - span;
    const z1 = MID_Z + span;
    const gCol = gy % 8 === 0 ? timberMid : feltCream;
    g.box(A, gy, z0, A + 2, gy, z1, gCol);
    g.box(B - 2, gy, z0, B, gy, z1, gCol);
  }
  // Heavy Larch Ridge Beam & Projecting Ridgepole Finials
  g.box(A - 7, RIDGE_Y, MID_Z - 2, B + 7, RIDGE_Y + 3, MID_Z + 2, timberDark);
  g.box(A - 8, RIDGE_Y + 1, MID_Z - 1, A - 6, RIDGE_Y + 4, MID_Z + 1, brassTrim);
  g.box(B + 6, RIDGE_Y + 1, MID_Z - 1, B + 8, RIDGE_Y + 4, MID_Z + 1, brassTrim);
  // Interior Larch Tie-Beams spanning West-East at PLATE_Y - 2 (flanking chimney)
  for (const bz of [C + 16, MID_Z - 14, MID_Z + 14, D_WALL - 16]) {
    g.box(A + 2, PLATE_Y - 2, bz - 1, B - 2, PLATE_Y, bz + 1, timberDark);
  }

  // 4. Projecting Front Windbreak Snow-Vestibule (+Z, z = D_WALL..VEST_Z1)
  const vX0 = MID_X - 17;
  const vX1 = MID_X + 17;
  // Vestibule side walls & front portal jambs
  g.box(vX0, FLOOR_Y, D_WALL, vX0 + 3, FLOOR_Y + 38, VEST_Z1, timberDark);
  g.box(vX1 - 3, FLOOR_Y, D_WALL, vX1, FLOOR_Y + 38, VEST_Z1, timberDark);
  g.box(vX0 + 1, FLOOR_Y + 10, D_WALL + 2, vX0 + 2, FLOOR_Y + 34, VEST_Z1 - 2, feltCream);
  g.box(vX1 - 2, FLOOR_Y + 10, D_WALL + 2, vX1 - 1, FLOOR_Y + 34, VEST_Z1 - 2, feltCream);
  // Front portal wall & header above wide clear doorway
  g.box(vX0, FLOOR_Y, VEST_Z1 - 2, MID_X - 11, FLOOR_Y + 38, VEST_Z1, timberDark);
  g.box(MID_X + 11, FLOOR_Y, VEST_Z1 - 2, vX1, FLOOR_Y + 38, VEST_Z1, timberDark);
  g.box(vX0, FLOOR_Y + 31, VEST_Z1 - 3, vX1, FLOOR_Y + 39, VEST_Z1, timberDark);
  g.box(vX0 - 1, FLOOR_Y + 34, VEST_Z1, vX1 + 1, FLOOR_Y + 36, VEST_Z1 + 1, feltCrimson);

  // Carved Frost-Stone Arch Relief on the Front Vestibule Portal
  const vestFrame = wallFrame(g, 'front', VEST_Z1 + 1);
  archRing(vestFrame, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: frostTrim,
    joint: frostStoneDark,
    key: brassTrim,
  });

  // Sloped Vestibule Snow-Shedding Roof (pitched along X from center ridge)
  for (let dx = 0; dx <= 19; dx += 1) {
    const rise = Math.round(((19 - dx) / 19) * 12);
    const ry = FLOOR_Y + 37 + rise;
    const col = dx < 4 ? snowCap : dx % 5 === 0 ? timberDark : feltRoof;
    g.box(MID_X - dx, ry, D_WALL - 2, MID_X - dx, ry + 2, VEST_Z1 + 3, col);
    g.box(MID_X + dx, ry, D_WALL - 2, MID_X + dx, ry + 2, VEST_Z1 + 3, col);
  }
  // Fill Vestibule Front Gable Triangle
  for (let gy = FLOOR_Y + 38; gy <= FLOOR_Y + 49; gy += 1) {
    const span = Math.max(1, Math.round(((FLOOR_Y + 49 - gy) / 12) * 17));
    g.box(MID_X - span, gy, VEST_Z1 - 2, MID_X + span, gy, VEST_Z1, feltCream);
  }

  // Engraved Frost-Ward Rune Core (>= 2x2x2 emissive_rune) recessed into vestibule arch gable
  g.box(MID_X - 3, FLOOR_Y + 38, VEST_Z1 - 1, MID_X + 3, FLOOR_Y + 44, VEST_Z1 + 1, frostStoneDark);
  g.box(MID_X - 1, FLOOR_Y + 40, VEST_Z1, MID_X + 1, FLOOR_Y + 42, VEST_Z1 + 1, frostRune, 'emissive_rune');

  // Clear Main Entry Passageway & Vestibule Interior (100% unobstructed, 1.60m wide x 2.40m high)
  g.clearBox(MID_X - 10, FLOOR_Y, D_WALL - 6, MID_X + 10, FLOOR_Y + 30, VEST_Z1 + 2);
  // Heavy inner doorway timber lintel & jamb trim
  g.box(MID_X - 12, FLOOR_Y, D_WALL - 3, MID_X - 11, FLOOR_Y + 31, D_WALL + 1, timberMid);
  g.box(MID_X + 11, FLOOR_Y, D_WALL - 3, MID_X + 12, FLOOR_Y + 31, D_WALL + 1, timberMid);
  g.box(MID_X - 12, FLOOR_Y + 31, D_WALL - 3, MID_X + 12, FLOOR_Y + 33, D_WALL + 1, timberDark);

  // 5. Eight Frost-Trimmed Double-Frame Observation Windows Across All 4 Facades
  // Front facade flanking vestibule (2)
  carveDoubleFrameWindowZ(g, A + 14, FLOOR_Y + 18, D_WALL, 1, 5, 12, pal, windowDefs, 'win_front_w');
  carveDoubleFrameWindowZ(g, B - 14, FLOOR_Y + 18, D_WALL, 1, 5, 12, pal, windowDefs, 'win_front_e');
  // Rear facade (2)
  carveDoubleFrameWindowZ(g, A + 22, FLOOR_Y + 18, C, -1, 5, 12, pal, windowDefs, 'win_rear_w');
  carveDoubleFrameWindowZ(g, B - 22, FLOOR_Y + 18, C, -1, 5, 12, pal, windowDefs, 'win_rear_e');
  // West facade above firewood shelter (2)
  carveDoubleFrameWindowX(g, C + 24, FLOOR_Y + 24, A, -1, 5, 11, pal, windowDefs, 'win_west_n');
  carveDoubleFrameWindowX(g, D_WALL - 24, FLOOR_Y + 24, A, -1, 5, 11, pal, windowDefs, 'win_west_s');
  // East facade above gear rack & snow-melt basin (2)
  carveDoubleFrameWindowX(g, C + 24, FLOOR_Y + 24, B, 1, 5, 11, pal, windowDefs, 'win_east_n');
  carveDoubleFrameWindowX(g, D_WALL - 24, FLOOR_Y + 24, B, 1, 5, 11, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Grounded Split-Firewood & Coal Lean-To Shelter (x = 8..23, z = 28..84)
  g.box(8, 0, 28, A - 1, 4, 84, frostStoneDark);
  g.box(9, 5, 29, A - 1, 5, 83, timberFloor);
  // Corner timber posts
  for (const pz of [30, 56, 82]) {
    g.box(9, 5, pz - 1, 11, 22, pz + 1, timberDark);
  }
  // Sloped lean-to felt snow-roof connected to West wall
  for (let dx = 0; dx <= 16; dx += 1) {
    const ry = 21 + Math.round((dx / 16) * 8);
    const col = dx > 11 ? snowCap : dx % 4 === 0 ? timberDark : feltRoof;
    g.box(8 + dx, ry, 27, 8 + dx, ry + 1, 85, col);
  }
  // Stacked split larch firewood logs (North bay z = 33..53)
  for (let ly = 6; ly <= 17; ly += 2) {
    for (let lz = 34; lz <= 52; lz += 3) {
      g.box(12, ly, lz, A - 2, ly + 1, lz + 1, (ly + lz) % 2 === 0 ? timberMid : timberDark);
    }
  }
  // Iron-banded black coal bin (South bay z = 60..79)
  g.box(12, 6, 60, A - 2, 14, 79, timberDark);
  g.clearBox(14, 8, 62, A - 3, 15, 77);
  g.box(14, 8, 62, A - 3, 12, 77, ironDark);

  // 7. Exterior East (+X): Expedition Ice-Pick Gear Rack & Dry-Carved Heated Snow-Melt Stone Basin
  // North East Bay: Ice-pick & climbing rope rack (x = B+1..132, z = 26..50)
  g.box(B + 1, 0, 26, 132, 4, 50, frostStoneDark);
  g.box(B + 2, 5, 28, B + 12, 20, 30, timberDark);
  g.box(B + 2, 5, 46, B + 12, 20, 48, timberDark);
  g.box(B + 2, 16, 28, B + 12, 18, 48, timberMid);
  // Hanging forged-iron ice picks & snowshoes
  for (const gz of [33, 39, 44]) {
    g.box(B + 6, 8, gz, B + 7, 17, gz, timberMid);
    g.box(B + 5, 16, gz - 1, B + 9, 17, gz + 1, ironDark);
  }

  // South East Bay: Dry-Carved Heated Snow-Melt Stone Basin (x = B+2..134, z = 58..88)
  // Grounded stone plinth & thick basin rim walls (zero static water voxels inside cavity!)
  g.box(B + 2, 0, 58, 134, 5, 88, frostStoneDark);
  g.box(B + 2, 6, 58, 134, 14, 88, frostStoneWall);
  g.box(B + 2, 14, 58, 134, 15, 88, frostTrim);
  // Carve dry interior cavity (x = B+5..131, y = 7..15, z = 61..85)
  g.clearBox(B + 5, 7, 61, 131, 15, 85);
  // Copper-lined basin bottom at y = 6
  g.box(B + 5, 6, 61, 131, 6, 85, copperPipe);

  // Insulated copper boiler feed pipe & dry-carved spout trough from stove wall to basin (y = 17..22)
  g.box(B, 17, 70, B + 9, 21, 76, frostStoneWall);
  g.clearBox(B + 2, 19, 71, B + 9, 22, 75);
  g.box(B, 18, 72, B + 3, 20, 74, copperPipe);
  g.box(B + 2, 18, 71, B + 9, 18, 75, copperPipe);

  // Rear (-Z) Fur-Pelt Drying Frame grounded at z = 11..15
  g.box(MID_X - 12, 0, 11, MID_X + 12, 4, 15, frostStoneDark);
  g.box(MID_X - 10, 5, 12, MID_X - 9, 24, 13, timberDark);
  g.box(MID_X + 9, 5, 12, MID_X + 10, 24, 13, timberDark);
  g.box(MID_X - 11, 23, 12, MID_X + 11, 24, 13, timberMid);
  g.box(MID_X - 7, 11, 12, MID_X + 7, 22, 13, furPelt);

  // 8. Walkable Interior Furnishings & Central Cast-Iron Heating Stove
  // Central masonry hearth pad
  g.box(MID_X - 10, FLOOR_Y - 1, MID_Z - 10, MID_X + 10, FLOOR_Y, MID_Z + 10, frostStoneDark);
  g.box(MID_X - 9, FLOOR_Y, MID_Z - 9, MID_X + 9, FLOOR_Y, MID_Z + 9, frostTrim);

  // Central Cast-Iron Heating Stove (x = MID_X-6..MID_X+6, z = MID_Z-6..MID_Z+6, y = FLOOR_Y+1..FLOOR_Y+24)
  g.box(MID_X - 6, FLOOR_Y + 1, MID_Z - 6, MID_X + 6, FLOOR_Y + 3, MID_Z + 6, ironDark);
  g.box(MID_X - 5, FLOOR_Y + 4, MID_Z - 5, MID_X + 5, FLOOR_Y + 21, MID_Z + 5, ironDark);
  g.box(MID_X - 6, FLOOR_Y + 21, MID_Z - 6, MID_X + 6, FLOOR_Y + 23, MID_Z + 6, brassTrim);
  // Recessed glowing ember firebox on +Z face with >= 2x2x2 emissive_glow core
  g.clearBox(MID_X - 3, FLOOR_Y + 6, MID_Z + 3, MID_X + 3, FLOOR_Y + 13, MID_Z + 5);
  g.box(MID_X - 2, FLOOR_Y + 7, MID_Z + 2, MID_X + 2, FLOOR_Y + 11, MID_Z + 4, emberGlow, 'emissive_glow');
  // Iron grate bars in front of ember firebox
  g.box(MID_X - 1, FLOOR_Y + 6, MID_Z + 5, MID_X - 1, FLOOR_Y + 13, MID_Z + 5, ironDark);
  g.box(MID_X + 1, FLOOR_Y + 6, MID_Z + 5, MID_X + 1, FLOOR_Y + 13, MID_Z + 5, ironDark);
  // Side copper snow-melt boiler tank & pipe running east toward the exterior spout
  g.box(MID_X + 6, FLOOR_Y + 10, MID_Z - 3, MID_X + 10, FLOOR_Y + 20, MID_Z + 3, copperPipe);
  g.box(MID_X + 10, FLOOR_Y + 12, MID_Z + 1, B - 2, FLOOR_Y + 13, MID_Z + 2, copperPipe);
  // Brass kettle seated atop stove plate
  g.box(MID_X - 3, FLOOR_Y + 24, MID_Z - 2, MID_X + 1, FLOOR_Y + 28, MID_Z + 2, brassTrim);

  // Continuous Insulated Cast-Iron Chimney Flue from Stove Top through Ridge Collar to y = 94
  g.box(MID_X - 3, FLOOR_Y + 23, MID_Z - 3, MID_X + 3, 94, MID_Z + 3, ironDark);
  // Brass draft collar bands along chimney
  g.box(MID_X - 4, FLOOR_Y + 34, MID_Z - 4, MID_X + 4, FLOOR_Y + 36, MID_Z + 4, brassTrim);
  g.box(MID_X - 4, RIDGE_Y + 2, MID_Z - 4, MID_X + 4, RIDGE_Y + 5, MID_Z + 4, frostStoneDark);
  g.box(MID_X - 4, 92, MID_Z - 4, MID_X + 4, 94, MID_Z + 4, brassTrim);

  // Interior Flush-Connected Hanging Ridge Lantern (iron rod all the way to ridge beam, ZERO detached cells)
  g.box(MID_X, FLOOR_Y + 38, MID_Z + 16, MID_X, RIDGE_Y, MID_Z + 16, ironDark);
  g.box(MID_X - 2, FLOOR_Y + 37, MID_Z + 14, MID_X + 2, FLOOR_Y + 38, MID_Z + 18, brassTrim);
  g.box(MID_X - 1, FLOOR_Y + 34, MID_Z + 15, MID_X + 1, FLOOR_Y + 36, MID_Z + 17, emberGlow, 'emissive_glow');
  g.box(MID_X - 2, FLOOR_Y + 32, MID_Z + 14, MID_X + 2, FLOOR_Y + 33, MID_Z + 18, ironDark);

  // Twin Fur-Lined Expedition Sleeping Bunks along West interior wall (x = 30..44)
  for (const bz0 of [24, 62]) {
    const bz1 = bz0 + 22;
    g.box(30, FLOOR_Y, bz0, 44, FLOOR_Y + 4, bz1, timberDark);
    g.box(31, FLOOR_Y + 5, bz0 + 1, 43, FLOOR_Y + 7, bz1 - 1, feltCream);
    g.box(31, FLOOR_Y + 8, bz0 + 2, 43, FLOOR_Y + 9, bz1 - 5, furPelt);
    // Bolstered head pillow
    g.box(32, FLOOR_Y + 8, bz1 - 4, 42, FLOOR_Y + 10, bz1 - 1, feltCrimson);
  }

  // Hot-Drink & Ration Prep Counter + Expedition Logbook Stand along Rear-East interior (x = 84..108, z = 24..36)
  g.box(84, FLOOR_Y, 24, 108, FLOOR_Y + 10, 36, timberMid);
  g.box(83, FLOOR_Y + 11, 23, 109, FLOOR_Y + 12, 37, timberDark);
  // Brass tea kettle, glazed mugs, and open expedition logbook
  g.box(100, FLOOR_Y + 13, 27, 104, FLOOR_Y + 17, 31, brassTrim);
  g.box(86, FLOOR_Y + 13, 28, 88, FLOOR_Y + 15, 30, glazeMug);
  g.box(92, FLOOR_Y + 13, 28, 97, FLOOR_Y + 14, 34, feltCream);

  // Iron-Bound Expedition Supply & Firewood Chest (East-South interior, x = 94..108, z = 68..80)
  g.box(94, FLOOR_Y, 68, 108, FLOOR_Y + 8, 80, timberDark);
  g.box(94, FLOOR_Y + 9, 68, 108, FLOOR_Y + 10, 80, timberMid);
  g.box(94, FLOOR_Y + 2, 68, 108, FLOOR_Y + 3, 80, ironDark);
  g.box(99, FLOOR_Y + 6, 67, 103, FLOOR_Y + 9, 68, brassTrim);

  // Low Timber Warming Benches flanking the central stove
  g.box(50, FLOOR_Y, MID_Z - 7, 55, FLOOR_Y + 5, MID_Z + 7, timberMid);
  g.box(85, FLOOR_Y, MID_Z - 7, 90, FLOOR_Y + 5, MID_Z + 7, timberMid);

  // 9. Exterior Warm-Amber Storm Lanterns (`emissive_glow` >= 2x2x2, flush-connected brackets)
  addLanternBracket(g, MID_X - 14, FLOOR_Y + 22, VEST_Z1 + 2, 0, -2, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, MID_X + 14, FLOOR_Y + 22, VEST_Z1 + 2, 0, -2, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, MID_X, FLOOR_Y + 26, C - 2, 0, 2, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, A - 2, FLOOR_Y + 28, MID_Z, 2, 0, ironDark, brassTrim, emberGlow);
  addLanternBracket(g, B + 2, FLOOR_Y + 28, MID_Z, -2, 0, ironDark, brassTrim, emberGlow);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 10. Eight Frost-Trimmed Observation Window Glass Panes (positive 2-tuple size)
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * VS);
      const heightM = r4((w.y1 - w.y0 + 1) * VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xd8ebf7,
        opacity: 0.44,
      });
    })
  );

  // 11. Eight Heavy Cold-Weather Felt Door Curtains & Expedition Wind Pennants (clothParts)
  const clothSpecs = [
    { id: 'vestibule_curtain_w', x: MID_X - 5.5, y: FLOOR_Y + 30, z: VEST_Z1 + 0.6, w: 0.56, h: 1.85, tint: 0x82302b, rotY: 0, pin: 'top', phase: 0.0 },
    { id: 'vestibule_curtain_e', x: MID_X + 5.5, y: FLOOR_Y + 30, z: VEST_Z1 + 0.6, w: 0.56, h: 1.85, tint: 0x82302b, rotY: 0, pin: 'top', phase: 0.7 },
    { id: 'front_felt_banner_w', x: A + 14, y: PLATE_Y - 4, z: D_WALL + 1.4, w: 0.62, h: 1.25, tint: 0xd8ccb8, rotY: 0, pin: 'top', phase: 1.2 },
    { id: 'front_felt_banner_e', x: B - 14, y: PLATE_Y - 4, z: D_WALL + 1.4, w: 0.62, h: 1.25, tint: 0xd8ccb8, rotY: 0, pin: 'top', phase: 1.9 },
    { id: 'rear_wind_skirt_w', x: A + 22, y: PLATE_Y - 4, z: C - 1.4, w: 0.64, h: 1.35, tint: 0x82302b, rotY: 0, pin: 'top', phase: 0.4 },
    { id: 'rear_wind_skirt_e', x: B - 22, y: PLATE_Y - 4, z: C - 1.4, w: 0.64, h: 1.35, tint: 0x82302b, rotY: 0, pin: 'top', phase: 1.5 },
    { id: 'ridge_pennant_w', x: A - 6, y: RIDGE_Y + 2, z: MID_Z, w: 0.88, h: 0.44, tint: 0xc49444, rotY: 0, pin: 'left', phase: 0.5 },
    { id: 'ridge_pennant_e', x: B + 6, y: RIDGE_Y + 2, z: MID_Z, w: 0.88, h: 0.44, tint: 0x82302b, rotY: 0, pin: 'left', phase: 1.8 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([
          toX(cp.x),
          r4(cp.pin === 'top' ? toY(cp.y) - cp.h * 0.5 : toY(cp.y)),
          toZ(cp.z),
        ]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, cp.rotY, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.09,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved East heated snow-melt basin & boiler spout
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'snowmelt_hot_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(B + 5.5), toZ(61.5)]),
          Object.freeze([toX(130.5), toZ(61.5)]),
          Object.freeze([toX(130.5), toZ(84.5)]),
          Object.freeze([toX(B + 5.5), toZ(84.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(12.2),
        rimY: toY(15),
        waveM: 0.022,
      }),
      Object.freeze({
        id: 'boiler_spout_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(B + 2.5), toZ(71.5)]),
          Object.freeze([toX(B + 8.5), toZ(71.5)]),
          Object.freeze([toX(B + 8.5), toZ(74.5)]),
          Object.freeze([toX(B + 2.5), toZ(74.5)]),
        ]),
        bottomY: toY(19),
        levelY: toY(20.4),
        rimY: toY(21.2),
        waveM: 0.014,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'snowmelt_warm_pour',
        kind: 'pour',
        source: Object.freeze([toX(B + 8.5), toY(20.4), toZ(73.0)]),
        receiver: 'snowmelt_hot_basin',
        landingXZ: Object.freeze([toX(B + 11.0), toZ(73.0)]),
        widthM: 0.24,
      }),
    ]),
  });

  // 13. Build 3 Separable Kinetic Sub-Meshes (zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Rotary Forged-Iron & Brass Chimney Wind-Cowl Turbine (seated atop flue at y = 95)
  const turbineGrid = new VoxelCraftGrid(12, 8, 12, { voxelSizeMeters: VS });
  turbineGrid.box(4, 0, 4, 7, 6, 7, ironDark);
  turbineGrid.box(3, 6, 3, 8, 7, 8, brassTrim);
  // 4 curved radial wind-vanes around turbine rotor
  turbineGrid.box(1, 2, 5, 10, 5, 6, ironDark);
  turbineGrid.box(5, 2, 1, 6, 5, 10, ironDark);
  turbineGrid.box(1, 3, 4, 2, 4, 4, brassTrim);
  turbineGrid.box(9, 3, 7, 10, 4, 7, brassTrim);
  turbineGrid.box(7, 3, 1, 7, 4, 2, brassTrim);
  turbineGrid.box(4, 3, 9, 4, 4, 10, brassTrim);
  const turbinePivot = Object.freeze([toX(MID_X + 0.5), toY(95), toZ(MID_Z + 0.5)]);

  // Sub-mesh B: Hinged Insulated Larch-and-Felt Vestibule Door Leaf (pivoted at right jamb, localMinY === 0)
  const doorGrid = new VoxelCraftGrid(18, 28, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 17, 27, 2, timberDark);
  doorGrid.box(2, 2, 1, 15, 25, 2, feltCrimson);
  // Crossed iron strap hinges & brass ring handle
  doorGrid.box(0, 5, 0, 17, 6, 2, ironDark);
  doorGrid.box(0, 20, 0, 17, 21, 2, ironDark);
  doorGrid.box(2, 12, 2, 4, 15, 2, brassTrim);
  const doorPivot = Object.freeze([toX(MID_X + 9.5), toY(FLOOR_Y), toZ(D_WALL + 0.5)]);

  // Sub-mesh C: Swaying Brass Vestibule Arch Storm Lantern (top-pivoted under arch, worldMinY >= 2.8m)
  const lanternGrid = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  lanternGrid.box(2, 7, 2, 3, 9, 3, ironDark);
  lanternGrid.box(1, 6, 1, 4, 6, 4, brassTrim);
  lanternGrid.box(2, 3, 2, 3, 5, 3, emberGlow, 'emissive_glow');
  lanternGrid.box(1, 1, 1, 4, 2, 4, ironDark);
  lanternGrid.box(2, 0, 2, 3, 0, 3, brassTrim);
  const lanternPivot = Object.freeze([toX(MID_X + 0.5), toY(FLOOR_Y + 34), toZ(VEST_Z1 - 4)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: turbinePivot }),
    Object.freeze({ ...kineticParts[1], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.82,
    metalness: 0.2,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    waterLayout,
    kineticParts: resolvedKineticParts,
  });

  const turbineNode = buildKineticSubNode(TURBINE_NODE, turbineGrid, turbinePivot, lodLevel, {
    alignY: 'bottom',
  });
  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });
  const lanternNode = buildKineticSubNode(LANTERN_NODE, lanternGrid, lanternPivot, lodLevel, {
    alignY: 'top',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    turbineNode,
    doorNode,
    lanternNode,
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
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
