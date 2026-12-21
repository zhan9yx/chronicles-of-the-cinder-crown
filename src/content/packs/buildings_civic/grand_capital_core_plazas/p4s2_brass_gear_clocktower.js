/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_brass_gear_clocktower.js
 * Wave U1F18 Slot 5 Unified Variant B In-Place Mastercraft Upgrade:
 * `c9_cap_iv_brass_gear_clocktower` (蒸汽齿轮楼 / Brass Gearworks Steam Clocktower).
 *
 * Ironvein Grand Capital 3-story civic steam-clockwork landmark (`VS = 0.0625m`, grounded at `minY = 0`):
 * - Heavy riveted granite square tower with stepped basalt plinth, 6.25cm ArchitecturalRelief
 *   (`wallFrame`, `archRing`, `steppedPier`) across all four facades, four chamfered corner copper
 *   steam exhaust risers, East counterweight freight hoist platform, and West boiler steam
 *   condensate cooling basin (`fluidContainers` + `fluidSources`: `boiler_condensate_basin` + `steam_condensate_pour`).
 * - Three fully walkable interior stories (1F Boiler & Drive Hall `0.375m`, 2F Gearworks Chamber
 *   `3.25m`, 3F Four-Face Clock Belfry `6.125m`) connected by two continuous 18-step L-shaped
 *   iron-and-granite staircases (`levels_disconnected = false`).
 * - Four monumental backlit bronze-bezel clockfaces (`emissive_glow` + recessed `glassPanes`),
 *   ribbed verdigris patinated-copper dome, illuminated tower beacon lantern (`emissive_glow`),
 *   and brass lightning-conductor spire.
 * - Five real separable kinetic submeshes (local pivot coordinates, zero double offset):
 *   `south_clock_hand` (`mode: 'clock'`), `front_primary_gear` (`mode: 'gear'`),
 *   `front_secondary_gear` (`mode: 'gear'`), `west_drive_gear` (`mode: 'gear'`), and
 *   `boiler_hall_gate_leaf` (`mode: 'actuator'`, `travel: 'rotate'`).
 * - Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *   `furnishingMeta`, `kineticParts`, `atomicSpec`, `fluidContainers`, `fluidSources`, `build`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_brass_gear_clocktower';

const VS = 0.0625; // 1/16m (upgraded from 0.08m at S = 1.28)
const GRID_W = 160;
const GRID_H = 262;
const GRID_D = 160;

// Grounded occupied footprint envelope: X = 6..153 (9.25m), Z = 6..153 (9.25m)
const ENV_X0 = 6;
const ENV_X1 = 153;
const ENV_Z0 = 6;
const ENV_Z1 = 153;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 80.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 80.0

const GRADE = 0;
const FLOOR1 = 6;       // 0.375m 1F Boiler & Drive Hall
const FLOOR2 = 52;      // 3.250m 2F Interlocking Gearworks Chamber
const FLOOR3 = 98;      // 6.125m 3F Four-Face Clock & Belfry Deck
const EAVES = 169;      // 10.5625m Tower Cornice
const DOME_TOP = 215;   // 13.4375m Ribbed Verdigris Copper Dome Crown
const SPIRE_TOP = 251;  // 15.750m Brass Lightning Spire Tip (y = 0..251 -> 252 vox)

// Main Square Tower Footprint (118 x 118 voxels = 7.375m x 7.375m)
const TOWER_X0 = 21;
const TOWER_X1 = 138;
const TOWER_Z0 = 21;
const TOWER_Z1 = 138;
const MID = 80;

const GEAR_CY = 74;     // 2F exterior gear shaft center Y (4.625m)
const CLOCK_CY = 133;   // 3F monumental clockface center Y (8.3125m)

// West Exterior Boiler Steam Condensate Cooling Basin
const BASIN = Object.freeze({
  x0: 9,
  x1: 18,
  z0: 84,
  z1: 123,
  bottomVox: 9,
  rimVox: 17,
});

// Kinetic submesh node names & voxel anchor coordinates
const CLOCK_HAND_NODE = 'south_clock_hand';
const PRIMARY_GEAR_NODE = 'front_primary_gear';
const SECONDARY_GEAR_NODE = 'front_secondary_gear';
const WEST_GEAR_NODE = 'west_drive_gear';
const GATE_NODE = 'boiler_hall_gate_leaf';

const GATE_GX = 96;
const GATE_GY = FLOOR1 + 1; // 7 -> 0.4375m
const GATE_GZ = TOWER_Z1 + 1; // 139

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  basaltBase: 0x363a42,
  graniteDark: 0x4e535d,
  graniteMid: 0x6b707c,
  graniteLight: 0x898e9b,
  quoinStone: 0x9aa0ad,
  floorStoneA: 0x686c75,
  floorStoneB: 0x52565f,
  ironRiveted: 0x2b2f38,
  ironPlate: 0x3e4450,
  brassBright: 0xd4a442,
  brassDark: 0xa67a28,
  copperRed: 0xb55d36,
  copperDark: 0x864226,
  verdigrisMain: 0x457d71,
  verdigrisDark: 0x325e55,
  oakDark: 0x4d3421,
  bannerCrimson: 0x8a332a,
  bannerOchre: 0xb88635,
  windowGlass: 0x88b4c9,
  clockGlass: 0xe8d49e,
  clockGlow: 0xffc857,
  beaconAmber: 0xffa833,
  boilerEmber: 0xff621f,
  graniteWarm: 0x7b7870,
  slateCap: 0x3f4754,
  verdigrisLight: 0x5c9689,
  brassPolished: 0xe6bc55,
  copperAged: 0x9c553b,
  oakLight: 0x7a5536,
  mortarWarm: 0x625e57,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'boiler_condensate_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 781.25,
    spillRimY: toLocalY(BASIN.rimVox),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'boiler_condensate_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((BASIN.x0 + BASIN.x1 + 1) * 0.5),
          y: toLocalY(BASIN.rimVox),
          z: toLocalZ((BASIN.z0 + BASIN.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.3125,
      }),
      Object.freeze({
        id: 'steam_condensate_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(BASIN.x1 - 1),
          y: toLocalY(BASIN.rimVox + 10),
          z: toLocalZ(102),
        }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'steam_condensate_pour',
    kind: 'water',
    containerId: 'boiler_condensate_basin',
    localPos: Object.freeze({
      x: toLocalX(BASIN.x1 - 1),
      y: toLocalY(BASIN.rimVox + 10),
      z: toLocalZ(102),
    }),
    direction: Object.freeze({ x: -0.4, y: -0.9165, z: 0 }),
    flowRateLs: 1.2,
    radiusM: 0.08,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '蒸汽齿轮楼',
  nameEn: 'Brass Gearworks Steam Clocktower',
  shortName: 'brass_gear_clocktower',
  category: 'building',
  capitalKey: 'ironvein',
  polityId: 'commonwealth_copperanvil',
  premisesCategory: 'clockwork_arcade',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: EAVES,
  plan: Object.freeze([TOWER_X0, TOWER_X1, TOWER_Z0, TOWER_Z1]),
  minY: 0,
  doorW: 2.5625,
  doorH: 2.6875,
  fluidContainers,
  fluidSources,
});

