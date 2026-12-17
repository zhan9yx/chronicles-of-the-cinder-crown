/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_brass_gear_clocktower.js
 * Phase 4 (Wave P4B06 Seat neon02) Building Upgrade:
 * `c9_cap_iv_brass_gear_clocktower` (蒸汽齿轮楼 / Brass Gearworks Steam Clocktower).
 *
 * Ironvein Grand Capital 3-story civic steam-clockwork landmark (`VS = 0.08m`, grounded at `minY = 0`):
 * - Heavy riveted granite square tower with stepped basalt plinth, four chamfered corner copper
 *   steam exhaust risers, East counterweight freight hoist platform, and West boiler steam
 *   condensate cooling basin (`waterLayout` v2: `boiler_condensate_basin` + `steam_condensate_pour`).
 * - Three fully walkable interior stories (1F Boiler & Drive Hall `0.40m`, 2F Gearworks Chamber
 *   `3.28m`, 3F Four-Face Clock Belfry `6.16m`) connected by two continuous 18-step L-shaped
 *   iron-and-granite staircases (`levels_disconnected = false`).
 * - Four monumental backlit bronze-bezel clockfaces (`emissive_glow` + recessed `glassPanes`),
 *   ribbed verdigris patinated-copper dome, illuminated tower beacon lantern (`emissive_glow`),
 *   and brass lightning-conductor spire.
 * - Five real separable kinetic submeshes (local pivot coordinates, zero double offset):
 *   `south_clock_hand` (`mode: 'clock'`), `front_primary_gear` (`mode: 'gear'`),
 *   `front_secondary_gear` (`mode: 'gear'`), `west_drive_gear` (`mode: 'gear'`), and
 *   `boiler_hall_gate_leaf` (`mode: 'actuator'`, `travel: 'rotate'`).
 * - Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *   `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_iv_brass_gear_clocktower';

const VS = 0.08;
const GRID_W = 124;
const GRID_H = 204;
const GRID_D = 124;

// Grounded occupied footprint envelope: X = 4..119 (9.28m), Z = 4..119 (9.28m)
const ENV_X0 = 4;
const ENV_X1 = 119;
const ENV_Z0 = 4;
const ENV_Z1 = 119;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 62.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 62.0

const GRADE = 0;
const FLOOR1 = 5;       // 0.40m 1F Boiler & Drive Hall
const FLOOR2 = 41;      // 3.28m 2F Interlocking Gearworks Chamber
const FLOOR3 = 77;      // 6.16m 3F Four-Face Clock & Belfry Deck
const EAVES = 132;      // 10.56m Tower Cornice
const DOME_TOP = 168;   // 13.44m Ribbed Verdigris Copper Dome Crown
const SPIRE_TOP = 196;  // 15.68m Brass Lightning Spire Tip

// Main Square Tower Footprint
const TOWER_X0 = 16;
const TOWER_X1 = 107;
const TOWER_Z0 = 16;
const TOWER_Z1 = 107;
const MID = 62;

const GEAR_CY = 58;     // 2F exterior gear shaft center Y
const CLOCK_CY = 104;   // 3F monumental clockface center Y

// West Exterior Boiler Steam Condensate Cooling Basin
const BASIN = Object.freeze({
  x0: 7,
  x1: 14,
  z0: 66,
  z1: 96,
  bottomVox: 7,
  rimVox: 13,
});

// Kinetic submesh node names & voxel anchor coordinates
const CLOCK_HAND_NODE = 'south_clock_hand';
const PRIMARY_GEAR_NODE = 'front_primary_gear';
const SECONDARY_GEAR_NODE = 'front_secondary_gear';
const WEST_GEAR_NODE = 'west_drive_gear';
const GATE_NODE = 'boiler_hall_gate_leaf';

const GATE_GX = 75;
const GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const GATE_GZ = TOWER_Z1 + 1; // 108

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
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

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
  doorW: 2.56,
  doorH: 2.72,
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
    widthMeters: 2.56,
    heightMeters: 2.72,
    depthM: 0.48,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_boiler_hall_portal',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 2.56,
      boundsVoxels: Object.freeze({ x0: 46, x1: 77, y0: FLOOR1 + 1, y1: FLOOR1 + 34, z0: TOWER_Z1 - 3, z1: TOWER_Z1 }),
    }),
    Object.freeze({
      id: 'north_steam_service_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.60,
      boundsVoxels: Object.freeze({ x0: 52, x1: 71, y0: FLOOR1 + 1, y1: FLOOR1 + 28, z0: TOWER_Z0, z1: TOWER_Z0 + 3 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'steam_boiler_drive_hall_1f',
      name: '一层蒸汽锅炉与主传动厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_X0 + 4),
        maxX: toLocalX(TOWER_X1 - 4),
        minZ: toLocalZ(TOWER_Z0 + 4),
        maxZ: toLocalZ(TOWER_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'brass_gearworks_chamber_2f',
      name: '二层咬合黄铜齿轮机房',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_X0 + 4),
        maxX: toLocalX(TOWER_X1 - 4),
        minZ: toLocalZ(TOWER_Z0 + 4),
        maxZ: toLocalZ(TOWER_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'clockface_pendulum_belfry_3f',
      name: '三层四面钟盘与报时塔室',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_X0 + 4),
        maxX: toLocalX(TOWER_X1 - 4),
        minZ: toLocalZ(TOWER_Z0 + 4),
        maxZ: toLocalZ(TOWER_Z1 - 4),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CLOCK_HAND_NODE,
    mode: 'clock',
    axis: Object.freeze([0, 0, -1]),
    speed: 0.25,
    pivot: Object.freeze([toLocalX(MID), toLocalY(CLOCK_CY), toLocalZ(TOWER_Z1 + 2)]),
  }),
  Object.freeze({
    node: PRIMARY_GEAR_NODE,
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(MID - 9), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 2)]),
  }),
  Object.freeze({
    node: SECONDARY_GEAR_NODE,
    mode: 'gear',
    axis: Object.freeze([0, 0, -1]),
    speed: 0.80,
    pivot: Object.freeze([toLocalX(MID + 9), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 2)]),
  }),
  Object.freeze({
    node: WEST_GEAR_NODE,
    mode: 'gear',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.65,
    pivot: Object.freeze([toLocalX(TOWER_X0 - 2), toLocalY(GEAR_CY), toLocalZ(MID)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'sock_clockwork_artisan_bench',
      label: '机巧行会精密钟表工台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(28), y: toLocalY(FLOOR1 + 10), z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR1), z: toLocalZ(54) }) }),
    }),
    Object.freeze({
      id: 'sock_steam_boiler_console',
      label: '主蒸汽锅炉压力调控炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1 + 10), z: toLocalZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR1), z: toLocalZ(76) }) }),
    }),
    Object.freeze({
      id: 'sock_condensate_cooling_basin',
      label: '西侧蒸汽冷凝蓄水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(5), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(8), y: toLocalY(BASIN.rimVox), z: toLocalZ(80) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(4), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
    }),
    Object.freeze({
      id: 'sock_horology_charter_plaque',
      label: '铁脉大都标准报时铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR1 + 16), z: toLocalZ(TOWER_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_Z1 + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_boiler_gate_control',
      label: '齿轮楼铆铁大门闸柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
    }),
    Object.freeze({
      id: 'sock_primary_gear_clutch',
      label: '黄铜主齿轮离合拉杆',
      part: PRIMARY_GEAR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR2), z: toLocalZ(94) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR2 + 12), z: toLocalZ(100) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR2), z: toLocalZ(92) }) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 17), toLocalZ(TOWER_Z1)]),
    }),
    Object.freeze({
      id: 'station_clockwork_artisan',
      kind: 'station',
      domain: 'engineering',
      socket: 'sock_clockwork_artisan_bench',
      at: Object.freeze([toLocalX(28), toLocalY(FLOOR1 + 10), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'station_steam_boiler',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_steam_boiler_console',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1 + 10), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'water_condensate_basin',
      kind: 'water',
      socket: 'sock_condensate_cooling_basin',
      at: Object.freeze([toLocalX(10), toLocalY(BASIN.rimVox - 1), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'text_horology_charter',
      kind: 'text',
      socket: 'sock_horology_charter_plaque',
      at: Object.freeze([toLocalX(40), toLocalY(FLOOR1 + 16), toLocalZ(TOWER_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'control_boiler_gate',
      kind: 'control',
      socket: 'sock_boiler_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_primary_gear',
      kind: 'control',
      socket: 'sock_primary_gear_clutch',
      node: PRIMARY_GEAR_NODE,
      at: Object.freeze([toLocalX(MID - 9), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 2)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (West boiler steam condensate cooling basin + copper overflow pour)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'boiler_condensate_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(BASIN.x0), toLocalZ(BASIN.z0)]),
        Object.freeze([toLocalX(BASIN.x1 + 1), toLocalZ(BASIN.z0)]),
        Object.freeze([toLocalX(BASIN.x1 + 1), toLocalZ(BASIN.z1 + 1)]),
        Object.freeze([toLocalX(BASIN.x0), toLocalZ(BASIN.z1 + 1)]),
      ]),
      bottomY: toLocalY(BASIN.bottomVox),
      levelY: toLocalY(BASIN.rimVox - 1),
      rimY: toLocalY(BASIN.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'steam_condensate_pour',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(BASIN.x1 - 1),
        toLocalY(BASIN.rimVox + 8),
        toLocalZ(80),
      ]),
      receiver: 'boiler_condensate_basin',
      landingXZ: Object.freeze([
        toLocalX(BASIN.x0 + 3),
        toLocalZ(80),
      ]),
      widthM: 0.16,
    }),
  ]),
});

// =============================================================================
// WINDOW & CLOCKFACE CARVING HELPERS
// =============================================================================

function carveTowerWindowZ(g, cx, y0, y1, wallZ, zSign, quoinMat, brassMat, ironMat, paneRecords) {
  const halfW = 4;
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 1, y0 - 2, faceZ - 1, cx + halfW + 1, y0 - 1, faceZ + zSign, quoinMat, 'ashlar');
  g.box(cx - halfW - 1, y1 + 1, faceZ - 1, cx + halfW + 1, y1 + 2, faceZ + zSign, brassMat, 'metal');
  g.box(cx, y0, wallZ, cx, y1, wallZ, ironMat, 'metal');
  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveTowerWindowX(g, wallX, y0, y1, cz, xSign, quoinMat, brassMat, ironMat, paneRecords) {
  const halfW = 4;
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 1, faceX + xSign, y0 - 1, cz + halfW + 1, quoinMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 1, faceX + xSign, y1 + 2, cz + halfW + 1, brassMat, 'metal');
  g.box(wallX, y0, cz, wallX, y1, cz, ironMat, 'metal');
  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

function buildClockfaceZ(g, wallZ, zSign, brassBright, brassDark, ironRiveted, paneRecords) {
  const rOuter = 16;
  const rInner = 13;
  const backZ = zSign > 0 ? wallZ - 2 : wallZ + 2;
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  // Clear recess and build glowing amber dial disc + sculpted bronze bezel ring
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dx = -rOuter; dx <= rOuter; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= rInner) {
        g.clearBox(MID + dx, CLOCK_CY + dy, Math.min(backZ, faceZ), MID + dx, CLOCK_CY + dy, Math.max(backZ, faceZ));
        g.box(MID + dx, CLOCK_CY + dy, backZ, MID + dx, CLOCK_CY + dy, backZ, PAL.clockGlow, 'emissive_glow');
      } else if (dist <= rOuter) {
        const ringMat = dist > rOuter - 1.5 ? ironRiveted : (Math.abs(dx) < 2 || Math.abs(dy) < 2 ? brassBright : brassDark);
        g.box(MID + dx, CLOCK_CY + dy, wallZ - 1, MID + dx, CLOCK_CY + dy, faceZ + zSign, ringMat, 'metal');
      }
    }
  }
  // 12 cardinal & hour brass tick bosses + center spindle hub
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const hx = MID + Math.round(Math.sin(ang) * 10.5);
    const hy = CLOCK_CY + Math.round(Math.cos(ang) * 10.5);
    g.box(hx, hy, backZ + zSign, hx, hy, backZ + zSign, ironRiveted, 'metal');
  }
  g.box(MID - 1, CLOCK_CY - 1, backZ, MID + 1, CLOCK_CY + 1, faceZ + zSign, brassBright, 'metal');

  paneRecords.push({
    position: [toLocalX(MID + 0.5), toLocalY(CLOCK_CY + 0.5), toLocalZ(faceZ + 0.5)],
    size: [round4(26 * VS), round4(26 * VS)],
    rotation: [0, 0, 0],
    tint: PAL.clockGlass,
  });
}

function buildClockfaceX(g, wallX, xSign, brassBright, brassDark, ironRiveted, paneRecords) {
  const rOuter = 16;
  const rInner = 13;
  const backX = xSign > 0 ? wallX - 2 : wallX + 2;
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      const dist = Math.hypot(dz, dy);
      if (dist <= rInner) {
        g.clearBox(Math.min(backX, faceX), CLOCK_CY + dy, MID + dz, Math.max(backX, faceX), CLOCK_CY + dy, MID + dz);
        g.box(backX, CLOCK_CY + dy, MID + dz, backX, CLOCK_CY + dy, MID + dz, PAL.clockGlow, 'emissive_glow');
      } else if (dist <= rOuter) {
        const ringMat = dist > rOuter - 1.5 ? ironRiveted : (Math.abs(dz) < 2 || Math.abs(dy) < 2 ? brassBright : brassDark);
        g.box(wallX - 1, CLOCK_CY + dy, MID + dz, faceX + xSign, CLOCK_CY + dy, MID + dz, ringMat, 'metal');
      }
    }
  }
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const hz = MID + Math.round(Math.sin(ang) * 10.5);
    const hy = CLOCK_CY + Math.round(Math.cos(ang) * 10.5);
    g.box(backX + xSign, hy, hz, backX + xSign, hy, hz, ironRiveted, 'metal');
  }
  g.box(backX, CLOCK_CY - 1, MID - 1, faceX + xSign, CLOCK_CY + 1, MID + 1, brassBright, 'metal');

  paneRecords.push({
    position: [toLocalX(faceX + 0.5), toLocalY(CLOCK_CY + 0.5), toLocalZ(MID + 0.5)],
    size: [round4(26 * VS), round4(26 * VS)],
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

  // =========================================================================
  // 1. GROUNDED STEPPED BASALT PLINTH & PLAZA APRON (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltBase, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, ENV_Z0 + 2, ENV_X1 - 2, FLOOR1, ENV_Z1 - 2, floorStoneA, 'ashlar');
  g.box(44, FLOOR1, TOWER_Z1, 79, FLOOR1, ENV_Z1, floorStoneB, 'ashlar');
  // Four corner plaza iron-capped stone bollards
  for (const [bx, bz] of [
    [ENV_X0 + 2, ENV_Z0 + 2],
    [ENV_X1 - 5, ENV_Z0 + 2],
    [ENV_X0 + 2, ENV_Z1 - 5],
    [ENV_X1 - 5, ENV_Z1 - 5],
  ]) {
    g.box(bx, FLOOR1 + 1, bz, bx + 3, FLOOR1 + 8, bz + 3, quoinStone, 'ashlar');
    g.box(bx, FLOOR1 + 9, bz, bx + 3, FLOOR1 + 10, bz + 3, brassDark, 'metal');
  }

  // =========================================================================
  // 2. THREE-STORY RIVETED GRANITE SQUARE TOWER SHELL
  // =========================================================================
  // 1F Heavy Basalt-Granite Boiler Hall Walls (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(TOWER_X0, FLOOR1 + 1, TOWER_Z0, TOWER_X1, FLOOR2 - 1, TOWER_Z0 + 3, graniteDark, 'ashlar');
  g.box(TOWER_X0, FLOOR1 + 1, TOWER_Z1 - 3, TOWER_X1, FLOOR2 - 1, TOWER_Z1, graniteDark, 'ashlar');
  g.box(TOWER_X0, FLOOR1 + 1, TOWER_Z0, TOWER_X0 + 3, FLOOR2 - 1, TOWER_Z1, graniteDark, 'ashlar');
  g.box(TOWER_X1 - 3, FLOOR1 + 1, TOWER_Z0, TOWER_X1, FLOOR2 - 1, TOWER_Z1, graniteDark, 'ashlar');

  // 2F Dressed Granite Gearworks Chamber Walls (y = FLOOR2..FLOOR3 - 1)
  g.box(TOWER_X0, FLOOR2, TOWER_Z0, TOWER_X1, FLOOR3 - 1, TOWER_Z0 + 3, graniteMid, 'ashlar');
  g.box(TOWER_X0, FLOOR2, TOWER_Z1 - 3, TOWER_X1, FLOOR3 - 1, TOWER_Z1, graniteMid, 'ashlar');
  g.box(TOWER_X0, FLOOR2, TOWER_Z0, TOWER_X0 + 3, FLOOR3 - 1, TOWER_Z1, graniteMid, 'ashlar');
  g.box(TOWER_X1 - 3, FLOOR2, TOWER_Z0, TOWER_X1, FLOOR3 - 1, TOWER_Z1, graniteMid, 'ashlar');

  // 3F Pale Ashlar Clockface Belfry Walls (y = FLOOR3..EAVES)
  g.box(TOWER_X0, FLOOR3, TOWER_Z0, TOWER_X1, EAVES, TOWER_Z0 + 3, graniteLight, 'ashlar');
  g.box(TOWER_X0, FLOOR3, TOWER_Z1 - 3, TOWER_X1, EAVES, TOWER_Z1, graniteLight, 'ashlar');
  g.box(TOWER_X0, FLOOR3, TOWER_Z0, TOWER_X0 + 3, EAVES, TOWER_Z1, graniteLight, 'ashlar');
  g.box(TOWER_X1 - 3, FLOOR3, TOWER_Z0, TOWER_X1, EAVES, TOWER_Z1, graniteLight, 'ashlar');

  // 2F & 3F Solid Interior Floor Slabs (cut cleanly for staircases below)
  g.box(TOWER_X0 + 4, FLOOR2 - 1, TOWER_Z0 + 4, TOWER_X1 - 4, FLOOR2, TOWER_Z1 - 4, floorStoneA, 'ashlar');
  g.box(TOWER_X0 + 4, FLOOR3 - 1, TOWER_Z0 + 4, TOWER_X1 - 4, FLOOR3, TOWER_Z1 - 4, floorStoneB, 'ashlar');

  // Four Heavy Quoined Corner Bastion Piers + Continuous Copper Steam Exhaust Risers
  for (const [cx, cz, sx, sz] of [
    [TOWER_X0 - 2, TOWER_Z0 - 2, -1, -1],
    [TOWER_X1 - 5, TOWER_Z0 - 2, 1, -1],
    [TOWER_X0 - 2, TOWER_Z1 - 5, -1, 1],
    [TOWER_X1 - 5, TOWER_Z1 - 5, 1, 1],
  ]) {
    g.box(cx, FLOOR1 + 1, cz, cx + 7, EAVES + 2, cz + 7, quoinStone, 'ashlar');
    // Riveted iron corner strapping bands every 18 voxels
    for (let by = FLOOR1 + 12; by <= EAVES; by += 18) {
      g.box(cx - 1, by, cz - 1, cx + 8, by + 1, cz + 8, ironRiveted, 'metal');
    }
    // Exterior vertical copper steam exhaust riser pipe climbing each corner
    const px = sx < 0 ? cx - 2 : cx + 8;
    const pz = sz < 0 ? cz - 2 : cz + 8;
    g.box(px - 1, FLOOR1 + 1, pz - 1, px + 1, EAVES + 12, pz + 1, copperRed, 'metal');
    g.box(px - 2, EAVES + 12, pz - 2, px + 2, EAVES + 14, pz + 2, brassBright, 'metal');
    // Pipe brackets tying riser solidly into corner pier every 16 voxels
    for (let ty = FLOOR1 + 10; ty <= EAVES; ty += 16) {
      g.box(Math.min(px, cx + 3), ty, Math.min(pz, cz + 3), Math.max(px, cx + 3), ty + 2, Math.max(pz, cz + 3), ironPlate, 'metal');
    }
  }

  // Horizontal Riveted Iron & Brass Story Belt Courses + Heavy Dentil Cornice
  for (const [by, mat, kind] of [
    [FLOOR2 - 1, ironRiveted, 'metal'],
    [FLOOR2 + 1, brassDark, 'metal'],
    [FLOOR3 - 1, ironRiveted, 'metal'],
    [FLOOR3 + 1, brassBright, 'metal'],
    [EAVES - 3, ironRiveted, 'metal'],
    [EAVES - 1, quoinStone, 'ashlar'],
    [EAVES + 1, brassDark, 'metal'],
  ]) {
    g.box(TOWER_X0 - 2, by, TOWER_Z0 - 2, TOWER_X1 + 2, by + 1, TOWER_Z0 + 1, mat, kind);
    g.box(TOWER_X0 - 2, by, TOWER_Z1 - 1, TOWER_X1 + 2, by + 1, TOWER_Z1 + 2, mat, kind);
    g.box(TOWER_X0 - 2, by, TOWER_Z0 - 2, TOWER_X0 + 1, by + 1, TOWER_Z1 + 2, mat, kind);
    g.box(TOWER_X1 - 1, by, TOWER_Z0 - 2, TOWER_X1 + 2, by + 1, TOWER_Z1 + 2, mat, kind);
  }

  // =========================================================================
  // 3. SOUTH ARCHED BOILER PORTAL (+Z) & NORTH STEAM SERVICE DOOR (-Z)
  // =========================================================================
  // South Main Portal (X = 46..77, y = 6..39 -> 2.56m x 2.72m, ZERO glass)
  g.clearBox(46, FLOOR1 + 1, TOWER_Z1 - 4, 77, FLOOR1 + 34, TOWER_Z1 + 2);
  for (let dx = -16; dx <= 15; dx += 1) {
    const gx = MID + dx;
    const archY = Math.round(FLOOR1 + 24 + Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.62);
    if (archY < FLOOR1 + 35) {
      g.box(gx, archY + 1, TOWER_Z1 - 3, gx, FLOOR1 + 35, TOWER_Z1, graniteDark, 'ashlar');
    }
    const ringMat = (dx & 3) === 0 ? brassBright : ironRiveted;
    g.box(gx, archY, TOWER_Z1, gx, archY + 2, TOWER_Z1 + 2, ringMat, 'metal');
  }
  // Portal flank bronze-capped pilasters & glowing steam lamps (`emissive_glow` 2x2x2)
  for (const px of [42, 78]) {
    g.box(px, FLOOR1 + 1, TOWER_Z1, px + 3, FLOOR1 + 35, TOWER_Z1 + 2, quoinStone, 'ashlar');
    g.box(px + 1, FLOOR1 + 22, TOWER_Z1 + 2, px + 2, FLOOR1 + 24, TOWER_Z1 + 3, PAL.clockGlow, 'emissive_glow');
    g.box(px, FLOOR1 + 25, TOWER_Z1 + 2, px + 3, FLOOR1 + 26, TOWER_Z1 + 4, copperDark, 'metal');
  }
  // North Rear Steam Service Door (X = 52..71, y = 6..33 -> 1.60m x 2.24m)
  g.clearBox(52, FLOOR1 + 1, TOWER_Z0 - 2, 71, FLOOR1 + 28, TOWER_Z0 + 4);
  g.box(49, FLOOR1 + 1, TOWER_Z0 - 1, 51, FLOOR1 + 29, TOWER_Z0 + 1, quoinStone, 'ashlar');
  g.box(72, FLOOR1 + 1, TOWER_Z0 - 1, 74, FLOOR1 + 29, TOWER_Z0 + 1, quoinStone, 'ashlar');
  g.box(49, FLOOR1 + 29, TOWER_Z0 - 1, 74, FLOOR1 + 31, TOWER_Z0 + 1, copperRed, 'metal');

  // =========================================================================
  // 4. 2F GEAR-HOUSING SHAFTS, EAST FREIGHT HOIST & WEST CONDENSATE BASIN
  // =========================================================================
  // Iron drive axles projecting from South (+Z) and West (-X) 2F walls for kinetic gears
  g.box(MID - 10, GEAR_CY - 1, TOWER_Z1 - 2, MID - 8, GEAR_CY + 1, TOWER_Z1 + 3, ironRiveted, 'metal');
  g.box(MID + 8, GEAR_CY - 1, TOWER_Z1 - 2, MID + 10, GEAR_CY + 1, TOWER_Z1 + 3, ironRiveted, 'metal');
  g.box(TOWER_X0 - 3, GEAR_CY - 1, MID - 1, TOWER_X0 + 2, GEAR_CY + 1, MID + 1, ironRiveted, 'metal');

  // East (+X) Counterweight Iron-Chain Freight Hoist Platform & Overhead Derrick Beam
  g.box(TOWER_X1 + 1, FLOOR1 + 1, 48, TOWER_X1 + 10, FLOOR1 + 4, 76, ironPlate, 'metal');
  g.box(TOWER_X1 + 2, FLOOR1 + 5, 50, TOWER_X1 + 9, FLOOR1 + 11, 57, oakDark, 'timber'); // cargo crate
  g.box(TOWER_X1 + 1, FLOOR2 + 24, 58, TOWER_X1 + 10, FLOOR2 + 28, 66, ironRiveted, 'metal'); // derrick arm
  g.box(TOWER_X1 + 7, FLOOR1 + 5, 61, TOWER_X1 + 8, FLOOR2 + 24, 62, ironRiveted, 'metal'); // vertical hoist chain
  g.box(TOWER_X1 + 5, FLOOR2 + 8, 59, TOWER_X1 + 9, FLOOR2 + 16, 64, brassDark, 'metal'); // counterweight block

  // West (-X) Dry-Carved Boiler Steam Condensate Cooling Basin (`waterLayout` v2)
  g.box(BASIN.x0 - 2, FLOOR1 + 1, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, quoinStone, 'ashlar');
  g.box(BASIN.x0 - 2, BASIN.rimVox - 1, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, ironRiveted, 'metal');
  g.clearBox(BASIN.x0, BASIN.bottomVox, BASIN.z0, BASIN.x1, BASIN.rimVox + 2, BASIN.z1);
  // Copper condensate overflow spout projecting from West tower wall above basin
  g.box(BASIN.x1 - 2, BASIN.rimVox + 7, 79, TOWER_X0 + 1, BASIN.rimVox + 9, 81, copperRed, 'metal');

  // =========================================================================
  // 5. TWO CONTINUOUS 18-STEP L-SHAPED STAIRCASES (1F -> 2F -> 3F)
  // =========================================================================
  // STAIR 1 (1F y=5 -> 2F y=41): East Flight 1A (X=89..102, Z=82->47) + NE Landing + North Flight 1B (Z=33..46, X=88->53)
  g.clearBox(89, FLOOR2 - 1, 33, 102, FLOOR3 - 2, 83);
  g.clearBox(53, FLOOR2 - 1, 33, 89, FLOOR3 - 2, 46);
  for (let i = 0; i < 9; i += 1) {
    const sz1 = 82 - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 2 * (i + 1); // 7..23
    g.box(89, FLOOR1 + 1, sz0, 102, sy - 1, sz1, graniteDark, 'ashlar');
    g.box(89, sy, sz0, 102, sy, sz1, ironPlate, 'metal');
  }
  g.box(89, FLOOR1 + 1, 33, 102, 22, 46, graniteDark, 'ashlar');
  g.box(89, 23, 33, 102, 23, 46, ironPlate, 'metal');
  for (let j = 0; j < 9; j += 1) {
    const sx1 = 88 - j * 4;
    const sx0 = sx1 - 3;
    const sy = 23 + 2 * (j + 1); // 25..41
    g.box(sx0, FLOOR1 + 1, 33, sx1, sy - 1, 46, graniteDark, 'ashlar');
    g.box(sx0, sy, 33, sx1, sy, 46, ironPlate, 'metal');
  }

  // STAIR 2 (2F y=41 -> 3F y=77): West Flight 2A (X=21..34, Z=42->77) + SW Landing + South Flight 2B (Z=78..91, X=35->70)
  g.clearBox(21, FLOOR3 - 1, 42, 34, EAVES - 2, 91);
  g.clearBox(34, FLOOR3 - 1, 78, 70, EAVES - 2, 91);
  for (let i = 0; i < 9; i += 1) {
    const sz0 = 42 + i * 4;
    const sz1 = sz0 + 3;
    const sy = FLOOR2 + 2 * (i + 1); // 43..59
    g.box(21, FLOOR2 + 1, sz0, 34, sy - 1, sz1, graniteMid, 'ashlar');
    g.box(21, sy, sz0, 34, sy, sz1, ironPlate, 'metal');
  }
  g.box(21, FLOOR2 + 1, 78, 34, 58, 91, graniteMid, 'ashlar');
  g.box(21, 59, 78, 34, 59, 91, ironPlate, 'metal');
  for (let j = 0; j < 9; j += 1) {
    const sx0 = 35 + j * 4;
    const sx1 = sx0 + 3;
    const sy = 59 + 2 * (j + 1); // 61..77
    g.box(sx0, FLOOR2 + 1, 78, sx1, sy - 1, 91, graniteMid, 'ashlar');
    g.box(sx0, sy, 78, sx1, sy, 91, ironPlate, 'metal');
  }

  // =========================================================================
  // 6. INTERIOR 1F STEAM BOILER CORE & ARTISAN BENCH (CLEAR OF STAIRS)
  // =========================================================================
  // Central cylindrical copper-and-iron steam boiler (X = 56..68, Z = 54..66) with glowing firebox
  g.box(56, FLOOR1 + 1, 54, 68, FLOOR1 + 26, 66, ironRiveted, 'metal');
  g.box(57, FLOOR1 + 12, 55, 67, FLOOR1 + 24, 65, copperRed, 'metal');
  g.box(59, FLOOR1 + 3, 66, 65, FLOOR1 + 8, 67, PAL.boilerEmber, 'emissive_glow'); // front firebox grate
  // Vertical brass drive shaft rising cleanly through central bay
  g.box(61, FLOOR1 + 27, 59, 63, EAVES, 61, brassDark, 'metal');
  // 1F Clockwork Artisan Workbench (W bay: X = 23..32, Z = 46..62)
  g.box(23, FLOOR1 + 1, 46, 32, FLOOR1 + 9, 62, oakDark, 'timber');
  g.box(24, FLOOR1 + 10, 48, 31, FLOOR1 + 11, 60, brassBright, 'metal');

  // =========================================================================
  // 7. FOUR MONUMENTAL CLOCKFACES (3F) & 8 RECESSED WORKSHOP WINDOWS (1F/2F)
  // =========================================================================
  buildClockfaceZ(g, TOWER_Z1 - 1, 1, brassBright, brassDark, ironRiveted, paneRecords);
  buildClockfaceZ(g, TOWER_Z0 + 1, -1, brassBright, brassDark, ironRiveted, paneRecords);
  buildClockfaceX(g, TOWER_X0 + 1, -1, brassBright, brassDark, ironRiveted, paneRecords);
  buildClockfaceX(g, TOWER_X1 - 1, 1, brassBright, brassDark, ironRiveted, paneRecords);

  // 1F & 2F recessed workshop windows (8 panes -> total 12 glassPanes)
  for (const wx of [34, 90]) {
    carveTowerWindowZ(g, wx, FLOOR1 + 14, FLOOR1 + 28, TOWER_Z1 - 1, 1, quoinStone, brassDark, ironRiveted, paneRecords);
    carveTowerWindowZ(g, wx, FLOOR2 + 12, FLOOR2 + 26, TOWER_Z0 + 1, -1, quoinStone, brassDark, ironRiveted, paneRecords);
  }
  for (const wz of [38, 86]) {
    carveTowerWindowX(g, TOWER_X0 + 1, FLOOR1 + 14, FLOOR1 + 28, wz, -1, quoinStone, brassDark, ironRiveted, paneRecords);
    carveTowerWindowX(g, TOWER_X1 - 1, FLOOR2 + 12, FLOOR2 + 26, wz, 1, quoinStone, brassDark, ironRiveted, paneRecords);
  }

  // =========================================================================
  // 8. RIBBED VERDIGRIS COPPER DOME, GLOWING BEACON LANTERN & BRASS SPIRE
  // =========================================================================
  // Watertight octagonal-stepped ribbed verdigris copper dome (y = EAVES + 1..DOME_TOP)
  const domeH = DOME_TOP - EAVES;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const gy = EAVES + dy;
    const t = dy / domeH;
    const r = Math.max(8, Math.round(47 * Math.cos(t * Math.PI * 0.44)));
    const x0 = MID - r;
    const x1 = MID + r;
    const z0 = MID - r;
    const z1 = MID + r;
    const dMat = dy % 5 === 0 ? verdigrisDark : verdigrisMain;
    g.box(x0, gy, z0, x1, gy, z1, dMat, 'metal');
    // Raised brass meridian ribs on N/S/E/W centerlines
    g.box(MID - 1, gy, z0 - 1, MID + 1, gy, z0, brassBright, 'metal');
    g.box(MID - 1, gy, z1, MID + 1, gy, z1 + 1, brassBright, 'metal');
    g.box(x0 - 1, gy, MID - 1, x0, gy, MID + 1, brassBright, 'metal');
    g.box(x1, gy, MID - 1, x1 + 1, gy, MID + 1, brassBright, 'metal');
  }
  // Open wrought-iron beacon lantern cupola (y = DOME_TOP + 1..DOME_TOP + 13) with blazing core
  g.box(MID - 9, DOME_TOP + 1, MID - 9, MID + 9, DOME_TOP + 3, MID + 9, ironRiveted, 'metal');
  for (const [lx, lz] of [
    [MID - 7, MID - 7],
    [MID + 6, MID - 7],
    [MID - 7, MID + 6],
    [MID + 6, MID + 6],
  ]) {
    g.box(lx, DOME_TOP + 4, lz, lx + 1, DOME_TOP + 12, lz + 1, ironRiveted, 'metal');
  }
  g.box(MID - 3, DOME_TOP + 4, MID - 3, MID + 3, DOME_TOP + 11, MID + 3, PAL.beaconAmber, 'emissive_glow');
  g.box(MID - 9, DOME_TOP + 12, MID - 9, MID + 9, DOME_TOP + 14, MID + 9, verdigrisDark, 'metal');
  // Tapered brass lightning-conductor spire (y = DOME_TOP + 15..SPIRE_TOP)
  g.box(MID - 5, DOME_TOP + 15, MID - 5, MID + 5, DOME_TOP + 18, MID + 5, brassDark, 'metal');
  g.box(MID - 3, DOME_TOP + 19, MID - 3, MID + 3, DOME_TOP + 22, MID + 3, brassBright, 'metal');
  g.box(MID - 1, DOME_TOP + 23, MID - 1, MID + 1, SPIRE_TOP, MID + 1, brassBright, 'metal');

  // Four wrought-iron banner crossbars on all 4 facades (`clothParts`)
  g.box(MID - 3, FLOOR3 - 4, TOWER_Z1 + 1, MID + 3, FLOOR3 - 4, TOWER_Z1 + 4, ironRiveted, 'metal');
  g.box(MID - 3, FLOOR3 - 4, TOWER_Z0 - 4, MID + 3, FLOOR3 - 4, TOWER_Z0 - 1, ironRiveted, 'metal');
  g.box(TOWER_X0 - 4, FLOOR3 - 4, MID - 3, TOWER_X0 - 1, FLOOR3 - 4, MID + 3, ironRiveted, 'metal');
  g.box(TOWER_X1 + 1, FLOOR3 - 4, MID - 3, TOWER_X1 + 4, FLOOR3 - 4, MID + 3, ironRiveted, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildClockHandSubGrid() {
  // Sculpted brass hour & minute clock hands centered at (8, 8) inside 17 x 17 x 2
  const cg = new VoxelCraftGrid(17, 17, 2, { voxelSizeMeters: VS });
  const ironRiveted = paint('metal', PAL.ironRiveted);
  const brassBright = paint('metal', PAL.brassBright);

  // Center spindle hub
  cg.box(7, 7, 0, 9, 9, 1, brassBright, 'metal');
  // Long vertical minute hand pointing to 12 o'clock (y = 8..16)
  cg.box(8, 8, 0, 8, 16, 1, ironRiveted, 'metal');
  cg.box(7, 14, 0, 9, 15, 1, brassBright, 'metal');
  // Shorter hour hand pointing to 3 o'clock (x = 8..14)
  cg.box(8, 8, 0, 14, 8, 1, ironRiveted, 'metal');
  cg.box(12, 7, 0, 13, 9, 1, brassBright, 'metal');
  return cg;
}

function buildGearZSubGrid(size, isBrass) {
  // Toothed gear wheel facing +Z, centered at (c, c) inside size x size x 3
  const gg = new VoxelCraftGrid(size, size, 3, { voxelSizeMeters: VS });
  const rimMat = paint('metal', isBrass ? PAL.brassBright : PAL.copperRed);
  const spokeMat = paint('metal', isBrass ? PAL.brassDark : PAL.copperDark);
  const hubMat = paint('metal', PAL.ironRiveted);
  const c = Math.floor(size / 2);
  const rOuter = c - 1;
  const rInner = Math.max(2, c - 4);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x - c;
      const dy = y - c;
      const dist = Math.hypot(dx, dy);
      if (dist <= 2.2) {
        gg.box(x, y, 0, x, y, 2, hubMat, 'metal');
      } else if (dist >= rInner && dist <= rOuter) {
        gg.box(x, y, 0, x, y, 2, rimMat, 'metal');
      } else if (dist > rOuter && dist <= c + 0.3) {
        const ang = Math.atan2(dy, dx);
        const tooth = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12);
        if ((tooth & 1) === 0) gg.box(x, y, 0, x, y, 2, rimMat, 'metal');
      } else if (dist < rInner && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
        gg.box(x, y, 1, x, y, 1, spokeMat, 'metal');
      }
    }
  }
  return gg;
}

function buildGearXSubGrid(size) {
  // Toothed brass flywheel gear facing -X, centered at (1, c, c) inside 3 x size x size
  const gg = new VoxelCraftGrid(3, size, size, { voxelSizeMeters: VS });
  const rimMat = paint('metal', PAL.brassBright);
  const spokeMat = paint('metal', PAL.brassDark);
  const hubMat = paint('metal', PAL.ironRiveted);
  const c = Math.floor(size / 2);
  const rOuter = c - 1;
  const rInner = Math.max(2, c - 4);

  for (let y = 0; y < size; y += 1) {
    for (let z = 0; z < size; z += 1) {
      const dz = z - c;
      const dy = y - c;
      const dist = Math.hypot(dz, dy);
      if (dist <= 2.2) {
        gg.box(0, y, z, 2, y, z, hubMat, 'metal');
      } else if (dist >= rInner && dist <= rOuter) {
        gg.box(0, y, z, 2, y, z, rimMat, 'metal');
      } else if (dist > rOuter && dist <= c + 0.3) {
        const ang = Math.atan2(dy, dz);
        const tooth = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12);
        if ((tooth & 1) === 0) gg.box(0, y, z, 2, y, z, rimMat, 'metal');
      } else if (dist < rInner && (Math.abs(dz) <= 1 || Math.abs(dy) <= 1)) {
        gg.box(1, y, z, 1, y, z, spokeMat, 'metal');
      }
    }
  }
  return gg;
}

function buildGateLeafSubGrid() {
  // Riveted iron & brass boiler hall gate leaf (10 x 28 x 3)
  const gg = new VoxelCraftGrid(10, 28, 3, { voxelSizeMeters: VS });
  const ironRiveted = paint('metal', PAL.ironRiveted);
  const ironPlate = paint('metal', PAL.ironPlate);
  const brassDark = paint('metal', PAL.brassDark);

  gg.box(0, 0, 0, 9, 27, 2, ironPlate, 'metal');
  gg.box(0, 0, 0, 1, 27, 2, ironRiveted, 'metal');
  gg.box(8, 0, 0, 9, 27, 2, ironRiveted, 'metal');
  gg.box(0, 5, 0, 9, 6, 2, brassDark, 'metal');
  gg.box(0, 15, 0, 9, 16, 2, brassDark, 'metal');
  gg.box(0, 24, 0, 9, 27, 2, ironRiveted, 'metal');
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
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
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

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildClocktowerGrid(paneRecords);

  const handGrid = buildClockHandSubGrid();
  const primaryGearGrid = buildGearZSubGrid(21, true);
  const secondaryGearGrid = buildGearZSubGrid(15, false);
  const westGearGrid = buildGearXSubGrid(19);
  const gateGrid = buildGateLeafSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(handGrid, CLOCK_HAND_NODE);
  ctx?.inspectGrid?.(primaryGearGrid, PRIMARY_GEAR_NODE);
  ctx?.inspectGrid?.(secondaryGearGrid, SECONDARY_GEAR_NODE);
  ctx?.inspectGrid?.(westGearGrid, WEST_GEAR_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 - 13), toLocalZ(TOWER_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 - 13), toLocalZ(TOWER_Z0 - 3.5)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCrimson,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_X0 - 3.5), toLocalY(FLOOR3 - 13), toLocalZ(MID)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_X1 + 3.5), toLocalY(FLOOR3 - 13), toLocalZ(MID)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.08,
      phase: 2.3,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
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
    waterLayout,
  });

  // Attach 5 real separable kinetic child submeshes (centered cleanly on axles, ZERO double offset)
  attachKineticChild(
    handle,
    CLOCK_HAND_NODE,
    handGrid,
    [toLocalX(MID), toLocalY(CLOCK_CY - 1), toLocalZ(TOWER_Z1 + 2)],
    [toLocalX(MID), toLocalY(CLOCK_CY), toLocalZ(TOWER_Z1 + 2)],
    lodLevel
  );
  attachKineticChild(
    handle,
    PRIMARY_GEAR_NODE,
    primaryGearGrid,
    [toLocalX(MID - 9), toLocalY(GEAR_CY - 10), toLocalZ(TOWER_Z1 + 2)],
    [toLocalX(MID - 9), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 2)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SECONDARY_GEAR_NODE,
    secondaryGearGrid,
    [toLocalX(MID + 9), toLocalY(GEAR_CY - 7), toLocalZ(TOWER_Z1 + 2)],
    [toLocalX(MID + 9), toLocalY(GEAR_CY), toLocalZ(TOWER_Z1 + 2)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WEST_GEAR_NODE,
    westGearGrid,
    [toLocalX(TOWER_X0 - 2), toLocalY(GEAR_CY - 9), toLocalZ(MID)],
    [toLocalX(TOWER_X0 - 2), toLocalY(GEAR_CY), toLocalZ(MID)],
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
