/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p3b_c10_frm_timber_water_windmill.js
 * Phase 3 Wave P3B08 / Unified Variant B In-Place Upgrade:
 * `c10_frm_timber_water_windmill` - 木翼提水风车 (Timber Sail Irrigation Windmill).
 *
 * Rural dual-drive timber-and-fieldstone irrigation windmill at 6.25cm (1/16m) micro-voxel pitch:
 *  1. Two unobstructed true-carved arched doorways (South main mill portal & North grain-loading
 *     portal, zero glass in passage) plus a continuous two-flight L-shaped interior oak staircase
 *     (0.0625m rise / 0.125m tread, 1.31m clear width) linking 1F pump hall to 2F wind-gear loft.
 *  2. Three real named movable submeshes bound via `handle.object3D.getObjectByName`:
 *     `windmill_sail_rotor` (four-blade lattice sail rotor on South turret windshaft),
 *     `windmill_lifting_waterwheel` (spoked oak waterwheel on West axle), and
 *     `windmill_cap_weathervane` (forged-iron wind-vane atop shingled dome).
 *  3. Four swaying cloth banners/streamers (`clothParts`, `pin: 'top'|'left'`, active wind-sway)
 *     hung from real timber crossbars and catwalk poles; 3D `waterLayout` v2 metadata for the
 *     dry-carved West fieldstone irrigation cistern and wooden aqueduct flume.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) passing `readAtomicSpec(entry)` without calling `build()`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_frm_timber_water_windmill';

// Unified Variant B: VS = 0.0625m (1/16m), S = 1.28 proportional upgrade from 0.08m
const VS = 0.0625;
const W = 206;
const H = 226;
const D = 190;

const A = 61;
const B = 154;
const C = 46;
const D_WALL = 138;
const MID_X = 108;
const MID_Z = 92;

const FLOOR1 = 3; // 0.1875m
const FLOOR2 = 51; // 3.1875m
const PLATE = 102; // 6.375m
const HUB_Y = 143; // 8.9375m
const HUB_Z = D_WALL + 5;

const SAIL_NODE = 'windmill_sail_rotor';
const WHEEL_NODE = 'windmill_lifting_waterwheel';
const VANE_NODE = 'windmill_cap_weathervane';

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