export const facadePlan = Object.freeze({
  a: TOWER_X0,
  b: TOWER_X1,
  c: TOWER_Z0,
  d: TOWER_Z1,
  mid: MID,
  grade: GRADE,
  plate: EAVES,
  facing: '+Z',
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2), toLocalY(FLOOR3)]),
  door: Object.freeze({
    id: 'south_boiler_hall_portal',
    axis: 'z',
    x: toLocalX(MID),
    y: toLocalY(FLOOR1),
    z: toLocalZ(TOWER_Z1),
    widthMeters: 2.5625,
    heightMeters: 2.6875,
    depthM: 0.4375,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_boiler_hall_portal',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 2.5625,
      boundsVoxels: Object.freeze({ x0: 60, x1: 100, y0: FLOOR1 + 1, y1: FLOOR1 + 43, z0: TOWER_Z1 - 5, z1: TOWER_Z1 }),
    }),
    Object.freeze({
      id: 'north_steam_service_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.625,
      boundsVoxels: Object.freeze({ x0: 67, x1: 92, y0: FLOOR1 + 1, y1: FLOOR1 + 35, z0: TOWER_Z0, z1: TOWER_Z0 + 5 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'steam_boiler_drive_hall_1f',
      name: '一层蒸汽锅炉与主传动厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_X0 + 5),
        maxX: toLocalX(TOWER_X1 - 5),
        minZ: toLocalZ(TOWER_Z0 + 5),
        maxZ: toLocalZ(TOWER_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'brass_gearworks_chamber_2f',
      name: '二层咬合黄铜齿轮机房',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_X0 + 5),
        maxX: toLocalX(TOWER_X1 - 5),
        minZ: toLocalZ(TOWER_Z0 + 5),
        maxZ: toLocalZ(TOWER_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'clockface_pendulum_belfry_3f',
      name: '三层四面钟盘与报时塔室',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_X0 + 5),
        maxX: toLocalX(TOWER_X1 - 5),
        minZ: toLocalZ(TOWER_Z0 + 5),
        maxZ: toLocalZ(TOWER_Z1 - 5),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
  fluidContainers,
  fluidSources,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CLOCK_HAND_NODE,
    mode: 'clock', periodHours: 12,
    axis: Object.freeze([0, 0, -1]),
    speed: 0.25,
    pivot: Object.freeze([toLocalX(MID), toLocalY(CLOCK_CY), toLocalZ(TOWER_Z1 + 3)]),
  }),
  Object.freeze({
    node: PRIMARY_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(MID - 12), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 3)]),
  }),
  Object.freeze({
    node: SECONDARY_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, -1]),
    speed: 0.80,
    pivot: Object.freeze([toLocalX(MID + 12), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 3)]),
  }),
  Object.freeze({
    node: WEST_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.65,
    pivot: Object.freeze([toLocalX(TOWER_X0 - 3), toLocalY(GEAR_CY), toLocalZ(MID)]),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'clockwork_arcade',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_boiler_portal',
      label: '蒸汽齿轮楼南向拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'sock_clockwork_artisan_bench',
      label: '机巧行会精密钟表工台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 13), z: toLocalZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(49), y: toLocalY(FLOOR1), z: toLocalZ(69) }) }),
    }),
    Object.freeze({
      id: 'sock_steam_boiler_console',
      label: '主蒸汽锅炉压力调控炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 13), z: toLocalZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(97) }) }),
    }),
    Object.freeze({
      id: 'sock_condensate_cooling_basin',
      label: '西侧蒸汽冷凝蓄水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(6), y: toLocalY(FLOOR1), z: toLocalZ(102) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(10), y: toLocalY(BASIN.rimVox), z: toLocalZ(102) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(5), y: toLocalY(FLOOR1), z: toLocalZ(102) }) }),
    }),
    Object.freeze({
      id: 'sock_horology_charter_plaque',
      label: '铁脉大都标准报时铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1 + 20), z: toLocalZ(TOWER_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 + 13) }) }),
    }),
    Object.freeze({
      id: 'sock_boiler_gate_control',
      label: '齿轮楼铆铁大门闸柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 5), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 15), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 8), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_primary_gear_clutch',
      label: '黄铜主齿轮离合拉杆',
      part: PRIMARY_GEAR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: toLocalY(FLOOR2), z: toLocalZ(120) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: toLocalY(FLOOR2 + 15), z: toLocalZ(128) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: toLocalY(FLOOR2), z: toLocalZ(118) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_boiler_portal',
      kind: 'door',
      socket: 'sock_south_boiler_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 22), toLocalZ(TOWER_Z1)]),
    }),
    Object.freeze({
      id: 'station_clockwork_artisan',
      kind: 'station',
      domain: 'engineering',
      socket: 'sock_clockwork_artisan_bench',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 13), toLocalZ(69)]),
    }),
    Object.freeze({
      id: 'station_steam_boiler',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_steam_boiler_console',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 13), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'water_condensate_basin',
      kind: 'water',
      socket: 'sock_condensate_cooling_basin',
      at: Object.freeze([toLocalX(13), toLocalY(BASIN.rimVox - 1), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'text_horology_charter',
      kind: 'text',
      socket: 'sock_horology_charter_plaque',
      at: Object.freeze([toLocalX(51), toLocalY(FLOOR1 + 20), toLocalZ(TOWER_Z1 + 3)]),
    }),
    Object.freeze({
      id: 'control_boiler_gate',
      kind: 'control',
      socket: 'sock_boiler_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 15), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_primary_gear',
      kind: 'control',
      socket: 'sock_primary_gear_clutch',
      node: PRIMARY_GEAR_NODE,
      at: Object.freeze([toLocalX(MID - 12), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 3)]),
    }),
  ]),
});

// =============================================================================
// WINDOW & CLOCKFACE CARVING HELPERS (6.25cm RELIEF + ARCHITECTURAL ARCH RINGS)
// =============================================================================

