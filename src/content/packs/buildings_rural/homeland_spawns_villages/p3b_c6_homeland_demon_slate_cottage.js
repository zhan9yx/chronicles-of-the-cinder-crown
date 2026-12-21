/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p3b_c6_homeland_demon_slate_cottage.js
 * Phase 3 Wave P3B26 Seat 2 Dedicated Architecture Module:
 * `c6_homeland_demon_slate_cottage` (Demonfolk Slate Cottage / 恶魔裔黑石板小屋)
 *
 * Demonfolk Gothic Obsidian-Basalt & Dark-Slate Cottage Architecture:
 *  1. Preserves the signature obsidian-basalt heavy stone plinth, dark grey-slate masonry walls
 *     with dark-crimson lacquered timber beams, pointed Gothic corner finials and wrought-iron
 *     ridge spikes, steep black-purple slate gable roof with front pointed dormer, tall west
 *     obsidian stone chimney with continuous hollow vertical flue, and crimson/silver pennants.
 *  2. Fixes `levels_disconnected`: carves unobstructed South Gothic pointed-arch entrance portal
 *     and North rear garden door via `g.clearBox` (zero glass in passage), and builds a continuous
 *     1:2 walkable two-flight L-shaped solid dark-timber staircase with flush stairwell top edge
 *     linking 1F Hearth Living Hall (`+0.16m`) to 2F Slate Attic Bedroom (`+3.28m`) with >= 2.0m
 *     headroom throughout.
 *  3. Nocturnal crimson-amber hearth embers, wrought-iron caged porch lantern, sconce glow
 *     (`emissive_lamp`), 12 pointed-arch warm-lit `glassPanes`, 4 Gothic crimson `clothParts`
 *     (strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile` (`kind` + exact
 *     `slots` sum = 16), and full top-level static exports passing `readAtomicSpec(entry)` without
 *     invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_demon_slate_cottage';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const W = 152;
const H = 128;
const D = 128;
const FINE_W = Math.round(W * SCALE); // 195
const FINE_H = Math.round(H * SCALE); // 164
const FINE_D = Math.round(D * SCALE); // 164

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * OLD_VS).toFixed(4);
const toLocalY = (gy) => +(gy * OLD_VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * OLD_VS).toFixed(4);

// Main Cottage Footprint (x = 20..134, z = 18..104)
const A = 20;
const B = 134;
const C = 18;
const D_WALL = 104;
const MID_X = 77;
const MID_Z = 61;

const FLOOR1 = 2; // +0.16m 1F obsidian hearth living hall
const FLOOR2 = 41; // +3.28m 2F gothic slate attic bedroom
const PLATE = 80; // +6.40m steep black-slate eaves plate
const RIDGE_Y = 110; // +8.80m sharp gothic gable ridge
const CHIMNEY_TOP = 122; // +9.76m tall west basalt hearth chimney

// West obsidian hearth hollow vertical smoke flue (clear of East-North staircase x = 77..130)
const FLUE = Object.freeze({ x0: 15, x1: 18, z0: 49, z1: 53, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'demon_cottage_iron_door';
const CAGE_LANTERN_NODE = 'demon_cottage_cage_lantern';
const SPIRE_VANE_NODE = 'demon_cottage_spire_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'west_obsidian_cottage_hearth',
  roomId: 'ground_hearth_living_hall_1f',
  positionMeters: Object.freeze([toLocalX(19), toLocalY(6), toLocalZ(51)]),
  flueExitMeters: Object.freeze([toLocalX(16.5), toLocalY(FLUE.topY), toLocalZ(51)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '恶魔裔黑石板小屋',
  nameEn: 'Demonfolk Obsidian Slate Cottage',
  lore: '依深谷玄武岩台砌筑的恶魔裔黑石板双层小屋，暗红漆木梁镶嵌深灰板岩厚壁，尖锐哥特角饰与黑紫石板陡坡顶高耸入夜，门廊铁笼提灯与西墙绯红余烬壁炉映照一层起居厅与二层阁楼寝室。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'homeland_demon_slate_cottage',
  polityId: 'demonfolk_ravine_homeland',
  massingTopology: 'gothic_gable_cottage',
  defaultConditionGrade: 'ravine_homestead',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'homeland',
    'demonfolk',
    'slate_cottage',
    'gothic',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(25 * VS).toFixed(4),
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_gothic_pointed_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 33,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_ravine_garden_door',
      wall: 'north',
      cellX: 49,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 19,
      heightCells: 29,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_timber_slate_stair_1f_to_2f',
      fromRoom: 'ground_hearth_living_hall_1f',
      toRoom: 'upper_slate_attic_bedroom_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'west_obsidian_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(16.5), y: toLocalY(6), z: toLocalZ(51) }),
    outlet: Object.freeze({ x: toLocalX(16.5), y: toLocalY(FLUE.topY), z: toLocalZ(51) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_living_hall_1f',
      name: '一层玄武岩火炉起居厅与书架间',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_slate_attic_bedroom_2f',
      name: '二层黑石板尖顶阁楼寝室',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'demon_cottage_iron_door',
    node: FRONT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(65), toLocalY(3), toLocalZ(D_WALL - 2)]),
    amplitude: 1.55,
    speed: 1.7,
  }),
  Object.freeze({
    id: 'demon_cottage_cage_lantern',
    node: CAGE_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(43), toLocalZ(D_WALL + 6)]),
    amplitude: 0.14,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'demon_cottage_spire_vane',
    node: SPIRE_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 3), toLocalZ(MID_Z)]),
    speed: 0.42,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'homeland_demon_slate_cottage',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'demon_cottage_wardrobe_and_shelf',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_pointed_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_caged_porch_lantern',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 7) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 7) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_hearth_alchemy_table',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(58) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: FLOOR1_M, z: toLocalZ(68) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_ground_bookshelf',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(34), y: FLOOR1_M, z: toLocalZ(78) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR1_M, z: toLocalZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: FLOOR1_M, z: toLocalZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(78) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_attic_wardrobe',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(60) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(64) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_pointed_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_pointed_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'caged_porch_lantern',
      kind: 'control',
      node: CAGE_LANTERN_NODE,
      socket: 'sock_caged_porch_lantern',
      at: Object.freeze([toLocalX(MID_X), toLocalY(40), toLocalZ(D_WALL + 6)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'hearth_alchemy_table',
      kind: 'station',
      domain: 'homestead_hearth',
      socket: 'sock_hearth_alchemy_table',
      at: Object.freeze([toLocalX(58), toLocalY(FLOOR1 + 10), toLocalZ(58)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_grimoire_bookshelf',
      kind: 'storage',
      socket: 'sock_ground_bookshelf',
      accepts: Object.freeze(['herb_bundle', 'obsidian_charm', 'ink_vial', 'parchment_tome']),
      slots: 8,
      at: Object.freeze([toLocalX(26), toLocalY(FLOOR1 + 10), toLocalZ(78)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'attic_wardrobe_chest',
      kind: 'storage',
      socket: 'sock_attic_wardrobe',
      accepts: Object.freeze(['velvet_cloak', 'silver_clasp', 'candle_taper', 'dried_sage']),
      slots: 8,
      at: Object.freeze([toLocalX(30), toLocalY(FLOOR2 + 8), toLocalZ(60)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Demonfolk Obsidian Basalt, Dark Purple-Slate, Crimson Lacquer Timber, Wrought Iron & Crimson Ember Palette
const PAL = Object.freeze({
  obsidianDark: 0x26252b,
  slateStoneA: 0x45434f,
  slateStoneB: 0x565363,
  basaltTrim: 0x6b6778,
  flagstoneA: 0x4d4b57,
  flagstoneB: 0x3c3a45,
  crimsonLacquer: 0x6e2329,
  ebonyTimber: 0x332426,
  plankCharcoal: 0x59423e,
  roofSlateA: 0x2c2838,
  roofSlateB: 0x221f2c,
  roofRidge: 0x3d364d,
  velvetPlum: 0x4e2645,
  bannerCrimson: 0x8f222d,
  silverTrim: 0xa6abb8,
  ironDark: 0x212329,
  amberGlow: 0xffb347,
  crimsonEmber: 0xff4526,
  windowCrimson: 0xff9b54,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const pObsidian = paint('ashlar', PAL.obsidianDark);
const pSlateA = paint('ashlar', PAL.slateStoneA);
const pSlateB = paint('ashlar', PAL.slateStoneB);
const pBasaltTrim = paint('ashlar', PAL.basaltTrim);
const pFlagA = paint('ashlar', PAL.flagstoneA);
const pFlagB = paint('ashlar', PAL.flagstoneB);
const pCrimson = paint('timber', PAL.crimsonLacquer);
const pEbony = paint('timber', PAL.ebonyTimber);
const pPlank = paint('timber', PAL.plankCharcoal);
const pPlankDark = paint('timber', shadeColorHex(PAL.plankCharcoal, 0.9));
const pRoofA = paint('tile', PAL.roofSlateA);
const pRoofB = paint('tile', PAL.roofSlateB);
const pRoofRidge = paint('tile', PAL.roofRidge);
const pVelvet = paint('silk', PAL.velvetPlum);
const pSilver = paint('metal', PAL.silverTrim);
const pIron = paint('metal', PAL.ironDark);

const PAINT_MAP = new Map([
  [PAL.obsidianDark, pObsidian],
  [PAL.slateStoneA, pSlateA],
  [PAL.slateStoneB, pSlateB],
  [PAL.basaltTrim, pBasaltTrim],
  [PAL.flagstoneA, pFlagA],
  [PAL.flagstoneB, pFlagB],
  [PAL.crimsonLacquer, pCrimson],
  [PAL.ebonyTimber, pEbony],
  [PAL.plankCharcoal, pPlank],
  [PAL.roofSlateA, pRoofA],
  [PAL.roofSlateB, pRoofB],
  [PAL.roofRidge, pRoofRidge],
  [PAL.velvetPlum, pVelvet],
  [PAL.silverTrim, pSilver],
  [PAL.ironDark, pIron],
]);

function resolvePaint(color) {
  if (typeof color === 'number' && PAINT_MAP.has(color)) return PAINT_MAP.get(color);
  return color;
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, resolvePaint(color), key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

function darkSlateAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return pSlateA(x, y, z);
  if (h === 1) return pSlateB(x, y, z);
  return pBasaltTrim(x, y, z);
}

function basaltFloor(x, y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? pFlagA(x, y, z) : pFlagB(x, y, z);
}

function blackSlateRoof(x, y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? pRoofA(x, y, z) : pRoofB(x, y, z);
}

function darkPlank(x, y, z) {
  return ((z >> 2) & 1) === 0 ? pPlank(x, y, z) : pPlankDark(x, y, z);
}

/**
 * 1. Obsidian Basalt Plinth, Gothic Dark-Slate Shell, Crimson Lacquer Beams, Chimney & Steep Roof.
 */
function buildCottageShellAndRoof(g) {
  // Continuous grounded obsidian basalt plinth (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 10, PAL.obsidianDark);
  g.box(A - 4, 2, C - 4, B + 4, 2, D_WALL + 10, basaltFloor);

  // 1F & 2F Dark Grey-Slate Stone Walls (`y = 3..PLATE`, 4 voxels thick)
  g.box(A, 3, C, B, PLATE, C + 3, darkSlateAshlar);
  g.box(A, 3, D_WALL - 3, B, PLATE, D_WALL, darkSlateAshlar);
  g.box(A, 3, C, A + 3, PLATE, D_WALL, darkSlateAshlar);
  g.box(B - 3, 3, C, B, PLATE, D_WALL, darkSlateAshlar);

  // Dark-Crimson Lacquered Timber Belt Courses & Gothic Corner Finial Buttresses
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.crimsonLacquer);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.crimsonLacquer);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.crimsonLacquer);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.crimsonLacquer);
  }
  for (const [bx, bz] of [[A - 1, C - 1], [B + 1, C - 1], [A - 1, D_WALL + 1], [B + 1, D_WALL + 1]]) {
    g.box(bx - 1, 3, bz - 1, bx + 1, PLATE + 4, bz + 1, PAL.obsidianDark);
    g.box(bx, PLATE + 5, bz, bx, PLATE + 11, bz, PAL.ironDark, MAT_METAL);
  }
  for (let tx = A + 18; tx <= B - 18; tx += 19) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.crimsonLacquer);
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.crimsonLacquer);
  }

  // South Gothic Pointed-Arch Stone Portico (`x = 58..96`, `z = D_WALL + 1..D_WALL + 8`)
  g.box(58, 3, D_WALL + 5, 62, 43, D_WALL + 8, darkSlateAshlar);
  g.box(92, 3, D_WALL + 5, 96, 43, D_WALL + 8, darkSlateAshlar);
  g.box(56, 44, D_WALL - 1, 98, 46, D_WALL + 9, PAL.obsidianDark);
  for (let py = 0; py <= 10; py++) {
    const hw = Math.max(0, 20 - py * 2);
    g.box(MID_X - hw, 47 + py, D_WALL, MID_X + hw, 47 + py, D_WALL + 8, blackSlateRoof);
  }
  g.box(MID_X, 58, D_WALL + 7, MID_X, 64, D_WALL + 8, PAL.ironDark, MAT_METAL);

  // West Obsidian Hearth & Tall Hollow-Flue Stone Chimney (`x = 13..23`, `z = 44..58`)
  g.box(13, 0, 44, 23, 44, 58, darkSlateAshlar);
  g.box(14, 45, 45, 22, CHIMNEY_TOP, 57, darkSlateAshlar);
  g.box(13, CHIMNEY_TOP - 2, 44, 23, CHIMNEY_TOP, 58, PAL.obsidianDark);
  g.clearBox(16, 3, 47, 24, 19, 55);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(20, 20, 45, 25, 23, 57, PAL.crimsonLacquer);
  // Crimson-amber glowing hearth embers grounded directly on `y = 2` (`y = 3..8`)
  g.box(17, 3, 48, 21, 6, 54, PAL.ironDark, MAT_METAL);
  g.box(18, 6, 49, 20, 8, 53, PAL.crimsonEmber, MAT_LAMP);

  // Steep Black-Purple Slate Gothic Gable Roof (ridge along X at z = MID_Z = 61)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.slateStoneA);
      g.box(B - 3, y, z0, B, y, z1, PAL.slateStoneA);
    }
  }
  const ov = 3;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, blackSlateRoof);
    if (zS <= D_WALL + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, blackSlateRoof);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, PAL.roofRidge);
  // Wrought-iron Gothic ridge spikes grounded along roof crest
  for (let sx = A + 8; sx <= B - 8; sx += 16) {
    if (Math.abs(sx - MID_X) < 6) continue;
    g.box(sx, RIDGE_Y + 4, MID_Z, sx, RIDGE_Y + 8, MID_Z, PAL.ironDark, MAT_METAL);
  }

  // Re-clear West chimney flue cleanly through roof eaves
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 2. True Portals (`g.clearBox`), 2F Attic Floor & Continuous 1:2 Two-Flight Timber Staircase.
 */
function buildPortalsFloorAndStair(g) {
  // Carve South Pointed-Arch Gothic Portal (`x = 65..89`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(65, 3, D_WALL - 4, 89, 35, D_WALL + 4);
  g.box(63, 3, D_WALL - 3, 64, 35, D_WALL + 2, PAL.basaltTrim);
  g.box(90, 3, D_WALL - 3, 91, 35, D_WALL + 2, PAL.basaltTrim);
  g.box(63, 36, D_WALL - 3, 91, 38, D_WALL + 2, PAL.crimsonLacquer);

  // Carve North Rear Ravine Door (`x = 40..58`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(40, 3, C - 4, 58, 31, C + 4);
  g.box(38, 3, C - 1, 39, 31, C + 3, PAL.basaltTrim);
  g.box(59, 3, C - 1, 60, 31, C + 3, PAL.basaltTrim);
  g.box(38, 32, C - 1, 60, 34, C + 3, PAL.crimsonLacquer);

  // 2F Slate Attic Bedroom Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, darkPlank);

  // --- Continuous 1:2 Walkable L-Shaped Timber Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 130`, `z = 22`) & top step (`x = 77..78`)
  g.clearBox(116, FLOOR2 - 3, 22, 130, FLOOR2 + 34, 75);
  g.clearBox(79, FLOOR2 - 3, 22, 117, FLOOR2 + 34, 36);

  // Flight 1A: climbing North along East interior wall (`x = 117..130`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 74 down to z = 37
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 74 - i * 2;
    const z0 = z1 - 1;
    g.box(117, Math.max(3, topY - 2), z0, 130, topY, z1, PAL.plankCharcoal);
  }
  g.box(117, 3, 37, 118, 20, 74, paint('timber', PAL.ebonyTimber));
  g.box(129, 3, 37, 130, 20, 74, paint('timber', PAL.ebonyTimber));

  // Mid-landing at NE corner (`x = 117..130`, `z = 22..36`, `topY = 21`)
  g.box(117, 19, 22, 130, 21, 36, darkPlank);
  g.box(117, 3, 22, 119, 20, 24, PAL.ebonyTimber);
  g.box(117, 3, 34, 119, 20, 36, PAL.ebonyTimber);
  g.box(128, 3, 22, 130, 20, 24, PAL.ebonyTimber);

  // Flight 1B: turning West along North interior wall (`z = 22..36`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 116 down to x = 77 (flush with 2F slab `x = 24..78`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 116 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 22, x1, topY, 36, PAL.plankCharcoal);
  }
  g.box(96, 3, 22, 98, 30, 24, PAL.ebonyTimber);
  g.box(96, 3, 34, 98, 30, 36, PAL.ebonyTimber);
  g.box(77, 3, 22, 79, 40, 24, PAL.ebonyTimber);
  g.box(77, 3, 34, 79, 40, 36, PAL.ebonyTimber);

  // 2F stairwell crimson-lacquered guardrail (leaving top exit `x = 24..78, z = 22..36` unobstructed)
  g.box(115, FLOOR2 + 1, 37, 116, FLOOR2 + 10, 75, PAL.crimsonLacquer);
  g.box(79, FLOOR2 + 1, 37, 115, FLOOR2 + 10, 38, PAL.crimsonLacquer);
}

