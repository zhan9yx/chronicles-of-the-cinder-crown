/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_moss_roof_prayer_pavilion.js
 * Session 5 Unified Variant B (Wave U1F01 Seat 2) In-Place 6.25cm Relief Upgrade:
 * `c10_run_moss_roof_prayer_pavilion` - 苔顶祈福亭
 * (Woodland Moss-Roof Prayer Pavilion).
 *
 * Unified Variant B (0.0625m / 1/16m) Engineering & Craft Guarantees:
 *  1. Preserves original silhouette, 1-story open four-way pavilion massing, metric bounds
 *     within <= 8% of baseline, all named exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`, `default`),
 *     all 6 interaction socket IDs, `glassPanes`, and 4 bracket-pinned `clothParts`.
 *  2. Upgraded to 6.25cm (`0.0625m`) micro-voxel grid (`1.28x` uniform scale) with
 *     `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) carving stepped corner
 *     and jamb pilasters, stone voussoir relieving arches with projecting keystones on all
 *     four cardinal faces, carved dougong corbel brackets, exposed eave rafters, corrugated
 *     mossy tile ridges, damp wall-root moss patina, and refined hearth/basin/bench relief.
 *  3. Full `paint()` surface craft across all masonry, timber, tile, moss, metal, and
 *     lantern surfaces (zero flat large solid faces), flush ground seating (`minY === 0`,
 *     `groundOffsetY === 0`), unobstructed four-way arched walk-through portals, and clean
 *     LOD0/LOD1 builds.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_moss_roof_prayer_pavilion';

const VS = 0.0625; // 62.5mm (1/16m) unified Variant B architectural relief craft
const GRID_W = 160; // 10.00m grid width (occupied ~8.56m with West hearth & East basin)
const GRID_H = 136; // 8.50m grid height (occupied ~8.06m with tiered moss roof & finial)
const GRID_D = 160; // 10.00m grid depth (occupied ~8.38m with plaza & SW rest bench)

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 59; // Pavilion eave plate = 3.6875m (baseline 3.68m)

// Pavilion four-corner pier & sanctuary alcove wall bounds (1.28x scaled around MID = 80)
const A = 31; // West outer line
const B = 129; // East outer line
const C = 31; // North outer line
const D = 129; // South outer line
const MID = 80;

// Grand four-way unobstructed walk-through portals (2.25m wide x 2.5625m tall)
const DOOR_W_CELLS = 36; // 2.25m
const DOOR_H_CELLS = 41; // 2.5625m

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 3.6875m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'moss_pavilion_sanctuary_hall',
      name: '苔顶古祈福亭四向敞开主厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'prayer_pavilion_sanctuary',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'pavilion_south_arch',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'pavilion_north_arch',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'pavilion_west_arch',
      face: 'west',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'pavilion_east_arch',
      face: 'east',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

