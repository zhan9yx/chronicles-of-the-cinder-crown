/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la20_stream_waterwheel.js
 * Skill 15 Mastercraft standalone building module for LA20 Roads, Bridges, and Waystations:
 * `c10_rdw_stream_timber_waterwheel` (溪流大水车 / Stream-Driven Timber Waterwheel Mill).
 *
 * Stone-and-timber stream waterwheel millhouse grounded at y = 0:
 * - Large spoked overshot timber paddle waterwheel (4.25m diameter) mounted on a forged-iron
 *   drive axle spanning between the mossy east stone millrace wall and an outer masonry bearing
 *   pier standing inside the recessed dry-stone millrace channel.
 * - Elevated X-braced timber flume trestle carrying an open-top wooden headrace chute and
 *   sluice gate from the north stone intake pier directly over the waterwheel crown.
 * - Strictly hollow dry-stone cobbled millrace channel with mossy embankment walls recorded in
 *   `spec.waterBasin` and `interiorMeta.waterCavities` (zero baked flat water planes).
 * - Two-level stone-and-half-timbered millhouse with walkable grinding floor (millstone drum,
 *   hopper, wooden gear train), timber stairs, granary hoist loft, flour-sack loading porch,
 *   hoist jib boom with swaying mill banners (`clothParts`), shuttered windows (`glassPanes`),
 *   pitched timber shingle roof with deep eaves brackets, and a hollow hearth chimney flue.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_stream_timber_waterwheel';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 212; // 13.25m
const DIM_Y = 148; // 9.25m
const DIM_Z = 144; // 9.0m

export const facadePlan = Object.freeze({
  a: 24,
  b: 140,
  c: 22,
  d: 112,
  grade: 10,
  plate: 96,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 58; // 3.625m (slab y = 56..58, clear 1F height y = 11..55 = 2.8125m)
const PLATE_Y = facadePlan.plate; // 96 -> 6.0m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const MILLRACE_CHANNEL_BASIN = Object.freeze({
  id: 'east_dry_stone_millrace_channel',
  kind: 'dry_stone_millrace_channel',
  bedYMeters: r4(3 * VOXEL_SIZE),
  rimYMeters: r4(15 * VOXEL_SIZE),
  surfaceYMeters: r4(11 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 144, x1: 198, y0: 3, y1: 14, z0: 8, z1: 135 }),
  rimBoundsVoxels: Object.freeze({ x0: 140, x1: 205, y0: 0, y1: 18, z0: 4, z1: 139 }),
  flowAxis: 'z',
  wheelPitBoundsVoxels: Object.freeze({ x0: 145, x1: 168, y0: 2, y1: 16, z0: 38, z1: 106 }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'mill_grinding_floor',
      name: '一楼石磨齿轮工坊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 134, y0: 11, y1: 55, z0: 28, z1: 106 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'granary_hoist_loft',
      name: '二楼谷仓吊运阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 134, y0: 59, y1: 95, z0: 28, z1: 106 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_loading_porch',
      name: '南侧卸粮装袋廊台',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 48, x1: 104, y0: 11, y1: 52, z0: 113, z1: 132 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'mill_interior_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 34, x1: 52, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 42, z1: 94 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_mill_entry_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 89, y0: 11, y1: 50, z0: 106, z1: 116 }),
    }),
    Object.freeze({
      id: 'south_loft_hoist_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(29 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 65, x1: 86, y0: 59, y1: 87, z0: 106, z1: 116 }),
    }),
  ]),
  waterCavities: Object.freeze([
    MILLRACE_CHANNEL_BASIN,
    Object.freeze({
      id: 'elevated_flume_trough_channel',
      kind: 'timber_headrace_flume',
      bedYMeters: r4(84 * VOXEL_SIZE),
      rimYMeters: r4(90 * VOXEL_SIZE),
      surfaceYMeters: r4(88.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 152, x1: 160, y0: 84, y1: 90, z0: 10, z1: 72 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_mill_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 32, x1: 48, y0: 11, y1: 32, z0: 22, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 37, x1: 42, y0: 16, y1: 144, z0: 22, z1: 27 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '溪流大水车',
  nameZh: '溪流大水车',
  nameEn: 'Stream-Driven Timber Waterwheel Mill',
  lore: '苔石水渠贴墙而过，架空木引水槽将溪水导入巨型辐条大水车，铁轴穿墙驱动石磨齿轮，前廊堆满麻布面袋与谷仓吊臂。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 12.625,
  footprintD: 8.625,
  wallHeightM: 9.0,
  roofStyle: 'pitched_timber_shingle_gable',
  massingTopology: 'waterwheel_millhouse_and_flume',
  signatureFeature: 'spoked_timber_waterwheel_flume_trestle',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: MILLRACE_CHANNEL_BASIN,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter keeps rich architectural tonal variation while enabling greedy meshing
function coarsePaint(kind, base, step = 4, matKey = kind) {
  const fn = paint(kind, base);
  const out = (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
  out._matKey = matKey;
  return out;
}

function addMillLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, bronze, 'forged_metal');
}

// Shuttered mill window bay with recessed warm glazing, timber mullions, stone sill, and louvered shutters
function addMillWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Warm recessed interior glazing at d = -3
  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.windowGlow, 'emissive_glass');

  // Timber mullions
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -2, u, v1, -1, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -2, u1, v, -1, P.timberDarkFlat);
  }

  // Jamb casings, projecting stone sill + corbels, timber drip lintel
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.stoneQuoin);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.stoneQuoin);
  stamp(u0 - 4, vBase - 2, -1, u1 + 4, vBase - 1, 4, P.stoneCap);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.stoneQuoin);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.stoneQuoin);
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 4, P.timberDarkFlat);
  stamp(u0 - 3, v1 + 3, 0, u1 + 3, v1 + 3, 3, P.shingleWeather);

  // Louvered wooden mill shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterForest);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterForest);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterForest);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterForest);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterForest);
    }
    stamp(
      dir < 0 ? su1 - 2 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 2,
      vBase + 4,
      3,
      P.iron,
      'forged_metal'
    );
    stamp(
      dir < 0 ? su1 - 2 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 2,
      v1 - 3,
      3,
      P.iron,
      'forged_metal'
    );
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -1.8,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

