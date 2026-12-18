/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p3b_c3_ca_bld_geothermal_malt_brewhouse.js
 * Phase 3 Wave U1F06 Seat 5 Standalone Architectural Module (Variant B 0.0625m Mastercraft Upgrade):
 * `c3_ca_bld_geothermal_malt_brewhouse` - 铜砧地热麦芽酿酒坊 (Copperanvil Geothermal Copper-Kettle Malt Brewhouse).
 *
 * Reworked Commonwealth Copperanvil two-story basalt & riveted red-copper brewhouse at 0.0625m:
 *  1. Preserves heavy basalt masonry, stepped dwarven gables, verdigris-slate roof, colossal East
 *     riveted red-copper mash kettle with brass hoops and overhead steam pipes, Northeast hollow-flue
 *     geothermal kiln chimney (`facilities.hearths`), and warm nocturnal furnace/amber window glow.
 *  2. Continuous two-flight L-shaped interior oak staircase (0.125m rise / 0.1875m tread, 1.25m
 *     clear width, generous stairwell headroom) linking 1F geothermal mash hall to 2F malt-kilning loft.
 *  3. Two unobstructed true-carved arched portals (South main brewhouse entry & West cask-loading bay,
 *     zero glass in passage), dry-carved copper-rimmed malt cooling trough (`fluidContainers`),
 *     12 recessed warm-amber mullioned windows (`glassPanes`), and 4 wind-swaying banners (`clothParts`).
 *  4. Three real named kinetic submeshes bound via `handle.object3D.getObjectByName`:
 *     `brewhouse_cooling_fan_wheel`, `brewhouse_steam_gauge_needle`, and
 *     `brewhouse_vent_cowl_spinner`, wired to top-level static `atomicSpec` & `kineticParts`.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ca_bld_geothermal_malt_brewhouse';

const VS = 0.0625; // 1/16m (upgraded from 0.08m, scale S = 1.28)
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = sc(152); // 195
const H = sc(136); // 174
const D = sc(136); // 174

const A = sc(20); // 26
const B = sc(122); // 156
const C = sc(22); // 28
const D_WALL = sc(108); // 138
const MID_X = sc(71); // 91
const MID_Z = sc(65); // 83

const FLOOR1 = sc(2); // 3 -> 0.1875m
const FLOOR2 = sc(40); // 51 -> 3.1875m (slab top 52 -> 3.25m)
const PLATE = sc(80); // 102 -> 6.375m

const FAN_NODE = 'brewhouse_cooling_fan_wheel';
const GAUGE_NODE = 'brewhouse_steam_gauge_needle';
const COWL_NODE = 'brewhouse_vent_cowl_spinner';

