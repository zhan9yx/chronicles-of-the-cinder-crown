/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_moss_roof_prayer_pavilion.js
 * Phase 3 (Wave P3B04 Seat 2) Standalone Ancient Ruins & Shrines Module:
 * `c10_run_moss_roof_prayer_pavilion` - 苔顶祈福亭
 * (Woodland Moss-Roof Prayer Pavilion).
 *
 * Phase 1 Hydrogen Rejection Fix & Phase 3 P3B Engineering Guarantees:
 *  1. Four-way open unobstructed arched walk-through portals (South, North, East, West,
 *     each 2.24m wide x 2.56m tall carved cleanly via `g.clearBox`), zero blocked doorways,
 *     zero flat back walls, pure empty walkable pavilion interior floor.
 *  2. Lush multi-tone moss-carpeted tiered hipped stone-tile roof with carved cedar corner
 *     piers, dougong corbel brackets, grounded dry-masonry East purification basin (zero
 *     baked water voxels), grounded West stone prayer hearth with hollow through-flue,
 *     connected hanging warm paper lanterns (zero detached cells), and 4 crimson-gold prayer
 *     banners hung from real projecting corner timber-and-iron bracket bars (`pin: 'top'`).
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts: []`, `atomicSpec`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 *  4. Flush ground seating (`bufMinY === 0`, `groundOffsetY === 0`), `0 < LOD1 < LOD0 <= 300k`,
 *     zero `portal_obstructed`, zero `glass_in_passage`, zero `detached_cells`.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_moss_roof_prayer_pavilion';

const VS = 0.08; // 80mm mossy bluestone, weathered cedar timber & lush moss-tile roof craft
const GRID_W = 124; // 9.92m width (includes West hearth & East dry purification basin)
const GRID_H = 104; // 8.32m height (tiered moss-carpeted hipped roof + ridge finial)
const GRID_D = 124; // 9.92m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 46; // Pavilion eave plate = 3.68m

// Pavilion four-corner pier & sanctuary alcove wall bounds
const A = 24; // West outer line
const B = 100; // East outer line
const C = 24; // North outer line
const D = 100; // South outer line
const MID = 62;

// Grand four-way unobstructed walk-through portals (2.24m wide x 2.56m tall)
const DOOR_W_CELLS = 28; // 2.24m
const DOOR_H_CELLS = 32; // 2.56m

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4); // 3.68m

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
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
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
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D + 12), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D - 12), Math.PI),
  }),
  Object.freeze({
    id: 'sock_pavilion_north_arch',
    kind: 'door',
    label: '穿行苔顶祈福亭北向石拱',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C - 12), 0),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C + 12), 0),
  }),
  Object.freeze({
    id: 'sock_ema_prayer_plaque_rack',
    kind: 'text',
    label: '阅读檐下手写木祈愿牌架',
    approachLocal: makeSocketPose(toLocalX(86), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(86), 1.4, toLocalZ(D + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(86), 0, toLocalZ(D + 13), 0),
  }),
  Object.freeze({
    id: 'sock_wayfarer_rest_bench',
    kind: 'seat',
    label: '在林间祈福亭石木长凳歇脚',
    approachLocal: makeSocketPose(toLocalX(36), 0, toLocalZ(D + 16), Math.PI),
    contactLocal: makeSocketPose(toLocalX(36), 0.48, toLocalZ(D + 9), 0),
    exitLocal: makeSocketPose(toLocalX(36), 0, toLocalZ(D + 18), 0),
  }),
  Object.freeze({
    id: 'sock_shrine_prayer_station',
    kind: 'station',
    label: '在祈福亭内悬挂木牌并静心祈愿',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(MID + 8), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(MID), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(MID + 12), 0),
  }),
  Object.freeze({
    id: 'sock_ablution_stone_basin',
    kind: 'water',
    label: '在东侧石凿净手槽净手礼敬',
    approachLocal: makeSocketPose(toLocalX(110), 0, toLocalZ(82), Math.PI),
    contactLocal: makeSocketPose(toLocalX(110), 0.85, toLocalZ(74), Math.PI),
    exitLocal: makeSocketPose(toLocalX(110), 0, toLocalZ(86), 0),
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
      at: Object.freeze([toLocalX(86), 1.4, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'wayfarer_rest_bench',
      kind: 'seat',
      socket: 'sock_wayfarer_rest_bench',
      at: Object.freeze([toLocalX(36), 0.48, toLocalZ(D + 9)]),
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
      at: Object.freeze([toLocalX(110), 0.85, toLocalZ(74)]),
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
  bluestoneCap: 0x7c8488,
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
 * Build a connected hanging warm paper lantern suspended directly under an eave beam.
 */
function buildHangingLantern(g, lx, lz, topY) {
  // Iron suspension rod directly attached to eave beam at topY
  g.box(lx, topY - 4, lz, lx, topY, lz, PAL.ironDark);
  g.box(lx - 1, topY - 5, lz - 1, lx + 1, topY - 5, lz + 1, PAL.cedarDark);
  g.box(lx - 1, topY - 10, lz - 1, lx + 1, topY - 6, lz + 1, PAL.lanternGlow);
  g.box(lx - 1, topY - 11, lz - 1, lx + 1, topY - 11, lz + 1, PAL.cedarDark);
}

/**
 * Lazy builder for `c10_run_moss_roof_prayer_pavilion`.
 */
export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.86,
  });

  const bluestoneBand = (_x, y, _z) => (Math.floor(y / 4) % 2 === 0 ? PAL.bluestoneA : PAL.bluestoneB);
  const ashlarCap = paint('ashlar', PAL.bluestoneCap);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. FLUSH MOSSY BLUESTONE PLAZA TERRACE & WALKABLE FLOOR (Y = 0..1)
  // =========================================================================
  g.box(10, 0, 10, GRID_W - 11, 0, GRID_D - 11, PAL.flagStone);
  g.box(A - 2, 0, C - 2, B + 2, 1, D + 2, PAL.bluestoneA);

  // =========================================================================
  // 2. FOUR-CORNER CARVED STONE-AND-CEDAR PIERS & OPEN ARCHWAYS (Y = 1..PLATE)
  // =========================================================================
  const T = 4; // 320mm corner walls/piers
  // Build full perimeter shell first, then carve all 4 grand open walk-through portals cleanly
  g.box(A, 1, C, B, PLATE, C + T, bluestoneBand);
  g.box(A, 1, D - T, B, PLATE, D, bluestoneBand);
  g.box(A, 1, C, A + T, PLATE, D, bluestoneBand);
  g.box(B - T, 1, C, B, PLATE, D, bluestoneBand);
  // Pure empty walkable sanctuary interior
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, PLATE - 1, D - T - 1);

  // Stout weathered cedar corner pillars & carved stone pedestal bases
  for (const [cx, cz] of [[A, C], [B - 4, C], [A, D - 4], [B - 4, D - 4]]) {
    g.box(cx - 1, 0, cz - 1, cx + 5, 7, cz + 5, ashlarCap);
    g.box(cx, 7, cz, cx + 4, PLATE, cz + 4, PAL.cedarDark);
    // Dougong corbel bracket arms projecting outward beneath eaves
    g.box(cx - 2, PLATE - 5, cz - 2, cx + 6, PLATE - 2, cz + 6, PAL.cedarMid);
    g.box(cx - 3, PLATE - 2, cz - 3, cx + 7, PLATE, cz + 7, PAL.cedarDark);
  }

  // Heavy perimeter cedar tie-beam ring at PLATE
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE, C + 4, PAL.cedarDark);
  g.box(A - 2, PLATE - 3, D - 4, B + 2, PLATE, D + 2, PAL.cedarDark);
  g.box(A - 2, PLATE - 3, C - 2, A + 4, PLATE, D + 2, PAL.cedarDark);
  g.box(B - 4, PLATE - 3, C - 2, B + 2, PLATE, D + 2, PAL.cedarDark);

  // Carve ALL FOUR wide unobstructed cardinal walk-through portals (2.24m wide x 2.56m tall)
  const p0 = MID - Math.floor(DOOR_W_CELLS / 2); // 48
  const p1 = p0 + DOOR_W_CELLS - 1; // 75
  g.clearBox(p0, 2, D - 6, p1, 1 + DOOR_H_CELLS, D + 6); // South open portal
  g.clearBox(p0, 2, C - 6, p1, 1 + DOOR_H_CELLS, C + 6); // North open portal
  g.clearBox(A - 6, 2, p0, A + 6, 1 + DOOR_H_CELLS, p1); // West open portal
  g.clearBox(B - 6, 2, p0, B + 6, 1 + DOOR_H_CELLS, p1); // East open portal

  // Cedar portal jambs & stepped timber lintel headers on all four portals
  for (const wz of [C, D]) {
    g.box(p0 - 2, 1, wz - 1, p0 - 1, 2 + DOOR_H_CELLS, wz + 2, PAL.cedarMid);
    g.box(p1 + 1, 1, wz - 1, p1 + 2, 2 + DOOR_H_CELLS, wz + 2, PAL.cedarMid);
    g.box(p0 - 2, 2 + DOOR_H_CELLS, wz - 1, p1 + 2, 5 + DOOR_H_CELLS, wz + 2, PAL.cedarDark);
  }
  for (const wx of [A, B]) {
    g.box(wx - 1, 1, p0 - 2, wx + 2, 2 + DOOR_H_CELLS, p0 - 1, PAL.cedarMid);
    g.box(wx - 1, 1, p1 + 1, wx + 2, 2 + DOOR_H_CELLS, p1 + 2, PAL.cedarMid);
    g.box(wx - 1, 2 + DOOR_H_CELLS, p0 - 2, wx + 2, 5 + DOOR_H_CELLS, p1 + 2, PAL.cedarDark);
  }

  // Carved wooden ema prayer-plaque hanging rack on South-East exterior corner panel (matched to text port)
  g.box(80, 12, D, 92, 28, D + 2, PAL.cedarDark);
  g.box(82, 15, D + 1, 84, 19, D + 2, PAL.emaPlaque);
  g.box(86, 15, D + 1, 88, 19, D + 2, PAL.emaPlaque);
  g.box(82, 22, D + 1, 84, 26, D + 2, PAL.emaPlaque);
  g.box(86, 22, D + 1, 88, 26, D + 2, PAL.emaPlaque);

  // =========================================================================
  // 3. LAYERED LUSH MOSS-CARPETED TIERED HIPPED ROOF (Y = PLATE..94)
  // =========================================================================
  // Lower sweeping hipped stone-tile roof carpeted in layered emerald, forest & lime moss
  for (let step = 0; step <= 22; step++) {
    const ry = PLATE + step;
    const inset = Math.floor(step * 1.4);
    const x0 = A - 10 + inset;
    const x1 = B + 10 - inset;
    const z0 = C - 10 + inset;
    const z1 = D + 10 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    // Weathered stone-shingle underside + thick mossy top carpet
    g.box(x0, ry, z0, x1, ry, z1, PAL.shingleSlate);
    const mossCol = step % 3 === 0 ? PAL.mossDeep : (step % 3 === 1 ? PAL.mossEmerald : PAL.mossLime);
    g.box(x0 + 1, ry + 1, z0 + 1, x1 - 1, ry + 1, z1 - 1, mossCol);
  }
  // Upper lantern timber drum & second-tier mossy hipped cap (y = 68..92)
  g.box(46, 68, 46, 78, 76, 78, PAL.cedarDark);
  for (let step = 0; step <= 14; step++) {
    const ry = 76 + step;
    const inset = Math.floor(step * 1.25);
    const x0 = 42 + inset;
    const x1 = 82 - inset;
    const z0 = 42 + inset;
    const z1 = 82 - inset;
    if (x0 > x1 || z0 > z1) break;
    const mossCol = step % 2 === 0 ? PAL.mossEmerald : PAL.mossDeep;
    g.box(x0, ry, z0, x1, ry + 1, z1, mossCol);
  }
  // Mossy bronze roof finial spire (y = 90..100)
  g.box(MID - 2, 90, MID - 2, MID + 2, 94, MID + 2, PAL.bronzePatina);
  g.box(MID - 1, 94, MID - 1, MID + 1, 100, MID + 1, brassMetal);

  // Connected warm paper lanterns suspended directly under the 4 overhanging eave corners
  buildHangingLantern(g, A - 4, D + 4, PLATE);
  buildHangingLantern(g, B + 4, D + 4, PLATE);
  buildHangingLantern(g, A - 4, C - 4, PLATE);
  buildHangingLantern(g, B + 4, C - 4, PLATE);

  // =========================================================================
  // 4. GROUNDED WEST PRAYER HEARTH, EAST DRY BASIN, REST BENCH & BRACKETS
  // =========================================================================
  // West (-X) weathered stone eternal prayer hearth & hollow smoke-lantern chimney (gx = 10..20, gz = 28..42)
  g.box(10, 0, 28, 20, 22, 42, bluestoneBand);
  g.box(12, 22, 30, 18, 56, 40, bluestoneBand);
  g.clearBox(14, 6, 33, 16, 57, 37); // True hollow vertical through-flue
  g.box(13, 4, 33, 17, 5, 37, PAL.emberGlow); // Glowing prayer hearth embers
  g.box(11, 56, 29, 19, 59, 41, ashlarCap);
  g.clearBox(14, 56, 33, 16, 60, 37);

  // East (+X) grounded dry-masonry purification stone basin (ZERO baked water voxels, gz = 68..80)
  g.box(104, 0, 68, 116, 11, 80, bluestoneBand);
  g.clearBox(107, 5, 71, 113, 12, 77); // Carved empty dry stone basin cavity
  g.box(103, 11, 73, 107, 13, 75, PAL.bronzePatina); // Bronze spring spout

  // South-West grounded wayfarer oak-and-stone rest bench (gx = 26..46, gz = D + 7..D + 12)
  g.box(28, 0, D + 7, 30, 5, D + 11, PAL.bluestoneB);
  g.box(42, 0, D + 7, 44, 5, D + 11, PAL.bluestoneB);
  g.box(26, 5, D + 7, 46, 6, D + 12, PAL.cedarLight);
  g.box(28, 6, D + 7, 29, 11, D + 8, PAL.cedarDark);
  g.box(43, 6, D + 7, 44, 11, D + 8, PAL.cedarDark);
  g.box(26, 9, D + 7, 46, 11, D + 8, PAL.cedarLight);

  // Real projecting iron-and-cedar banner support arms bolted into all 4 corner piers
  for (const [bx, bz, dz] of [[A + 2, D, 1], [B - 2, D, 1], [A + 2, C, -1], [B - 2, C, -1]]) {
    const z0 = dz > 0 ? bz - 1 : bz - 5;
    const z1 = dz > 0 ? bz + 5 : bz + 1;
    g.box(bx - 4, 38, z0, bx + 4, 39, z1, ironMetal);
    g.box(bx - 1, 34, dz > 0 ? bz : bz - 2, bx + 1, 38, dz > 0 ? bz + 2 : bz, ironMetal);
  }

  // =========================================================================
  // 5. COMPLIANT GLASS PANES & BRACKET-SUPPORTED RITUAL BANNERS
  // =========================================================================
  // Four-way open pavilion has zero blocking window glass in portals
  const glassPanes = Object.freeze([]);

  // Four crimson-and-gold ritual prayer banners pinned to real corner bracket bars at gy = 38
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(30), toLocalZ(D + 4)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(30), toLocalZ(D + 4)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(30), toLocalZ(C - 4)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(30), toLocalZ(C - 4)]),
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
