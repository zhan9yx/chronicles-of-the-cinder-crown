/**
 * @file src/content/packs/settlement_layouts/p4s2_crossroad_market_town.js
 * Phase 4 (Wave P4B02 Seat neon02) Complex Precinct Rework Module:
 * `c1_settle_planner_crossroad_market_town` - 十字通衢商贸集镇规划模板
 * (Crossroad Market Town Guild Rotunda & Exchange Complex).
 *
 * Architectural Complex Composition (VS = 0.10m, 14.4m x 13.8m x 14.4m):
 *  1. Grounded orthogonal crossroad stone plaza plinth (`bufMinY === 0`, `groundOffsetY === 0`)
 *     with four corner forged-iron streetlamps (`emissive_glow` cores) and a SW carved stone
 *     market plaza fountain paired with canonical 3D `waterLayout` v2 (`pools` + `flows`).
 *  2. Two-story Four-Way Arched Crossroad Market Guild Rotunda with coral-limestone walls,
 *     rusticated bluestone corner piers, four cardinal semicircular carriage portals
 *     (`+Z` primary, `-Z`, `+X`, `-X`, zero glass in passages), central relief crossroad
 *     town sand-table map, corner silk-canopied guild stalls, and a continuous 36-step
 *     walkable SE oak-and-stone staircase (`1F 0.4m -> 2F 4.0m`, `levels_disconnected = false`).
 *  3. Wrap-around 2F merchant gallery overlooking the central atrium, solid hipped blue-grey
 *     slate roof (zero slat gaps), and central octagonal ochre-plaster & verdigris-copper
 *     Clock-and-Bell Cupola Spire with four nocturnal glowing clock faces (`emissive_glow`).
 *  4. Two real separable movable child submeshes (local coordinates, zero double offset):
 *     - `market_clock_hands` (`mode: 'clock'`, `axis: [0, 0, 1]`) on South cupola clock face.
 *     - `market_south_gate_leaf` (`mode: 'actuator'`, `travel: 'rotate'`, `axis: [0, 1, 0]`)
 *       hinged cleanly at the East jamb of the South main portal.
 *  5. Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` and `readWaterLayout()` statically without calling `build()`.
 */

import { Vector3, Quaternion, Euler } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_planner_crossroad_market_town';

const VS = 0.10; // 100mm grand civic limestone, bluestone, slate & bronze craft
const GRID_W = 152; // 15.2m canvas width
const GRID_H = 144; // 14.4m canvas height
const GRID_D = 152; // 15.2m canvas depth

// Symmetric occupied envelope: X in [4..147] -> cx = 76.0; Z in [4..147] -> cz = 76.0; minY = 0
const ENV_X0 = 4;
const ENV_X1 = 147;
const ENV_Z0 = 4;
const ENV_Z1 = 147;
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5; // 76.0
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 76.0

// Even-aligned story elevations (voxel units)
const GRADE = 0; // 0.00m plaza plinth base (bufMinY === 0)
const FLOOR1 = 4; // 0.40m crossroad plaza & 1F market hall deck
const FLOOR2 = 34; // 3.40m 2F wrap-around guild gallery deck (3.0m rise, 2.8m headroom)
const EAVES = 74; // 7.40m hipped slate roof eave plate (3.4m 2F height, 3.2m headroom)
const ROOF_TOP = 96; // 9.60m main hipped roof top deck
const CUPOLA_TOP = 136; // 13.60m gilded-bronze spire finial apex

// Main 2-story Guild Rotunda footprint
const HALL_X0 = 24;
const HALL_X1 = 127;
const HALL_Z0 = 24;
const HALL_Z1 = 127;
const MID = 76;

// SW Plaza Stone Fountain Basin (dry-carved, zero baked water voxels)
const FNT_X0 = 6;
const FNT_X1 = 20;
const FNT_Z0 = 124;
const FNT_Z1 = 138;
const FNT_CX = 13;
const FNT_CZ = 131;

// Movable child submesh anchors (grid coordinates)
const CLOCK_NODE = 'market_clock_hands';
const CLOCK_GX = 76;
const CLOCK_GY = 102; // bottom of 7-voxel tall hands centered on y = 105 clock face
const CLOCK_GZ = 92;