function carveTowerWindowZ(g, stamp, cx, y0, y1, wallZ, zSign, quoinMat, brassMat, ironMat, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, wallZ - 4, cx + halfW, y1, wallZ + 4);
  stamp(cx - halfW - 2, y0 - 2, -1, cx + halfW + 2, y0 - 1, 2, quoinMat, 'ashlar');
  stamp(cx - halfW - 1, y0, -1, cx - halfW - 1, y1, 2, quoinMat, 'ashlar');
  stamp(cx + halfW + 1, y0, -1, cx + halfW + 1, y1, 2, quoinMat, 'ashlar');
  archRing(stamp, {
    center: cx,
    spring: y1 - 2,
    radius: halfW,
    thickness: 2,
    depth: 3,
    stone: quoinMat,
    joint: ironMat,
    key: brassMat,
  });
  g.box(cx, y0, wallZ, cx, y1, wallZ, ironMat, 'metal');
  g.box(cx - halfW, Math.round((y0 + y1) * 0.5), wallZ, cx + halfW, Math.round((y0 + y1) * 0.5), wallZ, ironMat, 'metal');
  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveTowerWindowX(g, stamp, wallX, y0, y1, cz, xSign, quoinMat, brassMat, ironMat, paneRecords) {
  const halfW = 5;
  g.clearBox(wallX - 4, y0, cz - halfW, wallX + 4, y1, cz + halfW);
  stamp(cz - halfW - 2, y0 - 2, -1, cz + halfW + 2, y0 - 1, 2, quoinMat, 'ashlar');
  stamp(cz - halfW - 1, y0, -1, cz - halfW - 1, y1, 2, quoinMat, 'ashlar');
  stamp(cz + halfW + 1, y0, -1, cz + halfW + 1, y1, 2, quoinMat, 'ashlar');
  archRing(stamp, {
    center: cz,
    spring: y1 - 2,
    radius: halfW,
    thickness: 2,
    depth: 3,
    stone: quoinMat,
    joint: ironMat,
    key: brassMat,
  });
  g.box(wallX, y0, cz, wallX, y1, cz, ironMat, 'metal');
  g.box(wallX, Math.round((y0 + y1) * 0.5), cz - halfW, wallX, Math.round((y0 + y1) * 0.5), cz + halfW, ironMat, 'metal');
  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

function buildClockfaceZ(g, wallZ, zSign, brassBright, brassDark, ironRiveted, paneRecords) {
  const rOuter = 21;
  const rInner = 17;
  const backZ = zSign > 0 ? wallZ - 3 : wallZ + 3;
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dx = -rOuter; dx <= rOuter; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= rInner) {
        g.clearBox(MID + dx, CLOCK_CY + dy, Math.min(backZ, faceZ), MID + dx, CLOCK_CY + dy, Math.max(backZ, faceZ));
        g.box(MID + dx, CLOCK_CY + dy, backZ, MID + dx, CLOCK_CY + dy, backZ, PAL.clockGlow, 'emissive_glow');
      } else if (dist <= rOuter) {
        const ringMat = dist > rOuter - 2.0 ? ironRiveted : (Math.abs(dx) < 2 || Math.abs(dy) < 2 ? brassBright : brassDark);
        g.box(MID + dx, CLOCK_CY + dy, wallZ - 1, MID + dx, CLOCK_CY + dy, faceZ + zSign, ringMat, 'metal');
      }
    }
  }
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const hx = MID + Math.round(Math.sin(ang) * 13.5);
    const hy = CLOCK_CY + Math.round(Math.cos(ang) * 13.5);
    g.box(hx, hy, backZ + zSign, hx, hy, backZ + zSign, ironRiveted, 'metal');
  }
  g.box(MID - 1, CLOCK_CY - 1, backZ, MID + 1, CLOCK_CY + 1, faceZ + zSign, brassBright, 'metal');

  paneRecords.push({
    position: [toLocalX(MID + 0.5), toLocalY(CLOCK_CY + 0.5), toLocalZ(faceZ + 0.5)],
    size: [round4(34 * VS), round4(34 * VS)],
    rotation: [0, 0, 0],
    tint: PAL.clockGlass,
  });
}