/**
 * 3. Hearth Table, Bookshelf, Attic Bed, Nocturnal Iron Cage Lanterns, Windows & Kinetics.
 */
function buildCottagePropsLightingAndKinetics(g, panesRaw, clothRaw) {
  // 1F Hearth Study Table (`x = 50..66`, `z = 52..64`) & West Grimoire Bookshelf (`x = 24..32`, `z = 68..88`)
  g.box(50, 3, 52, 66, 12, 64, paint('timber', PAL.ebonyTimber));
  g.box(49, 12, 51, 67, 13, 65, paint('timber', PAL.crimsonLacquer));
  g.box(57, 14, 57, 58, 16, 58, PAL.amberGlow, MAT_LAMP);
  g.box(24, 3, 68, 32, 22, 88, paint('timber', PAL.ebonyTimber));
  g.box(25, 10, 70, 33, 11, 86, paint('timber', PAL.crimsonLacquer));

  // 2F Attic Canopy Bed (`x = 52..74`, `z = 66..84`) & Wardrobe Chest (`x = 24..34`, `z = 52..68`)
  g.box(52, FLOOR2 + 1, 66, 74, FLOOR2 + 8, 84, PAL.ebonyTimber);
  g.box(54, FLOOR2 + 8, 68, 72, FLOOR2 + 10, 82, PAL.velvetPlum);
  g.box(24, FLOOR2 + 1, 52, 34, FLOOR2 + 14, 68, PAL.ebonyTimber);
  g.box(24, FLOOR2 + 14, 52, 34, FLOOR2 + 15, 68, PAL.crimsonLacquer);

  // Nocturnal Wrought-Iron Caged Portico & 2F Wall Sconces (anchored into solid masonry)
  for (const [lx, ly, lz] of [
    [60, 22, D_WALL + 9],
    [94, 22, D_WALL + 9],
    [60, FLOOR2 + 18, D_WALL - 4],
    [94, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.amberGlow, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Iron-Studded Timber Door leaf parked inside west jamb
  g.box(63, 3, D_WALL - 16, 65, 34, D_WALL - 4, PAL.ebonyTimber, FRONT_DOOR_NODE);
  // 2. Wrought-Iron & Amber-Ember Caged Porch Lantern suspended under portico arch (`y = 37..43`, touches `y = 44`)
  g.box(MID_X, 41, D_WALL + 6, MID_X, 43, D_WALL + 6, PAL.ironDark, CAGE_LANTERN_NODE);
  g.box(MID_X - 2, 37, D_WALL + 5, MID_X + 2, 41, D_WALL + 7, PAL.amberGlow, CAGE_LANTERN_NODE);
  // 3. Forged-Iron Gothic Spire Finial Weathervane atop roof ridge (`y = RIDGE_Y + 3..RIDGE_Y + 12`)
  g.box(MID_X, RIDGE_Y + 3, MID_Z, MID_X + 1, RIDGE_Y + 12, MID_Z + 1, PAL.ironDark, SPIRE_VANE_NODE);
  g.box(MID_X - 4, RIDGE_Y + 8, MID_Z, MID_X + 5, RIDGE_Y + 9, MID_Z + 1, PAL.silverTrim, SPIRE_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.basaltTrim);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.crimsonLacquer);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowCrimson,
        emissive: 0.56,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.basaltTrim);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.crimsonLacquer);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowCrimson,
        emissive: 0.52,
      })
    );
  };

  // 12 Pointed-Arch Crimson-Amber Lit Windows (clear of South/North doors & West hearth z = 44..58)
  addNSWin(42, 16, 28, D_WALL - 1, 1);
  addNSWin(112, 16, 28, D_WALL - 1, 1);
  addNSWin(42, 54, 66, D_WALL - 1, 1);
  addNSWin(77, 54, 66, D_WALL - 1, 1);
  addNSWin(112, 54, 66, D_WALL - 1, 1);
  addNSWin(98, 16, 28, C + 1, -1);
  addNSWin(49, 54, 66, C + 1, -1);
  addNSWin(98, 54, 66, C + 1, -1);
  addEWWin(B - 1, 16, 28, 61, 1);
  addEWWin(B - 1, 54, 66, 61, 1);
  addEWWin(A + 1, 54, 66, 34, -1);
  addEWWin(A + 1, 54, 66, 82, -1);

  // 4 Deep-Crimson & Plum Gothic Pennants (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, tint, phase] of [
    [60, 42, D_WALL + 9, PAL.bannerCrimson, 0.5],
    [94, 42, D_WALL + 9, PAL.velvetPlum, 1.4],
    [32, 66, D_WALL + 2, PAL.velvetPlum, 2.3],
    [122, 66, D_WALL + 2, PAL.bannerCrimson, 3.2],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.44, 1.32]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
        frequency: 1.8,
        phase,
      })
    );
  }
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
  const targets = new Set([FRONT_DOOR_NODE, CAGE_LANTERN_NODE, SPIRE_VANE_NODE]);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const panesRaw = [];
  const clothRaw = [];

  buildCottageShellAndRoof(g);
  buildPortalsFloorAndStair(g);
  buildCottagePropsLightingAndKinetics(g, panesRaw, clothRaw);

  // Native 6.25cm ArchitecturalRelief & gothic basalt detailing
  const fA = Math.round(A * SCALE); // 26
  const fB = Math.round((B + 1) * SCALE) - 1; // 172
  const fC = Math.round(C * SCALE); // 23
  const fDWall = Math.round((D_WALL + 1) * SCALE) - 1; // 133
  const fMidX = Math.round(MID_X * SCALE); // 99
  const fMidZ = Math.round(MID_Z * SCALE); // 78
  const fPlate = Math.round(PLATE * SCALE); // 102

  const southFrame = wallFrame(fg, 'front', fDWall);
  steppedPier(southFrame, { center: fA + 4, base: 3, spring: fPlate - 4, half: 3, stone: pObsidian, trim: pBasaltTrim });
  steppedPier(southFrame, { center: fB - 4, base: 3, spring: fPlate - 4, half: 3, stone: pObsidian, trim: pBasaltTrim });
  archRing(southFrame, { center: fMidX, spring: 44, radius: 13, thickness: 3, depth: 3, stone: pBasaltTrim, joint: pObsidian, key: pCrimson });

  const northFrame = wallFrame(fg, 'rear', fC);
  steppedPier(northFrame, { center: fA + 4, base: 3, spring: fPlate - 4, half: 3, stone: pObsidian, trim: pBasaltTrim });
  steppedPier(northFrame, { center: fB - 4, base: 3, spring: fPlate - 4, half: 3, stone: pObsidian, trim: pBasaltTrim });
  archRing(northFrame, { center: fMidX, spring: 46, radius: 10, thickness: 2, depth: 2, stone: pBasaltTrim, joint: pObsidian });

  const westFrame = wallFrame(fg, 'left', fA);
  steppedPier(westFrame, { center: Math.round(51 * SCALE), base: 3, spring: 76, half: 4, stone: pObsidian, trim: pBasaltTrim });
  archRing(westFrame, { center: Math.round(51 * SCALE), spring: 112, radius: 6, thickness: 2, depth: 2, stone: pBasaltTrim, joint: pObsidian });

  const eastFrame = wallFrame(fg, 'right', fB);
  steppedPier(eastFrame, { center: fC + 8, base: 3, spring: fPlate - 4, half: 2, stone: pObsidian, trim: pBasaltTrim });
  steppedPier(eastFrame, { center: fDWall - 8, base: 3, spring: fPlate - 4, half: 2, stone: pObsidian, trim: pBasaltTrim });
  archRing(eastFrame, { center: fMidZ, spring: 58, radius: 8, thickness: 2, depth: 2, stone: pBasaltTrim, joint: pObsidian });

  // Fine 6.25cm crimson lacquer & basalt eave corbel dentils
  for (let fx = fA + 4; fx <= fB - 4; fx += 7) {
    fg.box(fx, fPlate - 2, fDWall + 1, fx + 2, fPlate, fDWall + 2, pCrimson);
    fg.box(fx, fPlate - 2, fC - 2, fx + 2, fPlate, fC - 1, pCrimson);
  }
  // Re-clear West chimney flue & South doorway passage
  g.clearBox(FLUE.x0, 10, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.clearBox(MID_X - 10, FLOOR1 + 1, D_WALL - 5, MID_X + 10, FLOOR1 + 31, D_WALL + 4);

  ctx.inspectGrid?.(fg, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, fg, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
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

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,9.875,8.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.05,"hz":3.25,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
export const buildVisual = build;