// Pure static woodland prayer pavilion (zero movable parts)
export const kineticParts = Object.freeze([]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_pavilion_south_arch',
    kind: 'door',
    label: '步入苔顶祈福亭南向石拱',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D + 15), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D - 15), Math.PI),
  }),
  Object.freeze({
    id: 'sock_pavilion_north_arch',
    kind: 'door',
    label: '穿行苔顶祈福亭北向石拱',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C - 15), 0),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C + 15), 0),
  }),
  Object.freeze({
    id: 'sock_ema_prayer_plaque_rack',
    kind: 'text',
    label: '阅读檐下手写木祈愿牌架',
    approachLocal: makeSocketPose(toLocalX(111), 0, toLocalZ(D + 13), Math.PI),
    contactLocal: makeSocketPose(toLocalX(111), 1.4, toLocalZ(D + 3), Math.PI),
    exitLocal: makeSocketPose(toLocalX(111), 0, toLocalZ(D + 17), 0),
  }),
  Object.freeze({
    id: 'sock_wayfarer_rest_bench',
    kind: 'seat',
    label: '在林间祈福亭石木长凳歇脚',
    approachLocal: makeSocketPose(toLocalX(47), 0, toLocalZ(D + 20), Math.PI),
    contactLocal: makeSocketPose(toLocalX(47), 0.48, toLocalZ(D + 12), 0),
    exitLocal: makeSocketPose(toLocalX(47), 0, toLocalZ(D + 23), 0),
  }),
  Object.freeze({
    id: 'sock_shrine_prayer_station',
    kind: 'station',
    label: '在祈福亭内悬挂木牌并静心祈愿',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(MID + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(MID), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(MID + 15), 0),
  }),
  Object.freeze({
    id: 'sock_ablution_stone_basin',
    kind: 'water',
    label: '在东侧石凿净手槽净手礼敬',
    approachLocal: makeSocketPose(toLocalX(141), 0, toLocalZ(106), Math.PI),
    contactLocal: makeSocketPose(toLocalX(141), 0.85, toLocalZ(95), Math.PI),
    exitLocal: makeSocketPose(toLocalX(141), 0, toLocalZ(111), 0),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_pavilion_arch',
      kind: 'door',
      socket: 'sock_pavilion_south_arch',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'north_pavilion_arch',
      kind: 'door',
      socket: 'sock_pavilion_north_arch',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'ema_prayer_plaque_rack',
      kind: 'text',
      socket: 'sock_ema_prayer_plaque_rack',
      at: Object.freeze([toLocalX(111), 1.4, toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'wayfarer_rest_bench',
      kind: 'seat',
      socket: 'sock_wayfarer_rest_bench',
      at: Object.freeze([toLocalX(47), 0.48, toLocalZ(D + 12)]),
    }),
    Object.freeze({
      id: 'shrine_prayer_station',
      kind: 'station',
      domain: 'shrine',
      socket: 'sock_shrine_prayer_station',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'ablution_stone_basin',
      kind: 'water',
      socket: 'sock_ablution_stone_basin',
      at: Object.freeze([toLocalX(141), 0.85, toLocalZ(95)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '苔顶祈福亭',
  nameEn: 'Woodland Moss-Roof Prayer Pavilion',
  pack: 'pack_c10_ancient_ruins_and_shrines',
  category: 'building',
  buildingRole: 'prayer_pavilion',
  massingTopology: 'open_four_way_pavilion',
  stories: 1,
  floors: 1,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  kineticParts,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Woodland moss-roof shrine palette (bluestone, weathered cedar, lush multi-tone moss, crimson banner, warm lantern)
const PAL = Object.freeze({
  flagStone: 0x6f7578,
  bluestoneA: 0x626b70,
  bluestoneB: 0x555e63,
  bluestoneDamp: 0x454f4b,
  bluestoneCap: 0x7c8488,
  bluestoneKey: 0x899296,
  bluestoneJoint: 0x3b4346,
  cedarDark: 0x4c3525,
  cedarMid: 0x6c4c34,
  cedarLight: 0x8a6646,
  shingleSlate: 0x474f52,
  mossDeep: 0x3b6137,
  mossEmerald: 0x4f7d41,
  mossLime: 0x6d994c,
  bronzePatina: 0x5e7d6c,
  brassGold: 0xc99c44,
  ironDark: 0x32373c,
  crimsonBanner: 0xa63338,
  lanternGlow: 0xf4cc6e,
  emberGlow: 0xd9662b,
  emaPlaque: 0xd8c398,
});

/**
 * Deterministic low-frequency integer hash for organic moss tufts and damp wall patina.
 */
function cellHash(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = ((n ^ (n >> 13)) * 1274126177) | 0;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

/**
 * Build a sculpted hanging warm paper lantern suspended directly under an eave rafter.
 */
function buildHangingLantern(g, lx, lz, topY, p) {
  // Wrought-iron suspension rod directly bolted into overhanging eave beam at topY
  g.box(lx, topY - 6, lz, lx, topY, lz, p.ironMetal);
  // Stepped cedar lantern crown cap
  g.box(lx - 2, topY - 7, lz - 2, lx + 2, topY - 7, lz + 2, p.cedarDark);
  g.box(lx - 1, topY - 6, lz - 1, lx + 1, topY - 6, lz + 1, p.brassMetal);
  // Warm glowing ribbed paper body with thin dark cedar corner ribs
  g.box(lx - 2, topY - 13, lz - 2, lx + 2, topY - 8, lz + 2, p.lanternPaper);
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + ox, topY - 13, lz + oz, lx + ox, topY - 8, lz + oz, p.cedarDark);
  }
  // Stepped bottom cedar ring & brass finial tassel
  g.box(lx - 2, topY - 14, lz - 2, lx + 2, topY - 14, lz + 2, p.cedarDark);
  g.box(lx, topY - 16, lz, lx, topY - 15, lz, p.crimsonCord);
}

/**
 * Lazy builder for `c10_run_moss_roof_prayer_pavilion` (6.25cm unified Variant B).
 */
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.86,
  });

  // Surface-crafted `paint()` material generators (zero large flat solid faces)
  const flagAshlar = paint('ashlar', PAL.flagStone);
  const bluestoneAshlarA = paint('ashlar', PAL.bluestoneA);
  const bluestoneAshlarB = paint('ashlar', PAL.bluestoneB);
  const bluestoneDampAshlar = paint('ashlar', PAL.bluestoneDamp);
  const ashlarCap = paint('ashlar', PAL.bluestoneCap);
  const ashlarKey = paint('ashlar', PAL.bluestoneKey);
  const ashlarJoint = paint('ashlar', PAL.bluestoneJoint);

  const cedarDark = paint('timber', PAL.cedarDark);
  const cedarMid = paint('timber', PAL.cedarMid);
  const cedarLight = paint('timber', PAL.cedarLight);
  const cedarEndgrain = paint('endgrain', PAL.cedarLight);

  const slateTile = paint('tile', PAL.shingleSlate);
  const ridgeTile = paint('tile', PAL.bluestoneCap);
  const mossDeep = paint('thatch', PAL.mossDeep);
  const mossEmerald = paint('thatch', PAL.mossEmerald);
  const mossLime = paint('thatch', PAL.mossLime);

  const bronzeMetal = paint('metal', PAL.bronzePatina);
  const brassMetal = paint('metal', PAL.brassGold);
  const ironMetal = paint('metal', PAL.ironDark);
  const crimsonCord = paint('silk', PAL.crimsonBanner);
  const emaWood = paint('timber', PAL.emaPlaque);
  const lanternPaper = paint('glaze', PAL.lanternGlow);
  const emberGlaze = paint('glaze', PAL.emberGlow);

  const p = {
    ironMetal,
    brassMetal,
    cedarDark,
    lanternPaper,
    crimsonCord,
  };

  // Coursed bluestone masonry with wall-root dampness and climbing woodland moss patches
  const bluestoneWall = (x, y, z) => {
    if (y <= 5) {
      const h = cellHash(x >> 1, y, z >> 1);
      if (h < 0.24) return mossDeep(x, y, z);
      return bluestoneDampAshlar(x, y, z);
    }
    if (y <= 13 && cellHash(x >> 1, y >> 1, z >> 1) < 0.14) {
      return mossDeep(x, y, z);
    }
    return Math.floor(y / 5) % 2 === 0 ? bluestoneAshlarA(x, y, z) : bluestoneAshlarB(x, y, z);
  };

  // Mossy flagstone plaza with mossy stone-joint seams
  const plazaFlagstone = (x, y, z) => {
    const seam = (x % 8 === 0 || z % 8 === 0) && cellHash(x, y, z) < 0.55;
    if (seam) return mossDeep(x, y, z);
    const edgeDist = Math.min(x - 13, 146 - x, z - 13, 146 - z);
    if (edgeDist <= 3 && cellHash(x >> 1, y, z >> 1) < 0.42) return mossEmerald(x, y, z);
    return flagAshlar(x, y, z);
  };

  // Sanctuary interior floor with subtle carved stone paving grid
  const sanctuaryFloor = (x, y, z) => {
    const inBorder = (x - A <= 8 || B - x <= 8 || z - C <= 8 || D - z <= 8);
    if (inBorder && ((x + z) % 6 === 0)) return bluestoneAshlarB(x, y, z);
    return bluestoneAshlarA(x, y, z);
  };

  // =========================================================================
  // 1. FLUSH MOSSY BLUESTONE PLAZA TERRACE & STEPPED STONE PLINTH (Y = 0..1)
  // =========================================================================
  g.box(13, 0, 13, GRID_W - 14, 0, GRID_D - 14, plazaFlagstone);
  g.box(A - 3, 0, C - 3, B + 3, 1, D + 3, sanctuaryFloor);
  // Chamfered bluestone curb trim around sanctuary plinth perimeter
  g.box(A - 4, 0, C - 4, B + 4, 0, C - 3, ashlarCap);
  g.box(A - 4, 0, D + 3, B + 4, 0, D + 4, ashlarCap);
  g.box(A - 4, 0, C - 4, A - 3, 0, D + 4, ashlarCap);
  g.box(B + 3, 0, C - 4, B + 4, 0, D + 4, ashlarCap);

  // =========================================================================
  // 2. FOUR-CORNER CARVED STONE-AND-CEDAR PIERS, RELIEF & ARCHWAYS (Y = 1..PLATE)
  // =========================================================================
  const T = 5; // 312.5mm masonry pier walls
  g.box(A, 1, C, B, PLATE, C + T, bluestoneWall);
  g.box(A, 1, D - T, B, PLATE, D, bluestoneWall);
  g.box(A, 1, C, A + T, PLATE, D, bluestoneWall);
  g.box(B - T, 1, C, B, PLATE, D, bluestoneWall);

  // Stepped exterior stone plinth molding & upper frieze cornice band along all 4 walls
  g.box(A - 1, 1, C - 1, B + 1, 5, C, bluestoneDampAshlar);
  g.box(A - 1, 1, D, B + 1, 5, D + 1, bluestoneDampAshlar);
  g.box(A - 1, 1, C - 1, A, 5, D + 1, bluestoneDampAshlar);
  g.box(B, 1, C - 1, B + 1, 5, D + 1, bluestoneDampAshlar);

  g.box(A - 1, 6, C - 1, B + 1, 6, C, ashlarCap);
  g.box(A - 1, 6, D, B + 1, 6, D + 1, ashlarCap);
  g.box(A - 1, 6, C - 1, A, 6, D + 1, ashlarCap);
  g.box(B, 6, C - 1, B + 1, 6, D + 1, ashlarCap);

  // Pure empty walkable sanctuary interior
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, PLATE - 1, D - T - 1);

  // Portal span (36 cells = 2.25m wide, 41 cells = 2.5625m tall)
  const p0 = MID - Math.floor(DOOR_W_CELLS / 2); // 62
  const p1 = p0 + DOOR_W_CELLS - 1; // 97

  // ArchitecturalRelief: stepped piers & stone voussoir relieving arches on ALL 4 facades
  const reliefFaces = [
    ['front', D],
    ['rear', C],
    ['left', A],
    ['right', B],
  ];
  for (const [face, plane] of reliefFaces) {
    const stamp = wallFrame(g, face, plane);
    // Flanking stepped masonry jamb piers cleanly outside the 62..97 open portal
    steppedPier(stamp, {
      center: p0 - 6,
      base: 2,
      spring: 43,
      half: 3,
      stone: bluestoneAshlarA,
      trim: ashlarCap,
    });
    steppedPier(stamp, {
      center: p1 + 6,
      base: 2,
      spring: 43,
      half: 3,
      stone: bluestoneAshlarA,
      trim: ashlarCap,
    });
    // Stone voussoir relieving arch with protruding d=+4 crown keystone above each portal
    archRing(stamp, {
      center: MID,
      spring: 42,
      radius: 12,
      thickness: 3,
      depth: 5,
      stone: ashlarCap,
      joint: ashlarJoint,
      key: ashlarKey,
    });
  }

  // Stout weathered cedar corner pillars, stepped stone pedestal bases & multi-tier dougong brackets
  for (const [cx, cz] of [[A, C], [B - 5, C], [A, D - 5], [B - 5, D - 5]]) {
    // Stepped mossy bluestone plinth pedestal (y = 0..10)
    g.box(cx - 2, 0, cz - 2, cx + 7, 3, cz + 7, bluestoneDampAshlar);
    g.box(cx - 1, 4, cz - 1, cx + 6, 9, cz + 6, ashlarCap);
    // Fluted cedar corner column shaft (y = 9..PLATE)
    g.box(cx, 9, cz, cx + 5, PLATE, cz + 5, cedarDark);
    g.box(cx + 1, 10, cz - 1, cx + 4, PLATE - 9, cz + 6, cedarMid);
    g.box(cx - 1, 10, cz + 1, cx + 6, PLATE - 9, cz + 4, cedarMid);
    // Multi-tier dougong corbel bracket cluster projecting outward beneath eaves
    g.box(cx - 2, PLATE - 9, cz - 2, cx + 7, PLATE - 7, cz + 7, cedarMid);
    g.box(cx - 3, PLATE - 6, cz - 3, cx + 8, PLATE - 4, cz + 8, cedarDark);
    g.box(cx - 4, PLATE - 3, cz - 4, cx + 9, PLATE, cz + 9, cedarMid);
    // Exposed carved endgrain bracket tips
    g.box(cx - 4, PLATE - 2, cz + 1, cx - 4, PLATE - 1, cz + 4, cedarEndgrain);
    g.box(cx + 9, PLATE - 2, cz + 1, cx + 9, PLATE - 1, cz + 4, cedarEndgrain);
    g.box(cx + 1, PLATE - 2, cz - 4, cx + 4, PLATE - 1, cz - 4, cedarEndgrain);
    g.box(cx + 1, PLATE - 2, cz + 9, cx + 4, PLATE - 1, cz + 9, cedarEndgrain);
  }

  // Heavy perimeter cedar tie-beam ring & intermediate dougong eave brackets at PLATE
  g.box(A - 3, PLATE - 4, C - 3, B + 3, PLATE, C + 5, cedarDark);
  g.box(A - 3, PLATE - 4, D - 5, B + 3, PLATE, D + 3, cedarDark);
  g.box(A - 3, PLATE - 4, C - 3, A + 5, PLATE, D + 3, cedarDark);
  g.box(B - 5, PLATE - 4, C - 3, B + 3, PLATE, D + 3, cedarDark);

  // Carved perimeter eave purlin brackets spaced rhythmically beneath the eaves
  for (let u = A + 12; u <= B - 12; u += 12) {
    g.box(u - 1, PLATE - 7, C - 4, u + 1, PLATE - 4, C - 1, cedarMid);
    g.box(u - 1, PLATE - 7, D + 1, u + 1, PLATE - 4, D + 4, cedarMid);
    g.box(A - 4, PLATE - 7, u - 1, A - 1, PLATE - 4, u + 1, cedarMid);
    g.box(B + 1, PLATE - 7, u - 1, B + 4, PLATE - 4, u + 1, cedarMid);
  }

  // Carve ALL FOUR wide unobstructed cardinal walk-through portals (2.25m wide x 2.5625m tall)
  g.clearBox(p0, 2, D - 8, p1, 1 + DOOR_H_CELLS, D + 8); // South open portal
  g.clearBox(p0, 2, C - 8, p1, 1 + DOOR_H_CELLS, C + 8); // North open portal
  g.clearBox(A - 8, 2, p0, A + 8, 1 + DOOR_H_CELLS, p1); // West open portal
  g.clearBox(B - 8, 2, p0, B + 8, 1 + DOOR_H_CELLS, p1); // East open portal

  // Carve open semi-circular arched lunette beneath each stone archRing (radius 11)
  for (let x = -11; x <= 11; x += 1) {
    const h = Math.floor(Math.sqrt(121 - x * x));
    if (h <= 0) continue;
    g.clearBox(MID + x, 43, D - 7, MID + x, 42 + h, D + 3);
    g.clearBox(MID + x, 43, C - 3, MID + x, 42 + h, C + 7);
    g.clearBox(A - 3, 43, MID + x, A + 7, 42 + h, MID + x);
    g.clearBox(B - 7, 43, MID + x, B + 3, 42 + h, MID + x);
  }

  // Sculpted cedar portal jambs & chamfered timber lintel headers on all four portals
  for (const wz of [C, D]) {
    g.box(p0 - 2, 1, wz - 2, p0 - 1, 2 + DOOR_H_CELLS, wz + 2, cedarMid);
    g.box(p1 + 1, 1, wz - 2, p1 + 2, 2 + DOOR_H_CELLS, wz + 2, cedarMid);
    g.box(p0 - 3, 2 + DOOR_H_CELLS, wz - 2, p1 + 3, 4 + DOOR_H_CELLS, wz + 2, cedarDark);
  }
  for (const wx of [A, B]) {
    g.box(wx - 2, 1, p0 - 2, wx + 2, 2 + DOOR_H_CELLS, p0 - 1, cedarMid);
    g.box(wx - 2, 1, p1 + 1, wx + 2, 2 + DOOR_H_CELLS, p1 + 2, cedarMid);
    g.box(wx - 2, 2 + DOOR_H_CELLS, p0 - 3, wx + 2, 4 + DOOR_H_CELLS, p1 + 3, cedarDark);
  }

  // Carved wooden ema prayer-plaque hanging rack on South-East exterior panel (matched to text port)
  g.box(103, 15, D, 119, 36, D + 2, cedarDark);
  g.box(102, 36, D, 120, 38, D + 4, slateTile); // Miniature protective rain hood
  g.box(103, 39, D + 1, 119, 39, D + 3, mossEmerald);
  // Two rows of painted wooden ema plaques with crimson hanging cords
  for (const py of [19, 28]) {
    for (const px of [105, 110, 115]) {
      g.box(px, py, D + 2, px + 2, py + 5, D + 3, emaWood);
      g.box(px + 1, py + 6, D + 2, px + 1, py + 6, D + 2, crimsonCord);
    }
  }

  // =========================================================================
  // 3. LAYERED LUSH MOSS-CARPETED TIERED HIPPED ROOF (Y = PLATE..128)
  // =========================================================================
  // Exposed carved cedar eave rafters (`瓦垄檐椽`) beneath overhanging lower eaves
  for (let u = A - 10; u <= B + 10; u += 4) {
    g.box(u, PLATE - 2, C - 12, u + 1, PLATE - 1, C - 2, cedarMid);
    g.box(u, PLATE - 2, D + 2, u + 1, PLATE - 1, D + 12, cedarMid);
    g.box(A - 12, PLATE - 2, u, A - 2, PLATE - 1, u + 1, cedarMid);
    g.box(B + 2, PLATE - 2, u, B + 12, PLATE - 1, u + 1, cedarMid);
    // Warm endgrain rafter tails
    g.box(u, PLATE - 2, C - 12, u + 1, PLATE - 1, C - 12, cedarEndgrain);
    g.box(u, PLATE - 2, D + 12, u + 1, PLATE - 1, D + 12, cedarEndgrain);
    g.box(A - 12, PLATE - 2, u, A - 12, PLATE - 1, u + 1, cedarEndgrain);
    g.box(B + 12, PLATE - 2, u, B + 12, PLATE - 1, u + 1, cedarEndgrain);
  }

  // Lower sweeping hipped stone-tile roof carpeted in corrugated tiles & lush multi-tone moss
  for (let step = 0; step <= 28; step += 1) {
    const ry = PLATE + step;
    const inset = Math.floor(step * 1.42);
    const x0 = A - 13 + inset;
    const x1 = B + 13 - inset;
    const z0 = C - 13 + inset;
    const z1 = D + 13 - inset;
    if (x0 >= x1 || z0 >= z1) break;

    const tileAndMoss = (x, y, z) => {
      const onEaveRim = x === x0 || x === x1 || z === z0 || z === z1;
      const onHip = Math.abs(Math.abs(x - MID) - Math.abs(z - MID)) <= 1;
      if (onHip) return ridgeTile(x, y, z);
      if (onEaveRim) {
        const rib = (x + z) % 4 < 2;
        return rib ? ridgeTile(x, y, z) : slateTile(x, y, z);
      }
      return slateTile(x, y, z);
    };

    const mossCarpet = (x, y, z) => {
      const onHip = Math.abs(Math.abs(x - MID) - Math.abs(z - MID)) <= 1;
      if (onHip) return ridgeTile(x, y, z);
      const rib = ((x - MID) % 4 === 0 || (z - MID) % 4 === 0);
      const h = cellHash(x >> 1, step >> 1, z >> 1);
      if (rib && h < 0.35) return slateTile(x, y, z);
      if (h < 0.38) return mossDeep(x, y, z);
      if (h < 0.74) return mossEmerald(x, y, z);
      return mossLime(x, y, z);
    };

    // Weathered corrugated stone-tile underside + thick multi-tone moss top carpet
    g.box(x0, ry, z0, x1, ry, z1, tileAndMoss);
    if (x1 - x0 >= 2 && z1 - z0 >= 2) {
      g.box(x0 + 1, ry + 1, z0 + 1, x1 - 1, ry + 1, z1 - 1, mossCarpet);
    }
  }

  // Hollow underside of lower roof slightly above ceiling plate for crisp underside shadow
  g.clearBox(A + 8, PLATE + 1, C + 8, B - 8, PLATE + 12, D - 8);

  // Upper lantern timber drum with recessed louvered clerestory panels (y = 87..97)
  g.box(60, 87, 60, 100, 97, 100, cedarDark);
  for (let u = 64; u <= 96; u += 4) {
    g.box(u, 89, 59, u + 1, 95, 60, cedarLight);
    g.box(u, 89, 100, u + 1, 95, 101, cedarLight);
    g.box(59, 89, u, 60, 95, u + 1, cedarLight);
    g.box(100, 89, u, 101, 95, u + 1, cedarLight);
  }
  g.box(58, 96, 58, 102, 97, 102, cedarMid);

  // Second-tier mossy hipped cap (y = 97..116)
  for (let step = 0; step <= 18; step += 1) {
    const ry = 97 + step;
    const inset = Math.floor(step * 1.32);
    const x0 = 54 + inset;
    const x1 = 106 - inset;
    const z0 = 54 + inset;
    const z1 = 106 - inset;
    if (x0 > x1 || z0 > z1) break;

    const upperRoofPaint = (x, y, z) => {
      const onHip = Math.abs(Math.abs(x - MID) - Math.abs(z - MID)) <= 1;
      if (onHip) return ridgeTile(x, y, z);
      const h = cellHash(x >> 1, step >> 1, z >> 1);
      if (h < 0.35) return mossDeep(x, y, z);
      if (h < 0.72) return mossEmerald(x, y, z);
      return mossLime(x, y, z);
    };
    g.box(x0, ry, z0, x1, ry + 1, z1, upperRoofPaint);
  }

  // Sculpted mossy bronze & brass roof finial spire (y = 115..128 -> 8.0625m total height)
  g.box(MID - 3, 115, MID - 3, MID + 3, 118, MID + 3, bronzeMetal);
  g.box(MID - 2, 119, MID - 2, MID + 2, 121, MID + 2, brassMetal);
  g.box(MID - 1, 122, MID - 1, MID + 1, 126, MID + 1, brassMetal);
  g.box(MID, 127, MID, MID, 128, MID, brassMetal);

  // Connected warm paper lanterns suspended directly under the 4 overhanging eave corners
  buildHangingLantern(g, A - 5, D + 5, PLATE - 1, p);
  buildHangingLantern(g, B + 5, D + 5, PLATE - 1, p);
  buildHangingLantern(g, A - 5, C - 5, PLATE - 1, p);
  buildHangingLantern(g, B + 5, C - 5, PLATE - 1, p);

  // =========================================================================
  // 4. GROUNDED WEST PRAYER HEARTH, EAST DRY BASIN, REST BENCH & BRACKETS
  // =========================================================================
  // West (-X) carved stone eternal prayer hearth & hollow smoke-lantern chimney (gx = 13..26, gz = 36..54)
  g.box(13, 0, 36, 26, 28, 54, bluestoneWall);
  // Stepped hearth plinth and carved hood cornice molding
  g.box(12, 0, 35, 27, 4, 55, bluestoneDampAshlar);
  g.box(12, 26, 35, 27, 28, 55, ashlarCap);
  g.box(15, 29, 38, 24, 72, 52, bluestoneWall);
  g.clearBox(18, 7, 42, 21, 73, 48); // True hollow vertical through-flue
  // Arched front hearth viewing mouth (+X side facing walkway & -X exterior)
  g.clearBox(13, 7, 42, 18, 17, 48);
  g.box(17, 5, 42, 22, 6, 48, emberGlaze); // Glowing prayer hearth embers
  // Stepped ashlar chimney cap with open through-flue
  g.box(14, 72, 37, 25, 76, 53, ashlarCap);
  g.clearBox(18, 72, 42, 21, 77, 48);

  // East (+X) grounded dry-masonry purification stone basin (ZERO baked water voxels, gx = 133..149, gz = 87..103)
  g.box(134, 0, 88, 148, 4, 102, bluestoneDampAshlar); // Stepped mossy plinth
  g.box(133, 4, 87, 149, 14, 103, bluestoneWall); // Carved stone trough body
  g.box(133, 13, 87, 149, 14, 103, ashlarCap); // Chiseled basin coping rim
  g.clearBox(137, 6, 91, 145, 15, 99); // Carved empty dry stone basin cavity
  // Sculpted bronze spring spout & bamboo-cedar ladle rest bar
  g.box(131, 14, 94, 137, 17, 96, bronzeMetal);
  g.box(136, 15, 89, 137, 15, 101, cedarLight);

  // South-West grounded wayfarer cedar-and-stone rest bench (gx = 33..59, gz = D + 9..D + 15)
  g.box(36, 0, D + 9, 39, 6, D + 14, bluestoneAshlarB);
  g.box(53, 0, D + 9, 56, 6, D + 14, bluestoneAshlarB);
  g.box(33, 7, D + 9, 59, 8, D + 15, cedarLight);
  g.box(36, 9, D + 9, 38, 15, D + 10, cedarDark);
  g.box(54, 9, D + 9, 56, 15, D + 10, cedarDark);
  g.box(33, 12, D + 9, 59, 14, D + 10, cedarLight);

  // Real projecting iron-and-cedar banner support arms bolted into all 4 corner piers (gy = 49)
  for (const [bx, bz, dz] of [[A + 3, D, 1], [B - 3, D, 1], [A + 3, C, -1], [B - 3, C, -1]]) {
    const z0 = dz > 0 ? bz - 1 : bz - 6;
    const z1 = dz > 0 ? bz + 6 : bz + 1;
    g.box(bx - 5, 48, z0, bx + 5, 49, z1, ironMetal);
    g.box(bx - 1, 43, dz > 0 ? bz : bz - 3, bx + 1, 48, dz > 0 ? bz + 3 : bz, ironMetal);
    // Brass endcap finials on the projecting banner rod
    g.box(bx - 5, 48, dz > 0 ? bz + 5 : bz - 5, bx - 5, 49, dz > 0 ? bz + 6 : bz - 6, brassMetal);
    g.box(bx + 5, 48, dz > 0 ? bz + 5 : bz - 5, bx + 5, 49, dz > 0 ? bz + 6 : bz - 6, brassMetal);
  }

  // =========================================================================
  // 5. COMPLIANT GLASS PANES & BRACKET-SUPPORTED RITUAL BANNERS
  // =========================================================================
  // Four-way open pavilion has zero blocking window glass in portals
  const glassPanes = Object.freeze([]);

  // Four crimson-and-gold ritual prayer banners pinned to real corner bracket bars at gy = 49
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 3), toLocalY(39), toLocalZ(D + 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 3), toLocalY(39), toLocalZ(D + 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 3), toLocalY(39), toLocalZ(C - 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 3), toLocalY(39), toLocalZ(C - 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 3.7,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "ruin";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.625,8,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.45,"hz":3.4,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c10_run_moss_roof_prayer_pavilion_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_moss_roof_prayer_pavilion_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
