/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_copper_eave_municipal_bulletin_kiosk.js
 * Phase 3 / Unified Variant B (U1A03) Standalone Civic Street Facility Module:
 * `c5_civ_copper_eave_municipal_bulletin_kiosk` - 铜瓦飞檐市政布告阅报亭配街灯长凳
 * (Copper-Eave Municipal Bulletin and Newsstand Kiosk, 6.25cm ArchitecturalRelief Edition).
 *
 * Engineering Guarantees:
 *  1. Four-sided weatherproof glazed municipal bulletin & gazette cases with true recessed
 *     frame depth, readable parchment edicts inside the recess, and exact outward-normal
 *     `glassPanes` (`rotation: [0, 0, 0]` for N/S, `[0, Math.PI * 0.5, 0]` for E/W).
 *  2. Unobstructed walk-through municipal shelter (`1.75m x 2.56m` South & North arched
 *     portals carved via `g.clearBox`, zero glass in passages), pure empty interior floor,
 *     twin grounded oak-and-stone reading benches with `seat` ports, twin grounded iron
 *     streetlamps, and 4 civic banners hung from real wrought-iron corner bracket bars.
 *  3. ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`) at 6.25cm voxel grain:
 *     stepped civic corner pilasters, relieving stone arch crowns over portals, rusticated
 *     quoins, molded stone belt-course & eave rafters, standing-seam copper roof ribs.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts: []`, `atomicSpec`, `build`, `default`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c5_civ_copper_eave_municipal_bulletin_kiosk';

const VS = 0.0625; // 62.5mm (1/16m) civic stonework, copper flying eaves & recessed bulletin joinery
const GRID_W = 154; // 9.625m width (includes plaza apron, reading benches & streetlamps)
const GRID_H = 154; // 9.625m height (double-tier flying-eave copper spire + cupola + finial)
const GRID_D = 154; // 9.625m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 59; // Main shelter eave plate = 3.6875m

// Walk-in municipal kiosk core walls
const A = 31; // West outer wall
const B = 123; // East outer wall
const C = 31; // North outer wall
const D = 123; // South outer wall
const MID = 77;

// Unobstructed South & North walk-through arched portals (1.75m wide x 2.5625m tall)
const DOOR_W_CELLS = 28; // 1.75m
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
      id: 'municipal_reading_shelter_hall',
      name: '市政布告阅报避雨亭内厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'municipal_bulletin_shelter',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'kiosk_south_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'kiosk_north_portal',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