const GATE_NODE = 'market_south_gate_leaf';
const GATE_GX = 90; // hinged on East jamb of South main portal (clear of passage)
const GATE_GY = FLOOR1 + 1;
const GATE_GZ = HALL_Z1 + 2;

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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'sw_market_plaza_fountain_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(FNT_X0 + 2), toLocalZ(FNT_Z0 + 2)]),
        Object.freeze([toLocalX(FNT_X1 - 1), toLocalZ(FNT_Z0 + 2)]),
        Object.freeze([toLocalX(FNT_X1 - 1), toLocalZ(FNT_Z1 - 1)]),
        Object.freeze([toLocalX(FNT_X0 + 2), toLocalZ(FNT_Z1 - 1)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(5.8),
      rimY: toLocalY(8),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'sw_fountain_spout_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(FNT_CX + 0.5), toLocalY(13), toLocalZ(FNT_CZ + 0.5)]),
      receiver: 'sw_market_plaza_fountain_basin',
      landingXZ: Object.freeze([toLocalX(FNT_CX + 2), toLocalZ(FNT_CZ + 0.5)]),
      widthM: 0.22,
    }),
  ]),
});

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
  doorClearWidthM: 2.8,
  doorClearHeightM: 3.0,
  waterLayout,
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
    widthMeters: 2.8,
    heightMeters: 3.0,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_market_portal',
      facing: '+z',
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR1), toLocalZ(HALL_Z1)]),
      widthMeters: 2.8,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'north_market_portal',
      facing: '-z',
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR1), toLocalZ(HALL_Z0)]),
      widthMeters: 2.8,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'west_market_portal',
      facing: '-x',
      position: Object.freeze([toLocalX(HALL_X0), toLocalY(FLOOR1), toLocalZ(MID)]),
      widthMeters: 2.8,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'east_market_portal',
      facing: '+x',
      position: Object.freeze([toLocalX(HALL_X1), toLocalY(FLOOR1), toLocalZ(MID)]),
      widthMeters: 2.8,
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
      stepCount: 15,
      widthMeters: 1.2,
      start: Object.freeze([toLocalX(90), toLocalY(FLOOR1), toLocalZ(116)]),
      end: Object.freeze([toLocalX(116), toLocalY(FLOOR2), toLocalZ(87)]),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'crossroad_market_rotunda_floor1',
      name: '十字通衢商贸大厅与沙盘区',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'crossroad_guild_gallery_floor2',
      name: '二层商会环廊与规划文书厅',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CLOCK_NODE,
    mode: 'clock',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.15,
    pivot: Object.freeze([toLocalX(CLOCK_GX), toLocalY(CLOCK_GY + 3), toLocalZ(CLOCK_GZ)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'sock_central_sand_table',
      label: '十字通衢集镇规划沙盘台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 10), z: toLocalZ(MID + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(MID + 16) }) }),
    }),
    Object.freeze({
      id: 'sock_nw_guild_stall',
      label: '西北角商会绸缎货摊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(FLOOR1 + 9), z: toLocalZ(44) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(52) }) }),
    }),
    Object.freeze({
      id: 'sock_guild_charter_desk',
      label: '二层商贸宪章与税契书案',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR2), z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR2 + 8), z: toLocalZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: toLocalY(FLOOR2), z: toLocalZ(50) }) }),
    }),
    Object.freeze({
      id: 'sock_sw_plaza_fountain',
      label: '西南广场石砌喷泉池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FNT_CX + 10), y: toLocalY(FLOOR1), z: toLocalZ(FNT_CZ) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FNT_X1), y: toLocalY(6), z: toLocalZ(FNT_CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FNT_CX + 12), y: toLocalY(FLOOR1), z: toLocalZ(FNT_CZ) }) }),
    }),
    Object.freeze({
      id: 'sock_cupola_clock_control',
      label: '八角钟楼报时指针机构',
      part: CLOCK_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 12), z: toLocalZ(118) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(112) }) }),
    }),
    Object.freeze({
      id: 'sock_south_gate_control',
      label: '南门锻铁仪仗闸门',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 10), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 14), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'clue_crossroad_sand_table',
      kind: 'clue',
      socket: 'sock_central_sand_table',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 12), toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'counter_nw_guild_stall',
      kind: 'counter',
      socket: 'sock_nw_guild_stall',
      at: Object.freeze([toLocalX(44), toLocalY(FLOOR1 + 10), toLocalZ(44)]),
    }),
    Object.freeze({
      id: 'text_guild_charter_desk',
      kind: 'text',
      socket: 'sock_guild_charter_desk',
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR2 + 9), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'water_sw_plaza_fountain',
      kind: 'water',
      socket: 'sock_sw_plaza_fountain',
      at: Object.freeze([toLocalX(FNT_CX), toLocalY(6), toLocalZ(FNT_CZ)]),
    }),
    Object.freeze({
      id: 'control_cupola_clock',
      kind: 'control',
      node: CLOCK_NODE,
      socket: 'sock_cupola_clock_control',
      at: Object.freeze([toLocalX(CLOCK_GX), toLocalY(CLOCK_GY + 3), toLocalZ(CLOCK_GZ)]),
    }),
    Object.freeze({
      id: 'control_south_gate_leaf',
      kind: 'control',
      node: GATE_NODE,
      socket: 'sock_south_gate_control',
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY + 10), toLocalZ(GATE_GZ)]),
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
  const halfW = 5;
  g.clearBox(cx - halfW, y0, zWall - 2, cx + halfW, y1, zWall + 2);
  g.box(cx - halfW - 1, y0 - 2, zWall - 1, cx + halfW + 1, y0 - 1, zWall + outDir * 2, paleStone, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, zWall - 1, cx + halfW + 2, y1 + 2, zWall + outDir * 2, paleStone, 'ashlar');
  g.box(cx - halfW - 1, y0, zWall, cx - halfW - 1, y1, zWall + outDir, darkOak, 'timber');
  g.box(cx + halfW + 1, y0, zWall, cx + halfW + 1, y1, zWall + outDir, darkOak, 'timber');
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
  const halfW = 5;
  g.clearBox(xWall - 2, y0, cz - halfW, xWall + 2, y1, cz + halfW);
  g.box(xWall - 1, y0 - 2, cz - halfW - 1, xWall + outDir * 2, y0 - 1, cz + halfW + 1, paleStone, 'ashlar');
  g.box(xWall - 1, y1 + 1, cz - halfW - 2, xWall + outDir * 2, y1 + 2, cz + halfW + 2, paleStone, 'ashlar');
  g.box(xWall, y0, cz - halfW - 1, xWall + outDir, y1, cz - halfW - 1, darkOak, 'timber');
  g.box(xWall, y0, cz + halfW + 1, xWall + outDir, y1, cz + halfW + 1, darkOak, 'timber');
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
  g.box(lx - 2, FLOOR1 + 1, lz - 2, lx + 2, FLOOR1 + 5, lz + 2, bluestone, 'ashlar');
  g.box(lx, FLOOR1 + 6, lz, lx, FLOOR1 + 28, lz, ironMat, 'metal');
  g.box(lx - 1, FLOOR1 + 27, lz - 1, lx + 1, FLOOR1 + 27, lz + 1, giltBronze, 'metal');
  // Nocturnal streetlamp core strictly >= 2x2x2 using emissive_glow
  g.box(lx - 1, FLOOR1 + 28, lz - 1, lx + 1, FLOOR1 + 30, lz + 1, PAL.amberGlow, 'emissive_glow');
  g.box(lx - 2, FLOOR1 + 31, lz - 2, lx + 2, FLOOR1 + 32, lz + 2, ironMat, 'metal');
}