const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'east_watchman_stone_stove',
      roomId: 'mill_ground_pump_hall_1f',
      positionMeters: Object.freeze([toLocalX(161), toLocalY(8), toLocalZ(MID_Z)]),
      flueExitMeters: Object.freeze([toLocalX(161), toLocalY(148), toLocalZ(MID_Z)]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '木翼提水风车',
  nameEn: 'Timber Sail Irrigation Windmill',
  lore: '干砌毛石台基托起双层半木灰泥磨坊与八角木瓦风车顶塔，四叶帆布木格风翼与西侧辐条橡木水车双轮联动提水，经架空木渡槽日夜灌溉田畦。',
  category: 'building',
  domain: 'buildings_rural',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'irrigation_windmill',
  massingTopology: 'timber_tower_windmill',
  compactStructure: true,
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(29 * VS).toFixed(4),
  doorClearHeightM: +(38 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'farmlands_pastures_and_fences',
    'building',
    'windmill',
    'waterwheel',
    'half_timber',
    'irrigation',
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
    width: +(29 * VS).toFixed(4),
    height: +(38 * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 29,
    heightCells: 38,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_mill_main_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 29,
      heightCells: 38,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_grain_loading_portal',
      wall: 'north',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 25,
      heightCells: 36,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'mill_ground_pump_hall_1f',
      name: '一层提水齿轴与磨盘大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: toLocalY(FLOOR1), z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(FLOOR2 - 2), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'mill_upper_gear_loft_2f',
      name: '二层风轴齿轮与储粮阁楼',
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
      id: 'mill_l_oak_stair_1f_to_2f',
      fromRoom: 'mill_ground_pump_hall_1f',
      toRoom: 'mill_upper_gear_loft_2f',
      clearWidthM: +(21 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  facilities: FACILITIES,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'windmill_four_blade_rotor',
    node: SAIL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(HUB_Y), toLocalZ(HUB_Z)]),
    speedRadPerSec: 0.45,
  }),
  Object.freeze({
    id: 'west_lifting_waterwheel_drive',
    node: WHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(54), toLocalY(41), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.62,
  }),
  Object.freeze({
    id: 'turret_cap_weathervane_spin',
    node: VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(172), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'irrigation_windmill',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_mill_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 5) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(D_WALL - 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_sail_brake_lever',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X - 13), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 18) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 13), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 13), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 17) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 13), y: toLocalY(FLOOR2 + 1), z: toLocalZ(D_WALL - 23) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_waterwheel_sluice_valve',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(A + 13), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(A + 20), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(A + 12), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(A + 20), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_millstone_workbench',
      kind: 'workbench',
      position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 13) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 12) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X - 18), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z + 20) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_turret_vane_gauge',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 15) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 14) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR2 + 1), z: toLocalZ(MID_Z + 23) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'windmill_sail_brake_control',
      kind: 'control',
      node: SAIL_NODE,
      socket: 'sock_sail_brake_lever',
      at: Object.freeze([toLocalX(MID_X), toLocalY(HUB_Y), toLocalZ(HUB_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_waterwheel_sluice_control',
      kind: 'control',
      node: WHEEL_NODE,
      socket: 'sock_waterwheel_sluice_valve',
      at: Object.freeze([toLocalX(54), toLocalY(41), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_weathervane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_turret_vane_gauge',
      at: Object.freeze([toLocalX(MID_X), toLocalY(172), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_south_portal_door',
      kind: 'door',
      socket: 'sock_south_mill_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windmill_grain_mill_workbench',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_millstone_workbench',
      at: Object.freeze([toLocalX(MID_X - 18), toLocalY(FLOOR1 + 10), toLocalZ(MID_Z + 13)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function createPalette() {
  return {
    stoneDark: paint('ashlar', 0x5e5a52),
    stoneMid: paint('ashlar', 0x757067),
    stoneTrim: paint('ashlar', 0x8d877a),
    stoneMortar: paint('ashlar', 0x48453f),
    plaster: paint('plaster', 0xded2ba),
    plasterWarm: paint('plaster', 0xd4c4a6),
    timberDark: paint('timber', 0x583820),
    timberMid: paint('timber', 0x734b2c),
    oakPlank: paint('timber', 0x8c603a),
    oakLight: paint('endgrain', 0xa47449),
    shutterGreen: paint('timber', 0x385c48),
    shingleGold: paint('tile', 0xb68238),
    shingleDeep: paint('tile', 0x986928),
    sailCream: paint('silk', 0xf2ead9),
    sailShade: paint('silk', 0xd8ccb4),
    iron: paint('metal', 0x2b2f36),
    brass: paint('metal', 0xc99c42),
    lanternGlow: paint('glaze', 0xffcc5c),
    emberGlow: paint('glaze', 0xff7a2b),
  };
}

function insideOctagon(x, z, cx, cz, rad, chamfer) {
  const dx = Math.floor(Math.min(x - (cx - rad), cx + rad - x) / 2) * 2;
  const dz = Math.floor(Math.min(z - (cz - rad), cz + rad - z) / 2) * 2;
  return x >= cx - rad && x <= cx + rad && z >= cz - rad && z <= cz + rad && dx + dz >= chamfer;
}

/**
 * Stamps diagonal timber knee braces along a wall face for authentic half-timber framing.
 */
function stampDiagonalBrace(stamp, u0, v0, u1, v1, d0, d1, colorFn) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps > 0 ? i / steps : 0;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(u - 1, v, d0, u + 1, v + 1, d1, colorFn);
  }
}

function buildWindmill(g, P, glassPanes) {
  const front = wallFrame(g, 'front', D_WALL);
  const rear = wallFrame(g, 'rear', C);
  const left = wallFrame(g, 'left', A);
  const right = wallFrame(g, 'right', B);

  // 1. Stepped Grounded Fieldstone Plinth & 1F Oak Millhouse Floor (y = 0..2)
  g.box(A - 4, 0, C - 4, B + 4, 0, D_WALL + 4, P.stoneDark);
  g.box(A - 3, 1, C - 3, B + 3, 2, D_WALL + 3, P.stoneMid);
  g.box(A + 5, 1, C + 5, B - 5, 2, D_WALL - 5, P.oakPlank);

  // 2. Two-Story Half-Timber & Warm Plaster Millhouse Shell (x = A..B, z = C..D_WALL)
  // Lower fieldstone wainscot (y = 3..18) + stone water-table cornice (y = 19) + 1F plaster (y = 20..50)
  g.box(A, 3, C, B, 18, D_WALL, P.stoneMid);
  g.box(A - 1, 18, C - 1, B + 1, 19, D_WALL + 1, P.stoneTrim);
  g.box(A, 20, C, B, FLOOR2 - 1, D_WALL, P.plaster);

  // Cantilevered 2F jetty (2-cell overhang) + 2F plaster walls (y = 51..PLATE)
  g.box(A - 2, FLOOR2, C - 2, B + 2, FLOOR2 + 2, D_WALL + 2, P.timberDark);
  g.box(A - 2, FLOOR2 + 3, C - 2, B + 2, PLATE, D_WALL + 2, P.plaster);

  // Hollow 1F & 2F interior cavities
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);
  // 2F oak floorboard slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, P.oakPlank);

  // 2b. Architectural Relief: Corner Quoins, Stepped Piers, Jetty Corbels & Half-Timber Braces
  // Alternating fieldstone corner quoins on 1F wainscot (y = 3..18)
  for (let qy = 3; qy <= 17; qy += 3) {
    const longX = ((qy / 3) & 1) === 0;
    const qx = longX ? 5 : 3;
    const qz = longX ? 3 : 5;
    for (const cx of [A, B]) {
      const sx = cx === A ? 1 : -1;
      for (const cz of [C, D_WALL]) {
        const sz = cz === C ? 1 : -1;
        g.box(
          cx - sx,
          qy,
          cz - sz,
          cx + sx * qx,
          qy + 2,
          cz + sz * qz,
          longX ? P.stoneTrim : P.stoneDark
        );
      }
    }
  }

  // Stepped stone piers flanking the South & North portals and framing East/West facades
  for (const frame of [front, rear]) {
    steppedPier(frame, { center: A + 26, base: 3, spring: 20, half: 2, stone: P.stoneMid, trim: P.stoneTrim });
    steppedPier(frame, { center: B - 26, base: 3, spring: 20, half: 2, stone: P.stoneMid, trim: P.stoneTrim });
  }
  for (const frame of [left, right]) {
    steppedPier(frame, { center: C + 16, base: 3, spring: 20, half: 2, stone: P.stoneMid, trim: P.stoneTrim });
    steppedPier(frame, { center: D_WALL - 16, base: 3, spring: 20, half: 2, stone: P.stoneMid, trim: P.stoneTrim });
  }

  // Exposed dark-oak half-timber corner posts, belt rails & cross-studs on all 4 walls
  for (const px of [A, A + 31, B - 31, B]) {
    g.box(px - 1, 3, C - 2, px + 1, PLATE, C + 1, P.timberDark);
    g.box(px - 1, 3, D_WALL - 1, px + 1, PLATE, D_WALL + 2, P.timberDark);
  }
  for (const pz of [C, C + 31, D_WALL - 31, D_WALL]) {
    g.box(A - 2, 3, pz - 1, A + 1, PLATE, pz + 1, P.timberDark);
    g.box(B - 1, 3, pz - 1, B + 2, PLATE, pz + 1, P.timberDark);
  }
  for (const by of [19, FLOOR2, 76, PLATE - 2]) {
    g.box(A - 3, by, C - 3, B + 3, by + 1, C + 1, P.timberDark);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 1, D_WALL + 3, P.timberDark);
    g.box(A - 3, by, C - 3, A + 1, by + 1, D_WALL + 3, P.timberDark);
    g.box(B - 1, by, C - 3, B + 3, by + 1, D_WALL + 3, P.timberDark);
  }

  // Carved timber jetty corbels under 2F overhang (y = FLOOR2 - 4 .. FLOOR2 - 1)
  for (let u = A + 6; u <= B - 6; u += 10) {
    if (Math.abs(u - MID_X) < 18) continue;
    front(u - 1, FLOOR2 - 4, 1, u + 1, FLOOR2 - 1, 2, P.timberMid);
    rear(u - 1, FLOOR2 - 4, 1, u + 1, FLOOR2 - 1, 2, P.timberMid);
  }
  for (let u = C + 6; u <= D_WALL - 6; u += 10) {
    left(u - 1, FLOOR2 - 4, 1, u + 1, FLOOR2 - 1, 2, P.timberMid);
    right(u - 1, FLOOR2 - 4, 1, u + 1, FLOOR2 - 1, 2, P.timberMid);
  }

  // Half-timber diagonal knee braces & forged-iron strap bolts on 2F corner bays
  for (const frame of [front, rear]) {
    stampDiagonalBrace(frame, A + 3, FLOOR2 + 4, A + 12, FLOOR2 + 13, 2, 2, P.timberDark);
    stampDiagonalBrace(frame, B - 3, FLOOR2 + 4, B - 12, FLOOR2 + 13, 2, 2, P.timberDark);
    stampDiagonalBrace(frame, A + 3, PLATE - 4, A + 12, PLATE - 13, 2, 2, P.timberDark);
    stampDiagonalBrace(frame, B - 3, PLATE - 4, B - 12, PLATE - 13, 2, 2, P.timberDark);
    // Iron bolt plates at beam intersections
    for (const bx of [A + 31, B - 31]) {
      frame(bx - 1, FLOOR2, 3, bx + 1, FLOOR2 + 1, 3, P.iron);
      frame(bx - 1, PLATE - 2, 3, bx + 1, PLATE - 1, 3, P.iron);
    }
  }
  for (const frame of [left, right]) {
    stampDiagonalBrace(frame, C + 3, FLOOR2 + 4, C + 12, FLOOR2 + 13, 2, 2, P.timberDark);
    stampDiagonalBrace(frame, D_WALL - 3, FLOOR2 + 4, D_WALL - 12, FLOOR2 + 13, 2, 2, P.timberDark);
  }

  // 3. Two True-Carved Unobstructed Arched Doorways (South Main & North Grain-Loading, ZERO glass in passage)
  // South main portal: arched stone surround + clear passage (x = 94..122, y = 3..41)
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + 25,
    radius: 15,
    thickness: 4,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.stoneMortar,
    key: P.stoneDark,
  });
  g.clearBox(MID_X - 14, FLOOR1, D_WALL - 6, MID_X + 14, FLOOR1 + 38, D_WALL + 4);
  // Stepped South entry stoop
  g.box(MID_X - 19, 0, D_WALL + 1, MID_X + 19, 2, D_WALL + 12, P.stoneDark);
  g.box(MID_X - 22, 0, D_WALL + 13, MID_X + 22, 1, D_WALL + 17, P.stoneMid);
  // South timber porch canopy, knee braces & flanking posts (y = 42..49, clear above doorway!)
  for (const px of [MID_X - 18, MID_X + 18]) {
    g.box(px - 1, 0, D_WALL + 8, px + 1, 42, D_WALL + 10, P.timberDark);
    g.box(px - 2, 0, D_WALL + 7, px + 2, 4, D_WALL + 11, P.stoneTrim);
    // Iron post brackets
    g.box(px - 2, 38, D_WALL + 7, px + 2, 39, D_WALL + 11, P.iron);
  }
  g.box(MID_X - 21, 42, D_WALL + 1, MID_X + 21, 45, D_WALL + 12, P.timberMid);
  // Pitched shingled porch canopy roof with rafter tails
  g.box(MID_X - 22, 46, D_WALL + 1, MID_X + 22, 47, D_WALL + 13, P.shingleGold);
  g.box(MID_X - 22, 48, D_WALL + 1, MID_X + 22, 49, D_WALL + 9, P.shingleDeep);
  for (let rx = MID_X - 20; rx <= MID_X + 20; rx += 5) {
    g.box(rx, 44, D_WALL + 12, rx + 1, 45, D_WALL + 14, P.timberDark);
  }
  // Porch twin lanterns in wrought-iron cages
  for (const lx of [MID_X - 18, MID_X + 17]) {
    g.box(lx - 1, 35, D_WALL + 11, lx + 2, 36, D_WALL + 13, P.iron);
    g.box(lx, 31, D_WALL + 11, lx + 1, 34, D_WALL + 12, P.lanternGlow, 'emissive_lamp');
    g.box(lx - 1, 30, D_WALL + 11, lx + 2, 30, D_WALL + 13, P.iron);
  }

  // North grain-loading arched portal (x = 96..120, y = 3..39)
  archRing(rear, {
    center: MID_X,
    spring: FLOOR1 + 24,
    radius: 13,
    thickness: 4,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.stoneMortar,
    key: P.stoneDark,
  });
  g.clearBox(MID_X - 12, FLOOR1, C - 4, MID_X + 12, FLOOR1 + 36, C + 6);
  g.box(MID_X - 17, 0, C - 10, MID_X + 17, 2, C - 1, P.stoneDark);
  // 2F North grain hoist beam with iron pulley hook & diagonal strut
  g.box(MID_X - 1, PLATE - 8, C - 15, MID_X + 1, PLATE - 5, C + 2, P.timberDark);
  g.box(MID_X - 1, PLATE - 13, C - 14, MID_X + 1, PLATE - 9, C - 12, P.iron);

  // 4. Continuous Two-Flight L-Shaped Interior Oak Staircase (1F y = 3 -> 2F y = 51)
  // Carve generous stairwell opening in 2F slab along East & North-East side
  g.clearBox(127, FLOOR2 - 1, 52, 148, FLOOR2 + 16, 123);
  g.clearBox(75, FLOOR2 - 1, 52, 148, FLOOR2 + 16, 73);
  // Flight 1 (East wall: x = 127..147, 21 cells = 1.3125m wide): 23 steps climbing North from z = 120..75 (y = 4..26)
  for (let i = 0; i < 23; i += 1) {
    const sy = FLOOR1 + 1 + i; // 4..26
    const z1 = 120 - i * 2;
    const z0 = z1 - 1;
    g.box(127, FLOOR1, z0, 147, sy, z1, P.timberMid);
    g.box(127, sy, z0, 147, sy, z1, P.oakLight);
  }
  // Mid-landing (x = 127..147, z = 52..74, y = 26)
  g.box(127, FLOOR1, 52, 147, 26, 74, P.timberMid);
  g.box(127, 26, 52, 147, 26, 74, P.oakLight);
  // Flight 2 (North-East wall: z = 52..72, 21 cells = 1.3125m wide): 25 steps climbing West from x = 126..77 (y = 27..51)
  for (let i = 0; i < 25; i += 1) {
    const sy = 27 + i; // 27..51
    const x1 = 126 - i * 2;
    const x0 = x1 - 1;
    g.box(x0, sy - 3, 52, x1, sy, 72, P.timberMid);
    g.box(x0, sy, 52, x1, sy, 72, P.oakLight);
  }
  // Support posts under Flight 2 outer end
  g.box(76, FLOOR1, 52, 79, 49, 55, P.timberDark);
  g.box(76, FLOOR1, 69, 79, 49, 72, P.timberDark);

  // 5. Interior Millstone Workbench & Central Vertical Drive Shaft (bonded continuously)
  g.box(MID_X - 3, FLOOR1, MID_Z - 3, MID_X + 3, 146, MID_Z + 3, P.timberDark);
  // Iron drive collars on central vertical shaft
  for (const cy of [24, 68, 92]) {
    g.box(MID_X - 4, cy, MID_Z - 4, MID_X + 4, cy + 1, MID_Z + 4, P.iron);
  }
  // Horizontal oak millstone table & grain workbench at 1F West-South
  g.box(MID_X - 26, FLOOR1, MID_Z + 5, MID_X - 10, FLOOR1 + 10, MID_Z + 20, P.stoneMid);
  g.box(MID_X - 24, FLOOR1 + 11, MID_Z + 6, MID_X - 12, FLOOR1 + 13, MID_Z + 19, P.oakPlank);

  // 6. Shuttered Leaded Windows on 2F with Deep-Recessed Stone Sills & Timber Hoods
  // South & North 2F twin windows
  for (const wx of [MID_X - 23, MID_X + 23]) {
    const wy = FLOOR2 + 15;
    // South (+Z)
    g.clearBox(wx - 5, wy, D_WALL - 5, wx + 5, wy + 16, D_WALL + 4);
    front(wx - 7, wy - 2, 1, wx + 7, wy - 1, 4, P.stoneTrim); // deep stone sill
    front(wx - 7, wy + 17, 1, wx + 7, wy + 18, 4, P.timberDark); // timber lintel hood
    g.box(wx - 9, wy, D_WALL + 2, wx - 6, wy + 16, D_WALL + 3, P.shutterGreen);
    g.box(wx + 6, wy, D_WALL + 2, wx + 9, wy + 16, D_WALL + 3, P.shutterGreen);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 8), toLocalZ(D_WALL - 1)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
    // North (-Z)
    g.clearBox(wx - 5, wy, C - 4, wx + 5, wy + 16, C + 5);
    rear(wx - 7, wy - 2, 1, wx + 7, wy - 1, 4, P.stoneTrim);
    rear(wx - 7, wy + 17, 1, wx + 7, wy + 18, 4, P.timberDark);
    g.box(wx - 9, wy, C - 3, wx - 6, wy + 16, C - 2, P.shutterGreen);
    g.box(wx + 6, wy, C - 3, wx + 9, wy + 16, C - 2, P.shutterGreen);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(wy + 8), toLocalZ(C + 1)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
  }
  // West & East 2F windows
  for (const wz of [MID_Z - 20, MID_Z + 20]) {
    const wy = FLOOR2 + 15;
    // West (-X)
    g.clearBox(A - 4, wy, wz - 5, A + 5, wy + 16, wz + 5);
    left(wz - 7, wy - 2, 1, wz + 7, wy - 1, 4, P.stoneTrim);
    left(wz - 7, wy + 17, 1, wz + 7, wy + 18, 4, P.timberDark);
    g.box(A - 3, wy, wz - 9, A - 2, wy + 16, wz - 6, P.shutterGreen);
    g.box(A - 3, wy, wz + 6, A - 2, wy + 16, wz + 9, P.shutterGreen);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 8), toLocalZ(wz)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
    // East (+X)
    g.clearBox(B - 5, wy, wz - 5, B + 4, wy + 16, wz + 5);
    right(wz - 7, wy - 2, 1, wz + 7, wy - 1, 4, P.stoneTrim);
    right(wz - 7, wy + 17, 1, wz + 7, wy + 18, 4, P.timberDark);
    g.box(B + 2, wy, wz - 9, B + 3, wy + 16, wz - 6, P.shutterGreen);
    g.box(B + 2, wy, wz + 6, B + 3, wy + 16, wz + 9, P.shutterGreen);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 8), toLocalZ(wz)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xd8eef5,
      opacity: 0.42,
    }));
  }

  // 7. Octagonal Timber Wind-Cap Turret, Catwalk Balcony & Golden-Ochre Shingled Dome (y = PLATE..164)
  // Solid octagonal cornice slab with projecting rafter dentils bonding millhouse roof to turret
  g.box(A - 3, PLATE, C - 3, B + 3, PLATE + 3, D_WALL + 3, P.timberDark);
  for (let u = A - 2; u <= B + 2; u += 6) {
    front(u, PLATE - 1, 3, u + 2, PLATE, 4, P.timberMid);
    rear(u, PLATE - 1, 3, u + 2, PLATE, 4, P.timberMid);
  }
  for (let u = C - 2; u <= D_WALL + 2; u += 6) {
    left(u, PLATE - 1, 3, u + 2, PLATE, 4, P.timberMid);
    right(u, PLATE - 1, 3, u + 2, PLATE, 4, P.timberMid);
  }

  // Octagonal timber wind-cap turret drum (y = 106..146, rad = 41 -> 36)
  for (let y = PLATE + 4; y <= 146; y += 1) {
    const rad = y < 123 ? 41 : 36;
    const ch = y < 123 ? 16 : 13;
    const innerRad = rad - 6;
    const innerCh = ch - 3;
    for (let z = MID_Z - rad; z <= MID_Z + rad; z += 1) {
      for (let x = MID_X - rad; x <= MID_X + rad; x += 1) {
        if (!insideOctagon(x, z, MID_X, MID_Z, rad, ch)) continue;
        if (insideOctagon(x, z, MID_X, MID_Z, innerRad, innerCh)) continue;
        const isRing = y === 123 || y === 124 || y === 145 || y === 146;
        const isRib = Math.abs(x - MID_X) <= 1 || Math.abs(z - MID_Z) <= 1;
        const col = isRing || isRib ? P.timberDark(x, y, z) : P.oakPlank(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }
  // Stepped golden-ochre shingled dome roof with staggered course ribs (y = 147..164)
  const capTiers = [
    { rad: 39, h: 4, ch: 13 },
    { rad: 31, h: 4, ch: 10 },
    { rad: 23, h: 4, ch: 8 },
    { rad: 15, h: 3, ch: 5 },
    { rad: 8, h: 3, ch: 3 },
  ];
  let capY = 147;
  for (let ti = 0; ti < capTiers.length; ti += 1) {
    const { rad, h, ch } = capTiers[ti];
    for (let y = capY; y < capY + h; y += 1) {
      for (let z = MID_Z - rad; z <= MID_Z + rad; z += 1) {
        for (let x = MID_X - rad; x <= MID_X + rad; x += 1) {
          if (!insideOctagon(x, z, MID_X, MID_Z, rad, ch)) continue;
          const isHipRib = Math.abs(x - MID_X) <= 1 || Math.abs(z - MID_Z) <= 1;
          const col = (y === capY && !isHipRib)
            ? P.shingleDeep(x, y, z)
            : P.shingleGold(x, y, z);
          g.set(x, y, z, col);
        }
      }
    }
    capY += h;
  }
  // Static iron mast rising from dome cap (y = 165..171)
  g.box(MID_X - 1, 165, MID_Z - 1, MID_X + 1, 171, MID_Z + 1, P.iron);
  g.box(MID_X - 2, 165, MID_Z - 2, MID_X + 2, 166, MID_Z + 2, P.brass);

  // North rear tail-pole rudder & diagonal braces bonded to turret wall
  g.box(MID_X - 1, 125, C - 15, MID_X + 1, 128, MID_Z - 33, P.timberDark);
  g.box(MID_X - 5, 120, C - 18, MID_X + 5, 133, C - 15, P.timberMid);

  // 8. East Watchman's Stone Stove Hearth & Hollow-Flue Chimney (x = B..B+18, z = MID_Z-10..MID_Z+10, y = 0..148)
  g.box(B, 0, MID_Z - 10, B + 18, 49, MID_Z + 10, P.stoneDark);
  g.box(B, 48, MID_Z - 11, B + 19, 50, MID_Z + 11, P.stoneTrim);
  g.clearBox(B + 3, 3, MID_Z - 5, B + 13, 13, MID_Z + 5);
  g.box(B + 4, 3, MID_Z - 4, B + 12, 5, MID_Z + 4, P.emberGlow, 'emissive_lamp');
  g.box(B + 3, 51, MID_Z - 6, B + 15, 146, MID_Z + 6, P.stoneMid);
  // Chimney stone stringcourse & forged-iron flue cap
  g.box(B + 2, 98, MID_Z - 7, B + 16, 100, MID_Z + 7, P.stoneTrim);
  g.box(B + 2, 146, MID_Z - 8, B + 16, 148, MID_Z + 8, P.iron);
  // Uninterrupted hollow vertical through-flue
  g.clearBox(B + 6, 8, MID_Z - 3, B + 12, 151, MID_Z + 3);

  // 9. West Fieldstone Irrigation Cistern & Elevated Wooden Aqueduct Flume (dry-carved, zero baked water)
  // Fieldstone catch basin (x = 20..56, z = 61..123, y = 0..18)
  g.box(20, 0, 61, 56, 17, 123, P.stoneDark);
  g.box(19, 17, 60, 57, 18, 124, P.stoneTrim);
  g.clearBox(23, 5, 64, 54, 21, 120);
  // Elevated wooden aqueduct flume running South from basin to farmland ditch (z = 122..161)
  for (const tz of [133, 146, 159]) {
    g.box(28, 0, tz - 1, 31, 18, tz + 1, P.timberDark);
    g.box(38, 0, tz - 1, 41, 18, tz + 1, P.timberDark);
    g.box(27, 16, tz - 1, 42, 18, tz + 1, P.timberMid);
    g.box(27, 0, tz - 2, 32, 2, tz + 2, P.stoneMid);
    g.box(37, 0, tz - 2, 42, 2, tz + 2, P.stoneMid);
  }
  g.box(27, 19, 122, 42, 26, 161, P.oakPlank);
  g.clearBox(29, 21, 123, 40, 28, 161);

  // 10. Real Voxel Timber Crossbars & Catwalk Poles Supporting All 4 Swaying `clothParts`
  // 2 South porch banners (x = MID_X - 31, MID_X + 31, z = D_WALL + 5)
  for (const bx of [MID_X - 31, MID_X + 31]) {
    g.box(bx - 5, 43, D_WALL + 5, bx + 5, 45, D_WALL + 6, P.timberDark);
    g.box(bx - 4, 43, D_WALL, bx - 4, 45, D_WALL + 5, P.iron);
    g.box(bx + 4, 43, D_WALL, bx + 4, 45, D_WALL + 5, P.iron);
  }
  // 2 Turret catwalk wind-streamer poles (East & West at y = 123, z = MID_Z)
  g.box(MID_X - 49, 123, MID_Z - 1, MID_X - 36, 124, MID_Z + 1, P.timberDark);
  g.box(MID_X + 36, 123, MID_Z - 1, MID_X + 49, 124, MID_Z + 1, P.timberDark);

  // 11. Three Real Named Kinetic Submeshes (100% bonded to static shafts/axles -> 0 detached cells)
  // Static horizontal windshaft projecting South from turret at y = HUB_Y (143)
  g.box(MID_X - 3, HUB_Y - 3, MID_Z, MID_X + 3, HUB_Y + 3, HUB_Z + 1, P.iron);

  // Kinetic 1: Four-Blade Lattice Oak-and-Canvas Windmill Sail Rotor (`windmill_sail_rotor`)
  // Hub & 4 orthogonal 49-cell oak spars + cream canvas sail panels (y = 94..192, well clear of doorway!)
  g.box(MID_X - 4, HUB_Y - 4, HUB_Z + 1, MID_X + 4, HUB_Y + 4, HUB_Z + 5, P.brass, SAIL_NODE);
  // Vertical spars (Up & Down)
  g.box(MID_X - 1, HUB_Y - 49, HUB_Z + 2, MID_X + 1, HUB_Y + 49, HUB_Z + 4, P.timberDark, SAIL_NODE);
  // Horizontal spars (Left & Right)
  g.box(MID_X - 49, HUB_Y - 1, HUB_Z + 2, MID_X + 49, HUB_Y + 1, HUB_Z + 4, P.timberDark, SAIL_NODE);
  // 4 Canvas sail frames bonded to spars with lattice cross-ribs
  g.box(MID_X + 2, HUB_Y + 10, HUB_Z + 2, MID_X + 12, HUB_Y + 46, HUB_Z + 3, P.sailCream, SAIL_NODE);
  g.box(MID_X - 12, HUB_Y - 46, HUB_Z + 2, MID_X - 2, HUB_Y - 10, HUB_Z + 3, P.sailCream, SAIL_NODE);
  g.box(MID_X + 10, HUB_Y - 12, HUB_Z + 2, MID_X + 46, HUB_Y - 2, HUB_Z + 3, P.sailShade, SAIL_NODE);
  g.box(MID_X - 46, HUB_Y + 2, HUB_Z + 2, MID_X - 10, HUB_Y + 12, HUB_Z + 3, P.sailShade, SAIL_NODE);
  for (let d = 14; d <= 42; d += 7) {
    g.box(MID_X + 2, HUB_Y + d, HUB_Z + 3, MID_X + 12, HUB_Y + d, HUB_Z + 4, P.timberMid, SAIL_NODE);
    g.box(MID_X - 12, HUB_Y - d, HUB_Z + 3, MID_X - 2, HUB_Y - d, HUB_Z + 4, P.timberMid, SAIL_NODE);
    g.box(MID_X + d, HUB_Y - 12, HUB_Z + 3, MID_X + d, HUB_Y - 2, HUB_Z + 4, P.timberMid, SAIL_NODE);
    g.box(MID_X - d, HUB_Y + 2, HUB_Z + 3, MID_X - d, HUB_Y + 12, HUB_Z + 4, P.timberMid, SAIL_NODE);
  }

  // Kinetic 2: West Spoked Oak Lifting Waterwheel (`windmill_lifting_waterwheel`)
  // Static iron horizontal axle projecting West from millhouse wall
  g.box(52, 40, MID_Z - 1, A + 1, 42, MID_Z + 1, P.iron);
  // Spoked oak wheel centered at (x = 49..54, y = 41, z = MID_Z, radius = 20)
  const WY = 41;
  const WR = 20;
  g.box(49, WY - 3, MID_Z - 3, 54, WY + 3, MID_Z + 3, P.brass, WHEEL_NODE);
  g.box(50, WY - WR, MID_Z - 1, 53, WY + WR, MID_Z + 1, P.timberDark, WHEEL_NODE);
  g.box(50, WY - 1, MID_Z - WR, 53, WY + 1, MID_Z + WR, P.timberDark, WHEEL_NODE);
  // Outer octagonal wooden rim & lifting buckets
  g.box(49, WY + WR - 3, MID_Z - 15, 54, WY + WR, MID_Z + 15, P.oakPlank, WHEEL_NODE);
  g.box(49, WY - WR, MID_Z - 15, 54, WY - WR + 3, MID_Z + 15, P.oakPlank, WHEEL_NODE);
  g.box(49, WY - 15, MID_Z - WR, 54, WY + 15, MID_Z - WR + 3, P.oakPlank, WHEEL_NODE);
  g.box(49, WY - 15, MID_Z + WR - 3, 54, WY + 15, MID_Z + WR, P.oakPlank, WHEEL_NODE);
  // Corner diagonal rim links bonding rim cleanly to spokes
  for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    g.box(49, WY + sy * 15, MID_Z + sz * 15, 54, WY + sy * 18, MID_Z + sz * 18, P.timberMid, WHEEL_NODE);
  }

  // Kinetic 3: Forged-Iron Turret Cap Weathervane (`windmill_cap_weathervane`, y = 171..185)
  g.box(MID_X, 171, MID_Z, MID_X, 185, MID_Z, P.iron, VANE_NODE);
  g.box(MID_X - 9, 177, MID_Z, MID_X + 9, 179, MID_Z, P.brass, VANE_NODE);
  g.box(MID_X - 9, 175, MID_Z, MID_X - 6, 181, MID_Z, P.brass, VANE_NODE);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 31), toLocalY(33), toLocalZ(D_WALL + 5.5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x385c48,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.0,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 31), toLocalY(33), toLocalZ(D_WALL + 5.5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb68238,
      pin: 'top',
      amplitude: 0.1,
      frequency: 2.05,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X - 49), toLocalY(120), toLocalZ(MID_Z)]),
      size: Object.freeze([0.88, 0.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xf2ead9,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.4,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X + 49), toLocalY(120), toLocalZ(MID_Z)]),
      size: Object.freeze([0.88, 0.36]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: 0xf2ead9,
      pin: 'left',
      amplitude: 0.12,
      frequency: 2.35,
      phase: 2.1,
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
  const targets = new Set([SAIL_NODE, WHEEL_NODE, VANE_NODE]);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_irrigation_cistern_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toLocalX(54) - toLocalX(23)) * (toLocalZ(120) - toLocalZ(64)) * (toLocalY(18) - toLocalY(5)) * 1000).toFixed(2),
    spillRimY: toLocalY(18),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_irrigation_cistern_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toLocalX(23) + toLocalX(54)) * 0.5).toFixed(4),
          y: toLocalY(18),
          z: +((toLocalZ(64) + toLocalZ(120)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toLocalX(54) - toLocalX(23), toLocalZ(120) - toLocalZ(64)) * 0.5).toFixed(4),
      }),
    ]),
  }),
  Object.freeze({
    id: 'south_wooden_aqueduct_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toLocalX(41) - toLocalX(28)) * (toLocalZ(161) - toLocalZ(120)) * (toLocalY(26) - toLocalY(19)) * 1000).toFixed(2),
    spillRimY: toLocalY(26),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'south_wooden_aqueduct_flume_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toLocalX(28) + toLocalX(41)) * 0.5).toFixed(4),
          y: toLocalY(26),
          z: +((toLocalZ(120) + toLocalZ(161)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toLocalX(41) - toLocalX(28), toLocalZ(161) - toLocalZ(120)) * 0.5).toFixed(4),
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];

  buildWindmill(g, P, glassPanes);
  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: buildClothParts(),
    kineticParts,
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
  handle.groundOffsetY = 0;

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,12.125,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.9,"hz":3.35,"floorY":0,"ceiling":10.3063}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