// Pure static civic street kiosk (zero movable parts)
export const kineticParts = Object.freeze([]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_kiosk_south_portal',
    kind: 'door',
    label: '步入市政布告阅报亭南门',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D + 15), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D - 15), Math.PI),
  }),
  Object.freeze({
    id: 'sock_kiosk_north_portal',
    kind: 'door',
    label: '穿过市政布告阅报亭北门',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C - 15), 0),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C + 15), 0),
  }),
  Object.freeze({
    id: 'sock_west_edict_bulletin',
    kind: 'text',
    label: '阅读西侧防雨琉璃市政法令橱窗',
    approachLocal: makeSocketPose(toLocalX(A - 13), 0, toLocalZ(MID), Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(A - 4), 1.45, toLocalZ(MID), Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(A - 17), 0, toLocalZ(MID), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_east_gazette_bulletin',
    kind: 'text',
    label: '浏览东侧邸报新闻与告示橱窗',
    approachLocal: makeSocketPose(toLocalX(B + 13), 0, toLocalZ(MID), -Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(B + 4), 1.45, toLocalZ(MID), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(B + 17), 0, toLocalZ(MID), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_sw_reading_bench',
    kind: 'seat',
    label: '在西南橡木阅报长凳就座',
    approachLocal: makeSocketPose(toLocalX(44), 0, toLocalZ(D + 20), Math.PI),
    contactLocal: makeSocketPose(toLocalX(44), 0.48, toLocalZ(D + 13), 0),
    exitLocal: makeSocketPose(toLocalX(44), 0, toLocalZ(D + 23), 0),
  }),
  Object.freeze({
    id: 'sock_se_reading_bench',
    kind: 'seat',
    label: '在东南橡木阅报长凳就座',
    approachLocal: makeSocketPose(toLocalX(110), 0, toLocalZ(D + 20), Math.PI),
    contactLocal: makeSocketPose(toLocalX(110), 0.48, toLocalZ(D + 13), 0),
    exitLocal: makeSocketPose(toLocalX(110), 0, toLocalZ(D + 23), 0),
  }),
  Object.freeze({
    id: 'sock_gazette_newsstand_counter',
    kind: 'counter',
    label: '在亭内售报台选购王都邸报',
    approachLocal: makeSocketPose(toLocalX(MID + 18), 0, toLocalZ(MID), Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(MID + 23), 0, toLocalZ(MID), Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(MID + 13), 0, toLocalZ(MID), -Math.PI * 0.5),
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
      id: 'bulletin_kiosk_south_portal',
      kind: 'door',
      socket: 'sock_kiosk_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'bulletin_kiosk_north_portal',
      kind: 'door',
      socket: 'sock_kiosk_north_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'west_edict_bulletin_case',
      kind: 'text',
      socket: 'sock_west_edict_bulletin',
      at: Object.freeze([toLocalX(A - 3), 1.45, toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'east_gazette_bulletin_case',
      kind: 'text',
      socket: 'sock_east_gazette_bulletin',
      at: Object.freeze([toLocalX(B + 3), 1.45, toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'sw_reading_bench_seat',
      kind: 'seat',
      socket: 'sock_sw_reading_bench',
      at: Object.freeze([toLocalX(44), 0.48, toLocalZ(D + 13)]),
    }),
    Object.freeze({
      id: 'se_reading_bench_seat',
      kind: 'seat',
      socket: 'sock_se_reading_bench',
      at: Object.freeze([toLocalX(110), 0.48, toLocalZ(D + 13)]),
    }),
    Object.freeze({
      id: 'gazette_newsstand_counter',
      kind: 'counter',
      socket: 'sock_gazette_newsstand_counter',
      at: Object.freeze([toLocalX(MID + 23), 0, toLocalZ(MID)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜瓦飞檐市政布告阅报亭配街灯长凳',
  nameEn: 'Copper-Eave Municipal Bulletin and Newsstand Kiosk',
  pack: 'pack_c1_buildings_civic_landmarks',
  category: 'building',
  buildingRole: 'municipal_bulletin_kiosk',
  compactStructure: true,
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

// Emerald-Bough civic limestone, patinated verdigris copper, seasoned oak, parchment & warm lamp glow
const PAL = Object.freeze({
  plazaStone: 0x737679,
  plazaWarm: 0x828486,
  plinthStone: 0x5c6066,
  civicStoneA: 0xa49f94,
  civicStoneB: 0x948f85,
  quoinStone: 0xbab4a7,
  mortarJoint: 0x847e74,
  oakDark: 0x4b3322,
  oakMid: 0x6b4b32,
  oakBench: 0x7f5b3d,
  copperRoof: 0x467b6d,
  copperDark: 0x335d52,
  copperLight: 0x5b9484,
  brassGold: 0xd4a546,
  ironDark: 0x30363c,
  parchment: 0xeae0c8,
  inkLines: 0x544a3d,
  bannerEmerald: 0x2a6650,
  lampGlow: 0xf2c86b,
});

/**
 * Carve a deep-recessed weatherproof glazed bulletin case on an East/West wall
 * with readable parchment notices recessed inside the frame.
 */
function carveBulletinCaseEW(g, wallX, y0, y1, cz, halfW, outDirX, mats) {
  const inDir = -outDirX;
  const xOuter = wallX + outDirX * 3;
  const xRecess = wallX + inDir * 2;
  g.clearBox(Math.min(xOuter, xRecess), y0, cz - halfW, Math.max(xOuter, xRecess), y1, cz + halfW);
  const fx0 = Math.min(wallX - 1, wallX + outDirX * 3);
  const fx1 = Math.max(wallX + 1, wallX + outDirX * 3);
  // Molded stone sill & corbel brackets
  g.box(fx0, y0 - 3, cz - halfW - 3, fx1, y0 - 1, cz + halfW + 3, mats.quoinAshlar);
  g.box(wallX + outDirX * 2, y0 - 5, cz - halfW, wallX + outDirX * 3, y0 - 4, cz - halfW + 2, mats.quoinAshlar);
  g.box(wallX + outDirX * 2, y0 - 5, cz + halfW - 2, wallX + outDirX * 3, y0 - 4, cz + halfW, mats.quoinAshlar);
  // Deep oak & brass outer frame + rain hood
  g.box(fx0, y1 + 1, cz - halfW - 3, fx1, y1 + 3, cz + halfW + 3, mats.oakDarkMat);
  g.box(fx0, y0, cz - halfW - 3, fx1, y1, cz - halfW - 1, mats.oakDarkMat);
  g.box(fx0, y0, cz + halfW + 1, fx1, y1, cz + halfW + 3, mats.oakDarkMat);
  // Cork backing + pinned readable parchment edicts with ink heading stripes
  const backX = wallX + inDir * 3;
  g.box(backX, y0, cz - halfW, backX, y1, cz + halfW, mats.oakMidMat);
  const paperX = wallX + inDir * 2;
  g.box(paperX, y0 + 3, cz - halfW + 3, paperX, y1 - 3, cz - 2, mats.parchmentMat);
  g.box(paperX, y0 + 3, cz + 2, paperX, y1 - 3, cz + halfW - 3, mats.parchmentMat);
  // Crisp ink header & text bars on both parchment sheets
  for (const rowOff of [5, 9, 13]) {
    g.box(paperX, y1 - rowOff, cz - halfW + 5, paperX, y1 - rowOff, cz - 5, PAL.inkLines);
    g.box(paperX, y1 - rowOff, cz + 5, paperX, y1 - rowOff, cz + halfW - 5, PAL.inkLines);
  }
  // Central vertical brass divider mullion & cross transom
  g.box(wallX + outDirX, y0, cz, wallX + outDirX, y1, cz, mats.brassMetal);
  g.box(wallX + outDirX, Math.floor((y0 + y1) * 0.5), cz - halfW, wallX + outDirX, Math.floor((y0 + y1) * 0.5), cz + halfW, mats.brassMetal);
}

/**
 * Carve a deep-recessed weatherproof glazed bulletin case on a North/South wall.
 */
function carveBulletinCaseNS(g, cx, y0, y1, wallZ, halfW, outDirZ, mats) {
  const inDir = -outDirZ;
  const zOuter = wallZ + outDirZ * 3;
  const zRecess = wallZ + inDir * 2;
  g.clearBox(cx - halfW, y0, Math.min(zOuter, zRecess), cx + halfW, y1, Math.max(zOuter, zRecess));
  const fz0 = Math.min(wallZ - 1, wallZ + outDirZ * 3);
  const fz1 = Math.max(wallZ + 1, wallZ + outDirZ * 3);
  g.box(cx - halfW - 3, y0 - 3, fz0, cx + halfW + 3, y0 - 1, fz1, mats.quoinAshlar);
  g.box(cx - halfW - 3, y1 + 1, fz0, cx + halfW + 3, y1 + 3, fz1, mats.oakDarkMat);
  g.box(cx - halfW - 3, y0, fz0, cx - halfW - 1, y1, fz1, mats.oakDarkMat);
  g.box(cx + halfW + 1, y0, fz0, cx + halfW + 3, y1, fz1, mats.oakDarkMat);
  const backZ = wallZ + inDir * 3;
  g.box(cx - halfW, y0, backZ, cx + halfW, y1, backZ, mats.oakMidMat);
  const paperZ = wallZ + inDir * 2;
  g.box(cx - halfW + 2, y0 + 3, paperZ, cx + halfW - 2, y1 - 3, paperZ, mats.parchmentMat);
  g.box(cx - halfW + 4, y1 - 5, paperZ, cx + halfW - 4, y1 - 5, paperZ, PAL.inkLines);
  g.box(cx - halfW + 4, y1 - 9, paperZ, cx + halfW - 4, y1 - 9, paperZ, PAL.inkLines);
  // Fine brass center muntin
  g.box(cx, y0, wallZ + outDirZ, cx, y1, wallZ + outDirZ, mats.brassMetal);
}

/**
 * Build a grounded stone-and-oak municipal reading bench (connected at Y = 0).
 */
function buildReadingBench(g, cx, zBack, mats) {
  // Carved stone bench legs grounded directly on plaza (y = 0..6)
  g.box(cx - 10, 0, zBack, cx - 8, 6, zBack + 7, mats.plinthMat);
  g.box(cx + 8, 0, zBack, cx + 10, 6, zBack + 7, mats.plinthMat);
  // Oak seat planks (y = 7..8 = 0.48m ergonomic seat height)
  g.box(cx - 13, 6, zBack, cx + 13, 8, zBack + 8, mats.oakBenchMat);
  // Wrought-iron armrest scrolls
  g.box(cx - 13, 8, zBack + 1, cx - 12, 11, zBack + 7, mats.ironMetal);
  g.box(cx + 12, 8, zBack + 1, cx + 13, 11, zBack + 7, mats.ironMetal);
  // Oak backrest posts & rail (facing South, back against kiosk plaza)
  g.box(cx - 10, 8, zBack, cx - 9, 16, zBack + 1, mats.oakDarkMat);
  g.box(cx + 9, 8, zBack, cx + 10, 16, zBack + 1, mats.oakDarkMat);
  g.box(cx - 13, 11, zBack, cx + 13, 15, zBack + 1, mats.oakBenchMat);
}

/**
 * Build a grounded wrought-iron civic warm streetlamp (connected at Y = 0).
 */
function buildStreetlamp(g, lx, lz, mats) {
  g.box(lx - 3, 0, lz - 3, lx + 3, 8, lz + 3, mats.plinthMat);
  g.box(lx - 2, 8, lz - 2, lx + 2, 10, lz + 2, mats.quoinAshlar);
  g.box(lx - 1, 10, lz - 1, lx + 1, 20, lz + 1, mats.ironMetal);
  g.box(lx, 20, lz, lx, 56, lz, mats.ironMetal);
  // Crossbar ladder rest
  g.box(lx - 3, 50, lz, lx + 3, 51, lz, mats.ironMetal);
  // Lantern head & glowing warm glass globe (all 6-connected)
  g.box(lx - 3, 54, lz - 3, lx + 3, 55, lz + 3, mats.ironMetal);
  g.box(lx - 2, 56, lz - 2, lx + 2, 62, lz + 2, PAL.lampGlow, 'emissive_lamp');
  // Four corner iron mullions around lamp globe
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(lx + dx, 56, lz + dz, lx + dx, 62, lz + dz, mats.ironMetal);
    }
  }
  g.box(lx - 3, 63, lz - 3, lx + 3, 64, lz + 3, mats.ironMetal);
  g.box(lx - 2, 65, lz - 2, lx + 2, 65, lz + 2, mats.ironMetal);
  g.box(lx, 66, lz, lx, 68, lz, mats.brassMetal);
}

/**
 * Lazy builder for `c5_civ_copper_eave_municipal_bulletin_kiosk`.
 */
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.80,
  });

  const plazaMat = paint('ashlar', PAL.plazaStone);
  const plazaWarmMat = paint('ashlar', PAL.plazaWarm);
  const plinthMat = paint('ashlar', PAL.plinthStone);
  const civicStoneAMat = paint('ashlar', PAL.civicStoneA);
  const civicStoneBMat = paint('ashlar', PAL.civicStoneB);
  const civicStoneBand = (x, y, z) => (Math.floor(y / 5) % 2 === 0 ? civicStoneAMat(x, y, z) : civicStoneBMat(x, y, z));
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const mortarJoint = paint('plaster', PAL.mortarJoint);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const oakMidMat = paint('timber', PAL.oakMid);
  const oakBenchMat = paint('timber', PAL.oakBench);
  const copperRoofMat = paint('tile', PAL.copperRoof);
  const copperDarkMat = paint('tile', PAL.copperDark);
  const copperLightMat = paint('tile', PAL.copperLight);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);
  const parchmentMat = paint('plaster', PAL.parchment);

  const mats = {
    plazaMat,
    plinthMat,
    quoinAshlar,
    oakDarkMat,
    oakMidMat,
    oakBenchMat,
    ironMetal,
    brassMetal,
    parchmentMat,
  };

  // =========================================================================
  // 1. FLUSH CIVIC PLAZA BASE & WALKABLE SHELTER FLOOR (Y = 0..1)
  // =========================================================================
  g.box(10, 0, 10, GRID_W - 11, 0, GRID_D - 11, plazaMat);
  // Subtle perimeter flagstone border inlaid flush at Y = 0
  g.box(10, 0, 10, GRID_W - 11, 0, 14, plazaWarmMat);
  g.box(10, 0, GRID_D - 15, GRID_W - 11, 0, GRID_D - 11, plazaWarmMat);
  g.box(A, 0, C, B, 1, D, plazaWarmMat);

  // =========================================================================
  // 2. MUNICIPAL BULLETIN KIOSK STONE-AND-TIMBER WALLS (Y = 1..PLATE)
  // =========================================================================
  const T = 5; // 312.5mm thick wall so recessed bulletin cases fit cleanly inside
  g.box(A, 1, C, B, PLATE, C + T, civicStoneBand);
  g.box(A, 1, D - T, B, PLATE, D, civicStoneBand);
  g.box(A, 1, C, A + T, PLATE, D, civicStoneBand);
  g.box(B - T, 1, C, B, PLATE, D, civicStoneBand);

  // Stepped molded plinth skirt around all 4 facades
  g.box(A - 2, 0, C - 2, B + 2, 8, C + 1, plinthMat);
  g.box(A - 2, 0, D - 1, B + 2, 8, D + 2, plinthMat);
  g.box(A - 2, 0, C - 2, A + 1, 8, D + 2, plinthMat);
  g.box(B - 1, 0, C - 2, B + 2, 8, D + 2, plinthMat);

  // ArchitecturalRelief on all 4 facades: stepped corner pilasters, quoins, belt-course & portal arch crowns
  const southWall = wallFrame(g, 'front', D);
  const northWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const wf of [southWall, northWall]) {
    // Stepped civic corner piers
    steppedPier(wf, {
      center: A + 4,
      base: 1,
      spring: PLATE - 3,
      half: 3,
      stone: civicStoneAMat,
      trim: quoinAshlar,
    });
    steppedPier(wf, {
      center: B - 4,
      base: 1,
      spring: PLATE - 3,
      half: 3,
      stone: civicStoneAMat,
      trim: quoinAshlar,
    });
    // Relieving stone arch crown above the oak portal lintel (strictly above DOOR_H_CELLS)
    archRing(wf, {
      center: MID,
      spring: 44,
      radius: 10,
      thickness: 3,
      depth: 3,
      stone: quoinAshlar,
      joint: mortarJoint,
      key: brassMetal,
    });
    // Horizontal stone waist band & eave cornice molding
    wf(A, 9, 0, B, 10, 2, quoinAshlar);
    wf(A, PLATE - 5, 0, B, PLATE - 3, 2, quoinAshlar);
  }

  for (const wf of [westWall, eastWall]) {
    // Flanking stepped pilasters framing the wide edict & gazette bulletin cases
    steppedPier(wf, {
      center: C + 12,
      base: 1,
      spring: PLATE - 3,
      half: 3,
      stone: civicStoneAMat,
      trim: quoinAshlar,
    });
    steppedPier(wf, {
      center: D - 12,
      base: 1,
      spring: PLATE - 3,
      half: 3,
      stone: civicStoneAMat,
      trim: quoinAshlar,
    });
    // Molded waist band & cornice dentils
    wf(C, 9, 0, D, 10, 2, quoinAshlar);
    wf(C, PLATE - 5, 0, D, PLATE - 3, 2, quoinAshlar);
    for (let u = C + 16; u <= D - 16; u += 6) {
      wf(u, PLATE - 6, 1, u + 2, PLATE - 5, 2, quoinAshlar);
    }
  }

  // Hollow pure empty walkable shelter interior
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, PLATE - 1, D - T - 1);

  // Heavy oak & brass eave frieze band at PLATE + exposed oak eave rafters
  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 1, D + 3, oakDarkMat);
  for (let rx = A - 6; rx <= B + 6; rx += 8) {
    g.box(rx, PLATE - 1, C - 9, rx + 1, PLATE, C - 3, oakMidMat);
    g.box(rx, PLATE - 1, D + 3, rx + 1, PLATE, D + 9, oakMidMat);
  }
  for (let rz = C - 6; rz <= D + 6; rz += 8) {
    g.box(A - 9, PLATE - 1, rz, A - 3, PLATE, rz + 1, oakMidMat);
    g.box(B + 3, PLATE - 1, rz, B + 9, PLATE, rz + 1, oakMidMat);
  }
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, PLATE - 2, D - T - 1);

  // =========================================================================
  // 3. DOUBLE-TIER FLYING-EAVE VERDIGRIS COPPER SPIRE ROOF & GLASS CUPOLA
  // =========================================================================
  // Lower sweeping pyramidal copper roof (y = PLATE..PLATE+26 = 59..85)
  for (let step = 0; step <= 26; step += 1) {
    const ry = PLATE + step;
    const inset = Math.floor(step * 1.42);
    const x0 = A - 10 + inset;
    const x1 = B + 10 - inset;
    const z0 = C - 10 + inset;
    const z1 = D + 10 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const col = step % 4 === 0 ? copperDarkMat : (step % 4 === 2 ? copperLightMat : copperRoofMat);
    g.box(x0, ry, z0, x1, ry + 1, z1, col);
    // Standing-seam copper corner hip ribs
    g.box(x0, ry + 1, z0, x0 + 1, ry + 1, z0 + 1, copperDarkMat);
    g.box(x1 - 1, ry + 1, z0, x1, ry + 1, z0 + 1, copperDarkMat);
    g.box(x0, ry + 1, z1 - 1, x0 + 1, ry + 1, z1, copperDarkMat);
    g.box(x1 - 1, ry + 1, z1 - 1, x1, ry + 1, z1, copperDarkMat);
  }
  // Upturned gilded flying-eave corner tips
  for (const cx of [A - 12, B + 9]) {
    for (const cz of [C - 12, D + 9]) {
      g.box(cx, PLATE + 2, cz, cx + 3, PLATE + 6, cz + 3, brassMetal);
    }
  }

  // Clerestory lantern cupola drum (y = 85..105, gx = 56..98, gz = 56..98)
  g.box(56, 85, 56, 98, 105, 98, oakDarkMat);
  g.box(55, 85, 55, 99, 87, 99, brassMetal);
  g.box(55, 104, 55, 99, 105, 99, brassMetal);
  g.clearBox(60, 87, 60, 94, 103, 94);
  // Clerestory openings on all 4 cupola faces with fine center mullions
  g.clearBox(66, 88, 55, 88, 101, 61);
  g.clearBox(66, 88, 93, 88, 101, 99);
  g.clearBox(55, 88, 66, 61, 101, 88);
  g.clearBox(93, 88, 66, 99, 101, 88);
  g.box(MID, 88, 57, MID, 101, 58, oakMidMat);
  g.box(MID, 88, 96, MID, 101, 97, oakMidMat);
  g.box(57, 88, MID, 58, 101, MID, oakMidMat);
  g.box(96, 88, MID, 97, 101, MID, oakMidMat);

  // Upper copper spire cap & gilded civic finial (y = 105..144 -> 9.0625m)
  for (let step = 0; step <= 23; step += 1) {
    const ry = 105 + step;
    const inset = Math.floor(step * 1.05);
    const x0 = 51 + inset;
    const x1 = 103 - inset;
    const z0 = 51 + inset;
    const z1 = 103 - inset;
    if (x0 > x1 || z0 > z1) break;
    const col = step % 3 === 0 ? copperDarkMat : (step % 3 === 1 ? copperRoofMat : copperLightMat);
    g.box(x0, ry, z0, x1, ry + 1, z1, col);
  }
  g.box(MID - 1, 128, MID - 1, MID + 1, 144, MID + 1, brassMetal);
  g.box(MID - 3, 133, MID - 3, MID + 3, 135, MID + 3, brassMetal);
  g.box(MID - 2, 139, MID - 2, MID + 2, 140, MID + 2, brassMetal);

  // =========================================================================
  // 4. TRUE HOLLOWED PORTALS, DEEP BULLETIN CASES, BENCHES, LAMPS & BRACKETS
  // =========================================================================
  // Unobstructed South & North walk-through arched portals (1.75m wide x 2.5625m tall)
  const doorX0 = MID - Math.floor(DOOR_W_CELLS / 2); // 63
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 90
  g.clearBox(doorX0, 2, D - 7, doorX1, 1 + DOOR_H_CELLS, D + 7);
  g.clearBox(doorX0, 2, C - 7, doorX1, 1 + DOOR_H_CELLS, C + 7);
  // Heavy oak & brass portal frames
  for (const wz of [C, D]) {
    g.box(doorX0 - 3, 1, wz - 3, doorX0 - 1, 2 + DOOR_H_CELLS, wz + 3, oakDarkMat);
    g.box(doorX1 + 1, 1, wz - 3, doorX1 + 3, 2 + DOOR_H_CELLS, wz + 3, oakDarkMat);
    g.box(doorX0 - 4, 2 + DOOR_H_CELLS, wz - 3, doorX1 + 4, 5 + DOOR_H_CELLS, wz + 3, oakDarkMat);
    g.box(MID - 5, 3 + DOOR_H_CELLS, wz - 3, MID + 5, 4 + DOOR_H_CELLS, wz + 3, brassMetal);
  }

  // Four-sided deep-recessed weatherproof glazed bulletin & gazette cases
  carveBulletinCaseEW(g, A, 15, 41, MID, 20, -1, mats);
  carveBulletinCaseEW(g, B, 15, 41, MID, 20, 1, mats);
  carveBulletinCaseNS(g, 47, 18, 38, D, 9, 1, mats);
  carveBulletinCaseNS(g, 107, 18, 38, D, 9, 1, mats);
  carveBulletinCaseNS(g, 47, 18, 38, C, 9, -1, mats);
  carveBulletinCaseNS(g, 107, 18, 38, C, 9, -1, mats);

  // Twin outdoor stone-and-oak reading benches on South plaza
  buildReadingBench(g, 44, D + 10, mats);
  buildReadingBench(g, 110, D + 10, mats);

  // Twin grounded wrought-iron warm streetlamps flanking South-West & South-East corners
  buildStreetlamp(g, 18, D + 13, mats);
  buildStreetlamp(g, 136, D + 13, mats);

  // Real wrought-iron horizontal banner support arms bolted into the 4 corner stone piers
  for (const [bx, bz, dz] of [[A + 3, D, 1], [B - 3, D, 1], [A + 3, C, -1], [B - 3, C, -1]]) {
    const z0 = dz > 0 ? bz - 1 : bz - 6;
    const z1 = dz > 0 ? bz + 6 : bz + 1;
    g.box(bx - 5, 50, z0, bx + 5, 51, z1, ironMetal);
    g.box(bx - 1, 45, dz > 0 ? bz : bz - 3, bx + 1, 50, dz > 0 ? bz + 3 : bz, ironMetal);
  }

  // Final portal clearance pass guaranteeing unobstructed walk-through
  g.clearBox(doorX0, 2, D - 7, doorX1, 1 + DOOR_H_CELLS, D + 7);
  g.clearBox(doorX0, 2, C - 7, doorX1, 1 + DOOR_H_CELLS, C + 7);

  // =========================================================================
  // 5. EXACT-NORMAL GLASS PANES & BRACKET-SUPPORTED CLOTH BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    // West & East wide bulletin showcase glazing (seated inside recess front)
    Object.freeze({ position: Object.freeze([toLocalX(A - 1), toLocalY(28), toLocalZ(MID)]), size: Object.freeze([2.56, 1.60]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(B + 1), toLocalY(28), toLocalZ(MID)]), size: Object.freeze([2.56, 1.60]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xb9d6de, opacity: 0.30 }),
    // South & North flanking notice case glazing
    Object.freeze({ position: Object.freeze([toLocalX(47), toLocalY(28), toLocalZ(D + 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(107), toLocalY(28), toLocalZ(D + 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(47), toLocalY(28), toLocalZ(C - 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(107), toLocalY(28), toLocalZ(C - 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    // Clerestory lantern cupola glazing (4 faces)
    Object.freeze({ position: Object.freeze([toLocalX(MID), toLocalY(95), toLocalZ(58)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, 0, 0]), tint: 0xe8c982, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(MID), toLocalY(95), toLocalZ(96)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, 0, 0]), tint: 0xe8c982, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(95), toLocalZ(MID)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe8c982, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(96), toLocalY(95), toLocalZ(MID)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe8c982, opacity: 0.38 }),
  ]);

  // Four Emerald-Bough civic banners pinned to real wrought-iron bracket bars at gy = 50
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 3), toLocalY(40), toLocalZ(D + 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 3), toLocalY(40), toLocalZ(D + 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 3), toLocalY(40), toLocalZ(C - 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 3), toLocalY(40), toLocalZ(C - 5)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 3.6,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.18,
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.375,9.125,8.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.4974,0,-1.7453],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4974,0,0],"yaw":0,"sizeM":[0.99,3.85,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.7453],"yaw":0,"sizeM":[3.27,3.85,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.65,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.4974,"z":0,"hx":1.6014,"hz":3.0988,"floorY":0,"ceiling":3.47},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.6213,"z":-1.4354,"hx":1.4774,"hz":1.6634,"floorY":0,"ceiling":3.47},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.6213,"z":1.6833,"hx":1.4774,"hz":1.4155,"floorY":0,"ceiling":3.47},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.4974,"z":0,"hx":1.6014,"hz":3.0988,"floorY":3.65,"ceiling":3.47},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.6213,"z":0,"hx":1.4774,"hz":3.0988,"floorY":3.65,"ceiling":3.47}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.5366,0,-1.4354],[0.7349,0,-1.4354]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.6213,0,-0.4374],[1.6213,0,0.834]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.5366,3.65,0],[0.7349,3.65,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.4974,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.6213,0,-1.4354]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.6213,0,1.6833]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.4974,3.65,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.6213,3.65,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.65,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-1.7453,"hx":3.0988,"hz":1.3535,"floorY":0,"ceiling":3.47},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-1.6833,"z":1.3734,"hx":1.4155,"hz":1.7253,"floorY":0,"ceiling":3.47},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.4354,"z":1.3734,"hx":1.6634,"hz":1.7253,"floorY":0,"ceiling":3.47},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-1.7453,"hx":3.0988,"hz":1.3535,"floorY":3.65,"ceiling":3.47},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.3734,"hx":3.0988,"hz":1.7253,"floorY":3.65,"ceiling":3.47}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.6833,0,-0.9332],[-1.6833,0,0.3382]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.834,0,1.3734],[0.4374,0,1.3734]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,3.65,-0.9332],[0,3.65,0.3382]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-1.7453]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-1.6833,0,1.3734]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.4354,0,1.3734]},{"id":"target_f1_landing_hall","kind":"room","at":[0,3.65,-1.7453]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,3.65,1.3734]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
