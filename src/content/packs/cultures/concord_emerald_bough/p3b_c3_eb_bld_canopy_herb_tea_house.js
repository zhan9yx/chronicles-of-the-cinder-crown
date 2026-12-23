/**
 * @file src/content/packs/cultures/concord_emerald_bough/p3b_c3_eb_bld_canopy_herb_tea_house.js
 * Unified Variant B Upgrade:
 * `c3_eb_bld_canopy_herb_tea_house` - 苍林藤拱星露茶叙轩 / 林冠草药茶屋
 * (Canopy Vine-Arch Starlight Herb Tea House, Concord of the Emerald Bough) at 0.0625m (1/16m) pitch.
 *
 * Preserved Cultural Architecture & Variant B Sculptural Upgrades:
 *  1. True hollowed dual portals (`g.clearBox`): Main South (+Z) vine-arch veranda entrance &
 *     Secondary East (+X) pergola garden entrance, framed by sculpted `archRing` vine arches.
 *  2. Continuous walkable 58-step cedar staircase connecting Floor 0 (0.0m) and Floor 1 (3.625m).
 *  3. Full `paint()` surface craft & `ArchitecturalRelief` (`wallFrame`/`steppedPier`/`archRing`):
 *     stepped root-stone piers on all 4 facades, heartwood roof eave rafters, corbelled chimney cap,
 *     and 16 moon-silver botanical lattice windows (`glassPanes`).
 *  4. Physically bracketed silk tea curtains (`clothParts`) and 2 named movable child submeshes
 *     (`teahouse_moon_windchime`, `teahouse_herb_sign`) with full static exports.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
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

export const entryId = 'c3_eb_bld_canopy_herb_tea_house';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.6 vs 0.10m baseline)
const S = (v) => Math.round(v * 1.6);

const GRID_W = 218; // 13.625m width
const GRID_H = 176; // 11.00m height
const GRID_D = 198; // 12.375m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 58; // Story 2 starlight tea loft floor elevation at 3.625m
const PLATE = 109; // Upper curved eaves wall plate at 6.8125m
const RIDGE_Y = 150; // Mossy leaf-tile roof ridge at 9.375m

// Main 2-story tea house plan footprint (8.81m x 7.00m)
const A = 32;
const B = 173;
const C = 35;
const D = 147;
const MID = 102;
const MID_Z = 91;

// Veranda (+Z) & East vine pergola (+X) extents
const VERANDA_Z = D + 26; // 173
const PERGOLA_X = B + 26; // 199

// Main South portal & Secondary East portal clear dimensions
const DOOR_W = 32; // 2.00m clear width
const DOOR_H = 43; // 2.6875m clear height
const SIDE_DOOR_Z = 96;
const SIDE_DOOR_W = 28; // 1.75m clear width
const SIDE_DOOR_H = 42; // 2.625m clear height

// Continuous walkable 58-step cedar staircase along West interior wall (ascending South->North)
const STAIR_X = A + 6; // 38
const STAIR_W = 19; // 1.1875m clear stair width
const STAIR_Z_START = 118; // South bottom step
const STAIR_TREADS = 58; // 58 risers of 0.0625m = 3.625m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const CHIME_KEY = 'teahouse_moon_windchime';
const SIGN_KEY = 'teahouse_herb_sign';
const CHIME_X = MID; // 102
const CHIME_Y = 50; // 3.125m
const CHIME_Z = VERANDA_Z - 3; // 170
const SIGN_X = B - 10; // 163
const SIGN_Y = 48;
const SIGN_Z = VERANDA_Z - 2; // 171

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'tea_house',
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID,
    grade: GRADE,
    plate: PLATE,
  }),
  floors: Object.freeze([0, STORY1_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  furnitureZones: Object.freeze([]),
  stairwell: Object.freeze({
    x: STAIR_X,
    z: STAIR_Z_START,
    width: STAIR_W,
    run: STAIR_RUN,
    treads: STAIR_TREADS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_tea_parlor_1f',
      name: '一层林冠煮茶正厅与藤拱游廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'tea_parlor',
      walkable: true,
    }),
    Object.freeze({
      id: 'starlight_herb_loft_2f',
      name: '二层星露晾茶阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'herb_tea_loft',
      walkable: true,
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'tea_house',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_teahouse_entrance',
      role: 'teahouse_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(VERANDA_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(VERANDA_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_pergola_entrance',
      role: 'teahouse_pergola_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERGOLA_X + 10), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 5), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERGOLA_X + 16), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
    }),
    Object.freeze({
      id: 'sock_tea_brewing_hearth',
      role: 'herb_tea_brewing_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 13), y: 0, z: toLocalZ(MID_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 13), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 13), y: 0, z: toLocalZ(MID_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_moon_windchime',
      role: 'teahouse_windchime_control',
      part: CHIME_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIME_X), y: 0, z: toLocalZ(CHIME_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIME_X), y: 0, z: toLocalZ(CHIME_Z + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIME_X), y: 0, z: toLocalZ(CHIME_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_herb_sign',
      role: 'teahouse_herb_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 13) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 19) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CHIME_X), toLocalY(CHIME_Y + 6), toLocalZ(CHIME_Z)]),
    amplitude: 0.16,
    speed: 1.05,
  }),
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 5), toLocalZ(SIGN_Z)]),
    amplitude: 0.12,
    speed: 0.78,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_teahouse_main',
      kind: 'door',
      socket: 'sock_teahouse_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(22), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_teahouse_pergola',
      kind: 'door',
      socket: 'sock_pergola_entrance',
      at: Object.freeze([toLocalX(B), toLocalY(21), toLocalZ(SIDE_DOOR_Z)]),
    }),
    Object.freeze({
      id: 'station_canopy_tea_hearth',
      kind: 'station',
      domain: 'tea_brewing',
      socket: 'sock_tea_brewing_hearth',
      at: Object.freeze([toLocalX(MID + 13), 0.85, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_moon_windchime',
      kind: 'control',
      socket: 'sock_moon_windchime',
      at: Object.freeze([toLocalX(CHIME_X), toLocalY(CHIME_Y), toLocalZ(CHIME_Z)]),
      node: CHIME_KEY,
    }),
    Object.freeze({
      id: 'control_herb_sign',
      kind: 'control',
      socket: 'sock_herb_sign',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y), toLocalZ(SIGN_Z)]),
      node: SIGN_KEY,
    }),
    Object.freeze({
      id: 'text_teahouse_plaque',
      kind: 'text',
      socket: 'sock_teahouse_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 6), toLocalZ(D + 3)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canopy_herb_tea_house',
  name: '苍林藤拱星露茶叙轩',
  nameEn: 'Canopy Vine-Arch Starlight Herb Tea House',
  lore: '翠枝盟约林冠步道交汇处的双层盘根活木草药茶叙轩，南向藤拱游廊与东侧藤架凉棚设双贯通门洞，青苔叶瓦飞檐下悬月银风铃与干草药悬招，内设连续通达二层星露晾茶阁楼的雪松楼梯。',
  category: 'building',
  domain: 'cultures',
  polityId: 'concord_emerald_bough',
  buildingRole: 'canopy_herb_tea_house',
  massingTopology: 'L_wing',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'cultures',
    'concord_emerald_bough',
    'building',
    'L_wing',
    'tea_house',
    'p3b05',
  ]),
});

function carveElvenWindowZ(g, cx, y0, wallZ, halfW, totalH, woodCol, silverCol, trimCol, outDir, isFar) {
  const straightH = Math.max(6, totalH - halfW);
  const archR = halfW;
  const zMin = outDir > 0 ? wallZ - 6 : wallZ - 2;
  const zMax = outDir > 0 ? wallZ + 2 : wallZ + 6;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(cx - span, y0 + dy, zMin, cx + span, y0 + dy, zMax);
  }
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(cx - halfW - 2, y0 - 2, sillZ0, cx + halfW + 2, y0, sillZ1, trimCol);
  g.box(cx - halfW - 2, y0, wallZ - 1, cx - halfW - 1, y0 + straightH, wallZ + 1, woodCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 2, y0 + straightH, wallZ + 1, woodCol);
  for (let dx = -halfW - 2; dx <= halfW + 2; dx += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (archR + 2) * (archR + 2) - dx * dx)));
    g.box(cx + dx, y0 + straightH + ay, sillZ0, cx + dx, y0 + straightH + ay + 1, sillZ1, woodCol);
  }
  if (!isFar) {
    const mullZ = wallZ - outDir;
    g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, silverCol, 'metal');
    g.box(cx - halfW + 1, y0 + Math.floor(straightH * 0.6), mullZ, cx + halfW - 1, y0 + Math.floor(straightH * 0.6), mullZ, silverCol, 'metal');
  }
}

function carveElvenWindowX(g, cz, y0, wallX, halfW, totalH, woodCol, silverCol, trimCol, outDir, isFar) {
  const straightH = Math.max(6, totalH - halfW);
  const archR = halfW;
  const xMin = outDir > 0 ? wallX - 6 : wallX - 2;
  const xMax = outDir > 0 ? wallX + 2 : wallX + 6;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(xMin, y0 + dy, cz - span, xMax, y0 + dy, cz + span);
  }
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, cz - halfW - 2, sillX1, y0, cz + halfW + 2, trimCol);
  g.box(wallX - 1, y0, cz - halfW - 2, wallX + 1, y0 + straightH, cz - halfW - 1, woodCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + straightH, cz + halfW + 2, woodCol);
  for (let dz = -halfW - 2; dz <= halfW + 2; dz += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (archR + 2) * (archR + 2) - dz * dz)));
    g.box(sillX0, y0 + straightH + ay, cz + dz, sillX1, y0 + straightH + ay + 1, cz + dz, woodCol);
  }
  if (!isFar) {
    const mullX = wallX - outDir;
    g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, silverCol, 'metal');
    g.box(mullX, y0 + Math.floor(straightH * 0.6), cz - halfW + 1, mullX, y0 + Math.floor(straightH * 0.6), cz + halfW - 1, silverCol, 'metal');
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  // Concord of the Emerald Bough woodland palette
  const rootStone = paint('ashlar', 0x6d8278);
  const mossQuoin = paint('ashlar', 0x889e93);
  const teaPlaster = paint('plaster', 0xd6e2dc);
  const cobble = paint('tile', 0x5d6e65);
  const heartwood = paint('timber', 0x5c3e26);
  const barkDark = paint('timber', 0x3e2818);
  const cedarPlank = paint('timber', 0x8a623f);
  const cedarAlt = paint('timber', shadeColorHex(0x8a623f, 0.92));
  const mossyRoof = paint('tile', 0x277d65);
  const canopyLeaf = paint('tile', 0x3d8c62);
  const mossBright = paint('plaster', 0x68b878);
  const orchidVine = paint('silk', 0xd8b4fe);
  const herbDried = paint('timber', 0x9b8248);
  const moonSilver = paint('metal', 0xc8d8e4);
  const copperCap = paint('metal', 0xb87344);
  const dewJadeGlow = 0xa7f3d0;

  const wallT = 6;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0) & TWO-STORY LIVING-WOOD + MOONSTONE SHELL
  // =========================================================================
  g.box(A - 3, 0, C - 3, B + 3, 0, VERANDA_Z + 2, cobble);
  g.box(B, 0, S(40), PERGOLA_X + 2, 0, S(80), cobble);
  g.box(A + 5, 0, C + 5, B - 5, 0, D - 5, cedarPlank);

  // Perimeter moonstone plaster walls from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + wallT - 1, teaPlaster);
  g.box(A, 1, D - wallT + 1, B, PLATE, D, teaPlaster);
  g.box(A, 1, C, A + wallT - 1, PLATE, D, teaPlaster);
  g.box(B - wallT + 1, 1, C, B, PLATE, D, teaPlaster);

  // Grounded mossy root-stone lower dado band (gy = 1..11)
  g.box(A - 2, 1, C - 2, B + 2, 11, C, rootStone);
  g.box(A - 2, 1, D, B + 2, 11, D + 2, rootStone);
  g.box(A - 2, 1, C - 2, A, 11, D + 2, rootStone);
  g.box(B, 1, C - 2, B + 2, 11, D + 2, rootStone);
  g.box(A - 2, 1, D + 2, B + 2, 3, D + 2, mossBright);

  // Clear Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + wallT, 1, C + wallT, B - wallT, FLOOR2 - 2, D - wallT);
  g.clearBox(A + wallT, FLOOR2 + 1, C + wallT, B - wallT, PLATE - 1, D - wallT);

  // Story 2 cedar floor slab at gy = FLOOR2 - 1..FLOOR2
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, cedarPlank);

  // Living heartwood corner buttress posts, belt beams & curved eaves plates
  for (const px of [A, S(44), S(84), B]) {
    g.box(px - 2, 1, D, px + 2, PLATE, D + 2, heartwood);
    g.box(px - 2, 1, C - 2, px + 2, PLATE, C, heartwood);
  }
  for (const pz of [C, S(46), S(74), D]) {
    g.box(A - 2, 1, pz - 2, A, PLATE, pz + 2, heartwood);
    g.box(B, 1, pz - 2, B + 2, PLATE, pz + 2, heartwood);
  }
  // Belt course at FLOOR2 and eaves plate at PLATE
  g.box(A - 3, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, C, barkDark);
  g.box(A - 3, FLOOR2 - 2, D, B + 3, FLOOR2 + 1, D + 3, barkDark);
  g.box(A - 3, FLOOR2 - 2, C - 3, A, FLOOR2 + 1, D + 3, barkDark);
  g.box(B, FLOOR2 - 2, C - 3, B + 3, FLOOR2 + 1, D + 3, barkDark);

  g.box(A - 5, PLATE - 2, C - 5, B + 5, PLATE + 1, C + 1, barkDark);
  g.box(A - 5, PLATE - 2, D - 1, B + 5, PLATE + 1, D + 5, barkDark);
  g.box(A - 5, PLATE - 2, C - 5, A + 1, PLATE + 1, D + 5, barkDark);
  g.box(B - 1, PLATE - 2, C - 5, B + 5, PLATE + 1, D + 5, barkDark);

  // ArchitecturalRelief: stepped root-stone piers & vine-arch portals
  const fFront = wallFrame(g, 'front', D);
  const fRear = wallFrame(g, 'rear', C);
  const fLeft = wallFrame(g, 'left', A);
  const fRight = wallFrame(g, 'right', B);

  if (!isFar) {
    for (const u of [A + 6, S(44), S(84), B - 6]) {
      steppedPier(fFront, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: rootStone, trim: mossQuoin });
      steppedPier(fRear, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: rootStone, trim: mossQuoin });
    }
    for (const u of [C + 6, D - 6]) {
      steppedPier(fLeft, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: rootStone, trim: mossQuoin });
      steppedPier(fRight, { center: u, base: 1, spring: FLOOR2 - 3, half: 3, stone: rootStone, trim: mossQuoin });
    }
  }

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 58-STEP CEDAR STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 59, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 6);

  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..58 (top tread flush with FLOOR2 = 58)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 118 down to 61
    const treadCol = s % 2 === 0 ? cedarPlank : cedarAlt;
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 3, sy + 43), sz);
  }
  // Story 2 stairwell heartwood safety balustrade (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 2, FLOOR2 + 1, 64, STAIR_X + STAIR_W + 2, FLOOR2 + 13, STAIR_Z_START + 3, heartwood);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 5, STAIR_X + STAIR_W + 2, FLOOR2 + 13, STAIR_Z_START + 5, heartwood);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS: MAIN SOUTH (+Z) & SECONDARY EAST (+X)
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 16
  const doorStraight = 27;
  const doorArchR = doorHalf; // 16 -> 27 + 16 = 43
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 6, MID + dx, ah, D + 5);
  }
  g.box(MID - doorHalf - 3, 1, D - 2, MID - doorHalf - 1, doorStraight, D + 3, heartwood);
  g.box(MID + doorHalf + 1, 1, D - 2, MID + doorHalf + 3, doorStraight, D + 3, heartwood);
  archRing(fFront, {
    center: MID,
    spring: doorStraight,
    radius: doorArchR + 1,
    thickness: 3,
    depth: 3,
    stone: heartwood,
    joint: moonSilver,
  });

  const sideHalf = Math.floor(SIDE_DOOR_W / 2); // 14
  const sideStraight = 27;
  const sideArchR = sideHalf; // 14 -> 27 + 14 = 41
  for (let dz = -sideHalf; dz <= sideHalf; dz += 1) {
    const ah = sideStraight + Math.floor(Math.sqrt(Math.max(0, sideArchR * sideArchR - dz * dz)));
    g.clearBox(B - 6, 1, SIDE_DOOR_Z + dz, B + 5, ah, SIDE_DOOR_Z + dz);
  }
  g.box(B - 2, 1, SIDE_DOOR_Z - sideHalf - 3, B + 3, sideStraight, SIDE_DOOR_Z - sideHalf - 1, heartwood);
  g.box(B - 2, 1, SIDE_DOOR_Z + sideHalf + 1, B + 3, sideStraight, SIDE_DOOR_Z + sideHalf + 3, heartwood);
  archRing(fRight, {
    center: SIDE_DOOR_Z,
    spring: sideStraight,
    radius: sideArchR + 1,
    thickness: 3,
    depth: 3,
    stone: heartwood,
    joint: moonSilver,
  });

  // =========================================================================
  // 4. SOUTH VINE-ARCH VERANDA (+Z) & EAST PERGOLA WITH DRY STONE TROUGH (+X)
  // =========================================================================
  for (const vx of [A + 3, S(40), S(88), B - 3]) {
    g.box(vx - 2, 1, VERANDA_Z - 3, vx + 1, 54, VERANDA_Z, heartwood);
    g.box(vx - 2, 1, VERANDA_Z - 3, vx + 1, 6, VERANDA_Z, rootStone);
  }
  g.box(A, 53, VERANDA_Z - 3, B, 56, VERANDA_Z, heartwood);
  for (let dz = 0; dz <= 26; dz += 1) {
    const ry = 64 - Math.floor(dz * 0.38);
    const col = dz % 6 === 0 ? canopyLeaf : mossyRoof;
    g.box(A - 2, ry, D + 1 + dz, B + 2, ry + 1, D + 1 + dz, col);
  }
  if (!isFar) {
    for (let gx = A + 6; gx <= B - 6; gx += 18) {
      g.box(gx, 54, VERANDA_Z, gx + 6, 56, VERANDA_Z + 1, mossBright);
      g.box(gx + 2, 53, VERANDA_Z + 1, gx + 3, 54, VERANDA_Z + 1, orchidVine);
    }
  }
  for (const lx of [S(50), S(78)]) {
    g.box(lx, S(25), D + 3, lx + 2, S(28), D + 5, dewJadeGlow, 'emissive_lamp');
    g.box(lx - 1, S(29), D + 2, lx + 3, S(29) + 1, D + 6, moonSilver, 'metal');
  }

  // East (+X) L-wing vine-trellis pergola
  for (const pz of [S(42), S(78)]) {
    g.box(PERGOLA_X - 3, 1, pz - 2, PERGOLA_X, 54, pz + 2, heartwood);
    g.box(PERGOLA_X - 3, 1, pz - 2, PERGOLA_X, 6, pz + 2, rootStone);
    g.box(B + 1, 53, pz - 2, PERGOLA_X, 56, pz + 2, heartwood);
  }
  g.box(PERGOLA_X - 3, 53, S(41), PERGOLA_X, 56, S(79), heartwood);
  for (let gz = S(44); gz <= S(76); gz += 10) {
    g.box(B + 1, 56, gz, PERGOLA_X, 58, gz + 2, heartwood);
    if (!isFar && gz % 20 === 0) {
      g.box(B + 6, 58, gz, PERGOLA_X - 3, 59, gz + 2, mossBright);
    }
  }
  // Dry-masonry spring-fed tea-rinsing stone trough in North-East pergola corner
  g.box(B + 10, 1, S(44), B + 22, 11, S(52), rootStone);
  g.clearBox(B + 12, 5, S(45), B + 20, 13, S(51));
  g.box(B + 8, 13, S(47), B + 11, 14, S(49), moonSilver, 'metal');

  // =========================================================================
  // 5. WEST (-X = A) HOLLOW-FLUE CHARCOAL TEA HEARTH CHIMNEY
  // =========================================================================
  const chimZ = MID_Z;
  const chimTop = S(100); // 160
  g.box(A - 11, 0, chimZ - 10, A + 2, FLOOR2 + 6, chimZ + 10, rootStone);
  g.box(A - 10, FLOOR2 + 7, chimZ - 8, A, PLATE + 13, chimZ + 8, mossQuoin);
  g.box(A - 8, PLATE + 14, chimZ - 6, A - 1, chimTop, chimZ + 6, rootStone);
  // Multi-tiered corbelled chimney crown
  g.box(A - 9, chimTop - 3, chimZ - 7, A, chimTop - 1, chimZ + 7, mossQuoin);
  g.box(A - 10, chimTop, chimZ - 8, A, chimTop + 3, chimZ + 8, copperCap, 'metal');
  g.clearBox(A - 6, 10, chimZ - 3, A - 3, chimTop + 6, chimZ + 3);

  // =========================================================================
  // 6. MOON-SILVER BOTANICAL LATTICE WINDOWS ON ALL 4 FACADES (16 PANES)
  // =========================================================================
  for (const wx of [S(34), S(94)]) {
    carveElvenWindowZ(g, wx, S(10), D, 8, 25, heartwood, moonSilver, mossQuoin, 1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(S(17.5)), toLocalZ(D - 2)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }
  for (const wx of [S(34), MID, S(94)]) {
    carveElvenWindowZ(g, wx, FLOOR2 + 11, D, 8, 25, heartwood, moonSilver, mossQuoin, 1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 23), toLocalZ(D - 2)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  for (const wx of [S(44), S(88)]) {
    carveElvenWindowZ(g, wx, S(10), C, 8, 25, heartwood, moonSilver, mossQuoin, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(S(17.5)), toLocalZ(C + 2)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }
  for (const wx of [S(38), MID, S(90)]) {
    carveElvenWindowZ(g, wx, FLOOR2 + 11, C, 8, 25, heartwood, moonSilver, mossQuoin, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 23), toLocalZ(C + 2)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  for (const wz of [S(36), S(78)]) {
    carveElvenWindowX(g, wz, S(10), A, 6, 24, heartwood, moonSilver, mossQuoin, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(S(17)), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
    carveElvenWindowX(g, wz, FLOOR2 + 11, A, 6, 24, heartwood, moonSilver, mossQuoin, -1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + 22), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  for (const wz of [S(40), S(74)]) {
    carveElvenWindowX(g, wz, FLOOR2 + 11, B, 6, 24, heartwood, moonSilver, mossQuoin, 1, isFar);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(FLOOR2 + 22), toLocalZ(wz)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(21 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 7. CURVED MOSSY LEAF-TILE PITCHED ROOF & GABLE FINIALS
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 41
  const halfZ = Math.floor((D - C) / 2); // 56
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const halfSpan = Math.max(3, Math.round((halfZ + 8) * Math.pow(1 - t, 0.88)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 1;
    const col = isRidge ? moonSilver : (dy % 6 === 0 ? canopyLeaf : mossyRoof);
    g.box(A - 6, gy, MID_Z - halfSpan, B + 6, gy, MID_Z - halfSpan + 3, col);
    g.box(A - 6, gy, MID_Z + halfSpan - 3, B + 6, gy, MID_Z + halfSpan, col);
    if (isRidge) {
      g.box(A - 8, gy, MID_Z - halfSpan, B + 8, gy + 2, MID_Z + halfSpan, moonSilver, 'metal');
    }
    const gableHalf = Math.max(0, halfSpan - 4);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 3, gy, MID_Z + gableHalf, teaPlaster);
      g.box(B - 3, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, teaPlaster);
      g.box(A - 1, gy, MID_Z - gableHalf - 1, A, gy, MID_Z - gableHalf, heartwood);
      g.box(A - 1, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 1, heartwood);
      g.box(B, gy, MID_Z - gableHalf - 1, B + 1, gy, MID_Z - gableHalf, heartwood);
      g.box(B, gy, MID_Z + gableHalf, B + 1, gy, MID_Z + gableHalf + 1, heartwood);
    }
  }
  // Exposed heartwood eave rafters along North and South eaves
  if (!isFar) {
    for (let rx = A + 6; rx <= B - 6; rx += 14) {
      g.box(rx, PLATE - 2, C - 7, rx + 2, PLATE, C, heartwood);
      g.box(rx, PLATE - 2, D, rx + 2, PLATE, D + 7, heartwood);
    }
  }
  for (const fx of [A - 6, MID, B + 6]) {
    g.box(fx - 1, RIDGE_Y + 3, MID_Z - 1, fx + 1, RIDGE_Y + 9, MID_Z + 1, moonSilver, 'metal');
  }
  // Re-ensure West hollow chimney flue pierces roof cleanly
  g.box(A - 8, PLATE + 14, chimZ - 6, A - 1, chimTop, chimZ + 6, rootStone);
  g.box(A - 10, chimTop, chimZ - 8, A, chimTop + 3, chimZ + 8, copperCap, 'metal');
  g.clearBox(A - 6, 10, chimZ - 3, A - 3, chimTop + 6, chimZ + 3);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (`CHIME_KEY` & `SIGN_KEY`)
  // =========================================================================
  g.box(CHIME_X - 2, CHIME_Y + 5, CHIME_Z, CHIME_X + 2, CHIME_Y + 6, CHIME_Z, moonSilver, CHIME_KEY);
  g.box(CHIME_X - 3, CHIME_Y + 3, CHIME_Z, CHIME_X + 3, CHIME_Y + 4, CHIME_Z, moonSilver, CHIME_KEY);
  g.box(CHIME_X - 3, CHIME_Y - 2, CHIME_Z, CHIME_X - 3, CHIME_Y + 2, CHIME_Z, moonSilver, CHIME_KEY);
  g.box(CHIME_X, CHIME_Y - 3, CHIME_Z, CHIME_X, CHIME_Y + 2, CHIME_Z, dewJadeGlow, CHIME_KEY);
  g.box(CHIME_X + 3, CHIME_Y - 2, CHIME_Z, CHIME_X + 3, CHIME_Y + 2, CHIME_Z, moonSilver, CHIME_KEY);

  g.box(SIGN_X - 2, SIGN_Y + 5, VERANDA_Z - 5, SIGN_X + 2, SIGN_Y + 6, SIGN_Z + 3, heartwood);
  g.box(SIGN_X - 3, SIGN_Y, SIGN_Z, SIGN_X - 3, SIGN_Y + 5, SIGN_Z, moonSilver, SIGN_KEY);
  g.box(SIGN_X + 3, SIGN_Y, SIGN_Z, SIGN_X + 3, SIGN_Y + 5, SIGN_Z, moonSilver, SIGN_KEY);
  g.box(SIGN_X - 5, SIGN_Y - 6, SIGN_Z, SIGN_X + 5, SIGN_Y, SIGN_Z, heartwood, SIGN_KEY);
  g.box(SIGN_X - 3, SIGN_Y - 5, SIGN_Z, SIGN_X + 3, SIGN_Y - 2, SIGN_Z, canopyLeaf, SIGN_KEY);
  g.box(SIGN_X, SIGN_Y - 9, SIGN_Z, SIGN_X, SIGN_Y - 6, SIGN_Z, herbDried, SIGN_KEY);

  // =========================================================================
  // 9. PHYSICALLY BRACKETED SILK TEA BANNERS (ZERO CLIPPING / ZERO FLOATING)
  // =========================================================================
  // Keep front tea banners snapped to outer veranda corner beams so windows stay unobstructed.
  for (const bx of [A + 3, B - 3]) {
    g.box(bx - 4, 52, VERANDA_Z + 1, bx + 4, 54, VERANDA_Z + 2, heartwood);
    g.box(bx - 3, 52, VERANDA_Z + 2, bx + 3, 53, VERANDA_Z + 2, moonSilver, 'metal');
  }
  for (const bz of [S(48), S(72)]) {
    g.box(PERGOLA_X + 2, 53, bz - 6, PERGOLA_X + 2, 55, bz + 6, moonSilver, 'metal');
    g.box(PERGOLA_X - 1, 53, bz - 5, PERGOLA_X + 2, 55, bz - 5, heartwood);
    g.box(PERGOLA_X - 1, 53, bz + 5, PERGOLA_X + 2, 55, bz + 5, heartwood);
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 3), toLocalY(45), toLocalZ(VERANDA_Z + 2)]),
      size: Object.freeze([0.52, 1.15]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3d8c62,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 3), toLocalY(45), toLocalZ(VERANDA_Z + 2)]),
      size: Object.freeze([0.52, 1.15]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3d8c62,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PERGOLA_X + 2), toLocalY(45), toLocalZ(S(48))]),
      size: Object.freeze([0.52, 1.15]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x3d8c62,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PERGOLA_X + 2), toLocalY(45), toLocalZ(S(72))]),
      size: Object.freeze([0.52, 1.15]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x9b8248,
      pin: 'top',
      amplitude: 0.06,
      phase: 3.1,
    }),
  ]);

  // Semantic material retagging: eliminate blanket matte_voxel (ID 29)
  _retagMatteTeaHouse(g, (x, y, z, r, gr, b) => {
    if (y === 0) return 'stone';
    if (y >= PLATE && gr > r + 15) return 'tile';
    if (gr > r + 24 && b < gr - 10) return y <= 6 ? 'moss' : 'foliage';
    if (r > gr + 16 && r > b + 20) return 'timber';
    if (r > 185 && gr > 195 && b > 190) return 'plaster';
    if (b > gr + 16 && r > 170) return 'silk';
    if (Math.abs(r - gr) < 22 && Math.abs(gr - b) < 22 && r < 175) return 'ashlar';
    return 'timber';
  });

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === CHIME_KEY || buf.materialKey === SIGN_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.625]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.25,9.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.55,"hz":3.75,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c3_eb_bld_canopy_herb_tea_house_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_eb_bld_canopy_herb_tea_house_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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

function _retagMatteTeaHouse(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