function buildClockfaceX(g, wallX, xSign, brassBright, brassDark, ironRiveted, paneRecords) {
  const rOuter = 21;
  const rInner = 17;
  const backX = xSign > 0 ? wallX - 3 : wallX + 3;
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      const dist = Math.hypot(dz, dy);
      if (dist <= rInner) {
        g.clearBox(Math.min(backX, faceX), CLOCK_CY + dy, MID + dz, Math.max(backX, faceX), CLOCK_CY + dy, MID + dz);
        g.box(backX, CLOCK_CY + dy, MID + dz, backX, CLOCK_CY + dy, MID + dz, PAL.clockGlow, 'emissive_glow');
      } else if (dist <= rOuter) {
        const ringMat = dist > rOuter - 2.0 ? ironRiveted : (Math.abs(dz) < 2 || Math.abs(dy) < 2 ? brassBright : brassDark);
        g.box(wallX - 1, CLOCK_CY + dy, MID + dz, faceX + xSign, CLOCK_CY + dy, MID + dz, ringMat, 'metal');
      }
    }
  }
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const hz = MID + Math.round(Math.sin(ang) * 13.5);
    const hy = CLOCK_CY + Math.round(Math.cos(ang) * 13.5);
    g.box(backX + xSign, hy, hz, backX + xSign, hy, hz, ironRiveted, 'metal');
  }
  g.box(backX, CLOCK_CY - 1, MID - 1, faceX + xSign, CLOCK_CY + 1, MID + 1, brassBright, 'metal');

  paneRecords.push({
    position: [toLocalX(faceX + 0.5), toLocalY(CLOCK_CY + 0.5), toLocalZ(MID + 0.5)],
    size: [round4(34 * VS), round4(34 * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.clockGlass,
  });
}

// =============================================================================
// MAIN STATIC CLOCKTOWER VOXEL BUILDER
// =============================================================================

function buildClocktowerGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltBase = paint('ashlar', PAL.basaltBase);
  const graniteDark = paint('ashlar', PAL.graniteDark);
  const graniteMid = paint('ashlar', PAL.graniteMid);
  const graniteLight = paint('ashlar', PAL.graniteLight);
  const quoinStone = paint('ashlar', PAL.quoinStone);
  const floorStoneA = paint('ashlar', PAL.floorStoneA);
  const floorStoneB = paint('ashlar', PAL.floorStoneB);
  const ironRiveted = paint('metal', PAL.ironRiveted);
  const ironPlate = paint('metal', PAL.ironPlate);
  const brassBright = paint('metal', PAL.brassBright);
  const brassDark = paint('metal', PAL.brassDark);
  const copperRed = paint('metal', PAL.copperRed);
  const copperDark = paint('metal', PAL.copperDark);
  const verdigrisMain = paint('metal', PAL.verdigrisMain);
  const verdigrisDark = paint('metal', PAL.verdigrisDark);
  const oakDark = paint('timber', PAL.oakDark);
  const graniteWarm = paint('ashlar', PAL.graniteWarm);
  const slateCap = paint('ashlar', PAL.slateCap);
  const verdigrisLight = paint('metal', PAL.verdigrisLight);
  const brassPolished = paint('metal', PAL.brassPolished);
  const copperAged = paint('metal', PAL.copperAged);
  const oakLight = paint('timber', PAL.oakLight);
  const mortarWarm = paint('plaster', PAL.mortarWarm);

  // =========================================================================
  // 1. GROUNDED STEPPED BASALT PLINTH & PLAZA APRON (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltBase, 'ashlar');
  g.box(ENV_X0 + 1, FLOOR1, ENV_Z0 + 1, ENV_X1 - 1, FLOOR1, ENV_Z1 - 1, slateCap, 'ashlar');
  g.box(ENV_X0 + 4, FLOOR1, ENV_Z0 + 4, ENV_X1 - 4, FLOOR1, ENV_Z1 - 4, floorStoneA, 'ashlar');
  g.box(56, FLOOR1, TOWER_Z1, 102, FLOOR1, ENV_Z1, floorStoneB, 'ashlar');
  // Four corner plaza iron-capped stone bollards
  for (const [bx, bz] of [
    [ENV_X0 + 3, ENV_Z0 + 3],
    [ENV_X1 - 7, ENV_Z0 + 3],
    [ENV_X0 + 3, ENV_Z1 - 7],
    [ENV_X1 - 7, ENV_Z1 - 7],
  ]) {
    g.box(bx, FLOOR1 + 1, bz, bx + 4, FLOOR1 + 10, bz + 4, quoinStone, 'ashlar');
    g.box(bx, FLOOR1 + 11, bz, bx + 4, FLOOR1 + 13, bz + 4, brassDark, 'metal');
  }

  // =========================================================================
  // 2. THREE-STORY RIVETED GRANITE SQUARE TOWER SHELL
  // =========================================================================
  // 1F Heavy Basalt-Granite Boiler Hall Walls (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(TOWER_X0, FLOOR1 + 1, TOWER_Z0, TOWER_X1, FLOOR2 - 1, TOWER_Z0 + 4, graniteDark, 'ashlar');
  g.box(TOWER_X0, FLOOR1 + 1, TOWER_Z1 - 4, TOWER_X1, FLOOR2 - 1, TOWER_Z1, graniteDark, 'ashlar');
  g.box(TOWER_X0, FLOOR1 + 1, TOWER_Z0, TOWER_X0 + 4, FLOOR2 - 1, TOWER_Z1, graniteDark, 'ashlar');
  g.box(TOWER_X1 - 4, FLOOR1 + 1, TOWER_Z0, TOWER_X1, FLOOR2 - 1, TOWER_Z1, graniteDark, 'ashlar');

  // 2F Dressed Granite Gearworks Chamber Walls (y = FLOOR2..FLOOR3 - 1)
  g.box(TOWER_X0, FLOOR2, TOWER_Z0, TOWER_X1, FLOOR3 - 1, TOWER_Z0 + 4, graniteMid, 'ashlar');
  g.box(TOWER_X0, FLOOR2, TOWER_Z1 - 4, TOWER_X1, FLOOR3 - 1, TOWER_Z1, graniteMid, 'ashlar');
  g.box(TOWER_X0, FLOOR2, TOWER_Z0, TOWER_X0 + 4, FLOOR3 - 1, TOWER_Z1, graniteMid, 'ashlar');
  g.box(TOWER_X1 - 4, FLOOR2, TOWER_Z0, TOWER_X1, FLOOR3 - 1, TOWER_Z1, graniteMid, 'ashlar');

  // 3F Pale Ashlar Clockface Belfry Walls (y = FLOOR3..EAVES)
  g.box(TOWER_X0, FLOOR3, TOWER_Z0, TOWER_X1, EAVES, TOWER_Z0 + 4, graniteLight, 'ashlar');
  g.box(TOWER_X0, FLOOR3, TOWER_Z1 - 4, TOWER_X1, EAVES, TOWER_Z1, graniteLight, 'ashlar');
  g.box(TOWER_X0, FLOOR3, TOWER_Z0, TOWER_X0 + 4, EAVES, TOWER_Z1, graniteLight, 'ashlar');
  g.box(TOWER_X1 - 4, FLOOR3, TOWER_Z0, TOWER_X1, EAVES, TOWER_Z1, graniteLight, 'ashlar');

  // 2F & 3F Solid Interior Floor Slabs (cut cleanly for staircases below)
  g.box(TOWER_X0 + 5, FLOOR2 - 1, TOWER_Z0 + 5, TOWER_X1 - 5, FLOOR2, TOWER_Z1 - 5, floorStoneA, 'ashlar');
  g.box(TOWER_X0 + 5, FLOOR3 - 1, TOWER_Z0 + 5, TOWER_X1 - 5, FLOOR3, TOWER_Z1 - 5, floorStoneB, 'ashlar');

  // Four Heavy Quoined Corner Bastion Piers + Continuous Copper Steam Exhaust Risers
  for (const [cx, cz, sx, sz] of [
    [TOWER_X0 - 3, TOWER_Z0 - 3, -1, -1],
    [TOWER_X1 - 6, TOWER_Z0 - 3, 1, -1],
    [TOWER_X0 - 3, TOWER_Z1 - 6, -1, 1],
    [TOWER_X1 - 6, TOWER_Z1 - 6, 1, 1],
  ]) {
    g.box(cx, FLOOR1 + 1, cz, cx + 9, EAVES + 3, cz + 9, quoinStone, 'ashlar');
    // Riveted iron corner strapping bands every 22 voxels
    for (let by = FLOOR1 + 15; by <= EAVES; by += 22) {
      g.box(cx - 1, by, cz - 1, cx + 10, by + 2, cz + 10, ironRiveted, 'metal');
    }
    // Exterior vertical copper steam exhaust riser pipe climbing each corner
    const px = sx < 0 ? cx - 3 : cx + 11;
    const pz = sz < 0 ? cz - 3 : cz + 11;
    g.box(px - 1, FLOOR1 + 1, pz - 1, px + 1, EAVES + 15, pz + 1, copperRed, 'metal');
    g.box(px - 2, EAVES + 15, pz - 2, px + 2, EAVES + 18, pz + 2, brassPolished, 'metal');
    // Pipe brackets tying riser solidly into corner pier every 20 voxels
    for (let ty = FLOOR1 + 13; ty <= EAVES; ty += 20) {
      g.box(Math.min(px, cx + 4), ty, Math.min(pz, cz + 4), Math.max(px, cx + 4), ty + 2, Math.max(pz, cz + 4), copperAged, 'metal');
    }
  }

  // =========================================================================
  // 2B. FOUR-FACE 6.25cm ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', TOWER_Z1);
  const fRear = wallFrame(g, 'rear', TOWER_Z0);
  const fLeft = wallFrame(g, 'left', TOWER_X0);
  const fRight = wallFrame(g, 'right', TOWER_X1);

  // Stepped masonry pilasters flanking portals and framing 2F bays on all 4 faces
  for (const px of [54, 106]) {
    steppedPier(fFront, { center: px, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: graniteWarm, trim: brassPolished });
  }
  for (const px of [60, 100]) {
    steppedPier(fRear, { center: px, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: graniteWarm, trim: brassPolished });
  }
  for (const pz of [36, 124]) {
    steppedPier(fLeft, { center: pz, base: FLOOR2 + 2, spring: FLOOR3 - 2, half: 2, stone: graniteWarm, trim: copperAged });
    steppedPier(fRight, { center: pz, base: FLOOR2 + 2, spring: FLOOR3 - 2, half: 2, stone: graniteWarm, trim: copperAged });
  }

  // Horizontal Riveted Iron & Brass Story Belt Courses + Heavy Dentil Cornice via wallFrame
  for (const stamp of [fFront, fRear, fLeft, fRight]) {
    for (const [by, mat, kind] of [
      [FLOOR2 - 2, ironRiveted, 'metal'],
      [FLOOR2 + 1, brassDark, 'metal'],
      [FLOOR3 - 2, ironRiveted, 'metal'],
      [FLOOR3 + 1, brassBright, 'metal'],
      [EAVES - 4, ironRiveted, 'metal'],
      [EAVES - 1, quoinStone, 'ashlar'],
      [EAVES + 1, brassDark, 'metal'],
    ]) {
      stamp(TOWER_X0 - 2, by, -1, TOWER_X1 + 2, by + 1, 2, mat, kind);
    }
    // 6.25cm eave cornice dentil corbels beneath main cornice
    for (let u = TOWER_X0 + 10; u <= TOWER_X1 - 10; u += 8) {
      stamp(u, EAVES - 6, 1, u + 2, EAVES - 5, 3, mortarWarm, 'ashlar');
    }
  }

  // =========================================================================
  // 3. SOUTH ARCHED BOILER PORTAL (+Z) & NORTH STEAM SERVICE DOOR (-Z)
  // =========================================================================
  // South Main Portal (X = 60..100, y = 7..49 -> 2.5625m x 2.6875m, ZERO glass)
  archRing(fFront, {
    center: MID,
    spring: FLOOR1 + 26,
    radius: 20,
    thickness: 4,
    depth: 4,
    stone: graniteWarm,
    joint: mortarWarm,
    key: brassPolished,
  });
  g.clearBox(60, FLOOR1 + 1, TOWER_Z1 - 5, 100, FLOOR1 + 43, TOWER_Z1 + 3);
  // Portal flank glowing steam lamps (`emissive_glow`)
  for (const px of [53, 104]) {
    g.box(px, FLOOR1 + 28, TOWER_Z1 + 3, px + 2, FLOOR1 + 31, TOWER_Z1 + 4, PAL.clockGlow, 'emissive_glow');
    g.box(px - 1, FLOOR1 + 32, TOWER_Z1 + 2, px + 3, FLOOR1 + 33, TOWER_Z1 + 5, copperDark, 'metal');
  }

  // North Rear Steam Service Door (X = 67..92, y = 7..41 -> 1.625m x 2.1875m)
  archRing(fRear, {
    center: MID,
    spring: FLOOR1 + 23,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: graniteWarm,
    joint: mortarWarm,
    key: copperAged,
  });
  g.clearBox(67, FLOOR1 + 1, TOWER_Z0 - 3, 92, FLOOR1 + 35, TOWER_Z0 + 5);

  // =========================================================================
  // 4. 2F GEAR-HOUSING SHAFTS, EAST FREIGHT HOIST & WEST CONDENSATE BASIN
  // =========================================================================
  // Iron drive axles projecting from South (+Z) and West (-X) 2F walls for kinetic gears
  g.box(MID - 13, GEAR_CY - 1, TOWER_Z1 - 3, MID - 11, GEAR_CY + 1, TOWER_Z1 + 4, ironRiveted, 'metal');
  g.box(MID + 11, GEAR_CY - 1, TOWER_Z1 - 3, MID + 13, GEAR_CY + 1, TOWER_Z1 + 4, ironRiveted, 'metal');
  g.box(TOWER_X0 - 4, GEAR_CY - 1, MID - 1, TOWER_X0 + 3, GEAR_CY + 1, MID + 1, ironRiveted, 'metal');

  // East (+X) Counterweight Iron-Chain Freight Hoist Platform & Overhead Derrick Beam
  g.box(TOWER_X1 + 1, FLOOR1 + 1, 61, TOWER_X1 + 13, FLOOR1 + 5, 97, ironPlate, 'metal');
  g.box(TOWER_X1 + 3, FLOOR1 + 6, 64, TOWER_X1 + 12, FLOOR1 + 12, 73, oakDark, 'timber');
  g.box(TOWER_X1 + 3, FLOOR1 + 13, 64, TOWER_X1 + 12, FLOOR1 + 14, 73, oakLight, 'timber');
  g.box(TOWER_X1 + 1, FLOOR2 + 31, 74, TOWER_X1 + 13, FLOOR2 + 36, 84, ironRiveted, 'metal');
  g.box(TOWER_X1 + 9, FLOOR1 + 6, 78, TOWER_X1 + 10, FLOOR2 + 31, 79, ironRiveted, 'metal');
  g.box(TOWER_X1 + 6, FLOOR2 + 10, 76, TOWER_X1 + 12, FLOOR2 + 20, 82, brassDark, 'metal');

  // West (-X) Dry-Carved Boiler Steam Condensate Cooling Basin (closed-shell dry fluidContainer)
  g.box(BASIN.x0 - 2, FLOOR1 + 1, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, quoinStone, 'ashlar');
  g.box(BASIN.x0 - 2, BASIN.rimVox - 1, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, ironRiveted, 'metal');
  g.clearBox(BASIN.x0, BASIN.bottomVox, BASIN.z0, BASIN.x1, BASIN.rimVox + 3, BASIN.z1);
  // Copper condensate overflow spout projecting from West tower wall above basin
  g.box(BASIN.x1 - 2, BASIN.rimVox + 9, 101, TOWER_X0 + 1, BASIN.rimVox + 11, 103, copperRed, 'metal');

  // =========================================================================
  // 5. TWO CONTINUOUS 18-STEP L-SHAPED STAIRCASES (1F -> 2F -> 3F)
  // =========================================================================
  // STAIR 1 (1F y=6 -> 2F y=52): East Flight 1A (X=114..132, Z=105->61) + NE Landing + North Flight 1B (Z=42..60, X=113->69)
  g.clearBox(114, FLOOR2 - 1, 42, 132, FLOOR3 - 2, 106);
  g.clearBox(68, FLOOR2 - 1, 42, 114, FLOOR3 - 2, 60);
  for (let i = 0; i < 9; i += 1) {
    const sz1 = 105 - i * 5;
    const sz0 = sz1 - 4;
    const sy = FLOOR1 + Math.round(((i + 1) / 9) * 23); // 9..29
    g.box(114, FLOOR1 + 1, sz0, 132, sy - 1, sz1, graniteDark, 'ashlar');
    g.box(114, sy, sz0, 132, sy, sz1, ironPlate, 'metal');
  }
  g.box(114, FLOOR1 + 1, 42, 132, 28, 60, graniteDark, 'ashlar');
  g.box(114, 29, 42, 132, 29, 60, ironPlate, 'metal');
  for (let j = 0; j < 9; j += 1) {
    const sx1 = 113 - j * 5;
    const sx0 = sx1 - 4;
    const sy = 29 + Math.round(((j + 1) / 9) * 23); // 32..52
    g.box(sx0, FLOOR1 + 1, 42, sx1, sy - 1, 60, graniteDark, 'ashlar');
    g.box(sx0, sy, 42, sx1, sy, 60, ironPlate, 'metal');
  }

  // STAIR 2 (2F y=52 -> 3F y=98): West Flight 2A (X=27..45, Z=54->98) + SW Landing + South Flight 2B (Z=99..117, X=46->90)
  g.clearBox(27, FLOOR3 - 1, 54, 45, EAVES - 2, 117);
  g.clearBox(45, FLOOR3 - 1, 99, 90, EAVES - 2, 117);
  for (let i = 0; i < 9; i += 1) {
    const sz0 = 54 + i * 5;
    const sz1 = sz0 + 4;
    const sy = FLOOR2 + Math.round(((i + 1) / 9) * 23); // 55..75
    g.box(27, FLOOR2 + 1, sz0, 45, sy - 1, sz1, graniteMid, 'ashlar');
    g.box(27, sy, sz0, 45, sy, sz1, ironPlate, 'metal');
  }
  g.box(27, FLOOR2 + 1, 99, 45, 74, 117, graniteMid, 'ashlar');
  g.box(27, 75, 99, 45, 75, 117, ironPlate, 'metal');
  for (let j = 0; j < 9; j += 1) {
    const sx0 = 46 + j * 5;
    const sx1 = sx0 + 4;
    const sy = 75 + Math.round(((j + 1) / 9) * 23); // 78..98
    g.box(sx0, FLOOR2 + 1, 99, sx1, sy - 1, 117, graniteMid, 'ashlar');
    g.box(sx0, sy, 99, sx1, sy, 117, ironPlate, 'metal');
  }

  // =========================================================================
  // 6. INTERIOR 1F STEAM BOILER CORE & ARTISAN BENCH (CLEAR OF STAIRS)
  // =========================================================================
  // Central copper-and-iron steam boiler (X = 72..88, Z = 69..85) with glowing firebox
  g.box(72, FLOOR1 + 1, 69, 88, FLOOR1 + 33, 85, ironRiveted, 'metal');
  g.box(73, FLOOR1 + 15, 70, 87, FLOOR1 + 31, 84, copperRed, 'metal');
  g.box(76, FLOOR1 + 4, 85, 84, FLOOR1 + 10, 86, PAL.boilerEmber, 'emissive_glow');
  // Vertical brass drive shaft rising cleanly through central bay
  g.box(78, FLOOR1 + 34, 76, 81, EAVES, 79, brassDark, 'metal');
  // 1F Clockwork Artisan Workbench (W bay: X = 29..41, Z = 59..79)
  g.box(29, FLOOR1 + 1, 59, 41, FLOOR1 + 12, 79, oakDark, 'timber');
  g.box(30, FLOOR1 + 12, 60, 41, FLOOR1 + 12, 78, oakLight, 'timber');
  g.box(31, FLOOR1 + 13, 61, 40, FLOOR1 + 14, 77, brassPolished, 'metal');

  // =========================================================================
  // 7. FOUR MONUMENTAL CLOCKFACES (3F) & 8 RECESSED WORKSHOP WINDOWS (1F/2F)
  // =========================================================================
  buildClockfaceZ(g, TOWER_Z1 - 1, 1, brassBright, brassDark, ironRiveted, paneRecords);
  buildClockfaceZ(g, TOWER_Z0 + 1, -1, brassBright, brassDark, ironRiveted, paneRecords);
  buildClockfaceX(g, TOWER_X0 + 1, -1, brassBright, brassDark, ironRiveted, paneRecords);
  buildClockfaceX(g, TOWER_X1 - 1, 1, brassBright, brassDark, ironRiveted, paneRecords);

  // 1F & 2F recessed arched workshop windows (8 panes -> total 12 glassPanes)
  for (const wx of [42, 118]) {
    carveTowerWindowZ(g, fFront, wx, FLOOR1 + 18, FLOOR1 + 36, TOWER_Z1 - 2, 1, quoinStone, brassDark, ironRiveted, paneRecords);
    carveTowerWindowZ(g, fRear, wx, FLOOR2 + 15, FLOOR2 + 33, TOWER_Z0 + 2, -1, quoinStone, brassDark, ironRiveted, paneRecords);
  }
  for (const wz of [49, 110]) {
    carveTowerWindowX(g, fLeft, TOWER_X0 + 2, FLOOR1 + 18, FLOOR1 + 36, wz, -1, quoinStone, brassDark, ironRiveted, paneRecords);
    carveTowerWindowX(g, fRight, TOWER_X1 - 2, FLOOR2 + 15, FLOOR2 + 33, wz, 1, quoinStone, brassDark, ironRiveted, paneRecords);
  }

  // =========================================================================
  // 8. RIBBED VERDIGRIS COPPER DOME, GLOWING BEACON LANTERN & BRASS SPIRE
  // =========================================================================
  // Watertight octagonal-stepped ribbed verdigris copper dome (y = EAVES + 1..DOME_TOP)
  const domeH = DOME_TOP - EAVES;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const gy = EAVES + dy;
    const t = dy / domeH;
    const r = Math.max(10, Math.round(60 * Math.cos(t * Math.PI * 0.44)));
    const x0 = MID - r;
    const x1 = MID + r;
    const z0 = MID - r;
    const z1 = MID + r;
    const dMat = dy % 6 === 0 ? verdigrisDark : (dy % 6 === 3 ? verdigrisLight : verdigrisMain);
    g.box(x0, gy, z0, x1, gy, z1, dMat, 'metal');
    // Raised brass meridian ribs on N/S/E/W centerlines
    g.box(MID - 1, gy, z0 - 1, MID + 1, gy, z0, brassBright, 'metal');
    g.box(MID - 1, gy, z1, MID + 1, gy, z1 + 1, brassBright, 'metal');
    g.box(x0 - 1, gy, MID - 1, x0, gy, MID + 1, brassBright, 'metal');
    g.box(x1, gy, MID - 1, x1 + 1, gy, MID + 1, brassBright, 'metal');
  }
  // Open wrought-iron beacon lantern cupola (y = DOME_TOP + 1..DOME_TOP + 18) with blazing core
  g.box(MID - 11, DOME_TOP + 1, MID - 11, MID + 11, DOME_TOP + 4, MID + 11, ironRiveted, 'metal');
  for (const [lx, lz] of [
    [MID - 9, MID - 9],
    [MID + 8, MID - 9],
    [MID - 9, MID + 8],
    [MID + 8, MID + 8],
  ]) {
    g.box(lx, DOME_TOP + 5, lz, lx + 1, DOME_TOP + 15, lz + 1, ironRiveted, 'metal');
  }
  g.box(MID - 4, DOME_TOP + 5, MID - 4, MID + 4, DOME_TOP + 14, MID + 4, PAL.beaconAmber, 'emissive_glow');
  g.box(MID - 11, DOME_TOP + 15, MID - 11, MID + 11, DOME_TOP + 18, MID + 11, verdigrisDark, 'metal');
  // Tapered brass lightning-conductor spire (y = DOME_TOP + 19..SPIRE_TOP)
  g.box(MID - 6, DOME_TOP + 19, MID - 6, MID + 6, DOME_TOP + 23, MID + 6, brassDark, 'metal');
  g.box(MID - 4, DOME_TOP + 24, MID - 4, MID + 4, DOME_TOP + 28, MID + 4, brassBright, 'metal');
  g.box(MID - 1, DOME_TOP + 29, MID - 1, MID + 1, SPIRE_TOP, MID + 1, brassPolished, 'metal');

  // Four wrought-iron banner crossbars on all 4 facades (`clothParts`)
  g.box(MID - 4, FLOOR3 - 5, TOWER_Z1 + 1, MID + 4, FLOOR3 - 5, TOWER_Z1 + 5, ironRiveted, 'metal');
  g.box(MID - 4, FLOOR3 - 5, TOWER_Z0 - 5, MID + 4, FLOOR3 - 5, TOWER_Z0 - 1, ironRiveted, 'metal');
  g.box(TOWER_X0 - 5, FLOOR3 - 5, MID - 4, TOWER_X0 - 1, FLOOR3 - 5, MID + 4, ironRiveted, 'metal');
  g.box(TOWER_X1 + 1, FLOOR3 - 5, MID - 4, TOWER_X1 + 5, FLOOR3 - 5, MID + 4, ironRiveted, 'metal');

  // Final re-clear of both doorways to guarantee 100% unobstructed passage
  g.clearBox(60, FLOOR1 + 1, TOWER_Z1 - 5, 100, FLOOR1 + 43, TOWER_Z1 + 3);
  g.clearBox(67, FLOOR1 + 1, TOWER_Z0 - 3, 92, FLOOR1 + 35, TOWER_Z0 + 5);

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildClockHandSubGrid() {
  // Sculpted brass hour & minute clock hands centered at (10, 10) inside 21 x 21 x 3
  const cg = new VoxelCraftGrid(21, 21, 3, { voxelSizeMeters: VS });
  const ironRiveted = paint('metal', PAL.ironRiveted);
  const brassBright = paint('metal', PAL.brassBright);

  cg.box(9, 9, 0, 11, 11, 2, brassBright, 'metal');
  cg.box(10, 10, 0, 10, 20, 2, ironRiveted, 'metal');
  cg.box(9, 17, 0, 11, 19, 2, brassBright, 'metal');
  cg.box(10, 10, 0, 18, 10, 2, ironRiveted, 'metal');
  cg.box(15, 9, 0, 17, 11, 2, brassBright, 'metal');
  return cg;
}

