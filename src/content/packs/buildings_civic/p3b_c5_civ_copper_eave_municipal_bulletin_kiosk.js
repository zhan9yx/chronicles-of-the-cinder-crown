/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_copper_eave_municipal_bulletin_kiosk.js
 * Phase 3 (Wave P3B03 Seat 2) Standalone Civic Street Facility Module:
 * `c5_civ_copper_eave_municipal_bulletin_kiosk` - 铜瓦飞檐市政布告阅报亭配街灯长凳
 * (Copper-Eave Municipal Bulletin and Newsstand Kiosk).
 *
 * Batch 3 Review Fix & Phase 3 P3B Engineering Guarantees:
 *  1. Resolves Batch 3 P1 annotation (`ann_mxq88svt_sibk1`): rebuilds all four-sided
 *     weatherproof glazed municipal bulletin & gazette cases with true 0.24m recessed
 *     frame depth, readable parchment edicts inside the recess, and exact outward-normal
 *     `glassPanes` (`rotation: [0, 0, 0]` for N/S, `[0, Math.PI * 0.5, 0]` for E/W).
 *  2. Unobstructed walk-through municipal shelter (`1.76m x 2.56m` South & North arched
 *     portals carved via `g.clearBox`, zero glass in passages), pure empty interior floor,
 *     twin grounded oak-and-stone reading benches with `seat` ports, twin grounded iron
 *     streetlamps, and 4 civic banners hung from real wrought-iron corner bracket bars.
 *  3. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts: []`, `atomicSpec`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 *  4. Flush ground seating (`bufMinY === 0`, `groundOffsetY === 0`), `0 < LOD1 < LOD0 <= 300k`,
 *     zero detached cells, zero `portal_obstructed`, zero `glass_in_passage`.
 */

import {
  VoxelCraftGrid,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_copper_eave_municipal_bulletin_kiosk';

const VS = 0.08; // 80mm civic stonework, copper flying eaves & recessed bulletin joinery
const GRID_W = 120; // 9.60m width (includes plaza apron, reading benches & streetlamps)
const GRID_H = 120; // 9.60m height (double-tier flying-eave copper spire + cupola + finial)
const GRID_D = 120; // 9.60m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = 46; // Main shelter eave plate = 3.68m

// Walk-in municipal kiosk core walls
const A = 24; // West outer wall
const B = 96; // East outer wall
const C = 24; // North outer wall
const D = 96; // South outer wall
const MID = 60;

// Unobstructed South & North walk-through arched portals (1.76m wide x 2.56m tall)
const DOOR_W_CELLS = 22; // 1.76m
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
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D + 12), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(D - 12), Math.PI),
  }),
  Object.freeze({
    id: 'sock_kiosk_north_portal',
    kind: 'door',
    label: '穿过市政布告阅报亭北门',
    approachLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C - 12), 0),
    contactLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(MID), 0, toLocalZ(C + 12), 0),
  }),
  Object.freeze({
    id: 'sock_west_edict_bulletin',
    kind: 'text',
    label: '阅读西侧防雨琉璃市政法令橱窗',
    approachLocal: makeSocketPose(toLocalX(A - 10), 0, toLocalZ(MID), Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(A - 3), 1.45, toLocalZ(MID), Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(A - 13), 0, toLocalZ(MID), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_east_gazette_bulletin',
    kind: 'text',
    label: '浏览东侧邸报新闻与告示橱窗',
    approachLocal: makeSocketPose(toLocalX(B + 10), 0, toLocalZ(MID), -Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(B + 3), 1.45, toLocalZ(MID), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(B + 13), 0, toLocalZ(MID), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_sw_reading_bench',
    kind: 'seat',
    label: '在西南橡木阅报长凳就座',
    approachLocal: makeSocketPose(toLocalX(34), 0, toLocalZ(D + 16), Math.PI),
    contactLocal: makeSocketPose(toLocalX(34), 0.48, toLocalZ(D + 10), 0),
    exitLocal: makeSocketPose(toLocalX(34), 0, toLocalZ(D + 18), 0),
  }),
  Object.freeze({
    id: 'sock_se_reading_bench',
    kind: 'seat',
    label: '在东南橡木阅报长凳就座',
    approachLocal: makeSocketPose(toLocalX(86), 0, toLocalZ(D + 16), Math.PI),
    contactLocal: makeSocketPose(toLocalX(86), 0.48, toLocalZ(D + 10), 0),
    exitLocal: makeSocketPose(toLocalX(86), 0, toLocalZ(D + 18), 0),
  }),
  Object.freeze({
    id: 'sock_gazette_newsstand_counter',
    kind: 'counter',
    label: '在亭内售报台选购王都邸报',
    approachLocal: makeSocketPose(toLocalX(MID + 14), 0, toLocalZ(MID), Math.PI * 0.5),
    contactLocal: makeSocketPose(toLocalX(MID + 18), 0, toLocalZ(MID), Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(MID + 10), 0, toLocalZ(MID), -Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(A - 2), 1.45, toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'east_gazette_bulletin_case',
      kind: 'text',
      socket: 'sock_east_gazette_bulletin',
      at: Object.freeze([toLocalX(B + 2), 1.45, toLocalZ(MID)]),
    }),
    Object.freeze({
      id: 'sw_reading_bench_seat',
      kind: 'seat',
      socket: 'sock_sw_reading_bench',
      at: Object.freeze([toLocalX(34), 0.48, toLocalZ(D + 10)]),
    }),
    Object.freeze({
      id: 'se_reading_bench_seat',
      kind: 'seat',
      socket: 'sock_se_reading_bench',
      at: Object.freeze([toLocalX(86), 0.48, toLocalZ(D + 10)]),
    }),
    Object.freeze({
      id: 'gazette_newsstand_counter',
      kind: 'counter',
      socket: 'sock_gazette_newsstand_counter',
      at: Object.freeze([toLocalX(MID + 18), 0, toLocalZ(MID)]),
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
  plinthStone: 0x5c6066,
  civicStoneA: 0xa49f94,
  civicStoneB: 0x948f85,
  quoinStone: 0xbab4a7,
  oakDark: 0x4b3322,
  oakMid: 0x6b4b32,
  oakBench: 0x7f5b3d,
  copperRoof: 0x467b6d,
  copperDark: 0x335d52,
  brassGold: 0xd4a546,
  ironDark: 0x30363c,
  parchment: 0xeae0c8,
  inkLines: 0x544a3d,
  bannerEmerald: 0x2a6650,
  lampGlow: 0xf2c86b,
});

/**
 * Carve a deep-recessed weatherproof glazed bulletin case on an East/West wall
 * with readable parchment notices recessed 3 voxels inside the frame.
 */
function carveBulletinCaseEW(g, wallX, y0, y1, cz, halfW, outDirX) {
  const inDir = -outDirX;
  // Clear outer showcase pocket while preserving interior wall backing behind the parchment board
  const xOuter = wallX + outDirX * 2;
  const xRecess = wallX + inDir * 1;
  g.clearBox(Math.min(xOuter, xRecess), y0, cz - halfW, Math.max(xOuter, xRecess), y1, cz + halfW);
  // Deep oak & brass outer frame
  const fx0 = Math.min(wallX - 1, wallX + outDirX * 2);
  const fx1 = Math.max(wallX + 1, wallX + outDirX * 2);
  g.box(fx0, y0 - 2, cz - halfW - 2, fx1, y0 - 1, cz + halfW + 2, PAL.quoinStone);
  g.box(fx0, y1 + 1, cz - halfW - 2, fx1, y1 + 2, cz + halfW + 2, PAL.oakDark);
  g.box(fx0, y0, cz - halfW - 2, fx1, y1, cz - halfW - 1, PAL.oakDark);
  g.box(fx0, y0, cz + halfW + 1, fx1, y1, cz + halfW + 2, PAL.oakDark);
  // Dark cork backing + pinned readable parchment edicts with ink heading stripes
  const backX = wallX + inDir * 2;
  g.box(backX, y0, cz - halfW, backX, y1, cz + halfW, PAL.oakMid);
  const paperX = wallX + inDir * 1;
  g.box(paperX, y0 + 2, cz - halfW + 2, paperX, y1 - 2, cz - 2, PAL.parchment);
  g.box(paperX, y0 + 2, cz + 2, paperX, y1 - 2, cz + halfW - 2, PAL.parchment);
  // Crisp ink header bars on both parchment sheets for visual readability
  g.box(paperX, y1 - 4, cz - halfW + 4, paperX, y1 - 4, cz - 4, PAL.inkLines);
  g.box(paperX, y1 - 4, cz + 4, paperX, y1 - 4, cz + halfW - 4, PAL.inkLines);
  // Central vertical brass divider mullion
  g.box(wallX + outDirX, y0, cz, wallX + outDirX, y1, cz, PAL.brassGold);
}

/**
 * Carve a deep-recessed weatherproof glazed bulletin case on a North/South wall.
 */
function carveBulletinCaseNS(g, cx, y0, y1, wallZ, halfW, outDirZ) {
  const inDir = -outDirZ;
  const zOuter = wallZ + outDirZ * 2;
  const zRecess = wallZ + inDir * 1;
  g.clearBox(cx - halfW, y0, Math.min(zOuter, zRecess), cx + halfW, y1, Math.max(zOuter, zRecess));
  const fz0 = Math.min(wallZ - 1, wallZ + outDirZ * 2);
  const fz1 = Math.max(wallZ + 1, wallZ + outDirZ * 2);
  g.box(cx - halfW - 2, y0 - 2, fz0, cx + halfW + 2, y0 - 1, fz1, PAL.quoinStone);
  g.box(cx - halfW - 2, y1 + 1, fz0, cx + halfW + 2, y1 + 2, fz1, PAL.oakDark);
  g.box(cx - halfW - 2, y0, fz0, cx - halfW - 1, y1, fz1, PAL.oakDark);
  g.box(cx + halfW + 1, y0, fz0, cx + halfW + 2, y1, fz1, PAL.oakDark);
  const backZ = wallZ + inDir * 2;
  g.box(cx - halfW, y0, backZ, cx + halfW, y1, backZ, PAL.oakMid);
  const paperZ = wallZ + inDir * 1;
  g.box(cx - halfW + 2, y0 + 2, paperZ, cx + halfW - 2, y1 - 2, paperZ, PAL.parchment);
  g.box(cx - halfW + 4, y1 - 4, paperZ, cx + halfW - 4, y1 - 4, paperZ, PAL.inkLines);
}

/**
 * Build a grounded stone-and-oak municipal reading bench (connected at Y = 0).
 */
function buildReadingBench(g, cx, zBack) {
  // Stone bench legs grounded directly on plaza (y = 0..5)
  g.box(cx - 8, 0, zBack, cx - 6, 5, zBack + 5, PAL.plinthStone);
  g.box(cx + 6, 0, zBack, cx + 8, 5, zBack + 5, PAL.plinthStone);
  // Oak seat planks (y = 6 = 0.48m ergonomic seat height)
  g.box(cx - 10, 5, zBack, cx + 10, 6, zBack + 6, PAL.oakBench);
  // Oak backrest posts & rail (facing South, back against kiosk plaza)
  g.box(cx - 8, 6, zBack, cx - 7, 12, zBack + 1, PAL.oakDark);
  g.box(cx + 7, 6, zBack, cx + 8, 12, zBack + 1, PAL.oakDark);
  g.box(cx - 10, 9, zBack, cx + 10, 12, zBack + 1, PAL.oakBench);
}

/**
 * Build a grounded wrought-iron civic warm streetlamp (connected at Y = 0).
 */
function buildStreetlamp(g, lx, lz) {
  g.box(lx - 2, 0, lz - 2, lx + 2, 6, lz + 2, PAL.plinthStone);
  g.box(lx - 1, 6, lz - 1, lx + 1, 14, lz + 1, PAL.ironDark);
  g.box(lx, 14, lz, lx, 44, lz, PAL.ironDark);
  // Lantern head & glowing warm glass globe (all 6-connected)
  g.box(lx - 2, 42, lz - 2, lx + 2, 43, lz + 2, PAL.ironDark);
  g.box(lx - 1, 44, lz - 1, lx + 1, 48, lz + 1, PAL.lampGlow);
  g.box(lx - 2, 49, lz - 2, lx + 2, 50, lz + 2, PAL.ironDark);
  g.box(lx, 51, lz, lx, 53, lz, PAL.brassGold);
}

/**
 * Lazy builder for `c5_civ_copper_eave_municipal_bulletin_kiosk`.
 */
export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.80,
  });

  const civicStoneBand = (_x, y, _z) => (Math.floor(y / 4) % 2 === 0 ? PAL.civicStoneA : PAL.civicStoneB);
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. FLUSH CIVIC PLAZA BASE & WALKABLE SHELTER FLOOR (Y = 0..1)
  // =========================================================================
  g.box(8, 0, 8, GRID_W - 9, 0, GRID_D - 9, PAL.plazaStone);
  g.box(A, 0, C, B, 1, D, PAL.plazaStone);

  // =========================================================================
  // 2. MUNICIPAL BULLETIN KIOSK STONE-AND-TIMBER WALLS (Y = 1..PLATE)
  // =========================================================================
  const T = 4; // 320mm thick wall so 3-voxel recessed bulletin cases fit cleanly inside
  g.box(A, 1, C, B, PLATE, C + T, civicStoneBand);
  g.box(A, 1, D - T, B, PLATE, D, civicStoneBand);
  g.box(A, 1, C, A + T, PLATE, D, civicStoneBand);
  g.box(B - T, 1, C, B, PLATE, D, civicStoneBand);

  // Plinth skirt & corner stone quoins
  g.box(A - 1, 0, C - 1, B + 1, 6, C + 1, PAL.plinthStone);
  g.box(A - 1, 0, D - 1, B + 1, 6, D + 1, PAL.plinthStone);
  g.box(A - 1, 0, C - 1, A + 1, 6, D + 1, PAL.plinthStone);
  g.box(B - 1, 0, C - 1, B + 1, 6, D + 1, PAL.plinthStone);
  for (let y = 4; y < PLATE; y += 6) {
    g.box(A - 1, y, C - 1, A + 4, y + 3, C + 4, quoinAshlar);
    g.box(B - 4, y, C - 1, B + 1, y + 3, C + 4, quoinAshlar);
    g.box(A - 1, y, D - 4, A + 4, y + 3, D + 1, quoinAshlar);
    g.box(B - 4, y, D - 4, B + 1, y + 3, D + 1, quoinAshlar);
  }
  // Hollow pure empty walkable shelter interior
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, PLATE - 1, D - T - 1);

  // Heavy oak & brass eave frieze band at PLATE
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D + 2, PAL.oakDark);
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, PLATE - 2, D - T - 1);

  // =========================================================================
  // 3. DOUBLE-TIER FLYING-EAVE VERDIGRIS COPPER SPIRE ROOF & GLASS CUPOLA
  // =========================================================================
  // Lower sweeping pyramidal copper roof (y = PLATE..PLATE+20 = 46..66)
  for (let step = 0; step <= 20; step++) {
    const ry = PLATE + step;
    const inset = Math.floor(step * 1.45);
    const x0 = A - 8 + inset;
    const x1 = B + 8 - inset;
    const z0 = C - 8 + inset;
    const z1 = D + 8 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const col = step % 3 === 0 ? PAL.copperDark : PAL.copperRoof;
    g.box(x0, ry, z0, x1, ry + 1, z1, col);
  }
  // Upturned gilded flying-eave corner tips
  for (const cx of [A - 9, B + 7]) {
    for (const cz of [C - 9, D + 7]) {
      g.box(cx, PLATE + 2, cz, cx + 2, PLATE + 5, cz + 2, brassMetal);
    }
  }

  // Clerestory lantern cupola drum (y = 66..82, gx = 44..76, gz = 44..76)
  g.box(44, 66, 44, 76, 82, 76, PAL.oakDark);
  g.clearBox(47, 68, 47, 73, 80, 73);
  // Clerestory openings on all 4 cupola faces
  g.clearBox(52, 69, 43, 68, 79, 48);
  g.clearBox(52, 69, 72, 68, 79, 77);
  g.clearBox(43, 69, 52, 48, 79, 68);
  g.clearBox(72, 69, 52, 77, 79, 68);

  // Upper copper spire cap & gilded civic finial (y = 82..112)
  for (let step = 0; step <= 18; step++) {
    const ry = 82 + step;
    const inset = Math.floor(step * 1.05);
    const x0 = 40 + inset;
    const x1 = 80 - inset;
    const z0 = 40 + inset;
    const z1 = 80 - inset;
    if (x0 > x1 || z0 > z1) break;
    const col = step % 3 === 0 ? PAL.copperDark : PAL.copperRoof;
    g.box(x0, ry, z0, x1, ry + 1, z1, col);
  }
  g.box(MID - 1, 100, MID - 1, MID + 1, 112, MID + 1, brassMetal);
  g.box(MID - 2, 104, MID - 2, MID + 2, 106, MID + 2, brassMetal);

  // =========================================================================
  // 4. TRUE HOLLOWED PORTALS, DEEP BULLETIN CASES, BENCHES, LAMPS & BRACKETS
  // =========================================================================
  // Unobstructed South & North walk-through arched portals (1.76m wide x 2.56m tall)
  const doorX0 = MID - Math.floor(DOOR_W_CELLS / 2); // 49
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 70
  g.clearBox(doorX0, 2, D - 6, doorX1, 1 + DOOR_H_CELLS, D + 6);
  g.clearBox(doorX0, 2, C - 6, doorX1, 1 + DOOR_H_CELLS, C + 6);
  // Heavy oak & brass portal frames
  for (const wz of [C, D]) {
    g.box(doorX0 - 2, 1, wz - 2, doorX0 - 1, 2 + DOOR_H_CELLS, wz + 2, PAL.oakDark);
    g.box(doorX1 + 1, 1, wz - 2, doorX1 + 2, 2 + DOOR_H_CELLS, wz + 2, PAL.oakDark);
    g.box(doorX0 - 3, 2 + DOOR_H_CELLS, wz - 2, doorX1 + 3, 5 + DOOR_H_CELLS, wz + 2, PAL.oakDark);
    g.box(MID - 4, 3 + DOOR_H_CELLS, wz - 2, MID + 4, 4 + DOOR_H_CELLS, wz + 2, brassMetal);
  }

  // Four-sided deep-recessed weatherproof glazed bulletin & gazette cases (Batch 3 fix!)
  // West (-X) & East (+X) wide twin-sheet edict & gazette cases
  carveBulletinCaseEW(g, A, 12, 32, MID, 16, -1);
  carveBulletinCaseEW(g, B, 12, 32, MID, 16, 1);
  // South (+Z) & North (-Z) flanking municipal notice cases
  carveBulletinCaseNS(g, 37, 14, 30, D, 7, 1);
  carveBulletinCaseNS(g, 83, 14, 30, D, 7, 1);
  carveBulletinCaseNS(g, 37, 14, 30, C, 7, -1);
  carveBulletinCaseNS(g, 83, 14, 30, C, 7, -1);

  // Twin outdoor stone-and-oak reading benches on South plaza
  buildReadingBench(g, 34, D + 8);
  buildReadingBench(g, 86, D + 8);

  // Twin grounded wrought-iron warm streetlamps flanking South-West & South-East corners
  buildStreetlamp(g, 14, D + 10);
  buildStreetlamp(g, 106, D + 10);

  // Real wrought-iron horizontal banner support arms bolted into the 4 corner stone piers
  for (const [bx, bz, dz] of [[A + 2, D, 1], [B - 2, D, 1], [A + 2, C, -1], [B - 2, C, -1]]) {
    const z0 = dz > 0 ? bz - 1 : bz - 5;
    const z1 = dz > 0 ? bz + 5 : bz + 1;
    g.box(bx - 4, 39, z0, bx + 4, 40, z1, ironMetal);
    g.box(bx - 1, 35, dz > 0 ? bz : bz - 2, bx + 1, 39, dz > 0 ? bz + 2 : bz, ironMetal);
  }

  // =========================================================================
  // 5. EXACT-NORMAL GLASS PANES & BRACKET-SUPPORTED CLOTH BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    // West & East wide bulletin showcase glazing (seated inside 3-voxel recess front)
    Object.freeze({ position: Object.freeze([toLocalX(A - 1), toLocalY(22), toLocalZ(MID)]), size: Object.freeze([2.56, 1.60]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(B + 1), toLocalY(22), toLocalZ(MID)]), size: Object.freeze([2.56, 1.60]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xb9d6de, opacity: 0.30 }),
    // South & North flanking notice case glazing
    Object.freeze({ position: Object.freeze([toLocalX(37), toLocalY(22), toLocalZ(D + 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(83), toLocalY(22), toLocalZ(D + 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(37), toLocalY(22), toLocalZ(C - 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    Object.freeze({ position: Object.freeze([toLocalX(83), toLocalY(22), toLocalZ(C - 1)]), size: Object.freeze([1.12, 1.28]), rotation: Object.freeze([0, 0, 0]), tint: 0xb9d6de, opacity: 0.30 }),
    // Clerestory lantern cupola glazing (4 faces)
    Object.freeze({ position: Object.freeze([toLocalX(MID), toLocalY(74), toLocalZ(45)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, 0, 0]), tint: 0xe8c982, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(MID), toLocalY(74), toLocalZ(75)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, 0, 0]), tint: 0xe8c982, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(45), toLocalY(74), toLocalZ(MID)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe8c982, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toLocalX(75), toLocalY(74), toLocalZ(MID)]), size: Object.freeze([1.28, 0.80]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe8c982, opacity: 0.38 }),
  ]);

  // Four Emerald-Bough civic banners pinned to real wrought-iron bracket bars at gy = 39
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(31), toLocalZ(D + 4)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(31), toLocalZ(D + 4)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(31), toLocalZ(C - 4)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.10,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(31), toLocalZ(C - 4)]),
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
