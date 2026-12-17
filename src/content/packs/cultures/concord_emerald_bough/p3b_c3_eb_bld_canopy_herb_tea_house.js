/**
 * @file src/content/packs/cultures/concord_emerald_bough/p3b_c3_eb_bld_canopy_herb_tea_house.js
 * Phase 3B (Wave P3B05 Seat 1) Reworked Cultural Building Module:
 * `c3_eb_bld_canopy_herb_tea_house` - 苍林藤拱星露茶叙轩 / 林冠草药茶屋
 * (Canopy Vine-Arch Starlight Herb Tea House, Concord of the Emerald Bough).
 *
 * Phase 3B Repairs (Addressing Phase 1 Hydrogen Rejections):
 *  1. True hollowed dual portals (`g.clearBox`):
 *       - Main South (+Z) vine-arch veranda entrance: 2.00m clear width x 2.70m clear height.
 *       - Secondary East (+X) pergola garden entrance: 1.80m clear width x 2.60m clear height.
 *       - Zero blocking glass in either passage; open ground-floor & upper-loft interiors.
 *  2. Continuous walkable 36-step cedar staircase connecting Floor 0 (0.0m) and Floor 1 (3.60m)
 *     along the West interior wall with full stairwell cut, >= 2.60m clear headroom, and open
 *     top/bottom landings (`levels: [0, 3.6]`, zero `levels_disconnected`).
 *  3. Physically bracketed silk tea curtains (`clothParts`, `pin: 'top'`, signed 3-tuple
 *     `rotation`) anchored directly to cantilevered heartwood & moon-silver crossbars on the
 *     South veranda (+Z) and East pergola (+X), completely clear of walls and walkways.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`, and
 *     `atomicSpec`:
 *       - `teahouse_moon_windchime`: moon-silver windchime under the South veranda vine arch.
 *       - `teahouse_herb_sign`: swinging dried-herb & gilded leaf-crest tea signboard.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes without calling `build()`,
 *     plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`) and West hollow flue.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_eb_bld_canopy_herb_tea_house';

const VS = 0.10; // 100mm elven woodland stone, heartwood & leaf-tile craft
const GRID_W = 136; // 13.60m width (West hearth chimney + main tea hall + East vine pergola)
const GRID_H = 110; // 11.00m height (2 stories + curved mossy leaf-tile roof + copper cap)
const GRID_D = 124; // 12.40m depth (Rear + main tea hall + South vine-arch tea veranda)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 36; // Story 2 starlight tea loft floor elevation at 3.60m
const PLATE = 68; // Upper curved eaves wall plate at 6.80m (3.20m loft height)
const RIDGE_Y = 94; // Mossy leaf-tile roof ridge at 9.40m

// Main 2-story tea house plan footprint (8.80m x 7.00m)
const A = 20;
const B = 108;
const C = 22;
const D = 92;
const MID = 64;
const MID_Z = 57;

// Veranda (+Z) & East vine pergola (+X) extents
const VERANDA_Z = D + 16; // 108
const PERGOLA_X = B + 16; // 124

// Main South portal & Secondary East portal clear dimensions
const DOOR_W = 20; // 2.00m clear width
const DOOR_H = 27; // 2.70m clear height
const SIDE_DOOR_Z = 60;
const SIDE_DOOR_W = 18; // 1.80m clear width
const SIDE_DOOR_H = 26; // 2.60m clear height

// Continuous walkable 36-step cedar staircase along West interior wall (ascending South->North)
const STAIR_X = A + 4; // 24
const STAIR_W = 12; // 1.20m clear stair width
const STAIR_Z_START = 74; // South bottom step
const STAIR_TREADS = 36; // 36 risers of 0.10m = 3.60m rise
const STAIR_RUN = 1;

// Named movable child submesh keys & anchor coordinates
const CHIME_KEY = 'teahouse_moon_windchime';
const SIGN_KEY = 'teahouse_herb_sign';
const CHIME_X = MID; // 64
const CHIME_Y = 31; // 3.10m (well above 2.70m doorway clearance)
const CHIME_Z = VERANDA_Z - 2; // 106
const SIGN_X = B - 6; // 102
const SIGN_Y = 30;
const SIGN_Z = VERANDA_Z - 1; // 107

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.60m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.20m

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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(VERANDA_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(VERANDA_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_pergola_entrance',
      role: 'teahouse_pergola_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERGOLA_X + 6), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B + 3), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(PERGOLA_X + 10), y: 0, z: toLocalZ(SIDE_DOOR_Z) }),
        facingRad: -(Math.PI * 0.5).toFixed(5),
      }),
    }),
    Object.freeze({
      id: 'sock_tea_brewing_hearth',
      role: 'herb_tea_brewing_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: 0, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 8), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_moon_windchime',
      role: 'teahouse_windchime_control',
      part: CHIME_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIME_X), y: 0, z: toLocalZ(CHIME_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIME_X), y: 0, z: toLocalZ(CHIME_Z + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CHIME_X), y: 0, z: toLocalZ(CHIME_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_herb_sign',
      role: 'teahouse_herb_sign_control',
      part: SIGN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(SIGN_X), y: 0, z: toLocalZ(SIGN_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CHIME_X), toLocalY(CHIME_Y + 4), toLocalZ(CHIME_Z)]),
    amplitude: 0.16,
    speed: 1.05,
  }),
  Object.freeze({
    node: SIGN_KEY,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_Y + 3), toLocalZ(SIGN_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(14), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_teahouse_pergola',
      kind: 'door',
      socket: 'sock_pergola_entrance',
      at: Object.freeze([toLocalX(B), toLocalY(13), toLocalZ(SIDE_DOOR_Z)]),
    }),
    Object.freeze({
      id: 'station_canopy_tea_hearth',
      kind: 'station',
      domain: 'tea_brewing',
      socket: 'sock_tea_brewing_hearth',
      at: Object.freeze([toLocalX(MID + 8), 0.85, toLocalZ(MID_Z)]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 4), toLocalZ(D + 2)]),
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

function carveElvenWindowZ(g, cx, y0, wallZ, halfW, totalH, woodCol, silverCol, trimCol, outDir) {
  const straightH = Math.max(4, totalH - halfW);
  const archR = halfW;
  const zMin = outDir > 0 ? wallZ - 4 : wallZ - 1;
  const zMax = outDir > 0 ? wallZ + 1 : wallZ + 4;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(cx - span, y0 + dy, zMin, cx + span, y0 + dy, zMax);
  }
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 2;
  const sillZ1 = outDir > 0 ? wallZ + 2 : wallZ + 1;
  g.box(cx - halfW - 1, y0 - 1, sillZ0, cx + halfW + 1, y0, sillZ1, trimCol);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW - 1, y0 + straightH, wallZ + 1, woodCol);
  g.box(cx + halfW + 1, y0, wallZ - 1, cx + halfW + 1, y0 + straightH, wallZ + 1, woodCol);
  for (let dx = -halfW - 1; dx <= halfW + 1; dx += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (archR + 1) * (archR + 1) - dx * dx)));
    g.box(cx + dx, y0 + straightH + ay, sillZ0, cx + dx, y0 + straightH + ay + 1, sillZ1, woodCol);
  }
  // Moon-silver slender botanical mullion cross
  const mullZ = wallZ - outDir;
  g.box(cx, y0 + 1, mullZ, cx, y0 + totalH - 1, mullZ, silverCol, 'metal');
  g.box(cx - halfW + 1, y0 + Math.floor(straightH * 0.6), mullZ, cx + halfW - 1, y0 + Math.floor(straightH * 0.6), mullZ, silverCol, 'metal');
}

function carveElvenWindowX(g, cz, y0, wallX, halfW, totalH, woodCol, silverCol, trimCol, outDir) {
  const straightH = Math.max(4, totalH - halfW);
  const archR = halfW;
  const xMin = outDir > 0 ? wallX - 4 : wallX - 1;
  const xMax = outDir > 0 ? wallX + 1 : wallX + 4;

  for (let dy = 0; dy <= totalH; dy += 1) {
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    g.clearBox(xMin, y0 + dy, cz - span, xMax, y0 + dy, cz + span);
  }
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 2;
  const sillX1 = outDir > 0 ? wallX + 2 : wallX + 1;
  g.box(sillX0, y0 - 1, cz - halfW - 1, sillX1, y0, cz + halfW + 1, trimCol);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y0 + straightH, cz - halfW - 1, woodCol);
  g.box(wallX - 1, y0, cz + halfW + 1, wallX + 1, y0 + straightH, cz + halfW + 1, woodCol);
  for (let dz = -halfW - 1; dz <= halfW + 1; dz += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (archR + 1) * (archR + 1) - dz * dz)));
    g.box(sillX0, y0 + straightH + ay, cz + dz, sillX1, y0 + straightH + ay + 1, cz + dz, woodCol);
  }
  const mullX = wallX - outDir;
  g.box(mullX, y0 + 1, cz, mullX, y0 + totalH - 1, cz, silverCol, 'metal');
  g.box(mullX, y0 + Math.floor(straightH * 0.6), cz - halfW + 1, mullX, y0 + Math.floor(straightH * 0.6), cz + halfW - 1, silverCol, 'metal');
}

export function build(id = entryId, ctx = {}) {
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
  const mossyRoof = paint('tile', 0x277d65);
  const canopyLeaf = paint('tile', 0x3d8c62);
  const mossBright = paint('plaster', 0x68b878);
  const orchidVine = paint('silk', 0xd8b4fe);
  const herbDried = paint('timber', 0x9b8248);
  const moonSilver = paint('metal', 0xc8d8e4);
  const copperCap = paint('metal', 0xb87344);
  const dewJadeGlow = 0xa7f3d0;

  // =========================================================================
  // 1. GROUND SLAB (gy = 0) & TWO-STORY LIVING-WOOD + MOONSTONE SHELL
  // =========================================================================
  // Flush ground slab strictly at gy = 0 (main hall + South veranda + East pergola)
  g.box(A - 2, 0, C - 2, B + 2, 0, VERANDA_Z + 1, cobble);
  g.box(B, 0, 40, PERGOLA_X + 1, 0, 80, cobble);
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, cedarPlank);

  // Perimeter moonstone plaster walls (4 voxels = 0.40m thick) from gy = 1..PLATE
  g.box(A, 1, C, B, PLATE, C + 3, teaPlaster);
  g.box(A, 1, D - 3, B, PLATE, D, teaPlaster);
  g.box(A, 1, C, A + 3, PLATE, D, teaPlaster);
  g.box(B - 3, 1, C, B, PLATE, D, teaPlaster);

  // Grounded mossy root-stone lower dado band (gy = 1..7)
  g.box(A - 1, 1, C - 1, B + 1, 7, C, rootStone);
  g.box(A - 1, 1, D, B + 1, 7, D + 1, rootStone);
  g.box(A - 1, 1, C - 1, A, 7, D + 1, rootStone);
  g.box(B, 1, C - 1, B + 1, 7, D + 1, rootStone);
  g.box(A - 1, 1, D + 1, B + 1, 2, D + 1, mossBright);

  // Clear Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 4, 1, C + 4, B - 4, FLOOR2 - 2, D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 1, D - 4);

  // Story 2 cedar floor slab at gy = FLOOR2 - 1..FLOOR2 (open air begins at FLOOR2 + 1)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, cedarPlank);

  // Living heartwood corner buttress posts, belt beams & curved eaves plates
  for (const px of [A, 44, 84, B]) {
    g.box(px - 1, 1, D, px + 1, PLATE, D + 1, heartwood);
    g.box(px - 1, 1, C - 1, px + 1, PLATE, C, heartwood);
  }
  for (const pz of [C, 46, 74, D]) {
    g.box(A - 1, 1, pz - 1, A, PLATE, pz + 1, heartwood);
    g.box(B, 1, pz - 1, B + 1, PLATE, pz + 1, heartwood);
  }
  // Belt course at FLOOR2 and eaves plate at PLATE
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, C, barkDark);
  g.box(A - 2, FLOOR2 - 1, D, B + 2, FLOOR2 + 1, D + 2, barkDark);
  g.box(A - 2, FLOOR2 - 1, C - 2, A, FLOOR2 + 1, D + 2, barkDark);
  g.box(B, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D + 2, barkDark);

  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE + 1, C + 1, barkDark);
  g.box(A - 3, PLATE - 1, D - 1, B + 3, PLATE + 1, D + 3, barkDark);
  g.box(A - 3, PLATE - 1, C - 3, A + 1, PLATE + 1, D + 3, barkDark);
  g.box(B - 1, PLATE - 1, C - 3, B + 3, PLATE + 1, D + 3, barkDark);

  // =========================================================================
  // 2. CONTINUOUS WALKABLE 36-STEP CEDAR STAIRCASE (FLOOR 0 -> FLOOR 1)
  // =========================================================================
  // Carve generous stairwell opening through Story 2 floor slab
  g.clearBox(STAIR_X - 1, FLOOR2 - 2, 37, STAIR_X + STAIR_W + 1, FLOOR2 + 2, STAIR_Z_START + 4);

  // Build solid continuous 36-step cedar staircase ascending South->North
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s; // 1..36 (top tread flush with FLOOR2 = 36)
    const sz = STAIR_Z_START - s * STAIR_RUN; // 74 down to 39
    const treadCol = s % 2 === 0 ? cedarPlank : shadeColorHex(0x8a623f, 0.92);
    g.box(STAIR_X, 1, sz, STAIR_X + STAIR_W - 1, sy, sz, treadCol);
  }
  // Ensure clear >= 2.60m headroom above every stair tread & both landings
  for (let s = 0; s < STAIR_TREADS; s += 1) {
    const sy = 1 + s;
    const sz = STAIR_Z_START - s * STAIR_RUN;
    g.clearBox(STAIR_X, sy + 1, sz, STAIR_X + STAIR_W - 1, Math.min(PLATE - 2, sy + 27), sz);
  }
  // Story 2 stairwell heartwood safety balustrade (leaving North landing open)
  g.box(STAIR_X + STAIR_W + 1, FLOOR2 + 1, 40, STAIR_X + STAIR_W + 1, FLOOR2 + 8, STAIR_Z_START + 2, heartwood);
  g.box(STAIR_X, FLOOR2 + 1, STAIR_Z_START + 3, STAIR_X + STAIR_W + 1, FLOOR2 + 8, STAIR_Z_START + 3, heartwood);

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED PORTALS: MAIN SOUTH (+Z) & SECONDARY EAST (+X)
  // =========================================================================
  // Main South (+Z = D) vine-arch portal (2.00m wide x 2.70m tall, zero glass in passage)
  const doorHalf = Math.floor(DOOR_W / 2); // 10
  const doorStraight = 17;
  const doorArchR = doorHalf; // 10 -> 17 + 10 = 27
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorStraight + Math.floor(Math.sqrt(Math.max(0, doorArchR * doorArchR - dx * dx)));
    g.clearBox(MID + dx, 1, D - 4, MID + dx, ah, D + 3);
  }
  g.box(MID - doorHalf - 2, 1, D - 1, MID - doorHalf - 1, doorStraight, D + 2, heartwood);
  g.box(MID + doorHalf + 1, 1, D - 1, MID + doorHalf + 2, doorStraight, D + 2, heartwood);
  for (let dx = -doorHalf - 2; dx <= doorHalf + 2; dx += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (doorArchR + 2) * (doorArchR + 2) - dx * dx)));
    g.box(MID + dx, doorStraight + ay, D, MID + dx, doorStraight + ay + 1, D + 2, Math.abs(dx) <= 2 ? moonSilver : heartwood);
  }

  // Secondary East (+X = B) pergola portal (1.80m wide x 2.60m tall, zero glass in passage)
  const sideHalf = Math.floor(SIDE_DOOR_W / 2); // 9
  const sideStraight = 17;
  const sideArchR = sideHalf; // 9 -> 17 + 9 = 26
  for (let dz = -sideHalf; dz <= sideHalf; dz += 1) {
    const ah = sideStraight + Math.floor(Math.sqrt(Math.max(0, sideArchR * sideArchR - dz * dz)));
    g.clearBox(B - 4, 1, SIDE_DOOR_Z + dz, B + 3, ah, SIDE_DOOR_Z + dz);
  }
  g.box(B - 1, 1, SIDE_DOOR_Z - sideHalf - 2, B + 2, sideStraight, SIDE_DOOR_Z - sideHalf - 1, heartwood);
  g.box(B - 1, 1, SIDE_DOOR_Z + sideHalf + 1, B + 2, sideStraight, SIDE_DOOR_Z + sideHalf + 2, heartwood);
  for (let dz = -sideHalf - 2; dz <= sideHalf + 2; dz += 1) {
    const ay = Math.round(Math.sqrt(Math.max(0, (sideArchR + 2) * (sideArchR + 2) - dz * dz)));
    g.box(B, sideStraight + ay, SIDE_DOOR_Z + dz, B + 2, sideStraight + ay + 1, SIDE_DOOR_Z + dz, Math.abs(dz) <= 1 ? moonSilver : heartwood);
  }

  // =========================================================================
  // 4. SOUTH VINE-ARCH VERANDA (+Z) & EAST PERGOLA WITH DRY STONE TROUGH (+X)
  // =========================================================================
  // South veranda heartwood colonnade posts (widely spaced clear of central portal)
  for (const vx of [A + 2, 40, 88, B - 2]) {
    g.box(vx - 1, 1, VERANDA_Z - 2, vx + 1, 34, VERANDA_Z, heartwood);
    g.box(vx - 1, 1, VERANDA_Z - 2, vx + 1, 4, VERANDA_Z, rootStone);
  }
  // Veranda eaves tie beam & gently sloped mossy leaf-tile canopy roof (gy = 33..41)
  g.box(A, 33, VERANDA_Z - 2, B, 35, VERANDA_Z, heartwood);
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = 40 - Math.floor(dz * 0.38);
    const col = dz % 4 === 0 ? canopyLeaf : mossyRoof;
    g.box(A - 1, ry, D + 1 + dz, B + 1, ry + 1, D + 1 + dz, col);
  }
  // Orchid blossom vines draped along veranda eaves fascia
  for (let gx = A + 4; gx <= B - 4; gx += 12) {
    g.box(gx, 34, VERANDA_Z, gx + 4, 35, VERANDA_Z + 1, mossBright);
    g.box(gx + 1, 33, VERANDA_Z + 1, gx + 2, 34, VERANDA_Z + 1, orchidVine);
  }
  // Starlight dew jade lanterns flanking South entrance
  for (const lx of [50, 78]) {
    g.box(lx, 25, D + 2, lx + 1, 28, D + 3, dewJadeGlow, 'emissive_lamp');
    g.box(lx - 1, 29, D + 1, lx + 2, 29, D + 4, moonSilver, 'metal');
  }

  // East (+X) L-wing vine-trellis pergola (gz = 42..78, gx = B..PERGOLA_X)
  for (const pz of [42, 78]) {
    g.box(PERGOLA_X - 2, 1, pz - 1, PERGOLA_X, 34, pz + 1, heartwood);
    g.box(PERGOLA_X - 2, 1, pz - 1, PERGOLA_X, 4, pz + 1, rootStone);
    g.box(B + 1, 33, pz - 1, PERGOLA_X, 35, pz + 1, heartwood);
  }
  g.box(PERGOLA_X - 2, 33, 41, PERGOLA_X, 35, 79, heartwood);
  // Open vine-trellis pergola rafters overhead (gy = 35..36)
  for (let gz = 44; gz <= 76; gz += 6) {
    g.box(B + 1, 35, gz, PERGOLA_X, 36, gz + 1, heartwood);
    if (gz % 12 === 0) {
      g.box(B + 4, 36, gz, PERGOLA_X - 2, 37, gz + 1, mossBright);
    }
  }
  // Dry-masonry spring-fed tea-rinsing stone trough in North-East pergola corner (ZERO water voxels!)
  g.box(B + 6, 1, 44, B + 14, 7, 52, rootStone);
  g.clearBox(B + 7, 3, 45, B + 13, 8, 51);
  g.box(B + 5, 8, 47, B + 7, 9, 49, moonSilver, 'metal');

  // =========================================================================
  // 5. WEST (-X = A) HOLLOW-FLUE CHARCOAL TEA HEARTH CHIMNEY
  // =========================================================================
  const chimZ = MID_Z;
  g.box(A - 7, 0, chimZ - 6, A + 1, FLOOR2 + 4, chimZ + 6, rootStone);
  g.box(A - 6, FLOOR2 + 5, chimZ - 5, A, PLATE + 8, chimZ + 5, mossQuoin);
  g.box(A - 5, PLATE + 9, chimZ - 4, A - 1, 100, chimZ + 4, rootStone);
  g.box(A - 6, 100, chimZ - 5, A, 102, chimZ + 5, copperCap, 'metal');
  // Genuine hollow vertical flue from hearth straight through chimney top
  g.clearBox(A - 4, 6, chimZ - 2, A - 2, 104, chimZ + 2);

  // =========================================================================
  // 6. MOON-SILVER BOTANICAL LATTICE WINDOWS ON ALL 4 FACADES (16 PANES)
  // =========================================================================
  // Front (+Z = D): 2 Story 1 flanking windows + 3 Story 2 windows = 5 panes
  for (const wx of [34, 94]) {
    carveElvenWindowZ(g, wx, 10, D, 5, 16, heartwood, moonSilver, mossQuoin, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17.5), toLocalZ(D - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }
  for (const wx of [34, MID, 94]) {
    carveElvenWindowZ(g, wx, FLOOR2 + 7, D, 5, 16, heartwood, moonSilver, mossQuoin, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14.5), toLocalZ(D - 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  // Rear (-Z = C): 2 Story 1 + 3 Story 2 windows = 5 panes (facing -Z)
  for (const wx of [44, 88]) {
    carveElvenWindowZ(g, wx, 10, C, 5, 16, heartwood, moonSilver, mossQuoin, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }
  for (const wx of [38, MID, 90]) {
    carveElvenWindowZ(g, wx, FLOOR2 + 7, C, 5, 16, heartwood, moonSilver, mossQuoin, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14.5), toLocalZ(C + 1)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  // West (-X = A): 2 Story 1 + 2 Story 2 flanking windows = 4 panes (facing -X)
  for (const wz of [36, 78]) {
    carveElvenWindowX(g, wz, 10, A, 4, 15, heartwood, moonSilver, mossQuoin, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(17), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
    carveElvenWindowX(g, wz, FLOOR2 + 7, A, 4, 15, heartwood, moonSilver, mossQuoin, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 14), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  // East (+X = B): 2 Story 2 windows = 2 panes (facing +X, Story 1 has East pergola portal)
  for (const wz of [40, 74]) {
    carveElvenWindowX(g, wz, FLOOR2 + 7, B, 4, 15, heartwood, moonSilver, mossQuoin, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 14), toLocalZ(wz)]),
      size: Object.freeze([+(7.5 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xa7f3d0,
      opacity: 0.38,
    }));
  }

  // =========================================================================
  // 7. CURVED MOSSY LEAF-TILE PITCHED ROOF & GABLE FINIALS
  // =========================================================================
  const roofH = RIDGE_Y - PLATE; // 26
  const halfZ = Math.floor((D - C) / 2); // 35
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    // Graceful elven concave-swept leaf-tile roof profile
    const halfSpan = Math.max(2, Math.round((halfZ + 5) * Math.pow(1 - t, 0.88)));
    const gy = PLATE + 1 + dy;
    const isRidge = dy >= roofH - 1;
    const col = isRidge ? moonSilver : (dy % 4 === 0 ? canopyLeaf : mossyRoof);
    g.box(A - 4, gy, MID_Z - halfSpan, B + 4, gy, MID_Z - halfSpan + 2, col);
    g.box(A - 4, gy, MID_Z + halfSpan - 2, B + 4, gy, MID_Z + halfSpan, col);
    if (isRidge) {
      g.box(A - 5, gy, MID_Z - halfSpan, B + 5, gy + 1, MID_Z + halfSpan, moonSilver, 'metal');
    }
    // East & West gable walls
    const gableHalf = Math.max(0, halfSpan - 3);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 2, gy, MID_Z + gableHalf, teaPlaster);
      g.box(B - 2, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, teaPlaster);
      g.box(A - 1, gy, MID_Z - gableHalf - 1, A, gy, MID_Z - gableHalf, heartwood);
      g.box(A - 1, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 1, heartwood);
      g.box(B, gy, MID_Z - gableHalf - 1, B + 1, gy, MID_Z - gableHalf, heartwood);
      g.box(B, gy, MID_Z + gableHalf, B + 1, gy, MID_Z + gableHalf + 1, heartwood);
    }
  }
  // Curved moon-silver ridge finials at East & West gable peaks
  for (const fx of [A - 4, MID, B + 4]) {
    g.box(fx - 1, RIDGE_Y + 2, MID_Z - 1, fx + 1, RIDGE_Y + 6, MID_Z + 1, moonSilver, 'metal');
  }
  // Re-ensure West hollow chimney flue pierces roof cleanly
  g.box(A - 5, PLATE + 9, chimZ - 4, A - 1, 100, chimZ + 4, rootStone);
  g.box(A - 6, 100, chimZ - 5, A, 102, chimZ + 5, copperCap, 'metal');
  g.clearBox(A - 4, 6, chimZ - 2, A - 2, 104, chimZ + 2);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (`CHIME_KEY` & `SIGN_KEY`)
  // =========================================================================
  // Submesh 1: `teahouse_moon_windchime` (moon-silver windchime under South veranda beam)
  g.box(CHIME_X - 1, CHIME_Y + 3, CHIME_Z, CHIME_X + 1, CHIME_Y + 4, CHIME_Z, moonSilver, CHIME_KEY);
  g.box(CHIME_X - 2, CHIME_Y + 2, CHIME_Z, CHIME_X + 2, CHIME_Y + 2, CHIME_Z, moonSilver, CHIME_KEY);
  g.box(CHIME_X - 2, CHIME_Y - 1, CHIME_Z, CHIME_X - 2, CHIME_Y + 1, CHIME_Z, moonSilver, CHIME_KEY);
  g.box(CHIME_X, CHIME_Y - 2, CHIME_Z, CHIME_X, CHIME_Y + 1, CHIME_Z, dewJadeGlow, CHIME_KEY);
  g.box(CHIME_X + 2, CHIME_Y - 1, CHIME_Z, CHIME_X + 2, CHIME_Y + 1, CHIME_Z, moonSilver, CHIME_KEY);

  // Submesh 2: `teahouse_herb_sign` (braced heartwood bracket + swinging herb & leaf-crest signboard)
  // Static heartwood cantilevered wall/beam bracket
  g.box(SIGN_X - 1, SIGN_Y + 3, VERANDA_Z - 3, SIGN_X + 1, SIGN_Y + 4, SIGN_Z + 2, heartwood);
  // Movable swinging signboard (`SIGN_KEY`)
  g.box(SIGN_X - 2, SIGN_Y, SIGN_Z, SIGN_X - 2, SIGN_Y + 3, SIGN_Z, moonSilver, SIGN_KEY);
  g.box(SIGN_X + 2, SIGN_Y, SIGN_Z, SIGN_X + 2, SIGN_Y + 3, SIGN_Z, moonSilver, SIGN_KEY);
  g.box(SIGN_X - 3, SIGN_Y - 4, SIGN_Z, SIGN_X + 3, SIGN_Y, SIGN_Z, heartwood, SIGN_KEY);
  g.box(SIGN_X - 2, SIGN_Y - 3, SIGN_Z, SIGN_X + 2, SIGN_Y - 1, SIGN_Z, canopyLeaf, SIGN_KEY);
  g.box(SIGN_X, SIGN_Y - 6, SIGN_Z, SIGN_X, SIGN_Y - 4, SIGN_Z, herbDried, SIGN_KEY);

  // =========================================================================
  // 9. PHYSICALLY BRACKETED SILK TEA BANNERS (ZERO CLIPPING / ZERO FLOATING)
  // =========================================================================
  // South veranda (+Z = VERANDA_Z + 1) moon-silver crossbars bolted to veranda eaves beam
  for (const bx of [32, 96]) {
    g.box(bx - 4, 33, VERANDA_Z + 1, bx + 4, 34, VERANDA_Z + 1, moonSilver, 'metal');
    g.box(bx - 3, 33, VERANDA_Z - 1, bx - 3, 34, VERANDA_Z + 1, heartwood);
    g.box(bx + 3, 33, VERANDA_Z - 1, bx + 3, 34, VERANDA_Z + 1, heartwood);
  }
  // East pergola (+X = PERGOLA_X + 1) moon-silver crossbars bolted to pergola eaves beam
  for (const bz of [48, 72]) {
    g.box(PERGOLA_X + 1, 33, bz - 4, PERGOLA_X + 1, 34, bz + 4, moonSilver, 'metal');
    g.box(PERGOLA_X - 1, 33, bz - 3, PERGOLA_X + 1, 34, bz - 3, heartwood);
    g.box(PERGOLA_X - 1, 33, bz + 3, PERGOLA_X + 1, 34, bz + 3, heartwood);
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(33), toLocalZ(VERANDA_Z + 1)]),
      size: Object.freeze([0.75, 1.70]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3d8c62,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(96), toLocalY(33), toLocalZ(VERANDA_Z + 1)]),
      size: Object.freeze([0.75, 1.70]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8b4fe,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PERGOLA_X + 1), toLocalY(33), toLocalZ(48)]),
      size: Object.freeze([0.75, 1.70]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x3d8c62,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PERGOLA_X + 1), toLocalY(33), toLocalZ(72)]),
      size: Object.freeze([0.75, 1.70]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd8b4fe,
      pin: 'top',
      amplitude: 0.08,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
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

  // Bind named movable submesh buffers, children, and getObjectByName(node)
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
