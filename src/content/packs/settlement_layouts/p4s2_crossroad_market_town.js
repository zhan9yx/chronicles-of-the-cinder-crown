/**
 * @file src/content/packs/settlement_layouts/p4s2_crossroad_market_town.js
 * Unified Variant B Architectural Refinement (0.0625m + paint() + ArchitecturalRelief):
 * `c1_settle_planner_crossroad_market_town` - 十字通衢商贸集镇规划模板
 * (Crossroad Market Town Guild Rotunda & Exchange Complex).
 *
 * Architectural Complex Composition (VS = 0.0625m, S = 1.6, 14.4375m x 13.75m x 14.4375m):
 *  1. Grounded orthogonal crossroad stone plaza plinth (`bufMinY === 0`, `groundOffsetY === 0`)
 *     with four corner forged-iron streetlamps (`emissive_glow` cores) and a SW carved stone
 *     market plaza fountain paired with canonical 3D `waterLayout` v2 (`pools` + `flows`).
 *  2. Two-story Four-Way Arched Crossroad Market Guild Rotunda with coral-limestone walls,
 *     rusticated bluestone corner piers, ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`)
 *     on all four cardinal carriage portals and flanking pilasters, central relief crossroad
 *     town sand-table map, corner silk-canopied guild stalls, and a continuous 24-step
 *     walkable SE oak-and-stone staircase (`1F 0.375m -> 2F 3.375m`).
 *  3. Wrap-around 2F merchant gallery overlooking the central atrium, solid hipped blue-grey
 *     slate roof with carved eave rafters, and central octagonal ochre-plaster & verdigris-copper
 *     Clock-and-Bell Cupola Spire with four nocturnal glowing clock faces (`emissive_glow`).
 *  4. Two real separable movable child submeshes (`market_clock_hands` & `market_south_gate_leaf`)
 *     and 100% preserved top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_planner_crossroad_market_town';

const VS = 0.0625; // 62.5mm grand civic limestone, bluestone, slate & bronze craft
const GRID_W = 244; // 15.25m canvas width
const GRID_H = 230; // 14.375m canvas height
const GRID_D = 244; // 15.25m canvas depth

// Symmetric occupied envelope: X in [6..236] -> cx = 121.5; Z in [6..236] -> cz = 121.5; minY = 0
const ENV_X0 = 6;
const ENV_X1 = 236;
const ENV_Z0 = 6;
const ENV_Z1 = 236;
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5; // 121.5
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 121.5

// Story elevations (voxel units, S = 1.6)
const GRADE = 0; // 0.00m plaza plinth base (bufMinY === 0)
const FLOOR1 = 6; // 0.375m crossroad plaza & 1F market hall deck
const FLOOR2 = 54; // 3.375m 2F wrap-around guild gallery deck (3.0m rise)
const EAVES = 118; // 7.375m hipped slate roof eave plate
const ROOF_TOP = 154; // 9.625m main hipped roof top deck
const CUPOLA_TOP = 218; // 13.625m gilded-bronze spire finial apex

// Main 2-story Guild Rotunda footprint
const HALL_X0 = 38;
const HALL_X1 = 204;
const HALL_Z0 = 38;
const HALL_Z1 = 204;
const MID = 121;

// SW Plaza Stone Fountain Basin (dry-carved, zero baked water voxels)
const FNT_X0 = 10;
const FNT_X1 = 32;
const FNT_Z0 = 198;
const FNT_Z1 = 220;
const FNT_CX = 21;
const FNT_CZ = 209;

// Movable child submesh anchors (grid coordinates)
const CLOCK_NODE = 'market_clock_hands';
const CLOCK_GX = 121;
const CLOCK_GY = 163;
const CLOCK_GZ = 147;

const GATE_NODE = 'market_south_gate_leaf';
const GATE_GX = 144; // hinged on East jamb of South main portal (clear of passage)
const GATE_GY = FLOOR1 + 1;
const GATE_GZ = HALL_Z1 + 3;

function toLocalX(gx, cx = OCC_CX) {
  return +((gx - cx) * VS).toFixed(4);
}
function toLocalY(gy, minY = GRADE) {
  return +((gy - minY) * VS).toFixed(4);
}
function toLocalZ(gz, cz = OCC_CZ) {
  return +((gz - cz) * VS).toFixed(4);
}

const PAL = Object.freeze({
  marblePaver: 0xc2b9aa,
  cobbleRoad: 0x6f6c68,
  bluestone: 0x4b535e,
  coralLimestone: 0xc8a98a,
  paleAshlar: 0xd9cbb8,
  ochrePlaster: 0xd4b67c,
  sandstone: 0xc49f6c,
  darkOak: 0x473323,
  camphorWood: 0x7d5838,
  slateTile: 0x3b4858,
  slateDark: 0x2c3642,
  copperTile: 0x457c70,
  giltBronze: 0xdca73e,
  forgedIron: 0x2d3138,
  crimsonSilk: 0x992c2c,
  saffronSilk: 0xd6962a,
  emeraldSilk: 0x2c6e4f,
  royalBlueSilk: 0x2a4d7c,
  amberGlow: 0xffcf6e,
  windowWarm: 0xf4c26b,
});

export const facadePlan = Object.freeze({
  style: 'crossroad_market_town_guild_rotunda_complex',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  a: ENV_X0,
  b: ENV_X1,
  c: ENV_Z0,
  d: ENV_Z1,
  mid: FLOOR2,
  grade: GRADE,
  plate: EAVES,
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'grand_semicircular_south_carriage_portal',
        'hinged_iron_ceremonial_market_gate',
        'sw_market_plaza_stone_fountain',
        'octagonal_cupola_south_clock_face_with_hands',
        'crimson_and_saffron_guild_awnings',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'grand_semicircular_north_carriage_portal',
        'bluestone_corner_rusticated_piers',
        'two_story_merchant_gallery_windows',
        'royal_blue_and_emerald_guild_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'grand_semicircular_west_carriage_portal',
        'sw_plaza_fountain_and_corner_streetlamps',
        'two_story_arcade_windows_and_stringcourses',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'grand_semicircular_east_carriage_portal',
        'se_stair_bay_tall_merchant_windows',
        'gilded_bronze_belt_courses_and_banners',
      ]),
    }),
  }),
});

// Strict WaterLayout v2 schema (version: 2, pools, flows; zero extra fields)


export const spec = Object.freeze({
  id: entryId,
  name: '十字通衢商贸集镇规划模板',
  nameEn: 'Crossroad Market Town Layout Planner',
  category: 'building',
  buildingRole: 'settlement_planner_market_town_tier3',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  span: Object.freeze([ENV_X1 - ENV_X0 + 1, CUPOLA_TOP + 2, ENV_Z1 - ENV_Z0 + 1]),
  plan: Object.freeze([ENV_X0, ENV_X1, ENV_Z0, ENV_Z1]),
  grade: GRADE,
  plate: EAVES,
  minY: 0,
  doorClearWidthM: 2.8125,
  doorClearHeightM: 3.0,
  palette: PAL,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  levels: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(3),
    +((EAVES - FLOOR2) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    x: toLocalX(MID),
    y: toLocalY(FLOOR1),
    z: toLocalZ(HALL_Z1),
    widthMeters: 2.8125,
    heightMeters: 3.0,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_market_portal',
      facing: '+z',
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR1), toLocalZ(HALL_Z1)]),
      widthMeters: 2.8125,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'north_market_portal',
      facing: '-z',
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR1), toLocalZ(HALL_Z0)]),
      widthMeters: 2.8125,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'west_market_portal',
      facing: '-x',
      position: Object.freeze([toLocalX(HALL_X0), toLocalY(FLOOR1), toLocalZ(MID)]),
      widthMeters: 2.8125,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'east_market_portal',
      facing: '+x',
      position: Object.freeze([toLocalX(HALL_X1), toLocalY(FLOOR1), toLocalZ(MID)]),
      widthMeters: 2.8125,
      heightMeters: 3.0,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'se_guild_gallery_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1),
      toY: toLocalY(FLOOR2),
      stepCount: 24,
      widthMeters: 1.1875,
      start: Object.freeze([toLocalX(144), toLocalY(FLOOR1), toLocalZ(186)]),
      end: Object.freeze([toLocalX(186), toLocalY(FLOOR2), toLocalZ(139)]),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'crossroad_market_rotunda_floor1',
      name: '十字通衢商贸大厅与沙盘区',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 6),
        maxX: toLocalX(HALL_X1 - 6),
        minZ: toLocalZ(HALL_Z0 + 6),
        maxZ: toLocalZ(HALL_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'crossroad_guild_gallery_floor2',
      name: '二层商会环廊与规划文书厅',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 6),
        maxX: toLocalX(HALL_X1 - 6),
        minZ: toLocalZ(HALL_Z0 + 6),
        maxZ: toLocalZ(HALL_Z1 - 6),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CLOCK_NODE,
    mode: 'clock', periodHours: 12,
    axis: Object.freeze([0, 0, 1]),
    speed: 0.15,
    pivot: Object.freeze([toLocalX(CLOCK_GX), toLocalY(CLOCK_GY + 5), toLocalZ(CLOCK_GZ)]),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.2,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'settlement_planner_complex',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_market_portal',
      label: '南向十字大道主拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 16) }) }),
    }),
    Object.freeze({
      id: 'sock_central_sand_table',
      label: '十字通衢集镇规划沙盘台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 16), z: toLocalZ(MID + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 26) }) }),
    }),
    Object.freeze({
      id: 'sock_nw_guild_stall',
      label: '西北角商会绸缎货摊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(83), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(70), y: toLocalY(FLOOR1 + 14), z: toLocalZ(70) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: toLocalY(FLOOR1), z: toLocalZ(83) }) }),
    }),
    Object.freeze({
      id: 'sock_guild_charter_desk',
      label: '二层商贸宪章与税契书案',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: toLocalY(FLOOR2), z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: toLocalY(FLOOR2 + 13), z: toLocalZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: toLocalY(FLOOR2), z: toLocalZ(80) }) }),
    }),
    Object.freeze({
      id: 'sock_sw_plaza_fountain',
      label: '西南广场石砌喷泉池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FNT_CX + 16), y: toLocalY(FLOOR1), z: toLocalZ(FNT_CZ) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FNT_X1), y: toLocalY(10), z: toLocalZ(FNT_CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FNT_CX + 19), y: toLocalY(FLOOR1), z: toLocalZ(FNT_CZ) }) }),
    }),
    Object.freeze({
      id: 'sock_cupola_clock_control',
      label: '八角钟楼报时指针机构',
      part: CLOCK_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(182) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 19), z: toLocalZ(189) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(179) }) }),
    }),
    Object.freeze({
      id: 'sock_south_gate_control',
      label: '南门锻铁仪仗闸门',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 16), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 10), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 13) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_market_portal',
      kind: 'door',
      socket: 'sock_south_market_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 22), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'clue_crossroad_sand_table',
      kind: 'clue',
      socket: 'sock_central_sand_table',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 19), toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'counter_nw_guild_stall',
      kind: 'counter',
      socket: 'sock_nw_guild_stall',
      at: Object.freeze([toLocalX(70), toLocalY(FLOOR1 + 16), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'text_guild_charter_desk',
      kind: 'text',
      socket: 'sock_guild_charter_desk',
      at: Object.freeze([toLocalX(61), toLocalY(FLOOR2 + 14), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'water_sw_plaza_fountain',
      kind: 'water',
      socket: 'sock_sw_plaza_fountain',
      at: Object.freeze([toLocalX(FNT_CX), toLocalY(10), toLocalZ(FNT_CZ)]),
    }),
    Object.freeze({
      id: 'control_cupola_clock',
      kind: 'control',
      node: CLOCK_NODE,
      socket: 'sock_cupola_clock_control',
      at: Object.freeze([toLocalX(CLOCK_GX), toLocalY(CLOCK_GY + 5), toLocalZ(CLOCK_GZ)]),
    }),
    Object.freeze({
      id: 'control_south_gate_leaf',
      kind: 'control',
      node: GATE_NODE,
      socket: 'sock_south_gate_control',
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY + 16), toLocalZ(GATE_GZ)]),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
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

function carveMerchantWindowZ(g, cx, y0, y1, zWall, outDir, paleStone, darkOak, ironMat, paneRecords) {
  const halfW = 8;
  g.clearBox(cx - halfW, y0, zWall - 3, cx + halfW, y1, zWall + 3);
  g.box(cx - halfW - 2, y0 - 3, zWall - 2, cx + halfW + 2, y0 - 1, zWall + outDir * 3, paleStone, 'ashlar');
  g.box(cx - halfW - 3, y1 + 1, zWall - 2, cx + halfW + 3, y1 + 3, zWall + outDir * 3, paleStone, 'ashlar');
  g.box(cx - halfW - 2, y0, zWall, cx - halfW - 1, y1, zWall + outDir * 2, darkOak, 'timber');
  g.box(cx + halfW + 1, y0, zWall, cx + halfW + 2, y1, zWall + outDir * 2, darkOak, 'timber');
  g.box(cx, y0, zWall, cx, y1, zWall, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(cx - halfW, midY, zWall, cx + halfW, midY, zWall, ironMat, 'metal');
  paneRecords.push({
    x: cx + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: zWall + 0.5,
    w: +((halfW * 2 + 1) * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: outDir > 0 ? 0 : +Math.PI.toFixed(5),
    tint: PAL.windowWarm,
  });
}

function carveMerchantWindowX(g, xWall, y0, y1, cz, outDir, paleStone, darkOak, ironMat, paneRecords) {
  const halfW = 8;
  g.clearBox(xWall - 3, y0, cz - halfW, xWall + 3, y1, cz + halfW);
  g.box(xWall - 2, y0 - 3, cz - halfW - 2, xWall + outDir * 3, y0 - 1, cz + halfW + 2, paleStone, 'ashlar');
  g.box(xWall - 2, y1 + 1, cz - halfW - 3, xWall + outDir * 3, y1 + 3, cz + halfW + 3, paleStone, 'ashlar');
  g.box(xWall, y0, cz - halfW - 2, xWall + outDir * 2, y1, cz - halfW - 1, darkOak, 'timber');
  g.box(xWall, y0, cz + halfW + 1, xWall + outDir * 2, y1, cz + halfW + 2, darkOak, 'timber');
  g.box(xWall, y0, cz, xWall, y1, cz, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(xWall, midY, cz - halfW, xWall, midY, cz + halfW, ironMat, 'metal');
  paneRecords.push({
    x: xWall + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: cz + 0.5,
    w: +((halfW * 2 + 1) * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: outDir > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5),
    tint: PAL.windowWarm,
  });
}

function buildPlazaLamp(g, lx, lz, bluestone, ironMat, giltBronze) {
  g.box(lx - 3, FLOOR1 + 1, lz - 3, lx + 3, FLOOR1 + 8, lz + 3, bluestone, 'ashlar');
  g.box(lx, FLOOR1 + 9, lz, lx + 1, FLOOR1 + 45, lz + 1, ironMat, 'metal');
  g.box(lx - 2, FLOOR1 + 43, lz - 2, lx + 2, FLOOR1 + 44, lz + 2, giltBronze, 'metal');
  g.box(lx - 1, FLOOR1 + 45, lz - 1, lx + 2, FLOOR1 + 48, lz + 2, PAL.amberGlow, 'emissive_glow');
  g.box(lx - 3, FLOOR1 + 49, lz - 3, lx + 3, FLOOR1 + 51, lz + 3, ironMat, 'metal');
}

function buildClockHandsSubGrid(giltBronze, ironMat) {
  // Local sub-grid (11 x 11 x 3), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(11, 11, 3, { voxelSizeMeters: VS });
  sg.box(5, 5, 0, 5, 10, 1, giltBronze, CLOCK_NODE);
  sg.box(5, 5, 0, 9, 5, 1, giltBronze, CLOCK_NODE);
  sg.box(4, 4, 1, 6, 6, 2, ironMat, CLOCK_NODE);
  return sg;
}

function buildGateLeafSubGrid(ironMat, giltBronze) {
  // Local sub-grid (4 x 38 x 13), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(4, 38, 13, { voxelSizeMeters: VS });
  sg.box(1, 0, 0, 2, 37, 1, ironMat, GATE_NODE);
  sg.box(1, 0, 11, 2, 37, 12, ironMat, GATE_NODE);
  sg.box(1, 2, 0, 2, 3, 12, ironMat, GATE_NODE);
  sg.box(1, 18, 0, 2, 19, 12, giltBronze, GATE_NODE);
  sg.box(1, 34, 0, 2, 35, 12, ironMat, GATE_NODE);
  sg.box(1, 3, 5, 2, 35, 7, ironMat, GATE_NODE);
  sg.box(1, 36, 3, 2, 37, 9, giltBronze, GATE_NODE);
  return sg;
}

function buildVoxelGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const marbleBase = paint('ashlar', PAL.marblePaver);
  const marbleWarm = paint('ashlar', 0xcfc2ae);
  const marblePaver = (x, y, z) => (((x >> 4) + (z >> 4)) & 1) === 0 ? marbleBase(x, y, z) : marbleWarm(x, y, z);
  const cobbleRoad = paint('ashlar', PAL.cobbleRoad);
  const bluestone = paint('ashlar', PAL.bluestone);
  const coralLimestone = paint('ashlar', PAL.coralLimestone);
  const paleAshlar = paint('ashlar', PAL.paleAshlar);
  const ochrePlaster = paint('plaster', PAL.ochrePlaster);
  const sandstone = paint('ashlar', PAL.sandstone);
  const darkOak = paint('timber', PAL.darkOak);
  const camphorWood = paint('timber', PAL.camphorWood);
  const slateBase = paint('tile', PAL.slateTile);
  const slateWeathered = paint('tile', 0x48586b);
  const slateTile = (x, y, z) => (((x >> 3) + (z >> 3)) % 3 === 0 ? slateWeathered(x, y, z) : slateBase(x, y, z));
  const slateDark = paint('tile', PAL.slateDark);
  const copperBase = paint('metal', PAL.copperTile);
  const copperPatina = paint('metal', 0x528f82);
  const copperTile = (x, y, z) => (((x >> 2) + (y >> 2)) % 3 === 0 ? copperPatina(x, y, z) : copperBase(x, y, z));
  const giltBronze = paint('metal', PAL.giltBronze);
  const ironMat = paint('metal', PAL.forgedIron);
  const crimsonSilk = paint('silk', PAL.crimsonSilk);
  const saffronSilk = paint('silk', PAL.saffronSilk);
  const emeraldSilk = paint('silk', PAL.emeraldSilk);

  // =========================================================================
  // 1. GROUNDED CROSSROAD PLAZA PLINTH, CARDINAL AVENUES & SW FOUNTAIN
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, marblePaver, 'ashlar');
  // Outer bevelled bluestone plaza curb
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z0 + 3, bluestone, 'ashlar');
  g.box(ENV_X0, GRADE, ENV_Z1 - 3, ENV_X1, FLOOR1, ENV_Z1, bluestone, 'ashlar');
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X0 + 3, FLOOR1, ENV_Z1, bluestone, 'ashlar');
  g.box(ENV_X1 - 3, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, bluestone, 'ashlar');
  // Orthogonal cobble crossroad avenues intersecting at center
  g.box(MID - 22, FLOOR1, ENV_Z0 + 4, MID + 22, FLOOR1, ENV_Z1 - 4, cobbleRoad, 'ashlar');
  g.box(ENV_X0 + 4, FLOOR1, MID - 22, ENV_X1 - 4, FLOOR1, MID + 22, cobbleRoad, 'ashlar');

  // SW Market Plaza Dry-Carved Stone Fountain Basin (paired with waterLayout v2)
  g.box(FNT_X0, GRADE + 1, FNT_Z0, FNT_X1, GRADE + 13, FNT_Z1, paleAshlar, 'ashlar');
  g.clearBox(FNT_X0 + 3, GRADE + 3, FNT_Z0 + 3, FNT_X1 - 3, GRADE + 14, FNT_Z1 - 3);
  g.box(FNT_X0 + 3, GRADE + 2, FNT_Z0 + 3, FNT_X1 - 3, GRADE + 2, FNT_Z1 - 3, bluestone, 'ashlar');
  // Central bronze-capped stone fountain spout column
  g.box(FNT_CX - 2, GRADE + 3, FNT_CZ - 2, FNT_CX + 2, GRADE + 21, FNT_CZ + 2, paleAshlar, 'ashlar');
  g.box(FNT_CX - 2, GRADE + 21, FNT_CZ - 2, FNT_CX + 3, GRADE + 23, FNT_CZ + 2, giltBronze, 'metal');

  // Four corner plaza streetlamps
  for (const [lx, lz] of [[19, 19], [222, 19], [222, 222], [19, 182]]) {
    buildPlazaLamp(g, lx, lz, bluestone, ironMat, giltBronze);
  }

  // =========================================================================
  // 2. TWO-STORY FOUR-WAY ARCHED CROSSROAD MARKET GUILD ROTUNDA
  // =========================================================================
  // 1F Coral-Limestone Masonry Shell (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + 5, coralLimestone, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - 5, HALL_X1, FLOOR2 - 1, HALL_Z1, coralLimestone, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 5, FLOOR2 - 1, HALL_Z1, coralLimestone, 'ashlar');
  g.box(HALL_X1 - 5, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, coralLimestone, 'ashlar');

  // 2F Ochre-Plaster & Half-Timbered Guild Gallery Shell (y = FLOOR2..EAVES)
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 5, ochrePlaster, 'plaster');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - 5, HALL_X1, EAVES, HALL_Z1, ochrePlaster, 'plaster');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + 5, EAVES, HALL_Z1, ochrePlaster, 'plaster');
  g.box(HALL_X1 - 5, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, ochrePlaster, 'plaster');

  // Rusticated Bluestone Corner Bastion Piers + Gilded-Bronze Horizontal Stringcourses
  for (const [px, pz] of [
    [HALL_X0 - 5, HALL_Z0 - 5],
    [HALL_X1 - 5, HALL_Z0 - 5],
    [HALL_X0 - 5, HALL_Z1 - 5],
    [HALL_X1 - 5, HALL_Z1 - 5],
  ]) {
    g.box(px, FLOOR1 + 1, pz, px + 10, EAVES + 1, pz + 10, bluestone, 'ashlar');
    g.box(px - 1, FLOOR2 - 2, pz - 1, px + 11, FLOOR2, pz + 11, paleAshlar, 'ashlar');
    g.box(px - 1, EAVES - 3, pz - 1, px + 11, EAVES, pz + 11, paleAshlar, 'ashlar');
  }
  for (const [by, matFn, matKind] of [
    [FLOOR2 - 2, paleAshlar, 'ashlar'],
    [FLOOR2 + 1, giltBronze, 'metal'],
    [EAVES - 3, darkOak, 'timber'],
    [EAVES, paleAshlar, 'ashlar'],
  ]) {
    g.box(HALL_X0 - 2, by, HALL_Z0 - 2, HALL_X1 + 2, by + 1, HALL_Z0 + 1, matFn, matKind);
    g.box(HALL_X0 - 2, by, HALL_Z1 - 1, HALL_X1 + 2, by + 1, HALL_Z1 + 2, matFn, matKind);
    g.box(HALL_X0 - 2, by, HALL_Z0 - 2, HALL_X0 + 1, by + 1, HALL_Z1 + 2, matFn, matKind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 2, HALL_X1 + 2, by + 1, HALL_Z1 + 2, matFn, matKind);
  }

  // ArchitecturalRelief stepped pilasters & portal arch rings on all 4 facades
  const southFrame = wallFrame(g, 'front', HALL_Z1);
  const northFrame = wallFrame(g, 'rear', HALL_Z0);
  const westFrame = wallFrame(g, 'left', HALL_X0);
  const eastFrame = wallFrame(g, 'right', HALL_X1);

  for (const frame of [southFrame, northFrame, westFrame, eastFrame]) {
    for (const u of [91, 151]) {
      steppedPier(frame, { center: u, base: FLOOR1 + 1, spring: EAVES - 3, half: 3, stone: paleAshlar, trim: bluestone });
    }
    archRing(frame, {
      center: MID,
      spring: FLOOR1 + 29,
      radius: 23,
      thickness: 4,
      depth: 3,
      stone: paleAshlar,
      joint: bluestone,
      key: giltBronze,
    });
  }

  // 2F Wrap-Around Guild Gallery Deck (y = FLOOR2 - 2..FLOOR2) with central atrium opening
  g.box(HALL_X0 + 6, FLOOR2 - 2, HALL_Z0 + 6, HALL_X1 - 6, FLOOR2, HALL_Z1 - 6, camphorWood, 'timber');
  g.clearBox(86, FLOOR2 - 2, 86, 156, EAVES - 2, 156);
  // 2F Atrium Stone & Timber Guard Balustrade
  g.box(85, FLOOR2 + 1, 85, 157, FLOOR2 + 13, 86, darkOak, 'timber');
  g.box(85, FLOOR2 + 1, 156, 157, FLOOR2 + 13, 157, darkOak, 'timber');
  g.box(85, FLOOR2 + 1, 85, 86, FLOOR2 + 13, 157, darkOak, 'timber');
  g.box(156, FLOOR2 + 1, 85, 157, FLOOR2 + 13, 157, darkOak, 'timber');
  g.box(85, FLOOR2 + 14, 85, 157, FLOOR2 + 15, 86, giltBronze, 'metal');
  g.box(85, FLOOR2 + 14, 156, 157, FLOOR2 + 15, 157, giltBronze, 'metal');
  g.box(85, FLOOR2 + 14, 85, 86, FLOOR2 + 15, 157, giltBronze, 'metal');
  g.box(156, FLOOR2 + 14, 85, 157, FLOOR2 + 15, 157, giltBronze, 'metal');

  // =========================================================================
  // 3. CONTINUOUS 24-STEP L-SHAPED SE OAK-AND-STONE STAIRCASE (1F -> 2F)
  // =========================================================================
  g.clearBox(144, FLOOR2 - 2, 178, 196, EAVES - 2, 196);
  g.clearBox(178, FLOOR2 - 2, 139, 196, EAVES - 2, 196);
  // Flight 1: 11 steps ascending West -> East (X=144..176, Z=178..196, rise=2v=0.125m, tread=3v)
  for (let i = 0; i < 11; i += 1) {
    const sx0 = 144 + i * 3;
    const sx1 = sx0 + 2;
    const sy = FLOOR1 + 2 * (i + 1); // 8..28
    g.box(sx0, FLOOR1 + 1, 178, sx1, sy - 1, 196, bluestone, 'ashlar');
    g.box(sx0, sy, 178, sx1, sy, 196, camphorWood, 'timber');
  }
  // SE Mid-Landing (X=177..196, Z=178..196, top y=28)
  g.box(177, FLOOR1 + 1, 178, 196, 27, 196, bluestone, 'ashlar');
  g.box(177, 28, 178, 196, 28, 196, camphorWood, 'timber');
  // Flight 2: 13 steps ascending South -> North (X=178..196, Z=177..139, y=30..54 = FLOOR2)
  for (let j = 0; j < 13; j += 1) {
    const sz1 = 177 - j * 3;
    const sz0 = sz1 - 2;
    const sy = 28 + 2 * (j + 1); // 30..54 (flush with FLOOR2)
    g.box(178, FLOOR1 + 1, sz0, 196, sy - 1, sz1, bluestone, 'ashlar');
    g.box(178, sy, sz0, 196, sy, sz1, camphorWood, 'timber');
  }
  // 2F stairwell guard balustrades seated cleanly on uncut FLOOR2 slab
  g.box(176, FLOOR2 + 1, 139, 177, FLOOR2 + 13, 177, darkOak, 'timber');
  g.box(176, FLOOR2 + 14, 139, 177, FLOOR2 + 15, 177, giltBronze, 'metal');
  g.box(144, FLOOR2 + 1, 176, 177, FLOOR2 + 13, 177, darkOak, 'timber');
  g.box(144, FLOOR2 + 14, 176, 177, FLOOR2 + 15, 177, giltBronze, 'metal');

  // =========================================================================
  // 4. CENTRAL SAND-TABLE MAP, CORNER GUILD STALLS & 2F CHARTER DESK
  // =========================================================================
  g.box(106, FLOOR1 + 1, 106, 136, FLOOR1 + 14, 136, darkOak, 'timber');
  g.box(104, FLOOR1 + 15, 104, 138, FLOOR1 + 17, 138, sandstone, 'ashlar');
  g.box(118, FLOOR1 + 18, 107, 124, FLOOR1 + 19, 135, paleAshlar, 'ashlar');
  g.box(107, FLOOR1 + 18, 118, 135, FLOOR1 + 19, 124, paleAshlar, 'ashlar');
  g.box(118, FLOOR1 + 19, 118, 124, FLOOR1 + 25, 124, giltBronze, 'metal');

  for (const [sx, sz, silkMat] of [
    [51, 51, crimsonSilk],
    [166, 51, saffronSilk],
    [51, 166, emeraldSilk],
  ]) {
    g.box(sx, FLOOR1 + 1, sz, sx + 22, FLOOR1 + 14, sz + 19, camphorWood, 'timber');
    g.box(sx + 2, FLOOR1 + 15, sz + 2, sx + 20, FLOOR1 + 17, sz + 17, silkMat, 'silk');
  }

  // 2F Guild Charter & Tax Ledger Desk (NW 2F gallery)
  g.box(51, FLOOR2 + 1, 51, 74, FLOOR2 + 13, 67, darkOak, 'timber');
  g.box(54, FLOOR2 + 14, 54, 71, FLOOR2 + 15, 64, paleAshlar, 'ashlar');

  // =========================================================================
  // 5. FOUR-FACADE MERCHANT ARCADE & GALLERY WINDOWS (ALL CLEANLY CUT THROUGH)
  // =========================================================================
  for (const wx of [70, 171]) {
    carveMerchantWindowZ(g, wx, FLOOR1 + 16, FLOOR1 + 38, HALL_Z1 - 2, 1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowZ(g, wx, FLOOR2 + 16, FLOOR2 + 38, HALL_Z1 - 2, 1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowZ(g, wx, FLOOR1 + 16, FLOOR1 + 38, HALL_Z0 + 2, -1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowZ(g, wx, FLOOR2 + 16, FLOOR2 + 38, HALL_Z0 + 2, -1, paleAshlar, darkOak, ironMat, paneRecords);
  }
  for (const wz of [70, 171]) {
    carveMerchantWindowX(g, HALL_X0 + 2, FLOOR1 + 16, FLOOR1 + 38, wz, -1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowX(g, HALL_X0 + 2, FLOOR2 + 16, FLOOR2 + 38, wz, -1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowX(g, HALL_X1 - 2, FLOOR1 + 16, FLOOR1 + 38, wz, 1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowX(g, HALL_X1 - 2, FLOOR2 + 16, FLOOR2 + 38, wz, 1, paleAshlar, darkOak, ironMat, paneRecords);
  }
  // 2F Central Cardinal Gallery Windows above the 4 Archways
  carveMerchantWindowZ(g, MID, FLOOR2 + 16, FLOOR2 + 38, HALL_Z1 - 2, 1, paleAshlar, darkOak, ironMat, paneRecords);
  carveMerchantWindowZ(g, MID, FLOOR2 + 16, FLOOR2 + 38, HALL_Z0 + 2, -1, paleAshlar, darkOak, ironMat, paneRecords);
  carveMerchantWindowX(g, HALL_X0 + 2, FLOOR2 + 16, FLOOR2 + 38, MID, -1, paleAshlar, darkOak, ironMat, paneRecords);
  carveMerchantWindowX(g, HALL_X1 - 2, FLOOR2 + 16, FLOOR2 + 38, MID, 1, paleAshlar, darkOak, ironMat, paneRecords);

  // =========================================================================
  // 6. SOLID HIPPED BLUE-GREY SLATE ROOF & OCTAGONAL CLOCK-AND-BELL CUPOLA
  // =========================================================================
  // Solid hipped roof stepped every 2v in Y (clean crisp silhouette, optimal vertex count)
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 2) {
    const gy = EAVES + ry;
    const inset = Math.floor(ry * 1.6);
    const rx0 = HALL_X0 - 6 + inset;
    const rx1 = HALL_X1 + 6 - inset;
    const rz0 = HALL_Z0 - 6 + inset;
    const rz1 = HALL_Z1 + 6 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = (ry % 6 === 0) ? slateDark : slateTile;
    g.box(rx0, gy, rz0, rx1, Math.min(ROOF_TOP, gy + 1), rz1, rMat, 'tile');
  }
  // Projecting oak eave rafters under the hipped roof overhang
  for (let u = HALL_X0 - 2; u <= HALL_X1 + 2; u += 12) {
    g.box(u, EAVES - 2, HALL_Z1 + 1, u + 2, EAVES - 1, HALL_Z1 + 5, darkOak, 'timber');
    g.box(u, EAVES - 2, HALL_Z0 - 5, u + 2, EAVES - 1, HALL_Z0 - 1, darkOak, 'timber');
    g.box(HALL_X0 - 5, EAVES - 2, u, HALL_X0 - 1, EAVES - 1, u + 2, darkOak, 'timber');
    g.box(HALL_X1 + 1, EAVES - 2, u, HALL_X1 + 5, EAVES - 1, u + 2, darkOak, 'timber');
  }
  // Verdigris-copper roof crown cornice supporting the central clock cupola
  g.box(93, ROOF_TOP, 93, 149, ROOF_TOP + 3, 149, copperTile, 'metal');

  // Central Ochre-Plaster Clock Cupola Drum (y = 157..186)
  g.box(98, ROOF_TOP + 4, 98, 144, 186, 144, ochrePlaster, 'plaster');
  for (const [cx, cz] of [[98, 98], [141, 98], [98, 141], [141, 141]]) {
    g.box(cx, ROOF_TOP + 4, cz, cx + 3, 186, cz + 3, paleAshlar, 'ashlar');
  }
  g.box(96, 184, 96, 146, 187, 146, giltBronze, 'metal');

  // Four Cardinal Glowing Nocturnal Clock Faces
  g.box(MID - 5, 163, 144, MID + 4, 172, 145, PAL.amberGlow, 'emissive_glow');
  g.box(MID - 5, 163, 97, MID + 4, 172, 98, PAL.amberGlow, 'emissive_glow');
  g.box(144, 163, MID - 5, 145, 172, MID + 4, PAL.amberGlow, 'emissive_glow');
  g.box(97, 163, MID - 5, 98, 172, MID + 4, PAL.amberGlow, 'emissive_glow');

  // Tapered Verdigris-Copper Cupola Spire & Gilded-Bronze Finial (y = 188..CUPOLA_TOP)
  for (let sy = 0; sy <= 22; sy += 2) {
    const gy = 188 + sy;
    const r = Math.max(3, Math.round(23 - sy * 0.92));
    g.box(MID - r, gy, MID - r, MID + r - 1, Math.min(211, gy + 1), MID + r - 1, copperTile, 'metal');
  }
  g.box(MID - 1, 212, MID - 1, MID + 1, CUPOLA_TOP, MID + 1, giltBronze, 'metal');

  // =========================================================================
  // 7. FOUR GRAND SEMICIRCULAR CARDINAL CARRIAGE PORTALS (UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  for (let u = MID - 22; u <= MID + 22; u += 1) {
    const du = Math.abs(u - MID);
    const archH = 35 + Math.round(Math.sqrt(Math.max(0, 484 - du * du)) * 0.58);
    const topY = FLOOR1 + archH;
    // South (+Z) & North (-Z)
    g.clearBox(u, FLOOR1 + 1, HALL_Z1 - 6, u, topY, HALL_Z1 + 6);
    g.clearBox(u, FLOOR1 + 1, HALL_Z0 - 6, u, topY, HALL_Z0 + 6);
    // West (-X) & East (+X)
    g.clearBox(HALL_X0 - 6, FLOOR1 + 1, u, HALL_X0 + 6, topY, u);
    g.clearBox(HALL_X1 - 6, FLOOR1 + 1, u, HALL_X1 + 6, topY, u);
  }
  // Gilded-bronze portal keystones on all 4 cardinal arches
  g.box(MID - 2, FLOOR1 + 49, HALL_Z1, MID + 2, FLOOR1 + 53, HALL_Z1 + 4, giltBronze, 'metal');
  g.box(MID - 2, FLOOR1 + 49, HALL_Z0 - 4, MID + 2, FLOOR1 + 53, HALL_Z0, giltBronze, 'metal');
  g.box(HALL_X0 - 4, FLOOR1 + 49, MID - 2, HALL_X0, FLOOR1 + 53, MID + 2, giltBronze, 'metal');
  g.box(HALL_X1, FLOOR1 + 49, MID - 2, HALL_X1 + 4, FLOOR1 + 53, MID + 2, giltBronze, 'metal');

  return g;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, { lodLevel });
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: {
      kineticNode: nodeName,
      pivotLocal,
      bounds: subHandle.bounds,
    },
  };
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const c of this.children ?? []) {
          if (c?.name === targetName) return c;
          if (typeof c?.getObjectByName === 'function') {
            const hit = c.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sw_market_plaza_fountain_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 706,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sw_market_plaza_fountain_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -6.25,
          y: 0.8125,
          z: 5.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.425,
      }),
      Object.freeze({
        id: "sw_market_plaza_fountain_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -6.25,
          y: 0.9625,
          z: 5.1188,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sw_market_plaza_fountain_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -6.25,
      y: 1.0625,
      z: 5.5,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const paneRecords = [];
  const g = buildVoxelGrid(paneRecords);

  const giltBronze = paint('metal', PAL.giltBronze);
  const ironMat = paint('metal', PAL.forgedIron);
  const clockGrid = buildClockHandsSubGrid(giltBronze, ironMat);
  const gateGrid = buildGateLeafSubGrid(ironMat, giltBronze);

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(clockGrid, CLOCK_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => toLocalX(gx, occ.cx);
  const ly = (gy) => toLocalY(gy, occ.minY);
  const lz = (gz) => toLocalZ(gz, occ.cz);

  const glassPanes = Object.freeze(
    paneRecords.map((p) => Object.freeze({
      position: Object.freeze([lx(p.x), ly(p.y), lz(p.z)]),
      size: Object.freeze([p.w, p.h]),
      rotation: Object.freeze([0, p.rotY, 0]),
      tint: p.tint,
      opacity: 0.42,
    })),
  );

  // Guild heraldic market banners & awnings across all 4 facades (pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([lx(93), ly(FLOOR2 - 3), lz(HALL_Z1 + 3.5)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonSilk,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(152), ly(FLOOR2 - 3), lz(HALL_Z1 + 3.5)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.saffronSilk,
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([lx(93), ly(FLOOR2 - 3), lz(HALL_Z0 - 3.5)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.royalBlueSilk,
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([lx(152), ly(FLOOR2 - 3), lz(HALL_Z0 - 3.5)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.emeraldSilk,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X0 - 3.5), ly(FLOOR2 - 3), lz(93)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.emeraldSilk,
      amplitude: 0.09,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X0 - 3.5), ly(FLOOR2 - 3), lz(152)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.crimsonSilk,
      amplitude: 0.09,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X1 + 3.5), ly(FLOOR2 - 3), lz(93)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.saffronSilk,
      amplitude: 0.09,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X1 + 3.5), ly(FLOOR2 - 3), lz(152)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.royalBlueSilk,
      amplitude: 0.09,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const clockWorldPos = [lx(CLOCK_GX), ly(CLOCK_GY), lz(CLOCK_GZ)];
  const clockPivot = [lx(CLOCK_GX), ly(CLOCK_GY + 5), lz(CLOCK_GZ)];
  attachKineticChild(handle, CLOCK_NODE, clockGrid, clockWorldPos, clockPivot, effectiveCtx.lodLevel);

  const gateWorldPos = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  const gatePivot = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  attachKineticChild(handle, GATE_NODE, gateGrid, gateWorldPos, gatePivot, effectiveCtx.lodLevel);

  return handle;
}

export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.5,13.75,14.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.962,0,-3.454],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.962,0,0],"yaw":0,"sizeM":[0.99,3.8667,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.962,3.6667,0],"yaw":0,"sizeM":[0.99,3.8667,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.454],"yaw":0,"sizeM":[3.27,3.8667,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.6667,-3.454],"yaw":0,"sizeM":[3.27,3.8667,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6667,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6667,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.962,"z":0,"hx":3.188,"hz":6.15,"floorY":0,"ceiling":3.4867},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":3.208,"z":-2.839,"hx":2.942,"hz":3.311,"floorY":0,"ceiling":3.4867},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":3.208,"z":3.331,"hx":2.942,"hz":2.819,"floorY":0,"ceiling":3.4867},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.962,"z":0,"hx":3.188,"hz":6.15,"floorY":3.6667,"ceiling":3.4867},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":3.208,"z":0,"hx":2.942,"hz":6.15,"floorY":3.6667,"ceiling":3.4867},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.962,"z":0,"hx":3.188,"hz":6.15,"floorY":7.3334,"ceiling":3.4867},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":3.208,"z":0,"hx":2.942,"hz":6.15,"floorY":7.3334,"ceiling":3.4867}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0492,0,-2.839],[1.4428,0,-2.839]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[3.208,0,-0.8524],[3.208,0,1.6396]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0492,3.6667,0],[1.4428,3.6667,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.0492,7.3334,0],[1.4428,7.3334,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.962,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[3.208,0,-2.839]},{"id":"target_f0_goods_vault","kind":"room","at":[3.208,0,3.331]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.962,3.6667,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[3.208,3.6667,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.962,7.3334,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[3.208,7.3334,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.6667,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.6667,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-3.454,"hx":6.15,"hz":2.696,"floorY":0,"ceiling":3.4867},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-3.331,"z":2.716,"hx":2.819,"hz":3.434,"floorY":0,"ceiling":3.4867},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.839,"z":2.716,"hx":3.311,"hz":3.434,"floorY":0,"ceiling":3.4867},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-3.454,"hx":6.15,"hz":2.696,"floorY":3.6667,"ceiling":3.4867},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":2.716,"hx":6.15,"hz":3.434,"floorY":3.6667,"ceiling":3.4867},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":0,"z":-3.454,"hx":6.15,"hz":2.696,"floorY":7.3334,"ceiling":3.4867},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":0,"z":2.716,"hx":6.15,"hz":3.434,"floorY":7.3334,"ceiling":3.4867}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-3.331,0,-1.8364],[-3.331,0,0.6556]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.6396,0,2.716],[0.8524,0,2.716]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,3.6667,-1.8364],[0,3.6667,0.6556]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[0,7.3334,-1.8364],[0,7.3334,0.6556]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-3.454]},{"id":"target_f0_ledger_counter","kind":"room","at":[-3.331,0,2.716]},{"id":"target_f0_goods_vault","kind":"room","at":[2.839,0,2.716]},{"id":"target_f1_merchant_office","kind":"room","at":[0,3.6667,-3.454]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,3.6667,2.716]},{"id":"target_f2_upper_store","kind":"room","at":[0,7.3334,-3.454]},{"id":"target_f2_clerk_quarters","kind":"room","at":[0,7.3334,2.716]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
