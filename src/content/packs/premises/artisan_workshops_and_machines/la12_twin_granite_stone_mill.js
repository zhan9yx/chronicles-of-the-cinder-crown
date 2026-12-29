/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/la12_twin_granite_stone_mill.js
 * Session 4 LA12 Batch A Seat 6 Dedicated Mastercraft Architecture Module:
 * `c11_mch_twin_granite_stone_mill` (Twin-Millstone Water-Race Granite Millhouse / 双盘花岗磨坊)
 *
 * Artisan granite-and-timber watermill featuring a deep grounded granite plinth, heavy ashlar
 * lower walls with stepped granite buttresses, a jettied half-timbered upper granary under a
 * steep slate gable roof, a large exterior spoked oak overshot waterwheel above a clean dry
 * carved stone millrace flume (zero baked water voxels), a projecting front gable grain-hoist
 * boom and pulley loft over a timber unloading canopy and stone loading platform, recessed
 * multi-pane timber casement windows, mill banners and dust curtains, and a walkable two-story
 * interior (twin grooved granite millstones with overhead drive gearing on 1F, solid 18-tread
 * oak staircase to the 2F grain hopper loft).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_mch_twin_granite_stone_mill';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const PLAN_A = 48; // West wall (x = 8..47 reserved for dry stone millrace flume & oak waterwheel)
const PLAN_B = 188; // East wall (140 voxels = 8.75m wide main millhouse)
const PLAN_C = 24; // North rear wall
const PLAN_D = 148; // South front wall (124 voxels = 7.75m deep main millhouse)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 118
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 86

const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 69
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.8125m

const DOOR_HALF = 16; // 32 voxels = 2.0m clear front portal width
const DOOR_H = 44; // 44 voxels = 2.75m clear front portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '双盘花岗磨坊',
  nameEn: 'Twin-Millstone Water-Race Granite Millhouse',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([196, 178, 168]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'twin_granite_millstone_hall_1f',
    'millrace_crown_gear_alcove_1f',
    'grain_hopper_hoist_loft_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null, stepY = 26, stepX = 36) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / stepY);
    const blk = Math.floor((x + (bandY & 1) * (stepX >> 1)) / stepX) + Math.floor(z / stepX);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

function createPalette(lodLevel = 0) {
  const coarse = lodLevel >= 1;
  return {
    // Granite foundation, dry millrace flume & lower ashlar walls
    graniteDark: coarse ? 0x565a60 : qPaint('ashlar', 0x565a60, 16),
    graniteMid: coarse ? 0x737880 : qPaint('ashlar', 0x737880, 16),
    graniteLight: coarse ? 0x8f949b : qPaint('ashlar', 0x8f949b, 16),
    graniteTrim: coarse ? 0xa4a9b0 : qPaint('ashlar', 0xa4a9b0, 8),
    flagPaving: coarse ? 0x6e7175 : qPaint('ashlar', 0x6e7175, 16),
    flumeBed: coarse ? 0x45494f : qPaint('ashlar', 0x45494f, 8),

    // Upper half-timbered lime plaster & mill timbers
    limePlaster: coarse ? 0xe5dcc9 : qPaint('plaster', 0xe5dcc9, 16),
    plasterShade: coarse ? 0xcfc4ae : qPaint('plaster', 0xcfc4ae, 8),
    oakDark: coarse ? 0x49311e : qPaint('timber', 0x49311e, 8),
    oakBeam: coarse ? 0x634329 : qPaint('timber', 0x634329, 8),
    oakHoney: coarse ? 0x875f3b : qPaint('timber', 0x875f3b, 8),
    oakLight: coarse ? 0xa87c52 : qPaint('timber', 0xa87c52, 8),
    beechPale: coarse ? 0xc8a472 : qPaint('timber', 0xc8a472, 8),

    // Slate gable roof, shutters & ridge crest
    slateBlue: coarse ? 0x4a5968 : qPaint('tile', 0x4a5968, 16),
    slateDark: coarse ? 0x394552 : qPaint('tile', 0x394552, 16),
    shutterBlue: coarse ? 0x4c6275 : qPaint('timber', 0x4c6275, 8),
    terracottaRidge: coarse ? 0x9c563a : qPaint('tile', 0x9c563a, 8),

    // Ironwork, brass gearing, wheat & flour accents
    castIron: coarse ? 0x34383d : qPaint('metal', 0x34383d, 8),
    steelShaft: coarse ? 0x6e7680 : paint('metal', 0x6e7680),
    brassGear: coarse ? 0xc29842 : paint('metal', 0xc29842),
    brassBright: coarse ? 0xdcb45c : paint('metal', 0xdcb45c),
    hempRope: coarse ? 0xb69c6d : paint('silk', 0xb69c6d),
    wheatGrain: coarse ? 0xd4a948 : paint('thatch', 0xd4a948),
    flourCream: coarse ? 0xf1ece0 : paint('plaster', 0xf1ece0),
    lampWarm: 0xffe2a2,
  };
}

function buildMillWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint, withShutters = true) {
  const _stampRaw = wallFrame(g, face, wallPos);
  const stamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _stampRaw(u0, v0, d0, u1, v1, d1, color, key);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 4;

  // Clear window embrasure cleanly through exterior wall
  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  // Deep stone sill & timber lintel hood
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.graniteTrim, 'ashlar');
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.graniteDark, 'ashlar');
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.graniteDark, 'ashlar');
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark, 'timber');
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.slateDark, 'tile');

  // Heavy oak jamb frames
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.oakDark, 'timber');
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.oakDark, 'timber');

  // Multi-pane wooden casement mullions recessed inside embrasure
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.oakBeam, 'timber');
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.oakBeam, 'timber');

  // Flanking louvered timber shutters
  if (withShutters) {
    stamp(centerU - halfW - 5, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterBlue, 'timber');
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + 5, yTop - 1, 2, P.shutterBlue, 'timber');
    stamp(centerU - halfW - 5, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 2, P.castIron, MAT_METAL);
    stamp(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + 5, yBot + 4, 2, P.castIron, MAT_METAL);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.castIron, MAT_METAL);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lampWarm, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.castIron, MAT_METAL);
}