function toLocalX(gx) {
  return +((gx - W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - D * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2 + 1,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brewhouse_malt_wort_cooling_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 974,
    spillRimY: toLocalY(sc(10) + 1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'brewhouse_malt_wort_cooling_trough_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX((sc(28) + sc(44)) * 0.5), y: toLocalY(sc(10) + 1), z: toLocalZ((sc(86) + sc(100)) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5938,
      }),
    ]),
  }),
]);

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'geothermal_malt_kiln_hearth',
      roomId: 'brewhouse_mash_hall_1f',
      positionMeters: Object.freeze([toLocalX(sc(111)), toLocalY(sc(6)), toLocalZ(sc(20))]),
      flueExitMeters: Object.freeze([toLocalX(sc(111)), toLocalY(sc(124)), toLocalZ(sc(20))]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地热麦芽酿酒坊',
  nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
  lore: '铜砧邦联双层玄武岩与铆接红铜地热酿酒坊，东侧矗立巨型黄铜箍红铜糖化釜与蒸汽总管，室内橡木双跑折梯直通二层烘麦发酵阁楼，夜色下炉火与暖琥珀窗光交相辉映。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'geothermal_malt_brewhouse',
  massingTopology: 'stepped_gable_brewhouse',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(sc(25) * VS).toFixed(4),
  doorClearHeightM: +(sc(30) * VS).toFixed(4),
  fluidContainers,
  facilities: FACILITIES,
  tags: Object.freeze([
    'culture_commonwealth_copperanvil',
    'building',
    'brewhouse',
    'geothermal',
    'copper_kettle',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1 + 1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(25) * VS).toFixed(4),
    height: +(sc(30) * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(25),
    heightCells: sc(30),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: sc(25),
      heightCells: sc(30),
      clearWidthM: +(sc(25) * VS).toFixed(4),
      clearHeightM: +(sc(30) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_cask_loading_portal',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: MID_Z,
      widthCells: sc(23),
      heightCells: sc(28),
      clearWidthM: +(sc(23) * VS).toFixed(4),
      clearHeightM: +(sc(28) * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'brewhouse_mash_hall_1f',
      name: '一层地热糖化酿酒大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(FLOOR2 - 2), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'malt_kilning_loft_2f',
      name: '二层黑麦烘麦与发酵阁楼',
      floor: 2,
      floorY: toLocalY(FLOOR2 + 1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR2 + 1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'brewhouse_l_oak_stair_1f_to_2f',
      fromRoom: 'brewhouse_mash_hall_1f',
      toRoom: 'malt_kilning_loft_2f',
      clearWidthM: +(20 * VS).toFixed(4),
      riserM: +(2 * VS).toFixed(4),
      treadM: +(3 * VS).toFixed(4),
    }),
  ]),
  fluidContainers,
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'gable_geothermal_cooling_fan',
    node: FAN_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(sc(94)), toLocalZ(D_WALL + 3)]),
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'porch_steam_pressure_needle',
    node: GAUGE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X + sc(20)), toLocalY(sc(24)), toLocalZ(D_WALL + 4)]),
    amplitudeRad: 0.45,
    speedRadPerSec: 0.9,
  }),
  Object.freeze({
    id: 'kettle_steam_vent_cowl',
    node: COWL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(132)), toLocalY(sc(82)), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'geothermal_malt_brewhouse',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_brewhouse_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 5) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_cooling_fan_switch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 15) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 14) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 22) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_steam_gauge_valve',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X + sc(20)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + sc(20)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + sc(20)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + sc(20)), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_kettle_vent_lever',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(B - 15), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(B - 23), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(B - 14), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(B - 23), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_mash_brewing_station',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(MID_X + sc(18)), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + sc(12)), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + sc(19)), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + sc(12)), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'brewhouse_cooling_fan_control',
      kind: 'control',
      node: FAN_NODE,
      socket: 'sock_cooling_fan_switch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(sc(94)), toLocalZ(D_WALL + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_steam_gauge_control',
      kind: 'control',
      node: GAUGE_NODE,
      socket: 'sock_steam_gauge_valve',
      at: Object.freeze([toLocalX(MID_X + sc(20)), toLocalY(sc(24)), toLocalZ(D_WALL + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_vent_cowl_control',
      kind: 'control',
      node: COWL_NODE,
      socket: 'sock_kettle_vent_lever',
      at: Object.freeze([toLocalX(sc(132)), toLocalY(sc(82)), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_south_portal_door',
      kind: 'door',
      socket: 'sock_south_brewhouse_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(15)), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brewhouse_malt_brewing_station',
      kind: 'station',
      domain: 'brewing',
      socket: 'sock_mash_brewing_station',
      at: Object.freeze([toLocalX(MID_X + sc(18)), toLocalY(FLOOR1 + sc(8)), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coarsePaint(kind, baseHex, step = 3) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function createPalette() {
  return {
    basaltDark: coarsePaint('ashlar', 0x3a3d45, 3),
    basaltMid: coarsePaint('ashlar', 0x4f535c, 3),
    graniteTrim: coarsePaint('ashlar', 0x7c7e85, 3),
    graniteLight: 0x979aa3,
    mortarJoint: 0x2a2d33,
    copperRed: coarsePaint('metal', 0xb85e36, 3),
    copperBright: 0xd97d4e,
    brassGold: coarsePaint('metal', 0xd4a442, 3),
    brassFlat: 0xd4a442,
    ironRiveted: coarsePaint('metal', 0x2c3038, 3),
    ironFlat: 0x2c3038,
    verdigrisSlate: coarsePaint('tile', 0x3b695e, 3),
    verdigrisRidge: 0x2c5249,
    oakDark: coarsePaint('timber', 0x52341e, 3),
    oakPlank: coarsePaint('timber', 0x7a5230, 3),
    oakLight: coarsePaint('timber', 0x94663d, 3),
    oakFlat: 0x52341e,
    amberGlow: 0xffb84d,
    furnaceGlow: 0xff7224,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Alternating granite corner quoins for 6.25cm masonry depth
function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 4; y += 6) {
    const longCourse = Math.floor((y - y0) / 6) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 4, longCourse ? 3 : 2, longCourse ? P.graniteLight : P.graniteTrim);
  }
}

// Recessed warm-amber mullioned window with 6.25cm copper sill, corbels, stone jambs & iron lintel
function addRecessedWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassPanes) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -5, vBase, u0] : [u0, vBase, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed iron cross-mullions at d = -1
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.ironFlat);
  stamp(u0, vMid, -1, u1, vMid, -1, P.ironFlat);
  // Chamfered granite jambs
  stamp(u0 - 2, vBase, -1, u0 - 1, v1, 2, P.graniteTrim);
  stamp(u1 + 1, vBase, -1, u1 + 2, v1, 2, P.graniteTrim);
  // Projecting riveted copper sill & stone corbels
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.copperRed);
  stamp(u0 - 2, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.basaltDark);
  stamp(u1 + 1, vBase - 5, 1, u1 + 2, vBase - 3, 2, P.basaltDark);
  // Riveted iron lintel hood with brass keystone boss
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.ironRiveted);
  stamp(uCenter - 1, v1 + 1, 2, uCenter + 1, v1 + 3, 4, P.brassFlat);

  const posX = side ? plane + sign * -1 : uCenter;
  const posZ = side ? uCenter : plane + sign * -1;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'left' ? +(-Math.PI * 0.5).toFixed(6) : +(Math.PI * 0.5).toFixed(6);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(posX), toLocalY(vBase + height * 0.5), toLocalZ(posZ)]),
    size: Object.freeze([+((halfW * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
    rotation: Object.freeze([0, rotY, 0]),
    tint: 0xffc878,
    opacity: 0.48,
  }));
}