function buildGearZSubGrid(size, isBrass) {
  // Toothed gear wheel facing +Z, centered at (c, c) inside size x size x 4
  const gg = new VoxelCraftGrid(size, size, 4, { voxelSizeMeters: VS });
  const rimMat = paint('metal', isBrass ? PAL.brassBright : PAL.copperRed);
  const spokeMat = paint('metal', isBrass ? PAL.brassDark : PAL.copperDark);
  const hubMat = paint('metal', PAL.ironRiveted);
  const c = Math.floor(size / 2);
  const rOuter = c - 1.5;
  const rInner = Math.max(3, c - 5);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x - c;
      const dy = y - c;
      const dist = Math.hypot(dx, dy);
      if (dist <= 2.8) {
        gg.box(x, y, 0, x, y, 3, hubMat, 'metal');
      } else if (dist >= rInner && dist <= rOuter) {
        gg.box(x, y, 0, x, y, 3, rimMat, 'metal');
      } else if (dist > rOuter && dist <= c + 0.3) {
        const ang = Math.atan2(dy, dx);
        const tooth = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12);
        if ((tooth & 1) === 0) gg.box(x, y, 0, x, y, 3, rimMat, 'metal');
      } else if (dist < rInner && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
        gg.box(x, y, 1, x, y, 2, spokeMat, 'metal');
      }
    }
  }
  return gg;
}