// Stamp half-timbered upper story framing with vertical posts and diagonal knee-braces
function addHalfTimberBay(stamp, u0, u1, vBot, vTop, P) {
  stamp(u0 - 1, vBot, 1, u0 + 1, vTop, 3, P.timberDarkFlat);
  stamp(u1 - 1, vBot, 1, u1 + 1, vTop, 3, P.timberDarkFlat);
  const vMid = Math.round((vBot + vTop) * 0.5);
  stamp(u0, vMid - 1, 1, u1, vMid, 2, P.timberMidFlat);
  // Diagonal St. Andrew braces in lower half
  const spanU = u1 - u0;
  const spanV = vMid - vBot;
  const steps = Math.max(spanU, spanV);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ua = Math.round(u0 + t * spanU);
    const ub = Math.round(u1 - t * spanU);
    const v = Math.round(vBot + t * spanV);
    stamp(ua, v, 1, ua + 1, v + 1, 2, P.timberDarkFlat);
    stamp(ub - 1, v, 1, ub, v + 1, 2, P.timberDarkFlat);
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneQuoin);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    riverbedDark: coarsePaint('ashlar', 0x484945, 4, 'stone'),
    riverCobble: coarsePaint('ashlar', 0x67665e, 4, 'stone'),
    mossStone: coarsePaint('ashlar', 0x526947, 4, 'foliage'),
    mossAccent: 0x435e39,
    plinthDark: coarsePaint('ashlar', 0x555655, 4, 'stone'),
    wallStone: coarsePaint('ashlar', 0x7b7a73, 4, 'ashlar'),
    stoneQuoin: 0x979489,
    stoneCap: 0xadaba0,
    mortarJoint: 0x5d5c56,
    plasterWarm: coarsePaint('plaster', 0xe5dac2, 6, 'plaster'),
    plasterTrim: 0xd1c4a8,
    timberDark: coarsePaint('timber', 0x4b3421, 4, 'timber'),
    timberDarkFlat: 0x4b3421,
    timberMid: coarsePaint('timber', 0x6d4c30, 4, 'timber'),
    timberMidFlat: 0x6d4c30,
    timberLight: coarsePaint('timber', 0x916841, 4, 'timber'),
    timberLightFlat: 0x916841,
    wheelWetOak: coarsePaint('timber', 0x3e2d1f, 4, 'timber'),
    wheelPaddle: coarsePaint('timber', 0x5c422a, 4, 'timber'),
    flumeTimber: coarsePaint('timber', 0x61442b, 4, 'timber'),
    floorPlank: coarsePaint('timber', 0x8b6440, 4, 'timber'),
    shinglePrimary: coarsePaint('tile', 0x544032, 4, 'tile'),
    shingleAlt: coarsePaint('tile', 0x6b5240, 4, 'tile'),
    shingleWeather: 0x403126,
    shutterForest: 0x2d5b49,
    shutterDark: 0x1e3f32,
    sackLinen: 0xdccaa4,
    sackRope: 0x8c6d45,
    bannerOchre: 0xc98b2e,
    bannerGreen: 0x2f5e46,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    hearthGlow: 0xff702c,
    iron: 0x363c44,
    bronze: 0xc29342,
    millstoneGrey: 0x8c8d88,
  };

  const hexMat = new Map([
    [P.mossAccent, 'foliage'],
    [P.stoneQuoin, 'ashlar'], [P.stoneCap, 'ashlar'], [P.mortarJoint, 'stone'], [P.millstoneGrey, 'stone'],
    [P.plasterTrim, 'plaster'],
    [P.timberDarkFlat, 'timber'], [P.timberMidFlat, 'timber'], [P.timberLightFlat, 'timber'],
    [P.shutterForest, 'timber'], [P.shutterDark, 'timber'],
    [P.shingleWeather, 'tile'],
    [P.sackLinen, 'fabric'], [P.sackRope, 'thatch'], [P.bannerOchre, 'fabric'], [P.bannerGreen, 'fabric'],
    [P.windowGlow, 'emissive_rune'], [P.lanternGlow, 'emissive_rune'], [P.hearthGlow, 'emissive_rune'],
    [P.iron, 'iron'], [P.bronze, 'brass'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'timber';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED MILLHOUSE PLINTH & RECESSED DRY-STONE MILLRACE CHANNEL (y = 0..18)
  //    Strictly hollow riverbed recorded in waterBasin/waterCavities (NO baked water!)
  // =========================================================================
  // Millhouse stone foundation apron grounded at y = 0..10 (x = 12..144, z = 12..122)
  clampBox(g, 12, 0, 12, 144, 4, 122, P.plinthDark);
  clampBox(g, 16, 4, 16, 142, grade, 118, P.wallStone);
  // West yard stone terrace edging (x = 8..16, z = 20..112)
  clampBox(g, 8, 0, 20, 16, 5, 112, P.plinthDark);
  clampBox(g, 10, 5, 24, 18, 9, 108, P.wallStone);

  // Recessed dry-stone cobbled millrace channel along East side (x = 143..206, z = 4..139)
  clampBox(g, 143, 0, 4, 206, 2, 139, P.riverbedDark);
  // Scattered dry-stone river cobbles & mossy boulders on the channel floor (y = 2..4)
  for (let z = 10; z <= 132; z += 12) {
    for (let x = 148; x <= 194; x += 11) {
      const alt = (Math.floor(x / 11) + Math.floor(z / 12)) % 3;
      clampBox(g, x, 2, z, x + 5, 3 + (alt === 2 ? 1 : 0), z + 5, alt === 0 ? P.riverCobble : P.mossStone);
    }
  }
  // East bank dry-stone retaining embankment wall lining the millrace (x = 198..207, z = 4..139)
  clampBox(g, 198, 0, 4, 207, 15, 139, P.wallStone);
  clampBox(g, 197, 15, 4, 207, 17, 139, P.stoneCap);
  for (let z = 10; z <= 130; z += 16) {
    clampBox(g, 196, 2, z, 198, 14, z + 5, P.mossStone);
  }
  // North & South channel mouth stone sill curbs (z = 4..6 and z = 137..139)
  clampBox(g, 144, 0, 4, 198, 4, 6, P.plinthDark);
  clampBox(g, 144, 0, 137, 198, 4, 139, P.plinthDark);

  // Mossy stone wheel-pit liner apron along the east mill wall (x = 140..145, y = 0..16)
  clampBox(g, 140, 0, 14, 144, 16, 120, P.mossStone);
  clampBox(g, 140, 16, 14, 145, 18, 120, P.stoneCap);

  // =========================================================================
  // 2. TWO-LEVEL STONE-AND-HALF-TIMBERED MILLHOUSE SHELL & WALKABLE INTERIOR
  // =========================================================================
  // Lower stone story (y = 10..57) and upper half-timbered granary loft (y = 58..96)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, d, P.wallStone);
  clampBox(g, a, FLOOR2_Y, c, b, plate, d, P.plasterWarm);
  // Carve walkable 1F grinding floor (x = 30..134, y = 11..55, z = 28..106)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve walkable 2F granary hoist loft (x = 30..134, y = 59..95, z = 28..106)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F stone flagstone floor & 2F heavy timber loft deck (y = 56..58)
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = (Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.riverCobble : P.stoneQuoin);
    }
  }
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.floorPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }

  // Interior timber staircase climbing along west wall (x = 34..50, z = 42..90, y = 10..58)
  g.clearBox(34, FLOOR2_Y - 2, 40, 52, FLOOR2_Y + 1, 88);
  const stairSteps = 24;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 88 - s * 2;
    clampBox(g, 35, FLOOR1_Y + 1, sz - 1, 50, sy, sz, P.floorPlank);
    clampBox(g, 50, sy + 1, sz, 51, sy + 10, sz, P.timberDarkFlat);
  }

  // Interior Stone Millstone Assembly, Wooden Hopper & Gear Train coupled to East Axle (z = 72)
  // Millstone plinth & circular dressed millstone drum at (x = 104, z = 72)
  clampBox(g, 92, grade + 1, 60, 116, grade + 10, 84, P.timberDarkFlat);
  clampBox(g, 96, grade + 11, 64, 112, grade + 19, 80, P.millstoneGrey);
  // Inverted pyramid wooden grain hopper suspended above millstone
  for (let s = 0; s <= 10; s += 1) {
    const hw = 3 + Math.floor(s * 0.6);
    clampBox(g, 104 - hw, grade + 20 + s, 72 - hw, 104 + hw, grade + 20 + s, 72 + hw, P.timberLightFlat);
  }
  // Interior wooden cogwheel on the iron main drive shaft (x = 122..126, y = 36..60, z = 60..84)
  clampBox(g, 122, 36, 62, 126, 54, 82, P.timberMidFlat);
  clampBox(g, 104, 47, 71, 138, 49, 73, P.iron, 'forged_metal');

  // Interior flour sacks & grain barrels on 1F & 2F
  for (const [sx, sy, sz] of [
    [60, grade + 1, 40],
    [68, grade + 1, 40],
    [118, grade + 1, 96],
    [96, FLOOR2_Y + 1, 62],
    [106, FLOOR2_Y + 1, 62],
    [116, FLOOR2_Y + 1, 62],
  ]) {
    clampBox(g, sx - 3, sy, sz - 3, sx + 3, sy + 7, sz + 3, P.sackLinen);
    clampBox(g, sx - 2, sy + 5, sz - 3, sx + 2, sy + 5, sz + 3, P.sackRope);
  }

  // West-North Stone Mill Hearth & Chimney Stack with TRUE HOLLOW FLUE (x = 37..42, z = 22..27)
  clampBox(g, 32, grade + 1, 20, 48, 34, 34, P.wallStone);
  g.clearBox(36, grade + 2, 26, 44, 26, 36);
  clampBox(g, 37, grade + 2, 27, 43, grade + 4, 31, P.hearthGlow, 'emissive_glass');
  clampBox(g, 31, 28, 25, 49, 31, 35, P.stoneCap);
  clampBox(g, 34, 34, 19, 45, 141, 30, P.wallStone);
  clampBox(g, 33, 140, 18, 46, 142, 31, P.stoneCap);
  g.clearBox(37, 16, 22, 42, 145, 27);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Stringcourses, timber jetty belt, eaves corbel frieze, and corner quoins on all 4 facades
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    // Lower stone plinth cap & drip molding (y = 10..14)
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthDark);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneCap);
    // Mid-story heavy timber jetty beam between 1F stone and 2F half-timbering (y = 55..59)
    stamp(u0, 55, 1, u1, 56, 3, P.stoneCap);
    stamp(u0, 57, 1, u1, 59, 4, P.timberDarkFlat);
    // Upper plate timber fascia & stepped eaves brackets (y = 91..96)
    stamp(u0, 92, 1, u1, 96, 3, P.timberDarkFlat);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      stamp(u - 1, 88, 1, u + 1, 91, 3, P.timberMidFlat);
      stamp(u - 1, 92, 3, u + 1, 95, 5, P.timberDarkFlat);
    }
    // Lower stone corner quoins & upper timber corner posts
    addCornerQuoins(stamp, u0, 1, grade + 6, 53, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 53, P);
    stamp(u0, 59, 1, u0 + 3, 92, 3, P.timberDarkFlat);
    stamp(u1 - 3, 59, 1, u1, 92, 3, P.timberDarkFlat);
  }

  // --- FRONT (SOUTH) FACADE: Loading porch portal, hoist loft door, shuttered mill windows ---
  for (const px of [34, 58, 94, 130]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  // Main South Ground Mill Doorway (clear x = 62..89, y = 11..50)
  g.clearBox(62, grade + 1, d - 6, 89, 50, d + 6);
  archRing(fFront, {
    center: 76,
    spring: 36,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.stoneCap,
  });
  // 2F Granary Hoist Loading Doorway (clear x = 65..86, y = 59..87) + timber double doors swung open
  g.clearBox(65, FLOOR2_Y + 1, d - 6, 86, 87, d + 4);
  fFront(62, FLOOR2_Y + 1, -1, 64, 88, 3, P.timberDarkFlat);
  fFront(87, FLOOR2_Y + 1, -1, 89, 88, 3, P.timberDarkFlat);
  fFront(62, 88, -1, 89, 90, 4, P.timberDarkFlat);
  // Open granary shutter-doors flanking hoist opening
  fFront(55, FLOOR2_Y + 2, 2, 61, 86, 3, P.shutterForest);
  fFront(90, FLOOR2_Y + 2, 2, 96, 86, 3, P.shutterForest);
  // Flanking shuttered mill windows on Front (1F & 2F)
  for (const wx of [44, 114]) {
    addMillWindowBay(g, fFront, 'front', d, wx, 22, 7, 22, P, glassSpecs);
    addMillWindowBay(g, fFront, 'front', d, wx, 66, 7, 19, P, glassSpecs);
  }
  addHalfTimberBay(fFront, 28, 56, 60, 91, P);
  addHalfTimberBay(fFront, 96, 134, 60, 91, P);

  // --- REAR (NORTH) FACADE: Stepped stone piers, shuttered windows, half-timber framing ---
  for (const px of [34, 64, 100, 130]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  for (const wx of [49, 82, 115]) {
    addMillWindowBay(g, fRear, 'rear', c, wx, 22, 7, 22, P, glassSpecs);
    addMillWindowBay(g, fRear, 'rear', c, wx, 66, 7, 19, P, glassSpecs);
  }
  addHalfTimberBay(fRear, 28, 62, 60, 91, P);
  addHalfTimberBay(fRear, 66, 98, 60, 91, P);
  addHalfTimberBay(fRear, 102, 134, 60, 91, P);

  // --- LEFT (WEST) FACADE: Stone buttresses, shuttered mill windows, half-timber framing ---
  for (const pz of [34, 67, 100]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  for (const wz of [50, 84]) {
    addMillWindowBay(g, fLeft, 'left', a, wz, 22, 7, 22, P, glassSpecs);
    addMillWindowBay(g, fLeft, 'left', a, wz, 66, 7, 19, P, glassSpecs);
  }
  addHalfTimberBay(fLeft, 28, 65, 60, 91, P);
  addHalfTimberBay(fLeft, 69, 106, 60, 91, P);

  // --- RIGHT (EAST) MILLRACE FACADE: Mossy stone wall, axle arch, upper half-timbered bays ---
  for (const pz of [34, 52, 92, 104]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 55, half: 3, stone: P.mossStone, trim: P.stoneCap });
  }
  // Stone axle bearing arch around the iron main shaft at z = 72, y = 48
  archRing(fRight, {
    center: 72,
    spring: 44,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.stoneCap,
  });
  for (const wz of [44, 94]) {
    addMillWindowBay(g, fRight, 'right', b, wz, 66, 6, 18, P, glassSpecs);
  }
  addHalfTimberBay(fRight, 28, 64, 60, 91, P);
  addHalfTimberBay(fRight, 68, 106, 60, 91, P);

  // =========================================================================
  // 4. LARGE SPOKED TIMBER PADDLE WATERWHEEL & OUTER BEARING PIER (EAST)
  // =========================================================================
  const wCenterY = 48;
  const wCenterZ = 72;
  const wRadius = 33; // diameter = 67 voxels = 4.1875m
  const wx0 = 148; // inner shroud face
  const wx1 = 162; // outer shroud face

  // Outer dressed-stone bearing pier grounded in the millrace channel (x = 166..178, z = 62..82, y = 0..53)
  clampBox(g, 165, 0, 60, 179, 8, 84, P.plinthDark);
  clampBox(g, 166, 8, 63, 178, 50, 81, P.mossStone);
  clampBox(g, 165, 50, 62, 179, 52, 82, P.stoneCap);
  // Pointed upstream cutwater nose on the bearing pier
  for (let s = 1; s <= 8; s += 1) {
    const hw = Math.max(1, Math.round(6 * (1 - s / 9)));
    clampBox(g, 172 - hw, 4, 63 - s, 172 + hw, 38 - s * 2, 63 - s, P.mossStone);
  }
  // Heavy iron axle shaft & cast-iron pillow-block bearings spanning mill wall to outer pier
  clampBox(g, 136, wCenterY - 2, wCenterZ - 2, 174, wCenterY + 2, wCenterZ + 2, P.iron, 'forged_metal');
  clampBox(g, 141, wCenterY - 4, wCenterZ - 4, 144, wCenterY + 4, wCenterZ + 4, P.bronze, 'forged_metal');
  clampBox(g, 166, wCenterY - 4, wCenterZ - 4, 171, wCenterY + 4, wCenterZ + 4, P.bronze, 'forged_metal');

  // Heavy iron-bound wooden hub
  clampBox(g, wx0 - 1, wCenterY - 5, wCenterZ - 5, wx1 + 1, wCenterY + 5, wCenterZ + 5, P.wheelWetOak);
  clampBox(g, wx0 - 2, wCenterY - 4, wCenterZ - 4, wx0 - 1, wCenterY + 4, wCenterZ + 4, P.iron, 'forged_metal');
  clampBox(g, wx1 + 1, wCenterY - 4, wCenterZ - 4, wx1 + 2, wCenterY + 4, wCenterZ + 4, P.iron, 'forged_metal');

  // Twin circular oak wheel shrouds (outer ring r = 27..33) with forged-iron tire bands
  for (let dy = -wRadius; dy <= wRadius; dy += 1) {
    for (let dz = -wRadius; dz <= wRadius; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r >= 26.5 && r <= 33.2) {
        const col = r >= 31.8 ? P.iron : P.wheelWetOak;
        const mat = r >= 31.8 ? 'forged_metal' : 1;
        clampBox(g, wx0, wCenterY + dy, wCenterZ + dz, wx0 + 2, wCenterY + dy, wCenterZ + dz, col, mat);
        clampBox(g, wx1 - 2, wCenterY + dy, wCenterZ + dz, wx1, wCenterY + dy, wCenterZ + dz, col, mat);
      }
      // Inner drum backing ring (r = 25..26.5) across the full paddle width
      if (r >= 24.8 && r <= 26.6) {
        clampBox(g, wx0 + 2, wCenterY + dy, wCenterZ + dz, wx1 - 2, wCenterY + dy, wCenterZ + dz, P.wheelPaddle);
      }
    }
  }

  // 8 pairs of radial timber spokes + 16 angled wooden water paddles / buckets around the rim
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let rr = 4; rr <= 28; rr += 1) {
      const py = Math.round(wCenterY + sinA * rr);
      const pz = Math.round(wCenterZ + cosA * rr);
      clampBox(g, wx0, py - 1, pz - 1, wx0 + 2, py + 1, pz + 1, P.timberMidFlat);
      clampBox(g, wx1 - 2, py - 1, pz - 1, wx1, py + 1, pz + 1, P.timberMidFlat);
    }
  }
  for (let i = 0; i < 16; i += 1) {
    const ang = (i * Math.PI) / 8;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let rr = 26; rr <= 34; rr += 1) {
      const py = Math.round(wCenterY + sinA * rr + cosA * (rr - 26) * 0.22);
      const pz = Math.round(wCenterZ + cosA * rr - sinA * (rr - 26) * 0.22);
      clampBox(g, wx0 + 1, py, pz, wx1 - 1, py + 1, pz + 1, P.timberLightFlat);
    }
  }

  // =========================================================================
  // 5. ELEVATED TIMBER FLUME TRESTLE & SLUICE GATE (NORTH-EAST, z = 6..74)
  // =========================================================================
  // North bank stone headrace intake pier (x = 146..166, z = 6..18, y = 0..84)
  clampBox(g, 145, 0, 5, 167, 10, 19, P.plinthDark);
  clampBox(g, 147, 10, 7, 165, 83, 17, P.wallStone);
  clampBox(g, 146, 82, 6, 166, 84, 18, P.stoneCap);

  // Three X-braced timber trestle bents grounded on stone pads in the dry millrace (z = 29, 44, 59)
  for (const tz of [29, 44, 59]) {
    // Stone pad footings grounded at y = 0..8
    clampBox(g, 145, 0, tz - 3, 152, 8, tz + 3, P.plinthDark);
    clampBox(g, 160, 0, tz - 3, 167, 8, tz + 3, P.plinthDark);
    // Vertical heavy timber trestle legs (y = 8..83)
    clampBox(g, 147, 8, tz - 1, 150, 83, tz + 1, P.timberDarkFlat);
    clampBox(g, 162, 8, tz - 1, 165, 83, tz + 1, P.timberDarkFlat);
    // Transverse cap beam & mid tie beams
    clampBox(g, 145, 81, tz - 2, 167, 83, tz + 2, P.timberMidFlat);
    clampBox(g, 147, 46, tz - 1, 165, 48, tz + 1, P.timberDarkFlat);
    // X-bracing between trestle legs
    for (let s = 0; s <= 15; s += 1) {
      const y1 = 14 + s * 2;
      const y2 = 50 + s * 2;
      clampBox(g, 149 + s, y1, tz, 150 + s, y1 + 1, tz, P.timberMidFlat);
      clampBox(g, 163 - s, y1, tz, 164 - s, y1 + 1, tz, P.timberMidFlat);
      clampBox(g, 149 + s, y2, tz, 150 + s, y2 + 1, tz, P.timberMidFlat);
      clampBox(g, 163 - s, y2, tz, 164 - s, y2 + 1, tz, P.timberMidFlat);
    }
  }
  // Open-top hollow wooden headrace flume trough (x = 149..163, z = 8..74, y = 83..90)
  clampBox(g, 149, 83, 8, 163, 90, 74, P.flumeTimber);
  // Carve hollow interior water channel inside flume (NO baked water!)
  g.clearBox(152, 85, 8, 160, 91, 75);
  // Iron tie-yokes clamping flume sides every 10 voxels
  for (let z = 14; z <= 68; z += 10) {
    clampBox(g, 148, 83, z, 164, 84, z + 1, P.iron, 'forged_metal');
    clampBox(g, 148, 84, z, 149, 91, z + 1, P.iron, 'forged_metal');
    clampBox(g, 163, 84, z, 164, 91, z + 1, P.iron, 'forged_metal');
  }
  // Timber sluice-gate frame & iron handwheel at z = 64
  clampBox(g, 148, 84, 63, 150, 98, 65, P.timberDarkFlat);
  clampBox(g, 162, 84, 63, 164, 98, 65, P.timberDarkFlat);
  clampBox(g, 148, 96, 63, 164, 98, 65, P.timberDarkFlat);
  clampBox(g, 155, 86, 64, 157, 102, 64, P.iron, 'forged_metal');
  clampBox(g, 152, 101, 63, 160, 102, 65, P.bronze, 'forged_metal');

  // =========================================================================
  // 6. SOUTH FLOUR-SACK LOADING PORCH & GRANARY HOIST JIB BOOM
  // =========================================================================
  const px0 = 46;
  const px1 = 106;
  const pz0 = d + 1; // 113
  const pz1 = 133;

  // Grounded stone porch foundation & timber loading deck (y = 0..10)
  clampBox(g, px0 - 2, 0, pz0, px1 + 2, 8, pz1 + 2, P.plinthDark);
  clampBox(g, px0, 8, pz0, px1, grade, pz1, P.floorPlank);
  // Wide stepped timber-and-stone loading steps reaching z = 139
  clampBox(g, 64, 0, pz1 + 1, 88, 7, pz1 + 3, P.wallStone);
  clampBox(g, 64, 0, pz1 + 4, 88, 4, pz1 + 6, P.wallStone);
  // Heavy carved timber porch posts & knee-braces (y = 11..54)
  for (const postX of [px0 + 2, 62, 90, px1 - 2]) {
    clampBox(g, postX - 1, grade + 1, pz1 - 2, postX + 1, 53, pz1, P.timberDarkFlat);
    clampBox(g, postX - 2, grade + 1, pz1 - 3, postX + 2, grade + 3, pz1 + 1, P.stoneCap);
    clampBox(g, postX - 2, 49, pz1 - 3, postX + 2, 51, pz1 + 1, P.timberMidFlat);
  }
  // Porch timber balustrade flanking the central steps
  clampBox(g, px0 + 3, grade + 1, pz1 - 1, 60, grade + 12, pz1 - 1, P.timberLightFlat);
  clampBox(g, 92, grade + 1, pz1 - 1, px1 - 3, grade + 12, pz1 - 1, P.timberLightFlat);
  for (let x = px0 + 6; x <= 58; x += 5) {
    g.clearBox(x, grade + 3, pz1 - 1, x + 2, grade + 10, pz1 - 1);
  }
  for (let x = 94; x <= px1 - 6; x += 5) {
    g.clearBox(x, grade + 3, pz1 - 1, x + 2, grade + 10, pz1 - 1);
  }
  // Pitched timber shingle porch awning roof (y = 52..62)
  for (let z = pz0 - 1; z <= pz1 + 4; z += 1) {
    const t = (z - (pz0 - 1)) / (pz1 + 4 - (pz0 - 1));
    const h = Math.round(61 - t * 9);
    clampBox(g, px0 - 3, h - 1, z, px1 + 3, h, z, z % 3 === 0 ? P.shinglePrimary : P.shingleAlt);
  }
  // Stacked linen flour sacks & grain barrels on the loading porch
  for (const [sx, sy, sz] of [
    [52, grade + 1, 120],
    [58, grade + 1, 120],
    [55, grade + 8, 120],
    [96, grade + 1, 120],
    [101, grade + 1, 122],
  ]) {
    clampBox(g, sx - 3, sy, sz - 3, sx + 3, sy + 6, sz + 3, P.sackLinen);
    clampBox(g, sx - 2, sy + 4, sz - 3, sx + 2, sy + 4, sz + 3, P.sackRope);
  }
  // Timber grain barrels on east porch corner
  clampBox(g, 96, grade + 1, 126, 102, grade + 10, 131, P.timberMidFlat);
  clampBox(g, 96, grade + 3, 126, 102, grade + 3, 131, P.iron, 'forged_metal');
  clampBox(g, 96, grade + 8, 126, 102, grade + 8, 131, P.iron, 'forged_metal');

  // Granary Sack-Hoist Timber Jib Boom projecting above the 2F loft door (x = 75..77, y = 89..91, z = 112..129)
  clampBox(g, 74, 89, d, 78, 91, 129, P.timberDarkFlat);
  for (let s = 0; s <= 10; s += 1) {
    clampBox(g, 75, 79 + s, d + 1 + s, 77, 81 + s, d + 2 + s, P.timberMidFlat);
  }
  clampBox(g, 75, 86, 126, 77, 88, 128, P.iron, 'forged_metal');
  clampBox(g, 76, 72, 127, 76, 86, 127, P.sackRope);
  clampBox(g, 75, 70, 126, 77, 72, 128, P.bronze, 'forged_metal');

  // Hanging porch & entry lanterns
  addMillLantern(g, 62, 51, 131, P.bronze, P.iron, P.lanternGlow);
  addMillLantern(g, 90, 51, 131, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 7. PITCHED TIMBER SHINGLE GABLE ROOF & EAVES BRACKETS (y = 96..138)
  // =========================================================================
  const overX = 10;
  const overZ = 10;
  const rx0 = a - overX; // 14
  const rx1 = b + overX; // 150
  const rz0 = c - overZ; // 12
  const rz1 = d + overZ; // 122
  const rcz = Math.round((c + d) * 0.5); // 67
  const halfSpanZ = (d - c) * 0.5 + overZ; // 55
  const roofRise = 37; // ridge peaks at y = 96 + 37 = 133, cresting at 134..137

  // Exposed timber rafter tails under north & south eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 3, rz0 + 2, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 3, d, x + 1, plate - 1, rz1 - 2, P.timberDarkFlat);
  }

  // West & East half-timbered gable pediment walls
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, a, plate, z, a + 2, h - 1, z, P.plasterWarm);
    clampBox(g, b - 2, plate, z, b, h - 1, z, P.plasterWarm);
    if (Math.abs(z - rcz) <= 2 || Math.abs(z - rcz) === 15 || Math.abs(z - rcz) === 30) {
      clampBox(g, a - 1, plate, z, a - 1, h - 2, z, P.timberDarkFlat);
      clampBox(g, b + 1, plate, z, b + 1, h - 2, z, P.timberDarkFlat);
    }
  }
  // Louvered gable attic vents on West and East pediments
  for (const gx of [a - 2, b + 2]) {
    clampBox(g, gx, 110, rcz - 6, gx, 120, rcz + 6, P.timberDarkFlat);
    clampBox(g, gx, 112, rcz - 4, gx, 118, rcz + 4, P.shutterForest);
  }

  // Steep pitched weathered cedar-shingle roof
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    if (v > 1.02) continue;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    const courseAlt = Math.floor(Math.abs(z - rcz) / 3) % 2;
    const rib = courseAlt === 0 ? 1 : 0;
    clampBox(g, rx0, Math.max(plate, h - 2), z, rx1, h + rib, z, courseAlt === 0 ? P.shinglePrimary : P.shingleAlt);
    // Carved timber bargeboards on West & East gable overhangs
    clampBox(g, rx0, Math.max(plate - 2, h - 4), z, rx0 + 1, h + 1, z, P.timberDarkFlat);
    clampBox(g, rx1 - 1, Math.max(plate - 2, h - 4), z, rx1, h + 1, z, P.timberDarkFlat);
  }

  // Timber & bronze ridge cresting & finials
  clampBox(g, rx0 - 1, 133, rcz - 2, rx1 + 1, 135, rcz + 2, P.timberDarkFlat);
  clampBox(g, rx0, 136, rcz - 1, rx1, 136, rcz + 1, P.bronze, 'forged_metal');
  for (const fx of [rx0 + 1, rx1 - 1]) {
    clampBox(g, fx - 1, 136, rcz - 1, fx + 1, 141, rcz + 1, P.bronze, 'forged_metal');
  }

  // Re-assert clear south doorways and hollow chimney flue
  g.clearBox(62, grade + 1, d - 6, 89, 50, d + 6);
  g.clearBox(65, FLOOR2_Y + 1, d - 6, 86, 87, d + 4);
  g.clearBox(37, 16, 22, 42, 145, 27);

  // =========================================================================
  // 8. MILL GUILD BANNERS & LOADING PORCH AWNING VALANCES (`clothParts`)
  // =========================================================================
  clothSpecs.push(
    {
      pos: [60, 48, pz1 + 3.2],
      size: [0.85, 0.42],
      rotation: [0.28, 0, 0],
      tint: P.bannerOchre,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [92, 48, pz1 + 3.2],
      size: [0.85, 0.42],
      rotation: [0.28, 0, 0],
      tint: P.bannerGreen,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [76, 83, 129.5],
      size: [0.46, 0.96],
      rotation: [0, 0, 0],
      tint: P.bannerOchre,
      pin: 'top',
      amplitude: 0.06,
    },
    {
      pos: [a - 4.5, 86, 50],
      size: [0.48, 1.1],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.bannerGreen,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.81),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: MILLRACE_CHANNEL_BASIN.id,
    kind: MILLRACE_CHANNEL_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: MILLRACE_CHANNEL_BASIN.bedYMeters,
    rimY: MILLRACE_CHANNEL_BASIN.rimYMeters,
    maxFillY: MILLRACE_CHANNEL_BASIN.surfaceYMeters,
    bounds: Object.freeze({
      min: Object.freeze({ x: 2.5, y: MILLRACE_CHANNEL_BASIN.bedYMeters, z: -3.5 }),
      max: Object.freeze({ x: 5.8, y: MILLRACE_CHANNEL_BASIN.rimYMeters, z: 3.5 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'mill_south_loading_porch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: 5.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'stream_waterwheel',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'waterwheel_mill_station',
      kind: 'station',
      domain: 'mill',
      socket: 'mill_south_loading_porch',
      at: Object.freeze([-1.0, 0, 3.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,8.94,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"mill_grinding_floor","floorId":0,"floorY":0,"ceiling":3.2,"kind":"mill","x":0,"z":0,"hx":4.2,"hz":2.8}],"connectors":[],"targets":[{"id":"target_waterwheel_mill","kind":"mill","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"mill_grinding_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"mill_grinding_floor","floorId":0,"floorY":0,"ceiling":3.2,"kind":"mill","x":-1.9105,"z":0,"hx":2.2895,"hz":2.8},{"roomId":"mill_grinding_floor_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":2.4145,"z":0,"hx":1.7855,"hz":2.8}],"connectors":[{"id":"door_alt_mill_grinding_floor_alcove","kind":"doorway","from":"mill_grinding_floor","to":"mill_grinding_floor_alcove","points":[[-0.5368,0,0],[1.3432,0,0]]}],"targets":[{"id":"target_waterwheel_mill","kind":"mill","at":[-1.9105,0,0]},{"id":"mill_grinding_floor_alcove_target","kind":"room","at":[2.4145,0,0]}],"parts":[{"id":"finish_trim","roomId":"mill_grinding_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  fluidContainers,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
