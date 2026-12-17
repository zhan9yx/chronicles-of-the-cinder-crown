/**
 * @file src/content/packs/settlement_layouts/p4s2_twin_tower_barbican_gatehouse.js
 * Phase 4 (Wave P4B10 Seat neon02) Building Upgrade:
 * `c1_settle_landmark_twin_tower_barbican_gatehouse` (双塔吊闸瓮城大城门 / Twin-Tower Portcullis Barbican Gatehouse).
 *
 * Kingdom of Morningstar Grand Barbican Landmark (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded anti-sapping bluestone plinth & through-carriageway apron (`minY = 0`) with
 *   monumental `+Z` / `-Z` barrel-vaulted stone archways (`3.44m` wide x `2.64m` tall, zero glass),
 *   3D carved voussoir rings, brass keystone crests, and half-raised spiked iron portcullis grille.
 * - Twin flanking quantized octagonal bastion towers crowned with corbelled machicolations,
 *   crenellated battlements, steep blue-slate octagonal spires, and brass-gold finials.
 * - Walkable 3-story fortress interior (`1F 0.40m -> 2F 3.28m -> 3F 6.16m`) connected by two
 *   mirror-symmetric 12-step L-shaped interior stone staircases with full capsule headroom cutouts
 *   (`levels_disconnected = false`).
 * - Exterior guardhouse stone horse-watering trough fed by a bronze spout (`waterLayout` v2),
 *   nocturnal gatehouse braziers & watchtower beacon lanterns (`emissive_glow` / `emissive_rune` >= 2x2x2),
 *   14 recessed glazed watch windows (`glassPanes`), and 6 royal Morningstar heraldic banners (`clothParts`).
 * - 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `barbican_gate_leaf` (`mode: 'actuator', travel: 'rotate'`), `west_winch_gear` & `east_winch_gear`
 *   (`mode: 'gear'`), and `barbican_watch_sign` (`mode: 'oscillate'`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_landmark_twin_tower_barbican_gatehouse';

const VS = 0.08;
const GRID_W = 196;
const GRID_H = 176;
const GRID_D = 112;

// Grounded occupied footprint envelope: X = 10..185 (14.08m), Z = 6..105 (8.00m)
const ENV_X0 = 10;
const ENV_X1 = 185;
const ENV_Z0 = 6;
const ENV_Z1 = 105;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 98.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 56.0

const GRADE = 0;
const FLOOR1 = 5;   // 0.40m 1F Carriageway & Twin Guardrooms
const FLOOR2 = 41;  // 3.28m 2F Portcullis Winch Chamber
const FLOOR3 = 77;  // 6.16m 3F Crenellated Rampart & Watch Gallery

const CX = 98;
const CZ = 56;
const WT_X = 40;
const ET_X = 156;
const TZ = 56;
const TOWER_R = 28;

// Exterior East Apron Guardhouse Water Trough (`waterLayout` v2)
const TROUGH = Object.freeze({
  x0: 150,
  x1: 166,
  z0: 90,
  z1: 100,
  bottomVox: 6,
  rimVox: 14,
});

// Kinetic submesh anchor coordinates (voxel space)
const GATE_NODE = 'barbican_gate_leaf';
const GATE_GX = 78;
const GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const GATE_GZ = 34;

const WEST_GEAR_NODE = 'west_winch_gear';
const WEST_GEAR_GX = 82;
const WEST_GEAR_GY = 46; // height 14v -> 46..60, centered at 53
const WEST_GEAR_GZ = CZ;

const EAST_GEAR_NODE = 'east_winch_gear';
const EAST_GEAR_GX = 114;
const EAST_GEAR_GY = 46; // height 14v -> 46..60, centered at 53
const EAST_GEAR_GZ = CZ;

const SIGN_NODE = 'barbican_watch_sign';
const SIGN_GX = 71;
const SIGN_GY = 22; // height 11v -> 22..33, hung from bracket at y=33
const SIGN_GZ = 84;

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  plinthDark:   0x454b54,
  plinthMid:    0x59606b,
  stoneMain:    0x8d897f,
  stoneLight:   0xa8a296,
  stoneDark:    0x696864,
  stoneTrim:    0xc2bba8,
  cobbleA:      0x6e6c67,
  cobbleB:      0x7d7a73,
  cobbleDark:   0x54534f,
  slateBlue:    0x33475e,
  slateDark:    0x243345,
  slateLight:   0x49617d,
  timberDark:   0x4a3322,
  timberMid:    0x6b4b32,
  timberPlank:  0x8a6443,
  ironDark:     0x2b2f36,
  ironMid:      0x474d57,
  brassGold:    0xd1a23d,
  brassDark:    0x997326,
  bannerRed:    0x9e242b,
  bannerGold:   0xd8ad45,
  windowGlass:  0x9ec5e6,
  fireCore:     0xff9a2e,
  fireBright:   0xffdf78,
  runeGlow:     0xffe08a,
  parchment:    0xd9cfb8,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  name: '双塔吊闸瓮城大城门',
  nameEn: 'Twin-Tower Portcullis Barbican Gatehouse',
  shortName: 'twin_tower_barbican_gatehouse',
  category: 'building',
  polityId: 'kingdom_morningstar',
  premisesCategory: 'infrastructure_barbican_gatehouse',
  throughPassage: true,
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: 105,
  plan: Object.freeze([WT_X - TOWER_R, ET_X + TOWER_R, TZ - TOWER_R, TZ + TOWER_R]),
  minY: 0,
  doorW: 3.44,
  doorH: 2.64,
});

export const facadePlan = Object.freeze({
  a: WT_X - TOWER_R,
  b: ET_X + TOWER_R,
  c: TZ - TOWER_R,
  d: TZ + TOWER_R,
  mid: CX,
  grade: GRADE,
  plate: 105,
  facing: '+Z',
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2), toLocalY(FLOOR3)]),
  door: Object.freeze({
    id: 'south_outer_carriageway_arch',
    axis: 'z',
    x: toLocalX(CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(80),
    widthMeters: 3.44,
    heightMeters: 2.64,
    depthM: 0.64,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_outer_carriageway_arch',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 3.44,
      boundsVoxels: Object.freeze({
        x0: 77,
        x1: 119,
        y0: FLOOR1 + 1,
        y1: 38,
        z0: 76,
        z1: 82,
      }),
    }),
    Object.freeze({
      id: 'north_inner_carriageway_arch',
      face: 'back',
      axis: 'z',
      clearWidthMeters: 3.44,
      boundsVoxels: Object.freeze({
        x0: 77,
        x1: 119,
        y0: FLOOR1 + 1,
        y1: 38,
        z0: 30,
        z1: 36,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'barbican_carriageway_and_guardrooms_1f',
      name: '一层瓮城主券洞与东西卫戍室',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WT_X - 23),
        maxX: toLocalX(ET_X + 23),
        minZ: toLocalZ(TZ - 23),
        maxZ: toLocalZ(TZ + 23),
      }),
    }),
    Object.freeze({
      id: 'portcullis_winch_chamber_2f',
      name: '二层千斤吊闸绞盘机室',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(WT_X - 23),
        maxX: toLocalX(ET_X + 23),
        minZ: toLocalZ(TZ - 23),
        maxZ: toLocalZ(TZ + 23),
      }),
    }),
    Object.freeze({
      id: 'rampart_wall_walk_3f',
      name: '三层堞口巡城马道与角楼哨廊',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(WT_X - 23),
        maxX: toLocalX(ET_X + 23),
        minZ: toLocalZ(TZ - 23),
        maxZ: toLocalZ(TZ + 23),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.45,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: WEST_GEAR_NODE,
    mode: 'gear',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.48,
    pivot: Object.freeze([toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY + 7), toLocalZ(WEST_GEAR_GZ)]),
  }),
  Object.freeze({
    node: EAST_GEAR_NODE,
    mode: 'gear',
    axis: Object.freeze([1, 0, 0]),
    speed: -0.48,
    pivot: Object.freeze([toLocalX(EAST_GEAR_GX), toLocalY(EAST_GEAR_GY + 7), toLocalZ(EAST_GEAR_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.35,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'infrastructure_barbican_gatehouse',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_outer_carriageway_portal',
      label: '瓮城南向主券洞城门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(68) }) }),
    }),
    Object.freeze({
      id: 'sock_barbican_gate_actuator',
      label: '内闸铁木城门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: toLocalY(FLOOR1), z: toLocalZ(44) }) }),
    }),
    Object.freeze({
      id: 'sock_portcullis_winch_control',
      label: '二层千斤吊闸绞盘机括',
      part: WEST_GEAR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR2), z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR2 + 10), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR2), z: toLocalZ(44) }) }),
    }),
    Object.freeze({
      id: 'sock_east_toll_checkpoint',
      label: '东塔卫戍关税查验台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(158), y: toLocalY(FLOOR1), z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: toLocalY(FLOOR1 + 10), z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(156), y: toLocalY(FLOOR1), z: toLocalZ(64) }) }),
    }),
    Object.freeze({
      id: 'sock_west_munition_chest',
      label: '西塔城防军械补给箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 6), z: toLocalZ(40) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'sock_guard_water_trough',
      label: '东侧卫戍饮马石水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(158), y: toLocalY(FLOOR1), z: toLocalZ(103) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(158), y: toLocalY(TROUGH.rimVox), z: toLocalZ(100) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(158), y: toLocalY(FLOOR1), z: toLocalZ(104) }) }),
    }),
    Object.freeze({
      id: 'sock_checkpoint_herald_sign',
      label: '晨星王国关防徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(71), y: toLocalY(FLOOR1), z: toLocalZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(71), y: toLocalY(26), z: toLocalZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(71), y: toLocalY(FLOOR1), z: toLocalZ(92) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_outer_carriageway',
      kind: 'door',
      socket: 'sock_outer_carriageway_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 16), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'control_barbican_gate',
      kind: 'control',
      socket: 'sock_barbican_gate_actuator',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_portcullis_winch',
      kind: 'control',
      socket: 'sock_portcullis_winch_control',
      node: WEST_GEAR_NODE,
      at: Object.freeze([toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY + 7), toLocalZ(WEST_GEAR_GZ)]),
    }),
    Object.freeze({
      id: 'station_east_toll_post',
      kind: 'station',
      domain: 'guard_post',
      socket: 'sock_east_toll_checkpoint',
      at: Object.freeze([toLocalX(166), toLocalY(FLOOR1 + 10), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'storage_west_munitions',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'ammo', 'supply']),
      socket: 'sock_west_munition_chest',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 6), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'water_guard_trough',
      kind: 'water',
      socket: 'sock_guard_water_trough',
      at: Object.freeze([toLocalX(158), toLocalY(TROUGH.rimVox - 2), toLocalZ(95)]),
    }),
    Object.freeze({
      id: 'text_morningstar_sign',
      kind: 'text',
      socket: 'sock_checkpoint_herald_sign',
      at: Object.freeze([toLocalX(71), toLocalY(26), toLocalZ(84)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (Exterior East guardhouse horse-watering trough + bronze spout pour)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'barbican_guard_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z1 + 1)]),
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z1 + 1)]),
      ]),
      bottomY: toLocalY(TROUGH.bottomVox),
      levelY: toLocalY(TROUGH.rimVox - 2),
      rimY: toLocalY(TROUGH.rimVox),
      waveM: 0.014,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'barbican_trough_spout',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(158),
        toLocalY(19),
        toLocalZ(89),
      ]),
      receiver: 'barbican_guard_trough',
      landingXZ: Object.freeze([
        toLocalX(158),
        toLocalZ(93),
      ]),
      widthM: 0.16,
    }),
  ]),
});

// =============================================================================
// OCTAGONAL & ARCHITECTURE HELPERS
// =============================================================================

function inOctagon(dx, dz, r, quantShift = 2) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const qx = (ax >> quantShift) << quantShift;
  const qz = (az >> quantShift) << quantShift;
  return ax <= r && az <= r && qx + qz <= Math.round(r * 1.42);
}

function drawOctagonRing(g, cx, cz, y0, y1, rOut, rIn, mat, kind, quantShift = 2) {
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      if (inOctagon(dx, dz, rOut, quantShift) && (rIn < 0 || !inOctagon(dx, dz, rIn, quantShift))) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, kind);
      }
    }
  }
}

function drawOctagonDisc(g, cx, cz, y0, y1, r, mat, kind, quantShift = 2) {
  drawOctagonRing(g, cx, cz, y0, y1, r, -1, mat, kind, quantShift);
}

function buildBrazier(g, cx, baseY, cz, tall, mats) {
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, mats.plinthDark, 'ashlar');
  const stemH = tall ? 6 : 3;
  g.box(cx - 1, baseY + 2, cz - 1, cx + 1, baseY + 1 + stemH, cz + 1, mats.ironDark, 'metal');
  const bowlY = baseY + 2 + stemH;
  g.box(cx - 3, bowlY, cz - 3, cx + 3, bowlY + 1, cz + 3, mats.ironMid, 'metal');
  g.box(cx - 3, bowlY + 2, cz - 3, cx + 3, bowlY + 2, cz - 3, mats.ironDark, 'metal');
  g.box(cx - 3, bowlY + 2, cz + 3, cx + 3, bowlY + 2, cz + 3, mats.ironDark, 'metal');
  g.box(cx - 3, bowlY + 2, cz - 2, cx - 3, bowlY + 2, cz + 2, mats.ironDark, 'metal');
  g.box(cx + 3, bowlY + 2, cz - 2, cx + 3, bowlY + 2, cz + 2, mats.ironDark, 'metal');
  // 3x3x3 emissive glow fire core (>= 2x2x2)
  g.box(cx - 1, bowlY + 2, cz - 1, cx + 1, bowlY + 4, cz + 1, PAL.fireCore, 'emissive_glow');
  g.box(cx, bowlY + 4, cz, cx + 1, bowlY + 5, cz + 1, PAL.fireBright, 'emissive_glow');
}

function carveWatchWindowZ(g, cx, y0, y1, wallZ, zSign, mats, paneRecords) {
  const halfW = 4;
  g.clearBox(cx - halfW, y0, wallZ - 5, cx + halfW, y1, wallZ + 5);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 1, y0 - 1, faceZ - 1, cx + halfW + 1, y0 - 1, faceZ + zSign, mats.stoneTrim, 'ashlar');
  g.box(cx - halfW - 1, y1 + 1, faceZ - 1, cx + halfW + 1, y1 + 1, faceZ + zSign, mats.stoneTrim, 'ashlar');
  g.box(cx, y0, wallZ, cx, y1, wallZ, mats.ironDark, 'metal');
  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveWatchWindowX(g, wallX, y0, y1, cz, xSign, mats, paneRecords) {
  const halfW = 4;
  g.clearBox(wallX - 5, y0, cz - halfW, wallX + 5, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 1, cz - halfW - 1, faceX + xSign, y0 - 1, cz + halfW + 1, mats.stoneTrim, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 1, faceX + xSign, y1 + 1, cz + halfW + 1, mats.stoneTrim, 'ashlar');
  g.box(wallX, y0, cz, wallX, y1, cz, mats.ironDark, 'metal');
  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

// =============================================================================
// MAIN STATIC BARBICAN GATEHOUSE BUILDER
// =============================================================================

function buildBarbicanGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    plinthDark:  paint('ashlar', PAL.plinthDark),
    plinthMid:   paint('ashlar', PAL.plinthMid),
    stoneMain:   paint('ashlar', PAL.stoneMain),
    stoneLight:  paint('ashlar', PAL.stoneLight),
    stoneDark:   paint('ashlar', PAL.stoneDark),
    stoneTrim:   paint('ashlar', PAL.stoneTrim),
    cobbleA:     paint('ashlar', PAL.cobbleA),
    cobbleB:     paint('ashlar', PAL.cobbleB),
    cobbleDark:  paint('ashlar', PAL.cobbleDark),
    slateBlue:   paint('tile', PAL.slateBlue),
    slateDark:   paint('tile', PAL.slateDark),
    slateLight:  paint('tile', PAL.slateLight),
    timberDark:  paint('timber', PAL.timberDark),
    timberMid:   paint('timber', PAL.timberMid),
    timberPlank: paint('timber', PAL.timberPlank),
    ironDark:    paint('metal', PAL.ironDark),
    ironMid:     paint('metal', PAL.ironMid),
    brassGold:   paint('metal', PAL.brassGold),
    brassDark:   paint('metal', PAL.brassDark),
    bannerRed:   paint('ashlar', PAL.bannerRed),
    parchment:   paint('ashlar', PAL.parchment),
  };

  // =========================================================================
  // 1. GROUNDED BLUESTONE PLINTH & CARRIAGEWAY APPROACH PAVERS (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, 12, ENV_X1, FLOOR1 - 1, 99, mats.plinthDark, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, 14, ENV_X1 - 2, FLOOR1, 97, mats.plinthMid, 'ashlar');
  // Through-carriageway cobblestone approach extending +Z and -Z (Z = 6..105)
  g.box(72, GRADE, ENV_Z0, 124, FLOOR1 - 1, ENV_Z1, mats.plinthMid, 'ashlar');
  g.box(72, FLOOR1, ENV_Z0, 124, FLOOR1, ENV_Z1, mats.cobbleA, 'ashlar');
  // Darker stone wheel-rut tracks along carriageway
  g.box(84, FLOOR1, ENV_Z0, 87, FLOOR1, ENV_Z1, mats.cobbleDark, 'ashlar');
  g.box(109, FLOOR1, ENV_Z0, 112, FLOOR1, ENV_Z1, mats.cobbleDark, 'ashlar');

  // =========================================================================
  // 2. CENTRAL BARBICAN GATEHOUSE BLOCK & MONUMENTAL VAULTED CARRIAGEWAY
  // =========================================================================
  g.box(64, FLOOR1 + 1, 32, 132, 38, 80, mats.stoneMain, 'ashlar');
  g.box(64, 39, 31, 132, 41, 81, mats.stoneTrim, 'ashlar'); // 2F cornice
  g.box(64, 42, 32, 132, 74, 80, mats.stoneMain, 'ashlar');
  g.box(64, 75, 30, 132, 77, 82, mats.stoneTrim, 'ashlar'); // 3F machicolation cornice

  // Machicolation stone corbels along +Z and -Z
  for (let x = 66; x <= 130; x += 8) {
    g.box(x, 72, 81, x + 3, 74, 82, mats.stoneDark, 'ashlar');
    g.box(x, 72, 30, x + 3, 74, 31, mats.stoneDark, 'ashlar');
  }

  // Carve Through-Carriageway Opening (x = 77..119 -> 3.44m wide, y = 6..38 -> 2.64m tall, ZERO glass)
  g.clearBox(77, FLOOR1 + 1, 28, 119, 29, 84);
  const archR = 21;
  const archCY = 19;
  for (let x = 77; x <= 119; x += 2) {
    const dx = x - CX;
    const maxY = Math.min(38, Math.floor(archCY + Math.sqrt(Math.max(0, archR * archR - dx * dx))));
    if (maxY >= 30) {
      g.clearBox(x, 30, 28, Math.min(119, x + 1), maxY, 84);
    }
  }

  // 3D Moulded Stone Voussoir Arch Rings on +Z (z = 81..82) & -Z (z = 30..31)
  for (let x = 74; x <= 122; x += 2) {
    for (let y = 19; y <= 40; y += 2) {
      const dx = x - CX;
      const dy = y - archCY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 20.5 && dist <= 23.6) {
        const isTrim = (Math.floor(Math.atan2(dy, dx) * 5) & 1) === 0;
        const col = isTrim ? mats.stoneTrim : mats.stoneLight;
        g.box(x, y, 81, Math.min(122, x + 1), Math.min(40, y + 1), 82, col, 'ashlar');
        g.box(x, y, 30, Math.min(122, x + 1), Math.min(40, y + 1), 31, col, 'ashlar');
      }
    }
  }
  // Projecting Brass Keystone Crests
  g.box(CX - 2, 38, 81, CX + 2, 43, 83, mats.brassGold, 'metal');
  g.box(CX - 2, 38, 29, CX + 2, 43, 31, mats.brassGold, 'metal');

  // Flanking pilaster piers on +Z and -Z portals
  for (const px of [73, 121]) {
    g.box(px, FLOOR1 + 1, 81, px + 2, 38, 82, mats.stoneLight, 'ashlar');
    g.box(px, FLOOR1 + 1, 30, px + 2, 38, 31, mats.stoneLight, 'ashlar');
  }

  // Half-Raised Spiked Wrought-Iron Portcullis Grille in Outer Portal (z = 77..78, y = 29..38)
  g.box(77, 30, 77, 119, 31, 78, mats.ironDark, 'metal');
  g.box(77, 35, 77, 119, 36, 78, mats.ironDark, 'metal');
  for (let x = 79; x <= 117; x += 4) {
    g.box(x, 29, 77, x + 1, 38, 78, mats.ironMid, 'metal');
    g.box(x, 28, 77, x, 28, 78, mats.ironDark, 'metal');
  }

  // Carve 2F Portcullis Winch Chamber (x = 68..128, y = FLOOR2+1..FLOOR3-2, z = 36..76)
  g.clearBox(68, FLOOR2 + 1, 36, 128, FLOOR3 - 2, 76);
  g.box(66, FLOOR2 - 1, 34, 130, FLOOR2 - 1, 78, mats.timberDark, 'timber');
  g.box(66, FLOOR2, 34, 130, FLOOR2, 78, mats.timberPlank, 'timber');
  g.box(64, FLOOR3 - 1, 32, 132, FLOOR3 - 1, 80, mats.stoneDark, 'ashlar');
  g.box(64, FLOOR3, 32, 132, FLOOR3, 80, mats.stoneLight, 'ashlar');

  // 2F Winch Chamber front windows (+Z)
  carveWatchWindowZ(g, 79, 51, 63, 79, 1, mats, paneRecords);
  carveWatchWindowZ(g, 117, 51, 63, 79, 1, mats, paneRecords);

  // Central Royal Morningstar Crest Relief on +Z facade (x = 91..105, y = 49..65, z = 81..82)
  g.box(91, 49, 81, 105, 65, 81, mats.plinthDark, 'ashlar');
  g.box(92, 50, 82, 104, 64, 82, mats.bannerRed, 'ashlar');
  g.box(97, 52, 82, 99, 62, 82, mats.brassGold, 'metal');
  g.box(94, 56, 82, 102, 58, 82, mats.brassGold, 'metal');

  // 3F Crenellated Rampart Parapets (+Z and -Z, y = 78..92)
  g.box(64, FLOOR3 + 1, 78, 132, FLOOR3 + 9, 82, mats.stoneMain, 'ashlar');
  g.box(64, FLOOR3 + 1, 30, 132, FLOOR3 + 9, 34, mats.stoneMain, 'ashlar');
  for (let x = 66; x <= 128; x += 8) {
    g.box(x, FLOOR3 + 10, 78, x + 4, FLOOR3 + 14, 82, mats.stoneLight, 'ashlar');
    g.box(x, FLOOR3 + 15, 78, x + 4, FLOOR3 + 15, 82, mats.stoneTrim, 'ashlar');
    g.box(x, FLOOR3 + 10, 30, x + 4, FLOOR3 + 14, 34, mats.stoneLight, 'ashlar');
    g.box(x, FLOOR3 + 15, 30, x + 4, FLOOR3 + 15, 34, mats.stoneTrim, 'ashlar');
  }

  // =========================================================================
  // 3. TWIN OCTAGONAL BASTION TOWERS & BLUE-SLATE SPIRES
  // =========================================================================
  const buildTower = (cx, cz, isWest) => {
    // Battered bluestone base
    drawOctagonDisc(g, cx, cz, GRADE, FLOOR1 - 1, TOWER_R + 2, mats.plinthDark, 'ashlar', 2);
    drawOctagonDisc(g, cx, cz, FLOOR1, 12, TOWER_R + 1, mats.plinthMid, 'ashlar', 2);
    // Main shaft
    drawOctagonDisc(g, cx, cz, 13, 38, TOWER_R, mats.stoneMain, 'ashlar', 2);
    drawOctagonRing(g, cx, cz, 39, 41, TOWER_R + 1, TOWER_R - 5, mats.stoneTrim, 'ashlar', 2);
    drawOctagonDisc(g, cx, cz, 42, 74, TOWER_R, mats.stoneMain, 'ashlar', 2);
    drawOctagonRing(g, cx, cz, 75, 77, TOWER_R + 1, TOWER_R - 5, mats.stoneTrim, 'ashlar', 2);
    drawOctagonDisc(g, cx, cz, 78, 102, TOWER_R, mats.stoneLight, 'ashlar', 2);

    // Corbelled machicolations & crenellated parapet crown
    drawOctagonRing(g, cx, cz, 103, 104, TOWER_R + 1, TOWER_R - 5, mats.stoneDark, 'ashlar', 2);
    drawOctagonRing(g, cx, cz, 105, 107, TOWER_R + 2, TOWER_R - 5, mats.stoneTrim, 'ashlar', 2);
    drawOctagonRing(g, cx, cz, 108, 110, TOWER_R + 2, TOWER_R - 3, mats.stoneMain, 'ashlar', 2);
    for (let dx = -(TOWER_R + 2); dx <= TOWER_R + 2; dx += 2) {
      for (let dz = -(TOWER_R + 2); dz <= TOWER_R + 2; dz += 2) {
        if (inOctagon(dx, dz, TOWER_R + 2, 2) && !inOctagon(dx, dz, TOWER_R - 2, 2)) {
          if (((Math.abs(dx) + Math.abs(dz)) % 12) < 6) {
            g.box(cx + dx, 111, cz + dz, cx + dx + 1, 114, cz + dz + 1, mats.stoneLight, 'ashlar');
            g.box(cx + dx, 115, cz + dz, cx + dx + 1, 115, cz + dz + 1, mats.stoneTrim, 'ashlar');
          }
        }
      }
    }

    // Wide 47v x 47v rectangular hollow tower core
    const ix0 = cx - 23;
    const ix1 = cx + 23;
    const iz0 = cz - 23;
    const iz1 = cz + 23;
    g.clearBox(ix0, FLOOR1 + 1, iz0, ix1, 105, iz1);

    // 1F, 2F, 3F floors inside tower (2v thick slabs for maximal headroom)
    g.box(ix0 - 1, FLOOR1 - 1, iz0 - 1, ix1 + 1, FLOOR1, iz1 + 1, mats.cobbleA, 'ashlar');
    g.box(ix0 - 1, FLOOR2 - 1, iz0 - 1, ix1 + 1, FLOOR2 - 1, iz1 + 1, mats.timberDark, 'timber');
    g.box(ix0 - 1, FLOOR2, iz0 - 1, ix1 + 1, FLOOR2, iz1 + 1, mats.timberPlank, 'timber');
    g.box(ix0 - 1, FLOOR3 - 1, iz0 - 1, ix1 + 1, FLOOR3 - 1, iz1 + 1, mats.timberDark, 'timber');
    g.box(ix0 - 1, FLOOR3, iz0 - 1, ix1 + 1, FLOOR3, iz1 + 1, mats.stoneLight, 'ashlar');
    drawOctagonDisc(g, cx, cz, 106, 107, TOWER_R - 1, mats.timberDark, 'timber', 2);

    // Steep Octagonal Blue-Slate Spire Roof (y = 108..162, stepped every 3v in Y as solid discs)
    for (let y = 108; y <= 160; y += 3) {
      const t = (y - 108) / 55;
      const r = Math.max(2, Math.round((TOWER_R - 2) * (1 - t)));
      const tier = Math.floor((y - 108) / 3);
      const col = (tier % 4 === 0) ? mats.slateDark : mats.slateBlue;
      drawOctagonDisc(g, cx, cz, y, Math.min(162, y + 2), r, col, 'tile', 2);
    }
    // Brass spire collar & finial spear (y = 162..172)
    g.box(cx - 2, 162, cz - 2, cx + 2, 164, cz + 2, mats.brassDark, 'metal');
    g.box(cx - 1, 165, cz - 1, cx + 1, 168, cz + 1, mats.brassGold, 'metal');
    g.box(cx, 169, cz, cx, 172, cz, mats.brassGold, 'metal');

    // 1F Cross-shaped arrow loops (+Z, -Z, outer X)
    g.clearBox(cx - 1, 17, cz + TOWER_R - 6, cx + 1, 31, cz + TOWER_R + 2);
    g.clearBox(cx - 3, 23, cz + TOWER_R - 6, cx + 3, 25, cz + TOWER_R + 2);
    g.clearBox(cx - 1, 17, cz - TOWER_R - 2, cx + 1, 31, cz - TOWER_R + 6);
    g.clearBox(cx - 3, 23, cz - TOWER_R - 2, cx + 3, 25, cz - TOWER_R + 6);
    const ox = isWest ? cx - TOWER_R : cx + TOWER_R;
    g.clearBox(ox - 6, 17, cz - 1, ox + 6, 31, cz + 1);
    g.clearBox(ox - 6, 23, cz - 3, ox + 6, 25, cz + 3);

    // 2F & 3F Recessed Glazed Watch Windows
    for (const wy0 of [50, 84]) {
      carveWatchWindowZ(g, cx, wy0, wy0 + 13, cz + TOWER_R - 1, 1, mats, paneRecords);
      carveWatchWindowZ(g, cx, wy0, wy0 + 13, cz - TOWER_R + 1, -1, mats, paneRecords);
      carveWatchWindowX(g, isWest ? cx - TOWER_R + 1 : cx + TOWER_R - 1, wy0, wy0 + 13, cz, isWest ? -1 : 1, mats, paneRecords);
    }

    // Watchtower Beacon Lantern Box on +Z Parapet (3x3x3 emissive_rune)
    const lz = cz + TOWER_R + 2;
    g.box(cx - 2, 104, lz - 4, cx + 2, 106, lz + 1, mats.ironDark, 'metal');
    g.box(cx - 2, 107, lz - 1, cx + 2, 107, lz + 2, mats.ironMid, 'metal');
    g.box(cx - 1, 108, lz, cx + 1, 110, lz + 2, PAL.runeGlow, 'emissive_rune');
    g.box(cx - 2, 111, lz - 1, cx + 2, 112, lz + 2, mats.ironDark, 'metal');
  };

  buildTower(WT_X, TZ, true);
  buildTower(ET_X, TZ, false);

  // =========================================================================
  // 4. WIDE INTERIOR DOORWAYS CONNECTING TOWERS <-> CENTRAL GATEHOUSE
  // =========================================================================
  // 1F Guardroom doorways from Carriageway
  g.clearBox(60, FLOOR1 + 1, 48, 78, FLOOR1 + 28, 64);
  g.clearBox(118, FLOOR1 + 1, 48, 136, FLOOR1 + 28, 64);
  g.box(60, FLOOR1, 48, 78, FLOOR1, 64, mats.cobbleA, 'ashlar');
  g.box(118, FLOOR1, 48, 136, FLOOR1, 64, mats.cobbleA, 'ashlar');

  // 2F Doorways connecting West Tower <-> Winch Chamber <-> East Tower
  g.clearBox(60, FLOOR2 + 1, 37, 72, FLOOR2 + 28, 53);
  g.clearBox(124, FLOOR2 + 1, 37, 136, FLOOR2 + 28, 53);
  g.box(60, FLOOR2, 37, 72, FLOOR2, 53, mats.timberPlank, 'timber');
  g.box(124, FLOOR2, 37, 136, FLOOR2, 53, mats.timberPlank, 'timber');

  // 3F Doorways connecting West Tower <-> Rampart Wall-Walk <-> East Tower
  g.clearBox(60, FLOOR3 + 1, 40, 72, FLOOR3 + 26, 58);
  g.clearBox(124, FLOOR3 + 1, 40, 136, FLOOR3 + 26, 58);
  g.box(60, FLOOR3, 40, 72, FLOOR3, 58, mats.stoneLight, 'ashlar');
  g.box(124, FLOOR3, 40, 136, FLOOR3, 58, mats.stoneLight, 'ashlar');

  // =========================================================================
  // 5. TWO MIRROR-SYMMETRIC 12-STEP L-SHAPED INTERIOR STONE STAIRCASES (1F->2F->3F)
  //    (rise = 3v = 0.24m, tread = 4v = 0.32m, width = 11..12v, +5v overhead slab margin
  //     to guarantee unobstructed +-4v capsule disk headroom on every single step)
  // =========================================================================
  // STAIR 1 (West Tower, 1F y=5 -> 2F y=41, interior X=17..63, Z=33..79):
  //   1F Approach: X=52..63 (12v clear) x Z=67..78
  //   Flight 1A: 6 steps going West (X=51->28, Z=67..78, y=8..23)
  //   SW Landing: X=17..27 (11v) x Z=67..78 (12v), y=23
  //   Flight 1B: 6 steps going North (Z=66->43, X=17..27, y=26..41)
  //   2F Top Landing: Z=33..42 (10v clear) x X=17..63 at FLOOR2=41
  g.clearBox(17, FLOOR2 - 1, 63, 56, FLOOR3 - 2, 79);
  g.clearBox(17, FLOOR2 - 1, 43, 32, FLOOR3 - 2, 79);
  for (let i = 0; i < 6; i += 1) {
    const sx1 = 51 - i * 4;
    const sx0 = sx1 - 3;
    const sy = FLOOR1 + 3 * (i + 1); // 8, 11, 14, 17, 20, 23
    g.box(sx0, FLOOR1 + 1, 67, sx1, sy - 1, 78, mats.stoneDark, 'ashlar');
    g.box(sx0, sy, 67, sx1, sy, 78, mats.stoneLight, 'ashlar');
  }
  g.box(17, FLOOR1 + 1, 67, 27, 22, 78, mats.stoneDark, 'ashlar');
  g.box(17, 23, 67, 27, 23, 78, mats.stoneLight, 'ashlar');
  for (let j = 0; j < 6; j += 1) {
    const sz1 = 66 - j * 4;
    const sz0 = sz1 - 3;
    const sy = 23 + 3 * (j + 1); // 26, 29, 32, 35, 38, 41
    g.box(17, FLOOR1 + 1, sz0, 27, sy - 1, sz1, mats.stoneDark, 'ashlar');
    g.box(17, sy, sz0, 27, sy, sz1, mats.stoneLight, 'ashlar');
  }

  // STAIR 2 (East Tower, 2F y=41 -> 3F y=77, interior X=133..179, Z=33..79):
  //   2F Approach: X=133..144 (12v clear) x Z=67..78
  //   Flight 2A: 6 steps going East (X=145->168, Z=67..78, y=44..59)
  //   SE Landing: X=169..179 (11v) x Z=67..78 (12v), y=59
  //   Flight 2B: 6 steps going North (Z=66->43, X=169..179, y=62..77)
  //   3F Top Landing: Z=33..42 (10v clear) x X=133..179 at FLOOR3=77
  g.clearBox(140, FLOOR3 - 1, 63, 179, 104, 79);
  g.clearBox(164, FLOOR3 - 1, 43, 179, 104, 79);
  for (let i = 0; i < 6; i += 1) {
    const sx0 = 145 + i * 4;
    const sx1 = sx0 + 3;
    const sy = FLOOR2 + 3 * (i + 1); // 44, 47, 50, 53, 56, 59
    g.box(sx0, FLOOR2 + 1, 67, sx1, sy - 1, 78, mats.stoneDark, 'ashlar');
    g.box(sx0, sy, 67, sx1, sy, 78, mats.stoneLight, 'ashlar');
  }
  g.box(169, FLOOR2 + 1, 67, 179, 58, 78, mats.stoneDark, 'ashlar');
  g.box(169, 59, 67, 179, 59, 78, mats.stoneLight, 'ashlar');
  for (let j = 0; j < 6; j += 1) {
    const sz1 = 66 - j * 4;
    const sz0 = sz1 - 3;
    const sy = 59 + 3 * (j + 1); // 62, 65, 68, 71, 74, 77
    g.box(169, FLOOR2 + 1, sz0, 179, sy - 1, sz1, mats.stoneDark, 'ashlar');
    g.box(169, sy, sz0, 179, sy, sz1, mats.stoneLight, 'ashlar');
  }

  // =========================================================================
  // 6. INTERIOR FURNISHINGS, WINDLASS, BRAZIERS, BANNERS & WATER TROUGH
  // =========================================================================
  // 1F West Guardroom: munition chest & weapon rack (along North wall, clear of L-stair)
  g.box(32, FLOOR1 + 1, 34, 40, FLOOR1 + 7, 40, mats.timberMid, 'timber');
  g.box(32, FLOOR1 + 7, 34, 40, FLOOR1 + 7, 40, mats.ironDark, 'metal');
  g.box(35, FLOOR1 + 4, 40, 37, FLOOR1 + 6, 40, mats.brassGold, 'metal');
  g.box(46, FLOOR1 + 1, 34, 54, FLOOR1 + 14, 37, mats.timberDark, 'timber');
  g.box(47, FLOOR1 + 5, 36, 53, FLOOR1 + 13, 37, mats.ironMid, 'metal');

  // 1F East Guardroom: toll desk, ledger & guard bench
  g.box(166, FLOOR1 + 1, 60, 174, FLOOR1 + 10, 72, mats.timberDark, 'timber');
  g.box(165, FLOOR1 + 10, 59, 175, FLOOR1 + 11, 73, mats.timberPlank, 'timber');
  g.box(168, FLOOR1 + 12, 64, 172, FLOOR1 + 12, 68, mats.parchment, 'ashlar');
  g.box(169, FLOOR1 + 1, 36, 175, FLOOR1 + 5, 46, mats.timberMid, 'timber');

  // 2F Central Portcullis Winch Drum & Chain Housing (placed at Z=55..61 so Z=36..54 is 19v wide open!)
  g.box(84, FLOOR2 + 1, 55, 87, 56, 61, mats.timberDark, 'timber');
  g.box(109, FLOOR2 + 1, 55, 112, 56, 61, mats.timberDark, 'timber');
  g.box(85, 51, 56, 111, 55, 60, mats.timberMid, 'timber');
  g.box(92, 50, 55, 104, 56, 61, mats.ironDark, 'metal');
  g.box(97, FLOOR2 + 1, 61, 99, 53, 75, mats.ironMid, 'metal');

  // Exterior & Rampart Braziers (3x3x3 emissive_glow fire cores)
  buildBrazier(g, 68, FLOOR1, 88, true, mats);
  buildBrazier(g, 128, FLOOR1, 88, true, mats);
  buildBrazier(g, 74, FLOOR3, 72, false, mats);
  buildBrazier(g, 122, FLOOR3, 72, false, mats);

  // Banner mounting iron crossbars (solidly attached to masonry)
  for (const bx of [71, 125]) {
    g.box(bx - 5, 68, 80, bx + 5, 69, 83, mats.ironDark, 'metal');
    g.box(bx - 5, 68, 29, bx + 5, 69, 32, mats.ironDark, 'metal');
  }
  for (const tx of [WT_X, ET_X]) {
    g.box(tx - 5, 51, 83, tx + 5, 52, 87, mats.ironDark, 'metal');
  }

  // Hanging Checkpoint Sign Bracket on +Z West Pier
  g.box(70, 33, 80, 72, 35, 86, mats.ironDark, 'metal');
  g.box(70, 30, 80, 72, 32, 82, mats.ironMid, 'metal');

  // Exterior East Guardhouse Water Trough & Bronze Spout Pedestal
  g.box(TROUGH.x0 - 2, FLOOR1, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.stoneDark, 'ashlar');
  g.box(TROUGH.x0 - 2, TROUGH.rimVox, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.stoneTrim, 'ashlar');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.plinthDark, 'ashlar');
  // Spout pedestal solidly connected to East Tower base
  g.box(155, FLOOR1, 82, 161, 22, 88, mats.stoneMain, 'ashlar');
  g.box(156, 18, 84, 160, 21, 89, mats.brassDark, 'metal');
  g.box(157, 19, 89, 159, 20, 90, mats.brassGold, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildGateLeafSubGrid() {
  const sg = new VoxelCraftGrid(22, 26, 4, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(1, 0, 1, 20, 25, 2, timberDark, 'timber');
  for (const y of [2, 11, 21]) {
    sg.box(1, y, 0, 20, y + 1, 3, ironDark, 'metal');
  }
  sg.box(1, 0, 0, 2, 25, 3, ironMid, 'metal');
  sg.box(19, 0, 0, 20, 25, 3, ironMid, 'metal');
  for (const x of [5, 10, 15]) {
    sg.box(x, 11, 3, x + 1, 12, 3, brassGold, 'metal');
  }
  return sg;
}

function buildWinchGearSubGrid() {
  const sg = new VoxelCraftGrid(4, 14, 14, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const brassGold = paint('metal', PAL.brassGold);
  const brassDark = paint('metal', PAL.brassDark);
  const c = 6.5;

  for (let y = 0; y < 14; y += 1) {
    for (let z = 0; z < 14; z += 1) {
      const dy = y - c;
      const dz = z - c;
      const r = Math.sqrt(dy * dy + dz * dz);
      if (r <= 2.1) {
        sg.box(0, y, z, 3, y, z, ironDark, 'metal');
      } else if (r >= 3.8 && r <= 5.5) {
        sg.box(1, y, z, 2, y, z, brassGold, 'metal');
      } else if (r > 5.5 && r <= 6.8 && (Math.abs(dy) < 1.3 || Math.abs(dz) < 1.3 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 1.3)) {
        sg.box(1, y, z, 2, y, z, brassDark, 'metal');
      } else if (r < 3.8 && (Math.abs(dy) < 1.0 || Math.abs(dz) < 1.0)) {
        sg.box(1, y, z, 2, y, z, ironMid, 'metal');
      }
    }
  }
  return sg;
}

function buildWatchSignSubGrid() {
  const sg = new VoxelCraftGrid(12, 11, 4, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const bannerRed = paint('ashlar', PAL.bannerRed);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(2, 9, 1, 3, 10, 2, ironDark, 'metal');
  sg.box(8, 9, 1, 9, 10, 2, ironDark, 'metal');
  sg.box(1, 0, 1, 10, 8, 2, ironDark, 'metal');
  sg.box(2, 1, 1, 9, 7, 2, bannerRed, 'ashlar');
  sg.box(5, 2, 1, 6, 6, 2, brassGold, 'metal');
  sg.box(3, 4, 1, 8, 4, 2, brassGold, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.56, metalness: 0.45, groundOffsetY: 0, lodLevel }
  );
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
  const g = buildBarbicanGrid(paneRecords);

  const gateGrid = buildGateLeafSubGrid();
  const westGearGrid = buildWinchGearSubGrid();
  const eastGearGrid = buildWinchGearSubGrid();
  const signGrid = buildWatchSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(westGearGrid, WEST_GEAR_NODE);
  ctx?.inspectGrid?.(eastGearGrid, EAST_GEAR_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(71), toLocalY(56), toLocalZ(83.2)]),
      size: Object.freeze([0.80, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(125), toLocalY(56), toLocalZ(83.2)]),
      size: Object.freeze([0.80, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WT_X), toLocalY(40), toLocalZ(87.2)]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(ET_X), toLocalY(40), toLocalZ(87.2)]),
      size: Object.freeze([0.72, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(71), toLocalY(56), toLocalZ(28.8)]),
      size: Object.freeze([0.80, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(125), toLocalY(56), toLocalZ(28.8)]),
      size: Object.freeze([0.80, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 3.1,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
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

  // Attach 4 separable movable child submeshes (pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX + 10), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WEST_GEAR_NODE,
    westGearGrid,
    [toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY), toLocalZ(WEST_GEAR_GZ)],
    [toLocalX(WEST_GEAR_GX), toLocalY(WEST_GEAR_GY + 7), toLocalZ(WEST_GEAR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    EAST_GEAR_NODE,
    eastGearGrid,
    [toLocalX(EAST_GEAR_GX), toLocalY(EAST_GEAR_GY), toLocalZ(EAST_GEAR_GZ)],
    [toLocalX(EAST_GEAR_GX), toLocalY(EAST_GEAR_GY + 7), toLocalZ(EAST_GEAR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;