function buildGearXSubGrid(size) {
  // Toothed brass flywheel gear facing -X, centered at (1, c, c) inside 4 x size x size
  const gg = new VoxelCraftGrid(4, size, size, { voxelSizeMeters: VS });
  const rimMat = paint('metal', PAL.brassBright);
  const spokeMat = paint('metal', PAL.brassDark);
  const hubMat = paint('metal', PAL.ironRiveted);
  const c = Math.floor(size / 2);
  const rOuter = c - 1.5;
  const rInner = Math.max(3, c - 5);

  for (let y = 0; y < size; y += 1) {
    for (let z = 0; z < size; z += 1) {
      const dz = z - c;
      const dy = y - c;
      const dist = Math.hypot(dz, dy);
      if (dist <= 2.8) {
        gg.box(0, y, z, 3, y, z, hubMat, 'metal');
      } else if (dist >= rInner && dist <= rOuter) {
        gg.box(0, y, z, 3, y, z, rimMat, 'metal');
      } else if (dist > rOuter && dist <= c + 0.3) {
        const ang = Math.atan2(dy, dz);
        const tooth = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12);
        if ((tooth & 1) === 0) gg.box(0, y, z, 3, y, z, rimMat, 'metal');
      } else if (dist < rInner && (Math.abs(dz) <= 1 || Math.abs(dy) <= 1)) {
        gg.box(1, y, z, 2, y, z, spokeMat, 'metal');
      }
    }
  }
  return gg;
}