function buildMillstoneUnit(g, mx, mz, yFloor, P) {
  // Heavy octagonal oak mill-tun base
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 17) {
        g.box(mx + dx, yFloor + 1, mz + dz, mx + dx, yFloor + 8, mz + dz, P.oakBeam, 'timber');
      }
    }
  }
  // Bedstone & runner granite millstone disks (slotted radial grinding grooves on top)
  for (let dx = -10; dx <= 10; dx += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const r2 = dx * dx + dz * dz;
      if (r2 <= 100) {
        g.box(mx + dx, yFloor + 9, mz + dz, mx + dx, yFloor + 13, mz + dz, P.graniteLight, 'ashlar');
        if (r2 <= 81) {
          const isGroove = dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz);
          g.box(mx + dx, yFloor + 14, mz + dz, mx + dx, yFloor + 18, mz + dz, isGroove ? P.graniteDark : P.graniteMid, 'ashlar');
        }
      }
    }
  }
  // Vertical iron drive spindle rising to overhead gearing
  g.box(mx - 1, yFloor + 18, mz - 1, mx + 1, yFloor + 36, mz + 1, P.steelShaft, MAT_METAL);
  // Wooden hopper frame & pyramidal grain hopper filled with golden wheat
  g.box(mx - 11, yFloor + 9, mz - 1, mx - 10, yFloor + 28, mz + 1, P.oakDark, 'timber');
  g.box(mx + 10, yFloor + 9, mz - 1, mx + 11, yFloor + 28, mz + 1, P.oakDark, 'timber');
  g.box(mx - 11, yFloor + 27, mz - 2, mx + 11, yFloor + 28, mz + 2, P.oakDark, 'timber');
  for (let h = 0; h < 6; h += 1) {
    const r = 3 + h;
    g.box(mx - r, yFloor + 22 + h, mz - r, mx + r, yFloor + 22 + h, mz + r, P.beechPale, 'timber');
  }
  g.box(mx - 6, yFloor + 28, mz - 6, mx + 6, yFloor + 29, mz + 6, P.wheatGrain, 'thatch');
  // Flour discharge chute & wooden flour bin
  g.box(mx - 15, yFloor + 9, mz - 2, mx - 11, yFloor + 11, mz + 2, P.oakHoney, 'timber');
  g.box(mx - 20, yFloor + 1, mz - 4, mx - 14, yFloor + 8, mz + 4, P.oakBeam, 'timber');
  g.box(mx - 19, yFloor + 8, mz - 3, mx - 15, yFloor + 9, mz + 3, P.flourCream, 'plaster');
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'twin_mill_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'stone_mill_work',
      kind: 'station',
      domain: 'milling',
      socket: 'twin_mill_station',
      at: Object.freeze([0, 0, 3.75]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6876,10.1875,10.0626],"options":["plan_primary","plan_alt"]},{"id":"mill_loft_stair","kind":"stair","at":[-2.75,0,0],"yaw":0,"sizeM":[1.5,3.75,4.5],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_granite","trim_weathered"]},{"id":"mill_loft_stair_alt","kind":"stair","at":[2.75,0,0],"yaw":0,"sizeM":[1.5,3.75,4.5],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"twin_granite_millstone_hall_1f","floorId":0,"kind":"hall","x":-1.25,"z":0,"hx":3,"hz":3.25,"floorY":0,"ceiling":3.5},{"roomId":"millrace_crown_gear_alcove_1f","floorId":0,"kind":"gallery","x":3.25,"z":0,"hx":1.5,"hz":3,"floorY":0,"ceiling":3.5},{"roomId":"grain_hopper_hoist_loft_2f","floorId":1,"kind":"gallery","x":-1.25,"z":0,"hx":3,"hz":3.25,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"mill_gear_door","kind":"doorway","from":"twin_granite_millstone_hall_1f","to":"millrace_crown_gear_alcove_1f","points":[[1.5,0,0],[2,0,0]]},{"id":"mill_loft_stair","kind":"stair","from":"twin_granite_millstone_hall_1f","to":"grain_hopper_hoist_loft_2f"}],"targets":[{"id":"millstone_hall_focus","kind":"room","at":[-1.25,0,0]},{"id":"gear_alcove_focus","kind":"room","at":[3.25,0,0]},{"id":"hopper_loft_focus","kind":"room","at":[-1.25,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"twin_granite_millstone_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"twin_granite_millstone_hall_1f","floorId":0,"kind":"hall","x":1.25,"z":0,"hx":3,"hz":3.25,"floorY":0,"ceiling":3.5},{"roomId":"millrace_crown_gear_alcove_1f","floorId":0,"kind":"gallery","x":-3.25,"z":0,"hx":1.5,"hz":3,"floorY":0,"ceiling":3.5},{"roomId":"grain_hopper_hoist_loft_2f","floorId":1,"kind":"gallery","x":1.25,"z":0,"hx":3,"hz":3.25,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"mill_gear_door_alt","kind":"doorway","from":"twin_granite_millstone_hall_1f","to":"millrace_crown_gear_alcove_1f","points":[[-1.5,0,0],[-2,0,0]]},{"id":"mill_loft_stair_alt","kind":"stair","from":"twin_granite_millstone_hall_1f","to":"grain_hopper_hoist_loft_2f"}],"targets":[{"id":"millstone_hall_focus","kind":"room","at":[1.25,0,0]},{"id":"gear_alcove_focus","kind":"room","at":[-3.25,0,0]},{"id":"hopper_loft_focus","kind":"room","at":[1.25,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"twin_granite_millstone_hall_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.5,1.75]]},{"id":"trim_granite","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.5,1.75]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(212, 184, 186, VS);

  const a = PLAN_A; // 48
  const b = PLAN_B; // 188
  const c = PLAN_C; // 24
  const d = PLAN_D; // 148
  const mid = PLAN_MID; // 118
  const zMid = Z_MID; // 86

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED GRANITE PLINTH & STONE LOADING PLATFORM (minY = -1.0m)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.graniteDark, 'ashlar');
  g.box(a - 2, 7, c - 2, b + 2, GRADE - 2, d + 2, P.graniteMid, 'ashlar');
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, P.graniteTrim, 'ashlar');

  // Front stone unloading platform & steps under the south canopy (z = d..d+24)
  const platX0 = a + 8; // 56
  const platX1 = b - 8; // 180
  const platZ1 = d + 22; // 170
  g.box(platX0, 0, d, platX1, GRADE - 1, platZ1, P.graniteDark, 'ashlar');
  g.box(platX0 + 1, GRADE - 1, d, platX1 - 1, GRADE, platZ1 - 1, P.flagPaving, 'ashlar');
  // Central stone entry steps descending south (z = platZ1+1..platZ1+7)
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = platZ1 + 5 - s * 2;
    g.box(mid - 22, 0, sz, mid + 22, sy, sz + 1, P.graniteTrim, 'ashlar');
  }

  // Interior 1F flagstone floor
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, P.flagPaving, 'ashlar');

  // =========================================================================
  // 2. WEST FLANK: DRY CARVED STONE MILLRACE FLUME & OVERSHOT OAK WATERWHEEL
  //    (STRICTLY ZERO BAKED WATER VOXELS - CLEAN CARVED DRY STONE TROUGH ONLY)
  // =========================================================================
  const flumeX0 = 10;
  const flumeX1 = a - 1; // 47
  const flumeZ0 = c + 4; // 28
  const flumeZ1 = d - 4; // 144

  // Solid grounded stone millrace foundation & dry recessed channel bed
  g.box(flumeX0, 0, flumeZ0, flumeX1, GRADE, flumeZ1, P.graniteDark, 'ashlar');
  // Carve clean dry U-shaped trough channel down the center of the millrace (x = 16..40)
  g.clearBox(16, GRADE - 7, flumeZ0 + 2, 40, GRADE + 1, flumeZ1 - 2);
  // Dry trough floor & stone curb coping
  g.box(16, GRADE - 8, flumeZ0 + 2, 40, GRADE - 7, flumeZ1 - 2, P.flumeBed, 'stone');
  g.box(flumeX0, GRADE + 1, flumeZ0, 15, GRADE + 3, flumeZ1, P.graniteTrim, 'ashlar');
  g.box(41, GRADE + 1, flumeZ0, flumeX1, GRADE + 3, flumeZ1, P.graniteTrim, 'ashlar');

  // Elevated dry stone overshot headrace aqueduct piers & stone channel (north-west, z = 28..74)
  for (const pz of [30, 56]) {
    g.box(12, GRADE, pz, 18, GRADE + 48, pz + 7, P.graniteMid, 'ashlar');
    g.box(34, GRADE, pz, 40, GRADE + 48, pz + 7, P.graniteMid, 'ashlar');
  }
  g.box(11, GRADE + 46, 28, 42, GRADE + 54, 74, P.graniteLight, 'ashlar');
  // Carve clean dry upper stone aqueduct channel (zero water voxels!)
  g.clearBox(16, GRADE + 50, 30, 37, GRADE + 55, 75);
  g.box(16, GRADE + 49, 30, 37, GRADE + 50, 74, P.flumeBed, 'stone');
  // Iron sluice gate frame at the aqueduct mouth
  g.box(15, GRADE + 50, 70, 17, GRADE + 62, 72, P.castIron, MAT_METAL);
  g.box(36, GRADE + 50, 70, 38, GRADE + 62, 72, P.castIron, MAT_METAL);
  g.box(15, GRADE + 60, 70, 38, GRADE + 62, 72, P.oakDark, 'timber');

  // Giant Exterior Spoked Oak Overshot Waterwheel (center y = GRADE + 26 = 42, z = 94, radius = 26)
  const wheelY = GRADE + 26; // 42
  const wheelZ = 94;
  const wheelR = 26;
  const wheelX0 = 18;
  const wheelX1 = 36;
  // Twin circular oak wheel rims & iron rim hoops
  for (let dy = -wheelR; dy <= wheelR; dy += 1) {
    for (let dz = -wheelR; dz <= wheelR; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 >= 21 * 21 && r2 <= wheelR * wheelR) {
        const isOuterBand = r2 >= 24 * 24;
        const col = isOuterBand ? P.castIron : P.oakDark;
        const mat = isOuterBand ? MAT_METAL : 'timber';
        g.box(wheelX0, wheelY + dy, wheelZ + dz, wheelX0 + 2, wheelY + dy, wheelZ + dz, col, mat);
        g.box(wheelX1 - 2, wheelY + dy, wheelZ + dz, wheelX1, wheelY + dy, wheelZ + dz, col, mat);
      }
    }
  }
  // 12 radial oak waterwheel paddles/buckets spanning between twin rims + 8 heavy spokes
  const bucketCount = lodLevel >= 1 ? 8 : 12;
  for (let k = 0; k < bucketCount; k += 1) {
    const ang = (k / bucketCount) * Math.PI * 2;
    const py = wheelY + Math.round(Math.sin(ang) * 23);
    const pz = wheelZ + Math.round(Math.cos(ang) * 23);
    g.box(wheelX0 + 2, py - 1, pz - 1, wheelX1 - 2, py + 1, pz + 1, P.oakHoney, 'timber');
    // Heavy radial spokes every other bucket
    if (k % 2 === 0 || lodLevel === 0) {
      for (let t = 4; t <= 21; t += 2) {
        const sy = wheelY + Math.round(Math.sin(ang) * t);
        const sz = wheelZ + Math.round(Math.cos(ang) * t);
        g.box(wheelX0 + 1, sy - 1, sz - 1, wheelX0 + 2, sy + 1, sz + 1, P.oakBeam, 'timber');
        g.box(wheelX1 - 2, sy - 1, sz - 1, wheelX1 - 1, sy + 1, sz + 1, P.oakBeam, 'timber');
      }
    }
  }
  // Forged-iron wheel hub, outer granite axle bearing pier & drive shaft piercing west wall into 1F
  g.box(12, GRADE, wheelZ - 5, 16, wheelY + 5, wheelZ + 5, P.graniteMid, 'ashlar');
  g.box(13, wheelY - 4, wheelZ - 4, 17, wheelY + 4, wheelZ + 4, P.castIron, MAT_METAL);
  g.box(14, wheelY - 2, wheelZ - 2, a + 10, wheelY + 2, wheelZ + 2, P.steelShaft, MAT_METAL);

  // =========================================================================
  // 3. MAIN MILLHOUSE SHELL: GRANITE 1F + JETTIED HALF-TIMBERED 2F GRANARY
  // =========================================================================
  const wallT = 4;
  // 1F Heavy Granite Ashlar Walls (y = GRADE..FLOOR2_Y)
  g.box(a, GRADE, d - wallT + 1, b, FLOOR2_Y, d, P.graniteLight, 'ashlar');
  g.box(a, GRADE, c, b, FLOOR2_Y, c + wallT - 1, P.graniteLight, 'ashlar');
  g.box(a, GRADE, c, a + wallT - 1, FLOOR2_Y, d, P.graniteLight, 'ashlar');
  g.box(b - wallT + 1, GRADE, c, b, FLOOR2_Y, d, P.graniteLight, 'ashlar');

  // Heavy Oak Jetty Belt Beam & Corbel Brackets at 2F Floor Line (y = FLOOR2_Y - 2..FLOOR2_Y + 2)
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.oakDark, 'timber');
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 8; x <= b - 8; x += 16) {
    g.box(x - 1, FLOOR2_Y - 6, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.oakBeam, 'timber');
    g.box(x - 1, FLOOR2_Y - 6, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.oakBeam, 'timber');
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    g.box(b + 1, FLOOR2_Y - 6, z - 1, b + 3, FLOOR2_Y - 1, z + 1, P.oakBeam, 'timber');
    g.box(a - 3, FLOOR2_Y - 6, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.oakBeam, 'timber');
  }

  // 2F Jettied Lime-Plaster Granary Walls (y = FLOOR2_Y + 1..PLATE)
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.limePlaster, 'plaster');
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.limePlaster, 'plaster');
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.limePlaster, 'plaster');
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.limePlaster, 'plaster');

  // Upper Wall-Plate Timber Beam & Cornice
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.oakDark, 'timber');
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 4. FOUR-FACADE STEPPED GRANITE BUTTRESSES & HALF-TIMBERED FRAMING
  // =========================================================================
  const _fFrontRaw = wallFrame(g, 'front', d);
  const fFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _fFrontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _fRearRaw = wallFrame(g, 'rear', c);
  const fRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _fRearRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _fLeftRaw = wallFrame(g, 'left', a);
  const fLeft = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _fLeftRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _fRightRaw = wallFrame(g, 'right', b);
  const fRight = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _fRightRaw(u0, v0, d0, u1, v1, d1, color, key);

  // Corner & intermediate stepped granite buttresses on 1F + projecting oak half-timber posts on 2F
  for (const bx of [a + 2, a + 44, b - 44, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.graniteMid, trim: P.graniteDark });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.graniteMid, trim: P.graniteDark });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark, 'timber');
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark, 'timber');
  }
  for (const bz of [c + 2, c + 38, d - 38, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.graniteMid, trim: P.graniteDark });
    steppedPier(fRight, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.graniteMid, trim: P.graniteDark });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark, 'timber');
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark, 'timber');
  }
  // Horizontal mid-rail & diagonal timber bracing on 2F half-timbered bays
  const yRail2F = FLOOR2_Y + 22;
  fFront(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark, 'timber');
  fRear(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark, 'timber');
  fLeft(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark, 'timber');
  fRight(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark, 'timber');

  // Diagonal timber braces on East, West, Front & Rear upper corners
  for (let k = 0; k < 14; k += 2) {
    fFront(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fFront(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fRear(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fRear(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fLeft(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fLeft(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fRight(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
    fRight(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakBeam, 'timber');
  }

  // =========================================================================
  // 5. FRONT GRAND ARCHED ENTRY, UNLOADING CANOPY & GABLE HOIST PULLEY LOFT
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.65);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.graniteTrim, 'ashlar');
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.graniteTrim, 'ashlar');
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.graniteTrim,
    joint: P.graniteDark,
    key: P.brassGear,
  });
  // Folded-back heavy plank mill doors
  g.box(mid - DOOR_HALF, GRADE + 1, d - 11, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.oakDark, 'timber');
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 11, mid + DOOR_HALF, doorSpring - 2, d - 3, P.oakDark, 'timber');

  // Front Timber Unloading Canopy (卸粮雨棚) over Stone Loading Platform (z = d+1..platZ1)
  const canY = FLOOR2_Y - 4; // 65
  for (const px of [platX0 + 4, mid - 24, mid + 24, platX1 - 4]) {
    g.box(px - 2, GRADE + 1, platZ1 - 4, px + 2, GRADE + 6, platZ1, P.graniteMid, 'ashlar');
    g.box(px - 1, GRADE + 7, platZ1 - 3, px + 1, canY - 2, platZ1 - 1, P.oakDark, 'timber');
    // Knee braces supporting canopy tie beam
    g.box(px - 4, canY - 7, platZ1 - 3, px + 4, canY - 4, platZ1 - 1, P.oakBeam, 'timber');
  }
  g.box(platX0 + 2, canY - 3, platZ1 - 4, platX1 - 2, canY, platZ1, P.oakDark, 'timber');
  // Sloped slate rain-canopy roof (leaving central hoist drop-zone cleanly framed)
  for (let dz = 0; dz <= 22; dz += 2) {
    const ry = canY + 8 - Math.floor(dz * 0.36);
    g.box(platX0, ry - 1, d + 1 + dz, mid - 14, ry + 1, d + 2 + dz, P.slateBlue, 'tile');
    g.box(mid + 14, ry - 1, d + 1 + dz, platX1, ry + 1, d + 2 + dz, P.slateBlue, 'tile');
  }
  // Dust curtain & mill crest banner hanging from front canopy beam
  clothRaw.push(
    { gx: mid - 40, gy: canY - 12, gz: platZ1 - 0.5, size: [0.68, 1.1], tint: 0xd8c9a8 },
    { gx: mid + 40, gy: canY - 12, gz: platZ1 - 0.5, size: [0.68, 1.1], tint: 0xd8c9a8 },
    { gx: mid - 24, gy: FLOOR2_Y + 14, gz: d + 3.5, size: [0.55, 1.25], tint: 0x8a3a2b },
    { gx: mid + 24, gy: FLOOR2_Y + 14, gz: d + 3.5, size: [0.55, 1.25], tint: 0x8a3a2b }
  );
  buildWallLantern(g, mid - 22, GRADE + 38, d + 1, 0, 1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, d + 1, 0, 1, P);

  // =========================================================================
  // 6. STEEP SLATE GABLE ROOF & PROJECTING SOUTH GRAIN-HOIST GABLE LOFT
  // =========================================================================
  const roofRise = 44; // ridge at PLATE + 44 = 158
  const halfDepth = Math.floor((d - c) / 2); // 62
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const zOff = Math.round(((roofRise - dy) / roofRise) * (halfDepth + 6));
    const y = PLATE + dy;
    // East & West gable end plaster walls inside roof slope
    if (zOff >= 2) {
      const z0Wall = Math.max(c, zMid - zOff + 4);
      const z1Wall = Math.min(d, zMid + zOff - 4);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y + 1, z1Wall, P.limePlaster, 'plaster');
        g.box(b - 3, y, z0Wall, b, y + 1, z1Wall, P.limePlaster, 'plaster');
      }
    }
    // South & North sloped slate roof shells (2-voxel thick with generous eaves overhang)
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    g.box(a - 6, y, zSouth - 3, b + 6, y + 2, zSouth + 2, P.slateBlue, 'tile');
    g.box(a - 6, y, zNorth - 2, b + 6, y + 2, zNorth + 3, P.slateBlue, 'tile');
  }
  // Oak ridge beam & terracotta crest tiles along roof peak
  g.box(a - 8, PLATE + roofRise + 1, zMid - 2, b + 8, PLATE + roofRise + 4, zMid + 2, P.terracottaRidge, 'tile');
  g.box(a - 6, PLATE + roofRise - 2, zMid - 1, b + 6, PLATE + roofRise, zMid + 1, P.oakDark, 'timber');

  // Projecting South Gable Grain-Hoist Dormer Loft (x = mid-18..mid+18, z = d-12..d+8)
  const dormX0 = mid - 18;
  const dormX1 = mid + 18;
  const dormZ1 = d + 6;
  const dormY0 = FLOOR2_Y + 4; // 73
  const dormY1 = PLATE + 24; // 138
  g.box(dormX0, dormY0, d - 8, dormX1, dormY1, dormZ1, P.limePlaster, 'plaster');
  g.clearBox(dormX0 + 4, dormY0 + 2, d - 6, dormX1 - 4, dormY1 - 6, dormZ1 - 3);
  // Heavy timber gable framing around hoist dormer
  g.box(dormX0 - 1, dormY0, dormZ1 - 1, dormX0 + 2, dormY1, dormZ1 + 1, P.oakDark, 'timber');
  g.box(dormX1 - 2, dormY0, dormZ1 - 1, dormX1 + 1, dormY1, dormZ1 + 1, P.oakDark, 'timber');
  g.box(dormX0 - 1, dormY1 - 2, dormZ1 - 1, dormX1 + 1, dormY1, dormZ1 + 1, P.oakDark, 'timber');
  // Pitched dormer gable roof over hoist loft
  for (let py = 0; py <= 16; py += 2) {
    const hs = Math.round(((16 - py) / 16) * 22);
    g.box(mid - hs, dormY1 + py, d - 12, mid + hs, dormY1 + py + 1, dormZ1 + 4, P.limePlaster, 'plaster');
    g.box(mid - hs - 2, dormY1 + py, d - 14, mid - hs + 2, dormY1 + py + 2, dormZ1 + 6, P.slateBlue, 'tile');
    g.box(mid + hs - 2, dormY1 + py, d - 14, mid + hs + 2, dormY1 + py + 2, dormZ1 + 6, P.slateBlue, 'tile');
  }
  g.box(mid - 2, dormY1 + 16, d - 14, mid + 2, dormY1 + 18, dormZ1 + 6, P.terracottaRidge, 'tile');

  // Double 2F grain-loading timber doors (recessed with iron strap hinges)
  g.box(mid - 10, FLOOR2_Y + 8, dormZ1 - 1, mid + 10, FLOOR2_Y + 34, dormZ1 + 1, P.oakHoney, 'timber');
  g.box(mid - 1, FLOOR2_Y + 8, dormZ1, mid + 1, FLOOR2_Y + 34, dormZ1 + 1, P.oakDark, 'timber');
  for (const hy of [FLOOR2_Y + 14, FLOOR2_Y + 28]) {
    g.box(mid - 10, hy, dormZ1 + 1, mid - 3, hy + 1, dormZ1 + 2, P.castIron, MAT_METAL);
    g.box(mid + 3, hy, dormZ1 + 1, mid + 10, hy + 1, dormZ1 + 2, P.castIron, MAT_METAL);
  }
  // Projecting oak hoist boom arm, forged-iron pulley wheel & hanging hemp hoist rope
  const boomY = dormY1 + 6;
  g.box(mid - 2, boomY, dormZ1 - 4, mid + 2, boomY + 3, dormZ1 + 20, P.oakDark, 'timber');
  g.box(mid - 1, boomY - 6, dormZ1 + 1, mid + 1, boomY, dormZ1 + 8, P.oakBeam, 'timber');
  // Forged-iron pulley sheave & hemp rope drop
  g.box(mid - 1, boomY - 6, dormZ1 + 15, mid + 1, boomY - 1, dormZ1 + 19, P.brassGear, MAT_METAL);
  g.box(mid, boomY - 36, dormZ1 + 17, mid, boomY - 6, dormZ1 + 17, P.hempRope, 'fabric');
  g.box(mid - 2, boomY - 39, dormZ1 + 15, mid + 2, boomY - 36, dormZ1 + 19, P.castIron, MAT_METAL);

  // =========================================================================
  // 7. FOUR-FACADE RECESSED MULTI-PANE WINDOWS & GABLE CLERESTORIES
  // =========================================================================
  // Front flanking windows (1F & 2F)
  for (const fx of [a + 22, b - 22]) {
    buildMillWindow(g, 'front', d, fx, GRADE + 16, 7, 26, P, panes, 0xd8ecf5, true);
    buildMillWindow(g, 'front', d, fx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfaa, true);
  }
  // Rear facade windows (1F & 2F, 3 balanced bays)
  for (const rx of [a + 24, mid, b - 24]) {
    buildMillWindow(g, 'rear', c, rx, GRADE + 16, 7, 26, P, panes, 0xd8ecf5, true);
    buildMillWindow(g, 'rear', c, rx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfaa, true);
  }
  buildWallLantern(g, mid - 20, GRADE + 38, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 20, GRADE + 38, c - 1, 0, -1, P);

  // East facade windows (1F & 2F) + gable loft arched skylight window + banner
  for (const ez of [c + 22, zMid, d - 22]) {
    buildMillWindow(g, 'right', b, ez, GRADE + 16, 7, 26, P, panes, 0xd8ecf5, true);
    buildMillWindow(g, 'right', b, ez, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfaa, true);
  }
  buildMillWindow(g, 'right', b, zMid, PLATE + 8, 8, 20, P, panes, 0xf4e3b0, false);
  buildWallLantern(g, b + 1, GRADE + 38, zMid - 18, 1, 0, P);
  buildWallLantern(g, b + 1, GRADE + 38, zMid + 18, 1, 0, P);
  g.box(b + 1, FLOOR2_Y + 4, zMid - 4, b + 4, FLOOR2_Y + 5, zMid + 4, P.castIron, MAT_METAL);
  clothRaw.push({
    gx: b + 3.5,
    gy: FLOOR2_Y - 10,
    gz: zMid,
    rot: [0, Math.PI * 0.5, 0],
    size: [0.58, 1.3],
    tint: 0x8a3a2b,
  });

  // West facade windows (2F above the waterwheel + gable loft clerestory + 1F north/south bays)
  buildMillWindow(g, 'left', a, d - 20, GRADE + 16, 6, 24, P, panes, 0xd8ecf5, false);
  for (const wz of [c + 22, zMid, d - 22]) {
    buildMillWindow(g, 'left', a, wz, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfaa, true);
  }
  buildMillWindow(g, 'left', a, zMid, PLATE + 8, 8, 20, P, panes, 0xf4e3b0, false);

  // =========================================================================
  // 8. WALKABLE TWO-STORY INTERIOR: TWIN GRANITE MILLSTONES & 18-TREAD STAIR
  // =========================================================================
  // 2F heavy oak plank deck & timber floor joists
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.oakHoney, 'timber');
  for (let x = a + 16; x <= b - 16; x += 20) {
    g.box(x - 1, FLOOR2_Y - 5, c + 4, x + 1, FLOOR2_Y - 3, d - 4, P.oakDark, 'timber');
  }

  // Interior West-Wall Brass Crown Gear & Overhead Drive-Shaft Beam powering the Twin Millstones
  const gearX = a + 8; // 56
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 >= 16 && r2 <= 64) {
        g.box(gearX - 1, wheelY + dy, wheelZ + dz, gearX + 1, wheelY + dy, wheelZ + dz, P.brassGear, MAT_METAL);
      }
    }
  }
  // Overhead drive transfer beam (well above head clearance at y = GRADE + 35 = 51 -> 2.1875m+)
  const driveY = GRADE + 35; // 51
  g.box(gearX - 1, wheelY, wheelZ - 1, gearX + 1, driveY + 2, wheelZ + 1, P.oakDark, 'timber');
  g.box(gearX, driveY, c + 24, b - 24, driveY + 2, c + 26, P.oakDark, 'timber');
  g.box(gearX, driveY, c + 24, gearX + 2, driveY + 2, wheelZ + 1, P.oakDark, 'timber');

  // Twin Grooved Granite Millstones placed cleanly along the north-east quadrant (wide central walkway kept clear!)
  buildMillstoneUnit(g, a + 62, c + 25, GRADE, P); // West-north millstone (x = 110, z = 49)
  buildMillstoneUnit(g, a + 110, c + 25, GRADE, P); // East-north millstone (x = 158, z = 49)

  // Solid 18-tread walkable oak staircase along the east wall (x = b - 22..b - 7, ascending North)
  const stairX0 = b - 4 - STAIR_WIDTH; // 168
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 183
  const stairStartZ = d - 12; // 136
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 64
  g.clearBox(stairX0 - 1, FLOOR2_Y - 5, stairEndZ - 2, stairX1 + 1, FLOOR2_Y + 2, stairStartZ + 2);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    g.box(stairX0, GRADE, tz - STAIR_RUN + 1, stairX1, ty, tz, P.oakBeam, 'timber');
    g.box(stairX0, ty, tz - STAIR_RUN + 1, stairX1, ty, tz, P.oakLight, 'timber');
  }
  // 2F stairwell protective oak balustrade
  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ, P.oakDark, 'timber');
  g.clearBox(stairX0 - 2, FLOOR2_Y + 3, stairEndZ + 4, stairX0 - 1, FLOOR2_Y + 11, stairStartZ - 4);
  for (let bz = stairEndZ + 8; bz <= stairStartZ - 8; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz + 1, P.oakBeam, 'timber');
  }

  // =========================================================================
  // 9. INSPECT GRID, COORDINATE NORMALIZATION & FINISH
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let maxX = -1;
    let minY = g.dimY;
    let maxY = -1;
    let minZ = g.dimZ;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * STAIR_RUN * 0.5) * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_oak_mill_stair',
    x: stairX0,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    run: STAIR_RUN,
    rise: STAIR_RISE,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'twin_granite_millstone_hall_1f',
        kind: 'artisan_granite_stone_mill_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'grain_hopper_hoist_loft_2f',
        kind: 'artisan_granite_stone_mill_loft',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xe8d8a4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.065,
        phase: cp.phase ?? +(idx * 0.68).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    waterwheelPivot: Object.freeze({
      position: Object.freeze([lx((wheelX0 + wheelX1) * 0.5), ly(wheelY), lz(wheelZ)]),
      axis: Object.freeze([1, 0, 0]),
      radiusMeters: +(wheelR * VS).toFixed(4),
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: a + 28, z: zMid, tag: 'flour_sacking_bench', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: zMid, tag: 'grain_bin_hoist_landing', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