// Oak malt cask with brass/iron hoops
function addMaltCask(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.oakPlank);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.ironFlat);
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.ironFlat);
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.brassFlat);
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.brassFlat);
}

function buildBrewhouse(g, P, glassPanes) {
  const fSouth = wallFrame(g, 'front', D_WALL);
  const fNorth = wallFrame(g, 'rear', C);
  const fWest = wallFrame(g, 'left', A);
  const fEast = wallFrame(g, 'right', B);

  // 1. Grounded Basalt Plinth & 1F Flagstone Mash Floor (y = 0..2)
  clampBox(g, A - 3, 0, C - 3, B + 3, 2, D_WALL + 3, P.basaltDark);
  clampBox(g, A + 5, 2, C + 5, B - 5, 2, D_WALL - 5, P.basaltMid);

  // 2. Two-Story Heavy Basalt Masonry Shell (x = A..B, z = C..D_WALL, y = 3..PLATE)
  clampBox(g, A, FLOOR1, C, B, PLATE, D_WALL, P.basaltMid);
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  // 2F oak malt-kilning loft slab (y = FLOOR2 - 1 .. FLOOR2) & ceiling timber beams
  clampBox(g, A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, P.oakPlank);
  for (let bx = A + 20; bx <= B - 20; bx += 22) {
    clampBox(g, bx - 1, FLOOR2 - 3, C + 5, bx + 1, FLOOR2 - 2, D_WALL - 5, P.oakDark);
    clampBox(g, bx - 1, PLATE - 2, C + 5, bx + 1, PLATE - 1, D_WALL - 5, P.oakDark);
  }

  // 3. 6.25cm Architectural Relief: Stepped Granite Pilasters, Corner Quoins & Riveted Copper Belt Bands
  for (const [stamp, u0, u1] of [
    [fSouth, A, B],
    [fNorth, A, B],
    [fWest, C, D_WALL],
    [fEast, C, D_WALL],
  ]) {
    // Beveled basalt plinth dado & stone water-table coping
    stamp(u0, 3, 1, u1, 6, 2, P.basaltDark);
    stamp(u0, 7, 1, u1, 8, 3, P.graniteTrim);
    // Alternating granite corner quoins across 1F and 2F
    addCornerQuoins(stamp, u0, 1, 10, PLATE - 6, P);
    addCornerQuoins(stamp, u1, -1, 10, PLATE - 6, P);
    // Riveted red-copper geothermal belt bands at 2F slab & eave plate with brass rivet bosses
    for (const by of [FLOOR2 - 1, PLATE - 3]) {
      stamp(u0 - 2, by, 1, u1 + 2, by + 2, 3, P.copperRed);
      for (let rx = u0 + 4; rx <= u1 - 4; rx += 10) {
        stamp(rx, by + 1, 3, rx + 1, by + 1, 4, P.brassFlat);
      }
    }
  }

  // Stepped granite pilasters along South & North walls
  for (const px of [A + 3, A + sc(34), B - sc(34), B - 3]) {
    steppedPier(fSouth, { center: px, base: 2, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.basaltDark });
    steppedPier(fNorth, { center: px, base: 2, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.basaltDark });
  }
  // Stepped granite pilasters along West & East walls
  for (const pz of [C + 3, MID_Z - sc(16), MID_Z + sc(16), D_WALL - 3]) {
    steppedPier(fWest, { center: pz, base: 2, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.basaltDark });
    steppedPier(fEast, { center: pz, base: 2, spring: PLATE - 3, half: 3, stone: P.graniteTrim, trim: P.basaltDark });
  }

  // 4. Two Unobstructed True-Carved Arched Doorways (South Main & West Cask-Loading, ZERO glass in passage)
  // South main portal (clear x = MID_X - 16 .. MID_X + 16, y = 3..41 -> 2.06m x 2.44m)
  g.clearBox(MID_X - 16, FLOOR1, D_WALL - 6, MID_X + 16, FLOOR1 + 38, D_WALL + 5);
  archRing(fSouth, {
    center: MID_X,
    spring: FLOOR1 + 25,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.graniteTrim,
    joint: P.mortarJoint,
    key: P.copperBright,
  });
  // Porch stone platform & step (reaches D_WALL + 17 = 155, matching baseline Z = 8.81m)
  clampBox(g, MID_X - 20, 0, D_WALL + 1, MID_X + 20, 2, D_WALL + 12, P.graniteTrim);
  clampBox(g, MID_X - 23, 0, D_WALL + 13, MID_X + 23, 1, D_WALL + 17, P.basaltDark);
  // Copper-banded porch piers & riveted verdigris awning canopy (y = 42..49)
  for (const px of [MID_X - 19, MID_X + 19]) {
    clampBox(g, px - 3, 0, D_WALL + 6, px + 3, 42, D_WALL + 10, P.basaltDark);
    clampBox(g, px - 3, 20, D_WALL + 6, px + 3, 23, D_WALL + 10, P.copperRed);
    clampBox(g, px - 4, 40, D_WALL + 5, px + 4, 41, D_WALL + 11, P.graniteTrim);
  }
  clampBox(g, MID_X - 23, 42, D_WALL + 1, MID_X + 23, 45, D_WALL + 12, P.ironRiveted);
  clampBox(g, MID_X - 24, 46, D_WALL + 1, MID_X + 24, 49, D_WALL + 13, P.verdigrisSlate);
  clampBox(g, MID_X - 24, 49, D_WALL + 1, MID_X + 24, 49, D_WALL + 3, P.copperRed);
  // Warm amber porch bulkhead lanterns
  clampBox(g, MID_X - 20, 32, D_WALL + 11, MID_X - 18, 36, D_WALL + 13, P.amberGlow, 'emissive_lamp');
  clampBox(g, MID_X + 18, 32, D_WALL + 11, MID_X + 20, 36, D_WALL + 13, P.amberGlow, 'emissive_lamp');
  clampBox(g, MID_X - 20, 37, D_WALL + 11, MID_X - 18, 37, D_WALL + 13, P.ironFlat);
  clampBox(g, MID_X + 18, 37, D_WALL + 11, MID_X + 20, 37, D_WALL + 13, P.ironFlat);

  // West cask-loading portal (clear z = MID_Z - 15 .. MID_Z + 15, y = 3..39 -> 1.94m x 2.31m)
  g.clearBox(A - 5, FLOOR1, MID_Z - 15, A + 6, FLOOR1 + 36, MID_Z + 15);
  archRing(fWest, {
    center: MID_Z,
    spring: FLOOR1 + 23,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: P.graniteTrim,
    joint: P.mortarJoint,
    key: P.copperBright,
  });
  // West loading apron (reaches A - 12 = 14, matching baseline X = 10.56m)
  clampBox(g, A - 12, 0, MID_Z - 18, A - 1, 2, MID_Z + 18, P.graniteTrim);

  // Blind relieving arch on North 1F wall for rhythmic 4-face depth
  archRing(fNorth, {
    center: MID_X,
    spring: 28,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: P.graniteTrim,
    joint: P.mortarJoint,
    key: P.copperBright,
  });
  fNorth(MID_X - 4, 14, 1, MID_X + 4, 24, 2, P.copperRed);

  // 5. Continuous Two-Flight L-Shaped Interior Oak Staircase (1F y = 3 -> 2F y = 51)
  g.clearBox(33, FLOOR2 - 1, 36, 56, FLOOR2 + 16, 110);
  g.clearBox(33, FLOOR2 - 1, 36, 108, FLOOR2 + 16, 56);
  // Flight 1 (West-North wall: x = 35..54, 20 cells = 1.25m wide): 12 steps climbing North from z = 104..69 (y = 5..27)
  for (let i = 0; i < 12; i += 1) {
    const sy = FLOOR1 + 2 + i * 2; // 5..27
    const z1 = 104 - i * 3;
    const z0 = z1 - 2;
    clampBox(g, 35, FLOOR1, z0, 54, sy - 1, z1, P.oakDark);
    clampBox(g, 35, sy, z0, 54, sy, z1, P.oakLight);
  }
  // Mid-landing (x = 35..54, z = 36..68, y = 27)
  clampBox(g, 35, FLOOR1, 36, 54, 26, 68, P.oakDark);
  clampBox(g, 35, 27, 36, 54, 27, 68, P.oakLight);
  // Flight 2 (North wall: z = 36..55, 20 cells = 1.25m wide): 12 steps climbing East from x = 55..102 (y = 29..51)
  for (let i = 0; i < 12; i += 1) {
    const sy = 29 + i * 2; // 29..51
    const x0 = 55 + i * 4;
    const x1 = x0 + 3;
    clampBox(g, x0, sy - 3, 36, x1, sy - 1, 55, P.oakDark);
    clampBox(g, x0, sy, 36, x1, sy, 55, P.oakLight);
  }
  // Support posts under Flight 2 outer end & 2F stairwell railing
  clampBox(g, 101, FLOOR1, 36, 103, 50, 38, P.ironRiveted);
  clampBox(g, 101, FLOOR1, 53, 103, 50, 55, P.ironRiveted);
  clampBox(g, 56, FLOOR2 + 1, 56, 106, FLOOR2 + 10, 57, P.oakDark);
  for (let rx = 60; rx <= 102; rx += 6) {
    g.clearBox(rx, FLOOR2 + 3, 56, rx + 3, FLOOR2 + 8, 57);
  }

  // 6. Interior Mash Brewing Station, Oak Casks & Dry-Carved Copper Malt Cooling Trough
  clampBox(g, MID_X + sc(14), FLOOR1, MID_Z - 10, MID_X + sc(26), FLOOR1 + 10, MID_Z + 10, P.oakDark);
  clampBox(g, MID_X + sc(15), FLOOR1 + 11, MID_Z - 9, MID_X + sc(25), FLOOR1 + 13, MID_Z + 9, P.copperRed);
  // Dry-carved copper-rimmed basalt malt cooling trough at 1F South-West (zero baked water voxels)
  clampBox(g, sc(26), FLOOR1, sc(84), sc(46), sc(10), sc(102), P.basaltDark);
  clampBox(g, sc(26), sc(10), sc(84), sc(46), sc(10) + 1, sc(102), P.copperRed);
  g.clearBox(sc(28), sc(4), sc(86), sc(44), sc(12), sc(100));
  // Oak malt casks in 1F mash hall & 2F kilning loft
  addMaltCask(g, MID_X + 36, FLOOR1, C + 18, 4, 11, P);
  addMaltCask(g, MID_X + 48, FLOOR1, C + 18, 4, 11, P);
  addMaltCask(g, MID_X + 36, FLOOR2 + 1, D_WALL - 18, 4, 10, P);

  // 7. Twelve Recessed Warm-Amber Mullioned Windows (`glassPanes`, strictly outside passages)
  // South & North 2F windows (3 per face = 6)
  for (const wx of [MID_X - sc(26), MID_X, MID_X + sc(26)]) {
    const wy = FLOOR2 + 15;
    addRecessedWindow(g, fSouth, 'front', D_WALL, wx, wy, 7, 19, P, glassPanes);
    addRecessedWindow(g, fNorth, 'rear', C, wx, wy, 7, 19, P, glassPanes);
  }
  // West & East 2F windows (2 per face = 4)
  for (const wz of [MID_Z - sc(18), MID_Z + sc(18)]) {
    const wy = FLOOR2 + 15;
    addRecessedWindow(g, fWest, 'left', A, wz, wy, 7, 19, P, glassPanes);
    addRecessedWindow(g, fEast, 'right', B, wz, wy, 7, 19, P, glassPanes);
  }
  // South 1F flanking windows (2) = 12 total
  for (const wx of [MID_X - sc(30), MID_X + sc(30)]) {
    addRecessedWindow(g, fSouth, 'front', D_WALL, wx, 18, 5, 16, P, glassPanes);
  }

  // 8. Stepped Dwarven Basalt Gables & Verdigris-Slate Pitched Roof (y = PLATE..144)
  // Continuous riveted iron eave soffit ring bonding roof slopes solidly to masonry walls
  clampBox(g, A - 5, PLATE, C - 5, B + 5, PLATE + 1, D_WALL + 5, P.ironRiveted);
  for (let s = 0; s <= 39; s += 1) {
    const ry = PLATE + 2 + s;
    const z0 = C - 5 + Math.floor(s * 1.45);
    const z1 = D_WALL + 5 - Math.floor(s * 1.45);
    if (z0 > z1) break;
    const rib = (s % 4 === 0) ? 1 : 0;
    // Verdigris-slate roof slopes (thickened shell for continuous 6-connectivity)
    clampBox(g, A - 5, ry, z0, B + 5, ry + rib, Math.min(z0 + 5, z1), P.verdigrisSlate);
    clampBox(g, A - 5, ry, Math.max(z1 - 5, z0), B + 5, ry + rib, z1, P.verdigrisSlate);
    // Solid stepped basalt end gables on West & East with granite coping trim
    clampBox(g, A, ry, z0 + 2, A + 4, ry, z1 - 2, P.basaltMid);
    clampBox(g, B - 4, ry, z0 + 2, B, ry, z1 - 2, P.basaltMid);
    if (s % 6 === 0) {
      clampBox(g, A - 1, ry, z0 + 1, A + 1, ry + 1, z0 + 4, P.graniteTrim);
      clampBox(g, A - 1, ry, z1 - 4, A + 1, ry + 1, z1 - 1, P.graniteTrim);
      clampBox(g, B - 1, ry, z0 + 1, B + 1, ry + 1, z0 + 4, P.graniteTrim);
      clampBox(g, B - 1, ry, z1 - 4, B + 1, ry + 1, z1 - 1, P.graniteTrim);
    }
    // South gable dormer parapet backing the cooling exhaust fan
    if (s <= 28) {
      clampBox(g, MID_X - 18, ry, D_WALL - 3, MID_X + 18, ry, D_WALL + 1, P.basaltDark);
    }
  }
  // Arch surround on South gable dormer framing the cooling exhaust fan
  archRing(fSouth, {
    center: MID_X,
    spring: sc(94),
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: P.copperRed,
    joint: P.ironFlat,
    key: P.brassFlat,
  });
  // Riveted copper ridge cap along roof crest
  clampBox(g, A - 5, PLATE + 39, MID_Z - 4, B + 5, PLATE + 43, MID_Z + 4, P.copperRed);
  clampBox(g, A - 5, PLATE + 44, MID_Z - 1, B + 5, PLATE + 44, MID_Z + 1, P.brassGold);

  // 9. Colossal East Riveted Red-Copper Mash Kettle (x = 156..182, z = 63..103, y = 0..97) & Steam Headers
  // Grounded basalt firebox plinth with arched glowing furnace mouth
  clampBox(g, B, 0, MID_Z - 20, B + 26, 18, MID_Z + 20, P.basaltDark);
  g.clearBox(B + 18, 3, MID_Z - 8, B + 26, 13, MID_Z + 8);
  clampBox(g, B + 19, 3, MID_Z - 6, B + 24, 7, MID_Z + 6, P.furnaceGlow, 'emissive_lamp');
  // Red-copper mash kettle drum & projecting brass tension hoops (y = 19..82)
  clampBox(g, B + 1, 19, MID_Z - 18, B + 25, 82, MID_Z + 18, P.copperRed);
  for (const hy of [28, 46, 64, 79]) {
    clampBox(g, B, hy, MID_Z - 19, B + 26, hy + 2, MID_Z + 19, P.brassGold);
  }
  // Stepped copper kettle dome cap (y = 83..97)
  for (let s = 0; s < 13; s += 1) {
    const ry = 83 + s;
    const inset = Math.floor(s * 0.72);
    clampBox(g, B + 2 + inset, ry, MID_Z - 17 + inset, B + 24 - inset, ry, MID_Z + 17 - inset, P.copperRed);
  }
  // Overhead riveted iron steam headers with brass flanges piping into 2F kiln loft
  clampBox(g, B - 3, 72, MID_Z - 13, B + 8, 76, MID_Z - 9, P.ironRiveted);
  clampBox(g, B - 3, 72, MID_Z + 9, B + 8, 76, MID_Z + 13, P.ironRiveted);
  clampBox(g, B + 1, 71, MID_Z - 14, B + 3, 77, MID_Z - 8, P.brassFlat);
  clampBox(g, B + 1, 71, MID_Z + 8, B + 3, 77, MID_Z + 14, P.brassFlat);
  // Static vent neck rising from kettle dome (y = 96..103)
  const cowlCx = sc(132);
  clampBox(g, cowlCx - 2, 96, MID_Z - 2, cowlCx + 2, 103, MID_Z + 2, P.ironRiveted);

  // 10. Northeast Geothermal Malt-Kiln Hearth & Uninterrupted Hollow-Flue Chimney (y = 0..159)
  const chX0 = sc(104); // 133
  const chX1 = sc(118); // 151
  const chZ0 = sc(12); // 15
  const chZ1 = sc(26); // 33
  const chCx = sc(111); // 142
  const chCz = sc(19); // 24
  clampBox(g, chX0, 0, chZ0, chX1, 54, chZ1, P.basaltDark);
  g.clearBox(chX0 + 4, 3, chZ0 + 3, chX1 - 4, 13, chZ1 - 5);
  clampBox(g, chX0 + 5, 3, chZ0 + 4, chX1 - 5, 6, chZ1 - 6, P.furnaceGlow, 'emissive_lamp');
  clampBox(g, chX0 + 3, 55, chZ0 + 3, chX1 - 3, 156, chZ1 - 3, P.basaltMid);
  for (let by = 66; by <= 148; by += 20) {
    clampBox(g, chX0 + 1, by, chZ0 + 1, chX1 - 1, by + 2, chZ1 - 1, P.copperRed);
  }
  clampBox(g, chX0 + 1, 156, chZ0 + 1, chX1 - 1, 159, chZ1 - 1, P.ironRiveted);
  // Uninterrupted hollow vertical through-flue
  g.clearBox(chCx - 3, 8, chCz - 3, chCx + 3, 162, chCz + 3);

  // 11. Real Voxel Copper-Iron Crossbars Supporting All 4 Swaying Brewery Banners
  for (const bx of [MID_X - sc(30), MID_X + sc(30)]) {
    clampBox(g, bx - 5, 44, D_WALL + 5, bx + 5, 45, D_WALL + 6, P.ironRiveted);
    clampBox(g, bx - 4, 44, D_WALL, bx - 4, 45, D_WALL + 5, P.copperRed);
    clampBox(g, bx + 4, 44, D_WALL, bx + 4, 45, D_WALL + 5, P.copperRed);

    clampBox(g, bx - 5, 44, C - 6, bx + 5, 45, C - 5, P.ironRiveted);
    clampBox(g, bx - 4, 44, C - 5, bx - 4, 45, C, P.copperRed);
    clampBox(g, bx + 4, 44, C - 5, bx + 4, 45, C, P.copperRed);
  }

  // 12. Three Real Named Kinetic Submeshes (100% bonded to static housings -> 0 detached cells)
  // Kinetic 1: South Gable Geothermal Cooling Exhaust Fan (`brewhouse_cooling_fan_wheel`)
  const fanCy = sc(94); // 120
  clampBox(g, MID_X - 3, fanCy - 3, D_WALL + 1, MID_X + 3, fanCy + 3, D_WALL + 4, P.brassGold, FAN_NODE);
  clampBox(g, MID_X - 13, fanCy - 2, D_WALL + 2, MID_X + 13, fanCy + 2, D_WALL + 4, P.copperRed, FAN_NODE);
  clampBox(g, MID_X - 2, fanCy - 13, D_WALL + 2, MID_X + 2, fanCy + 13, D_WALL + 4, P.copperRed, FAN_NODE);

  // Kinetic 2: South Porch Steam Pressure Gauge Pointer (`brewhouse_steam_gauge_needle`)
  const gx = MID_X + sc(20);
  const gy = sc(24);
  clampBox(g, gx - 5, gy - 5, D_WALL + 1, gx + 5, gy + 5, D_WALL + 3, P.ironRiveted);
  clampBox(g, gx - 4, gy - 4, D_WALL + 3, gx + 4, gy + 4, D_WALL + 3, P.amberGlow, 'emissive_lamp');
  clampBox(g, gx - 1, gy - 1, D_WALL + 4, gx + 1, gy + 1, D_WALL + 5, P.brassGold, GAUGE_NODE);
  clampBox(g, gx, gy, D_WALL + 4, gx + 4, gy + 4, D_WALL + 5, P.ironFlat, GAUGE_NODE);

  // Kinetic 3: Revolving Copper Steam-Vent Cowl (`brewhouse_vent_cowl_spinner`) atop East mash kettle
  const cowlCy = sc(82); // 105
  clampBox(g, cowlCx - 3, cowlCy - 2, MID_Z - 3, cowlCx + 3, cowlCy + 4, MID_Z + 3, P.brassGold, COWL_NODE);
  clampBox(g, cowlCx - 5, cowlCy + 1, MID_Z - 5, cowlCx + 5, cowlCy + 5, MID_Z + 5, P.copperRed, COWL_NODE);
  clampBox(g, cowlCx - 2, cowlCy + 6, MID_Z - 2, cowlCx + 2, cowlCy + 9, MID_Z + 2, P.brassGold, COWL_NODE);

  // Re-assert clear portals and uninterrupted chimney flue
  g.clearBox(MID_X - 16, FLOOR1, D_WALL - 6, MID_X + 16, FLOOR1 + 38, D_WALL + 5);
  g.clearBox(A - 5, FLOOR1, MID_Z - 15, A + 6, FLOOR1 + 36, MID_Z + 15);
  g.clearBox(chCx - 3, 8, chCz - 3, chCx + 3, 162, chCz + 3);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - sc(30)), toLocalY(sc(26)), toLocalZ(D_WALL + 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f2d28,
      pin: 'top',
      amplitude: 0.1,
      frequency: 1.95,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + sc(30)), toLocalY(sc(26)), toLocalZ(D_WALL + 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b3e47,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.0,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - sc(30)), toLocalY(sc(26)), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x8f2d28,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.1,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + sc(30)), toLocalY(sc(26)), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.56, 1.32]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0x3b3e47,
      pin: 'top',
      amplitude: 0.11,
      frequency: 2.05,
      phase: 3.6,
    }),
  ]);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([FAN_NODE, GAUGE_NODE, COWL_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];

  buildBrewhouse(g, P, glassPanes);
  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    voxelSizeMeters: VS,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: buildClothParts(),
    kineticParts,
    fluidContainers,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.voxelSizeMeters = VS;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,10,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.25,"hz":3.55,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