function buildGateLeafSubGrid() {
  // Riveted iron & brass boiler hall gate leaf (13 x 36 x 4)
  const gg = new VoxelCraftGrid(13, 36, 4, { voxelSizeMeters: VS });
  const ironRiveted = paint('metal', PAL.ironRiveted);
  const ironPlate = paint('metal', PAL.ironPlate);
  const brassDark = paint('metal', PAL.brassDark);

  gg.box(0, 0, 0, 12, 35, 3, ironPlate, 'metal');
  gg.box(0, 0, 0, 1, 35, 3, ironRiveted, 'metal');
  gg.box(11, 0, 0, 12, 35, 3, ironRiveted, 'metal');
  gg.box(0, 7, 0, 12, 8, 3, brassDark, 'metal');
  gg.box(0, 19, 0, 12, 20, 3, brassDark, 'metal');
  gg.box(0, 31, 0, 12, 35, 3, ironRiveted, 'metal');
  return gg;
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
    position: { x: px, y: py, z: pz },
    pivot: Object.freeze([...pivotLocal]),
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
    userData: Object.freeze({
      kineticNode: nodeName,
      localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
    }),
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childGroup);
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const actualId = typeof id === 'string' ? id : entryId;
  const actualCtx = (id && typeof id === 'object') ? id : (ctx || {});
  const effectiveCtx = { ...actualCtx, lodLevel: actualCtx.lodLevel ?? actualCtx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildClocktowerGrid(paneRecords);

  const handGrid = buildClockHandSubGrid();
  const primaryGearGrid = buildGearZSubGrid(27, true);
  const secondaryGearGrid = buildGearZSubGrid(19, false);
  const westGearGrid = buildGearXSubGrid(25);
  const gateGrid = buildGateLeafSubGrid();

  // Mandatory grid inspection before meshing
  actualCtx?.inspectGrid?.(g, 'root');
  actualCtx?.inspectGrid?.(handGrid, CLOCK_HAND_NODE);
  actualCtx?.inspectGrid?.(primaryGearGrid, PRIMARY_GEAR_NODE);
  actualCtx?.inspectGrid?.(secondaryGearGrid, SECONDARY_GEAR_NODE);
  actualCtx?.inspectGrid?.(westGearGrid, WEST_GEAR_NODE);
  actualCtx?.inspectGrid?.(gateGrid, GATE_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 - 17), toLocalZ(TOWER_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 - 17), toLocalZ(TOWER_Z0 - 4.5)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_X0 - 4.5), toLocalY(FLOOR3 - 17), toLocalZ(MID)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_X1 + 4.5), toLocalY(FLOOR3 - 17), toLocalZ(MID)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 2.3,
    }),
  ]);

  const handle = finish(actualId, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.34,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Attach 5 real separable kinetic child submeshes (centered cleanly on axles, ZERO double offset)
  attachKineticChild(
    handle,
    CLOCK_HAND_NODE,
    handGrid,
    [toLocalX(MID), toLocalY(CLOCK_CY - 1), toLocalZ(TOWER_Z1 + 3)],
    [toLocalX(MID), toLocalY(CLOCK_CY), toLocalZ(TOWER_Z1 + 3)],
    lodLevel
  );
  attachKineticChild(
    handle,
    PRIMARY_GEAR_NODE,
    primaryGearGrid,
    [toLocalX(MID - 12), toLocalY(GEAR_CY - 13), toLocalZ(TOWER_Z1 + 3)],
    [toLocalX(MID - 12), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 3)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SECONDARY_GEAR_NODE,
    secondaryGearGrid,
    [toLocalX(MID + 12), toLocalY(GEAR_CY - 9), toLocalZ(TOWER_Z1 + 3)],
    [toLocalX(MID + 12), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 3)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WEST_GEAR_NODE,
    westGearGrid,
    [toLocalX(TOWER_X0 - 3), toLocalY(GEAR_CY - 12), toLocalZ(MID)],
    [toLocalX(TOWER_X0 - 3), toLocalY(GEAR_CY), toLocalZ(MID)],
    lodLevel
  );
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,15.75,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.702,0,-1.984],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.702,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.702,4.2,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.984],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.2,-1.984],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.702,"z":0,"hx":1.823,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.843,"z":0,"hx":1.682,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.702,"z":0,"hx":1.823,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.843,"z":0,"hx":1.682,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-1.702,"z":0,"hx":1.823,"hz":3.525,"floorY":8.4,"ceiling":4.02},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":1.843,"z":0,"hx":1.682,"hz":3.525,"floorY":8.4,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.6082,0,0],[0.8338,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.6082,4.2,0],[0.8338,4.2,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.6082,8.4,0],[0.8338,8.4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.702,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.843,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.702,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.843,4.2,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-1.702,8.4,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[1.843,8.4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-1.984,"hx":3.525,"hz":1.541,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.561,"hx":3.525,"hz":1.964,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-1.984,"hx":3.525,"hz":1.541,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.561,"hx":3.525,"hz":1.964,"floorY":4.2,"ceiling":4.02},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":0,"z":-1.984,"hx":3.525,"hz":1.541,"floorY":8.4,"ceiling":4.02},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":0,"z":1.561,"hx":3.525,"hz":1.964,"floorY":8.4,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.0594],[0,0,0.3826]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-1.0594],[0,4.2,0.3826]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[0,8.4,-1.0594],[0,8.4,0.3826]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-1.984]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.561]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-1.984]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.561]},{"id":"target_f2_dome_gallery","kind":"room","at":[0,8.4,-1.984]},{"id":"target_f2_instrument_bay","kind":"room","at":[0,8.4,1.561]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