function buildClockHandsSubGrid(giltBronze, ironMat) {
  // Local sub-grid (7 x 7 x 2), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(7, 7, 2, { voxelSizeMeters: VS });
  // Center bronze boss + vertical minute hand + horizontal hour hand
  sg.box(3, 3, 0, 3, 6, 1, giltBronze, CLOCK_NODE);
  sg.box(3, 3, 0, 5, 3, 1, giltBronze, CLOCK_NODE);
  sg.box(3, 3, 1, 3, 3, 1, ironMat, CLOCK_NODE);
  return sg;
}

function buildGateLeafSubGrid(ironMat, giltBronze) {
  // Local sub-grid (3 x 24 x 8), bottom-centered at local (0, 0, 0)
  // Hinged open parallel to +Z jamb so it frames the South portal without blocking passage
  const sg = new VoxelCraftGrid(3, 24, 8, { voxelSizeMeters: VS });
  sg.box(1, 0, 0, 1, 23, 0, ironMat, GATE_NODE);
  sg.box(1, 0, 7, 1, 23, 7, ironMat, GATE_NODE);
  sg.box(1, 1, 0, 1, 2, 7, ironMat, GATE_NODE);
  sg.box(1, 11, 0, 1, 12, 7, giltBronze, GATE_NODE);
  sg.box(1, 21, 0, 1, 22, 7, ironMat, GATE_NODE);
  sg.box(1, 2, 3, 1, 22, 4, ironMat, GATE_NODE);
  sg.box(1, 23, 2, 1, 23, 5, giltBronze, GATE_NODE);
  return sg;
}

function buildVoxelGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const marblePaver = paint('ashlar', PAL.marblePaver);
  const cobbleRoad = paint('ashlar', PAL.cobbleRoad);
  const bluestone = paint('ashlar', PAL.bluestone);
  const coralLimestone = paint('ashlar', PAL.coralLimestone);
  const paleAshlar = paint('ashlar', PAL.paleAshlar);
  const ochrePlaster = paint('plaster', PAL.ochrePlaster);
  const sandstone = paint('ashlar', PAL.sandstone);
  const darkOak = paint('timber', PAL.darkOak);
  const camphorWood = paint('timber', PAL.camphorWood);
  const slateTile = paint('tile', PAL.slateTile);
  const slateDark = paint('tile', PAL.slateDark);
  const copperTile = paint('metal', PAL.copperTile);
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
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z0 + 2, bluestone, 'ashlar');
  g.box(ENV_X0, GRADE, ENV_Z1 - 2, ENV_X1, FLOOR1, ENV_Z1, bluestone, 'ashlar');
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X0 + 2, FLOOR1, ENV_Z1, bluestone, 'ashlar');
  g.box(ENV_X1 - 2, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, bluestone, 'ashlar');
  // Orthogonal cobble crossroad avenues intersecting at center
  g.box(MID - 14, FLOOR1, ENV_Z0 + 3, MID + 13, FLOOR1, ENV_Z1 - 3, cobbleRoad, 'ashlar');
  g.box(ENV_X0 + 3, FLOOR1, MID - 14, ENV_X1 - 3, FLOOR1, MID + 13, cobbleRoad, 'ashlar');

  // SW Market Plaza Dry-Carved Stone Fountain Basin (paired with waterLayout v2)
  g.box(FNT_X0, GRADE + 1, FNT_Z0, FNT_X1, GRADE + 8, FNT_Z1, paleAshlar, 'ashlar');
  g.clearBox(FNT_X0 + 2, GRADE + 2, FNT_Z0 + 2, FNT_X1 - 2, GRADE + 9, FNT_Z1 - 2);
  g.box(FNT_X0 + 2, GRADE + 1, FNT_Z0 + 2, FNT_X1 - 2, GRADE + 1, FNT_Z1 - 2, bluestone, 'ashlar');
  // Central bronze-capped stone fountain spout column
  g.box(FNT_CX - 1, GRADE + 2, FNT_CZ - 1, FNT_CX + 1, GRADE + 13, FNT_CZ + 1, paleAshlar, 'ashlar');
  g.box(FNT_CX - 1, GRADE + 13, FNT_CZ - 1, FNT_CX + 2, GRADE + 14, FNT_CZ + 1, giltBronze, 'metal');

  // Four corner plaza streetlamps (each with 3x3x3 emissive_glow lantern core)
  for (const [lx, lz] of [[12, 12], [139, 12], [139, 139], [12, 114]]) {
    buildPlazaLamp(g, lx, lz, bluestone, ironMat, giltBronze);
  }

  // =========================================================================
  // 2. TWO-STORY FOUR-WAY ARCHED CROSSROAD MARKET GUILD ROTUNDA
  // =========================================================================
  // 1F Coral-Limestone Masonry Shell (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + 3, coralLimestone, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - 3, HALL_X1, FLOOR2 - 1, HALL_Z1, coralLimestone, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 3, FLOOR2 - 1, HALL_Z1, coralLimestone, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, coralLimestone, 'ashlar');

  // 2F Ochre-Plaster & Half-Timbered Guild Gallery Shell (y = FLOOR2..EAVES)
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 3, ochrePlaster, 'plaster');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - 3, HALL_X1, EAVES, HALL_Z1, ochrePlaster, 'plaster');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + 3, EAVES, HALL_Z1, ochrePlaster, 'plaster');
  g.box(HALL_X1 - 3, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, ochrePlaster, 'plaster');

  // Rusticated Bluestone Corner Bastion Piers + Gilded-Bronze Horizontal Stringcourses
  for (const [px, pz] of [
    [HALL_X0 - 3, HALL_Z0 - 3],
    [HALL_X1 - 3, HALL_Z0 - 3],
    [HALL_X0 - 3, HALL_Z1 - 3],
    [HALL_X1 - 3, HALL_Z1 - 3],
  ]) {
    g.box(px, FLOOR1 + 1, pz, px + 6, EAVES + 1, pz + 6, bluestone, 'ashlar');
    g.box(px - 1, FLOOR2 - 1, pz - 1, px + 7, FLOOR2, pz + 7, paleAshlar, 'ashlar');
    g.box(px - 1, EAVES - 2, pz - 1, px + 7, EAVES, pz + 7, paleAshlar, 'ashlar');
  }
  for (const [by, matFn, matKind] of [
    [FLOOR2 - 1, paleAshlar, 'ashlar'],
    [FLOOR2 + 1, giltBronze, 'metal'],
    [EAVES - 2, darkOak, 'timber'],
    [EAVES, paleAshlar, 'ashlar'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by, HALL_Z0 + 1, matFn, matKind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by, HALL_Z1 + 1, matFn, matKind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by, HALL_Z1 + 1, matFn, matKind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by, HALL_Z1 + 1, matFn, matKind);
  }
  // Vertical exterior pilasters framing the 4 cardinal bays
  for (const u of [57, 94]) {
    g.box(u, FLOOR1 + 1, HALL_Z1, u + 2, EAVES, HALL_Z1 + 2, paleAshlar, 'ashlar');
    g.box(u, FLOOR1 + 1, HALL_Z0 - 2, u + 2, EAVES, HALL_Z0, paleAshlar, 'ashlar');
    g.box(HALL_X0 - 2, FLOOR1 + 1, u, HALL_X0, EAVES, u + 2, paleAshlar, 'ashlar');
    g.box(HALL_X1, FLOOR1 + 1, u, HALL_X1 + 2, EAVES, u + 2, paleAshlar, 'ashlar');
  }

  // 2F Wrap-Around Guild Gallery Deck (y = FLOOR2 - 1..FLOOR2) with central atrium opening
  g.box(HALL_X0 + 4, FLOOR2 - 1, HALL_Z0 + 4, HALL_X1 - 4, FLOOR2, HALL_Z1 - 4, camphorWood, 'timber');
  g.clearBox(54, FLOOR2 - 1, 54, 97, EAVES - 1, 97);
  // 2F Atrium Stone & Timber Guard Balustrade (z=53, z=98, x=53, x=98)
  g.box(53, FLOOR2 + 1, 53, 98, FLOOR2 + 8, 53, darkOak, 'timber');
  g.box(53, FLOOR2 + 1, 98, 98, FLOOR2 + 8, 98, darkOak, 'timber');
  g.box(53, FLOOR2 + 1, 53, 53, FLOOR2 + 8, 98, darkOak, 'timber');
  g.box(98, FLOOR2 + 1, 53, 98, FLOOR2 + 8, 98, darkOak, 'timber');
  g.box(53, FLOOR2 + 9, 53, 98, FLOOR2 + 9, 53, giltBronze, 'metal');
  g.box(53, FLOOR2 + 9, 98, 98, FLOOR2 + 9, 98, giltBronze, 'metal');
  g.box(53, FLOOR2 + 9, 53, 53, FLOOR2 + 9, 98, giltBronze, 'metal');
  g.box(98, FLOOR2 + 9, 53, 98, FLOOR2 + 9, 98, giltBronze, 'metal');

  // =========================================================================
  // 3. CONTINUOUS 15-STEP L-SHAPED SE OAK-AND-STONE STAIRCASE (1F -> 2F)
  // =========================================================================
  // Generous 2F stairwell cutout over Flight 1 (X=90..122, Z=111..122) & Flight 2 (X=111..122, Z=87..122)
  g.clearBox(90, FLOOR2 - 1, 111, 122, EAVES - 1, 122);
  g.clearBox(111, FLOOR2 - 1, 87, 122, EAVES - 1, 122);
  // Flight 1: 7 steps ascending West -> East (X=90..110, Z=111..122, rise=0.20m, tread=0.30m, width=1.20m)
  for (let i = 0; i < 7; i += 1) {
    const sx0 = 90 + i * 3;
    const sx1 = sx0 + 2;
    const sy = FLOOR1 + 2 * (i + 1); // 6..18
    g.box(sx0, FLOOR1 + 1, 111, sx1, sy - 1, 122, bluestone, 'ashlar');
    g.box(sx0, sy, 111, sx1, sy, 122, camphorWood, 'timber');
  }
  // SE Mid-Landing (X=111..122, Z=111..122, 1.2m x 1.2m, top y=18)
  g.box(111, FLOOR1 + 1, 111, 122, 17, 122, bluestone, 'ashlar');
  g.box(111, 18, 111, 122, 18, 122, camphorWood, 'timber');
  // Flight 2: 8 steps ascending South -> North (X=111..122, Z=110..87, y=20..34 = FLOOR2)
  for (let j = 0; j < 8; j += 1) {
    const sz1 = 110 - j * 3;
    const sz0 = sz1 - 2;
    const sy = 18 + 2 * (j + 1); // 20..34 (flush with FLOOR2)
    g.box(111, FLOOR1 + 1, sz0, 122, sy - 1, sz1, bluestone, 'ashlar');
    g.box(111, sy, sz0, 122, sy, sz1, camphorWood, 'timber');
  }
  // 2F stairwell guard balustrades seated cleanly on uncut FLOOR2 slab (X=110 & Z=110)
  g.box(110, FLOOR2 + 1, 87, 110, FLOOR2 + 8, 110, darkOak, 'timber');
  g.box(110, FLOOR2 + 9, 87, 110, FLOOR2 + 9, 110, giltBronze, 'metal');
  g.box(90, FLOOR2 + 1, 110, 110, FLOOR2 + 8, 110, darkOak, 'timber');
  g.box(90, FLOOR2 + 9, 110, 110, FLOOR2 + 9, 110, giltBronze, 'metal');

  // =========================================================================
  // 4. CENTRAL SAND-TABLE MAP, CORNER GUILD STALLS & 2F CHARTER DESK
  // =========================================================================
  // Central Crossroad Market Town Relief Sand-Table Map (X: 66..85, Z: 66..85)
  g.box(66, FLOOR1 + 1, 66, 85, FLOOR1 + 9, 85, darkOak, 'timber');
  g.box(65, FLOOR1 + 10, 65, 86, FLOOR1 + 11, 86, sandstone, 'ashlar');
  g.box(74, FLOOR1 + 12, 67, 77, FLOOR1 + 12, 84, paleAshlar, 'ashlar');
  g.box(67, FLOOR1 + 12, 74, 84, FLOOR1 + 12, 77, paleAshlar, 'ashlar');
  g.box(74, FLOOR1 + 12, 74, 77, FLOOR1 + 16, 77, giltBronze, 'metal');

  // Three Corner Silk-Canopied Merchant Guild Stalls (NW crimson, NE saffron, SW emerald)
  for (const [sx, sz, silkMat] of [
    [32, 32, crimsonSilk],
    [104, 32, saffronSilk],
    [32, 104, emeraldSilk],
  ]) {
    g.box(sx, FLOOR1 + 1, sz, sx + 14, FLOOR1 + 9, sz + 12, camphorWood, 'timber');
    g.box(sx + 1, FLOOR1 + 10, sz + 1, sx + 13, FLOOR1 + 11, sz + 11, silkMat, 'silk');
  }

  // 2F Guild Charter & Tax Ledger Desk (NW 2F gallery)
  g.box(32, FLOOR2 + 1, 32, 46, FLOOR2 + 8, 42, darkOak, 'timber');
  g.box(34, FLOOR2 + 9, 34, 44, FLOOR2 + 9, 40, paleAshlar, 'ashlar');

  // =========================================================================
  // 5. FOUR-FACADE MERCHANT ARCADE & GALLERY WINDOWS (ALL CLEANLY CUT THROUGH)
  // =========================================================================
  for (const wx of [44, 107]) {
    carveMerchantWindowZ(g, wx, FLOOR1 + 10, FLOOR1 + 24, HALL_Z1 - 1, 1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowZ(g, wx, FLOOR2 + 10, FLOOR2 + 24, HALL_Z1 - 1, 1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowZ(g, wx, FLOOR1 + 10, FLOOR1 + 24, HALL_Z0 + 1, -1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowZ(g, wx, FLOOR2 + 10, FLOOR2 + 24, HALL_Z0 + 1, -1, paleAshlar, darkOak, ironMat, paneRecords);
  }
  for (const wz of [44, 107]) {
    carveMerchantWindowX(g, HALL_X0 + 1, FLOOR1 + 10, FLOOR1 + 24, wz, -1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowX(g, HALL_X0 + 1, FLOOR2 + 10, FLOOR2 + 24, wz, -1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowX(g, HALL_X1 - 1, FLOOR1 + 10, FLOOR1 + 24, wz, 1, paleAshlar, darkOak, ironMat, paneRecords);
    carveMerchantWindowX(g, HALL_X1 - 1, FLOOR2 + 10, FLOOR2 + 24, wz, 1, paleAshlar, darkOak, ironMat, paneRecords);
  }
  // 2F Central Cardinal Gallery Windows above the 4 Archways
  carveMerchantWindowZ(g, MID, FLOOR2 + 10, FLOOR2 + 24, HALL_Z1 - 1, 1, paleAshlar, darkOak, ironMat, paneRecords);
  carveMerchantWindowZ(g, MID, FLOOR2 + 10, FLOOR2 + 24, HALL_Z0 + 1, -1, paleAshlar, darkOak, ironMat, paneRecords);
  carveMerchantWindowX(g, HALL_X0 + 1, FLOOR2 + 10, FLOOR2 + 24, MID, -1, paleAshlar, darkOak, ironMat, paneRecords);
  carveMerchantWindowX(g, HALL_X1 - 1, FLOOR2 + 10, FLOOR2 + 24, MID, 1, paleAshlar, darkOak, ironMat, paneRecords);

  // =========================================================================
  // 6. SOLID HIPPED BLUE-GREY SLATE ROOF & OCTAGONAL CLOCK-AND-BELL CUPOLA
  // =========================================================================
  // Solid full-slice hipped roof (y = EAVES..ROOF_TOP, 1:1.6 crisp overlap, zero slat gaps)
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const inset = Math.floor(ry * 1.6);
    const rx0 = HALL_X0 - 4 + inset;
    const rx1 = HALL_X1 + 4 - inset;
    const rz0 = HALL_Z0 - 4 + inset;
    const rz1 = HALL_Z1 + 4 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 3 === 0 ? slateDark : slateTile;
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, 'tile');
  }
  // Verdigris-copper roof crown cornice supporting the central clock cupola
  g.box(58, ROOF_TOP, 58, 93, ROOF_TOP + 2, 93, copperTile, 'metal');

  // Central Octagonal-Chamfered Ochre-Plaster Clock Cupola Drum (y = 97..116)
  g.box(61, ROOF_TOP + 3, 61, 90, 116, 90, ochrePlaster, 'plaster');
  for (const [cx, cz] of [[61, 61], [88, 61], [61, 88], [88, 88]]) {
    g.box(cx, ROOF_TOP + 3, cz, cx + 2, 116, cz + 2, paleAshlar, 'ashlar');
  }
  g.box(60, 115, 60, 91, 117, 91, giltBronze, 'metal');

  // Four Cardinal Glowing Nocturnal Clock Faces (6x6x2 emissive_glow cores)
  g.box(MID - 3, 102, 90, MID + 2, 107, 91, PAL.amberGlow, 'emissive_glow');
  g.box(MID - 3, 102, 60, MID + 2, 107, 61, PAL.amberGlow, 'emissive_glow');
  g.box(90, 102, MID - 3, 91, 107, MID + 2, PAL.amberGlow, 'emissive_glow');
  g.box(60, 102, MID - 3, 61, 107, MID + 2, PAL.amberGlow, 'emissive_glow');

  // Tapered Verdigris-Copper Cupola Spire & Gilded-Bronze Finial (y = 118..CUPOLA_TOP)
  for (let sy = 0; sy <= 14; sy += 1) {
    const gy = 118 + sy;
    const r = Math.max(2, 15 - sy);
    g.box(MID - r, gy, MID - r, MID + r - 1, gy, MID + r - 1, copperTile, 'metal');
  }
  g.box(MID - 1, 133, MID - 1, MID, CUPOLA_TOP, MID, giltBronze, 'metal');

  // =========================================================================
  // 7. FOUR GRAND SEMICIRCULAR CARDINAL CARRIAGE PORTALS (UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  for (let u = MID - 14; u <= MID + 13; u += 1) {
    const du = Math.abs(u - (MID - 0.5));
    const archH = 22 + Math.round(Math.sqrt(Math.max(0, 196 - du * du)) * 0.62);
    const topY = FLOOR1 + archH;
    // South (+Z) & North (-Z)
    g.clearBox(u, FLOOR1 + 1, HALL_Z1 - 4, u, topY, HALL_Z1 + 4);
    g.clearBox(u, FLOOR1 + 1, HALL_Z0 - 4, u, topY, HALL_Z0 + 4);
    g.box(u, topY + 1, HALL_Z1 - 1, u, topY + 2, HALL_Z1 + 2, paleAshlar, 'ashlar');
    g.box(u, topY + 1, HALL_Z0 - 2, u, topY + 2, HALL_Z0 + 1, paleAshlar, 'ashlar');
    // West (-X) & East (+X)
    g.clearBox(HALL_X0 - 4, FLOOR1 + 1, u, HALL_X0 + 4, topY, u);
    g.clearBox(HALL_X1 - 4, FLOOR1 + 1, u, HALL_X1 + 4, topY, u);
    g.box(HALL_X0 - 2, topY + 1, u, HALL_X0 + 1, topY + 2, u, paleAshlar, 'ashlar');
    g.box(HALL_X1 - 1, topY + 1, u, HALL_X1 + 2, topY + 2, u, paleAshlar, 'ashlar');
  }
  // Gilded-bronze portal keystones on all 4 cardinal arches
  g.box(MID - 1, FLOOR1 + 31, HALL_Z1, MID, FLOOR1 + 33, HALL_Z1 + 3, giltBronze, 'metal');
  g.box(MID - 1, FLOOR1 + 31, HALL_Z0 - 3, MID, FLOOR1 + 33, HALL_Z0, giltBronze, 'metal');
  g.box(HALL_X0 - 3, FLOOR1 + 31, MID - 1, HALL_X0, FLOOR1 + 33, MID, giltBronze, 'metal');
  g.box(HALL_X1, FLOOR1 + 31, MID - 1, HALL_X1 + 3, FLOOR1 + 33, MID, giltBronze, 'metal');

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

export function build(id = entryId, ctx = {}) {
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
      position: Object.freeze([lx(58), ly(FLOOR2 - 2), lz(HALL_Z1 + 2.2)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonSilk,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(95), ly(FLOOR2 - 2), lz(HALL_Z1 + 2.2)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.saffronSilk,
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([lx(58), ly(FLOOR2 - 2), lz(HALL_Z0 - 2.2)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.royalBlueSilk,
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([lx(95), ly(FLOOR2 - 2), lz(HALL_Z0 - 2.2)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.emeraldSilk,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X0 - 2.2), ly(FLOOR2 - 2), lz(58)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.emeraldSilk,
      amplitude: 0.09,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X0 - 2.2), ly(FLOOR2 - 2), lz(95)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.crimsonSilk,
      amplitude: 0.09,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X1 + 2.2), ly(FLOOR2 - 2), lz(58)]),
      size: Object.freeze([1.0, 2.2]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.saffronSilk,
      amplitude: 0.09,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X1 + 2.2), ly(FLOOR2 - 2), lz(95)]),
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
    waterLayout,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const clockWorldPos = [lx(CLOCK_GX), ly(CLOCK_GY), lz(CLOCK_GZ)];
  const clockPivot = [lx(CLOCK_GX), ly(CLOCK_GY + 3), lz(CLOCK_GZ)];
  attachKineticChild(handle, CLOCK_NODE, clockGrid, clockWorldPos, clockPivot, effectiveCtx.lodLevel);

  const gateWorldPos = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  const gatePivot = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  attachKineticChild(handle, GATE_NODE, gateGrid, gateWorldPos, gatePivot, effectiveCtx.lodLevel);

  return handle;
}

export default build;
