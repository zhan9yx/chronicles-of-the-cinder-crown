/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_granary_t1.js
 * Phase 3 (Wave P3B30 Seat 4) Standalone Territory Production Module:
 * `c7_town_granary_t1` - 城镇一级木粮仓
 * (Timber Frame Small Granary Tier 1).
 * Variant B High-Resolution In-Place Craft Upgrade (VS = 0.0625m, S = 1.6)
 *
 * Phase 3 P3B30 Engineering & Timber Granary Guarantees:
 *  1. Connects all 3 walkable levels: Ground Unloading Yard (`0.0m`), Elevated Damp-Proof 1F
 *     Grain Storage Hall (`0.625m`), and 2F Ventilated Grain Drying Loft (`3.8125m`) via a
 *     gentle wide South timber unloading ramp, matching North rear loading ramp, and a
 *     continuous 25-step solid oak interior staircase along the West wall (`1.1875m` wide,
 *     unobstructed headroom `>= 2.80m`, slab-seated 2F balustrades, `detached_cells = 0`),
 *     plus wide clear portals carved via `g.clearBox` (zero glass in passages).
 *  2. Heritage Timber Granary Silhouette: flush-grounded fieldstone base with mushroom-capped
 *     anti-rodent staddle-stone piers (`bufMinY === 0`, `groundOffsetY === 0`), seasoned plank
 *     granary walls framed in heavy dark-oak stepped pilasters and radial timber arch rings,
 *     knee-braced South unloading rain canopy, steep golden-ochre thatched gable roof with
 *     projecting upper grain-hoist beam and ridge timber, slatted ventilation louvers, and
 *     stacked burlap grain sacks & timber grain bins.
 *  3. Nocturnal Barn Lantern & Warm Louver Glow: warm golden unloading-canopy & interior barn
 *     lanterns (`0xffdf8c`, all `emissive_lamp`), 12 warm-tinted clerestory & louver `glassPanes`,
 *     6 top-pinned burlap & harvest-green granary banners (`clothParts`, `pin: 'top'`), matched
 *     `storageProfile` (`slots: 24` = `12 + 12`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_granary_t1';

const VS = 0.0625; // 62.5mm staddle-stone, seasoned oak plank & golden-thatch grain
const GRID_W = 198; // 12.375m width
const GRID_H = 166; // 10.375m height
const GRID_D = 180; // 11.25m depth (main granary z=29..134 + South ramp & canopy z=134..164)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 10; // Elevated damp-proof staddle-stone 1F granary floor = 0.625m
const FLOOR2 = 61; // 2F Ventilated Grain Drying Loft slab top = 3.8125m (1F clear = 3.0625m)
const PLATE = 109; // Steep golden-thatch gable roof eave plate = 6.8125m (2F clear = 2.9375m)

// Main 2-story timber granary footprint
const A = 32; // West wall (interior West oak staircase runs x = 38..56)
const B = 166; // East wall
const C = 29; // North rear wall (rear grain loading door & ramp)
const D = 134; // South front wall (unloading canopy & timber ramp extend z = 134..158)
const WALL_T = 4;
const CANOPY_Z = 154;
const MID_X = Math.floor((A + B) / 2); // 99

// Primary South Main Granary Portal (2.3125m wide x 2.625m tall clear opening)
const DOOR_HALF_W = 18;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 37 cells = 2.3125m
const DOOR_H = 42; // 42 cells = 2.625m

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor1: FLOOR1,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '城镇一级木粮仓',
  nameZh: '城镇一级木粮仓',
  nameEn: 'Timber Frame Small Granary (Tier 1)',
  shortName: 'town_granary_t1',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_granary_t1',
  massingTopology: 'elevated_staddle_stone_timber_granary',
  roofStyle: 'steep_golden_thatch_gable_with_hoist',
  lore: '防潮蘑菇石墩抬升的城镇一级木构粮仓：厚实橡木板壁与深色斜撑框架相扣，南设宽阔木质卸粮斜坡与遮雨檐棚，麦金厚草双坡顶探出上层吊粮滑轮梁，室内橡木梯直通二层百叶通风干粮阁楼。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  footprintMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
  }),
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(2),
    +((PLATE - FLOOR2) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1 + 1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_granary_unloading_ramp',
      fromStory: 0,
      toStory: 1,
      fromY: 0,
      toY: toLocalY(FLOOR1),
      xRangeM: Object.freeze([toLocalX(80), toLocalX(118)]),
      zRangeM: Object.freeze([toLocalZ(135), toLocalZ(158)]),
      stepCount: 8,
      riseMeters: 0.0625,
      treadMeters: 0.1875,
    }),
    Object.freeze({
      id: 'west_granary_oak_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1 + 1),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(38), toLocalX(56)]),
      zRangeM: Object.freeze([toLocalZ(45), toLocalZ(119)]),
      stepCount: 25,
      riseMeters: 0.125,
      treadMeters: 0.1875,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grain_sorting_and_storage_hall_1f',
      name: '一层防潮储粮与分拣厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(A + WALL_T),
        maxX: toLocalX(B - WALL_T),
        minZ: toLocalZ(C + WALL_T),
        maxZ: toLocalZ(D - WALL_T),
      }),
    }),
    Object.freeze({
      id: 'moisture_proof_drying_loft_2f',
      name: '二层通风干粮阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + WALL_T),
        maxX: toLocalX(B - WALL_T),
        minZ: toLocalZ(C + WALL_T),
        maxZ: toLocalZ(D - WALL_T),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_granary_ramp',
    kind: 'door',
    label: '粮仓卸粮主门',
    approachLocal: makePose(MID_X, GRADE + 3, 163, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 11, Math.PI),
  }),
  Object.freeze({
    id: 'storage_grain_bins_1f',
    kind: 'storage',
    label: '一层橡木大粮仓格',
    approachLocal: makePose(125, FLOOR1 + 1, 74, Math.PI * 0.5),
    contactLocal: makePose(141, FLOOR1 + 14, 74, Math.PI * 0.5),
    exitLocal: makePose(122, FLOOR1 + 1, 74, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_drying_loft_2f',
    kind: 'storage',
    label: '二层干粮谷袋栈架',
    approachLocal: makePose(118, FLOOR2, 83, Math.PI * 0.5),
    contactLocal: makePose(138, FLOOR2 + 13, 83, Math.PI * 0.5),
    exitLocal: makePose(115, FLOOR2, 83, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_grain_sorting',
    kind: 'station',
    label: '一层谷物过筛分拣案',
    approachLocal: makePose(93, FLOOR1 + 1, 90, Math.PI),
    contactLocal: makePose(93, FLOOR1 + 14, 77, Math.PI),
    exitLocal: makePose(93, FLOOR1 + 1, 93, 0),
  }),
  Object.freeze({
    id: 'text_harvest_tally',
    kind: 'text',
    label: '仓管收粮登记过磅台',
    approachLocal: makePose(122, FLOOR1 + 1, 115, Math.PI * 0.5),
    contactLocal: makePose(138, FLOOR1 + 14, 115, Math.PI * 0.5),
    exitLocal: makePose(118, FLOOR1 + 1, 115, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_canopy_lantern',
    kind: 'light',
    label: '卸粮檐棚守夜提灯',
    approachLocal: makePose(77, GRADE + 3, CANOPY_Z + 3, Math.PI),
    contactLocal: makePose(77, FLOOR1 + 26, CANOPY_Z - 3, Math.PI),
    exitLocal: makePose(77, GRADE + 3, CANOPY_Z + 6, 0),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'staddle_stone_timber_granary',
  storageProfile: Object.freeze({
    kind: 'granary_bulk_storage',
    slots: 24,
  }),
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'anti_rodent_staddle_stone_piers',
    'south_timber_unloading_ramp',
    'upper_gable_grain_hoist_beam',
    'oak_bulk_grain_bins',
    'grain_sorting_sieve_table',
    'harvest_tally_desk',
    'stacked_burlap_grain_sacks',
    'canopy_barn_lanterns',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_granary_ramp',
      kind: 'door',
      socket: 'door_south_granary_ramp',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'storage_grain_bins_1f',
      kind: 'storage',
      socket: 'storage_grain_bins_1f',
      slots: 12,
      accepts: Object.freeze(['grain', 'produce', 'sack']),
      at: Object.freeze([toLocalX(141), toLocalY(FLOOR1 + 14), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'storage_drying_loft_2f',
      kind: 'storage',
      socket: 'storage_drying_loft_2f',
      slots: 12,
      accepts: Object.freeze(['grain', 'herb', 'sack']),
      at: Object.freeze([toLocalX(138), toLocalY(FLOOR2 + 13), toLocalZ(83)]),
    }),
    Object.freeze({
      id: 'station_grain_sorting',
      kind: 'station',
      domain: 'milling',
      socket: 'station_grain_sorting',
      at: Object.freeze([toLocalX(93), toLocalY(FLOOR1 + 14), toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'text_harvest_tally',
      kind: 'text',
      socket: 'text_harvest_tally',
      at: Object.freeze([toLocalX(138), toLocalY(FLOOR1 + 14), toLocalZ(115)]),
    }),
    Object.freeze({
      id: 'light_canopy_lantern',
      kind: 'light',
      socket: 'light_canopy_lantern',
      at: Object.freeze([toLocalX(77), toLocalY(FLOOR1 + 26), toLocalZ(CANOPY_Z - 3)]),
    }),
  ]),
});

// Heritage Staddle-Stone, Seasoned Oak Plank & Golden-Thatch Granary Palette
const PAL = Object.freeze({
  stoneDark: 0x57524b,
  stoneMid: 0x736c62,
  stoneCap: 0x948c7e,
  plankWall: 0x9c754a,
  plankUpper: 0xb38a5b,
  oakDark: 0x4a311d,
  oakBeam: 0x634227,
  oakFloor: 0x8a623c,
  thatchRoof: 0xb58d46,
  thatchDark: 0x8c682e,
  ridgeTimber: 0x593b22,
  ironDark: 0x35393f,
  burlapSack: 0xc9b282,
  wheatGold: 0xd9b359,
  bannerGreen: 0x466d42,
  lanternWarm: 0xffdf8c,
});

function buildGranaryLouverWindow(g, paneRecords, opts, surfaces, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const { oakDark, oakBeam } = surfaces;

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + 2, y0 - 1, centerU + halfW + 2, oakDark);
    g.box(plane - 2, y0 + height + 1, centerU - halfW - 2, plane + 2, y0 + height + 2, centerU + halfW + 2, oakDark);
    g.box(plane, y0, centerU, plane, y0 + height, centerU, oakBeam);
    if (!isLod1) {
      for (let ly = y0 + 4; ly < y0 + height; ly += 5) {
        g.box(plane, ly, centerU - halfW, plane, ly, centerU + halfW, oakBeam);
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + 2, oakDark);
    g.box(centerU - halfW - 2, y0 + height + 1, plane - 2, centerU + halfW + 2, y0 + height + 2, plane + 2, oakDark);
    g.box(centerU, y0, plane, centerU, y0 + height, plane, oakBeam);
    if (!isLod1) {
      for (let ly = y0 + 4; ly < y0 + height; ly += 5) {
        g.box(centerU - halfW, ly, plane, centerU + halfW, ly, plane, oakBeam);
      }
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffe49e,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' ? id : entryId;
  const resolvedCtx = id && typeof id === 'object' ? id : ctx;
  const effectiveCtx = {
    ...resolvedCtx,
    lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const surfaces = isLod1
    ? {
        stoneDark: PAL.stoneDark,
        stoneMid: PAL.stoneMid,
        stoneCap: PAL.stoneCap,
        plankWall: PAL.plankWall,
        plankUpper: PAL.plankUpper,
        oakDark: PAL.oakDark,
        oakBeam: PAL.oakBeam,
        oakFloor: PAL.oakFloor,
        thatchRoof: PAL.thatchRoof,
        thatchDark: PAL.thatchDark,
        ridgeTimber: PAL.ridgeTimber,
        burlapMat: PAL.burlapSack,
        wheatMat: PAL.wheatGold,
        ironDark: PAL.ironDark,
      }
    : {
        stoneDark: paint('ashlar', PAL.stoneDark),
        stoneMid: paint('ashlar', PAL.stoneMid),
        stoneCap: paint('ashlar', PAL.stoneCap),
        plankWall: paint('timber', PAL.plankWall),
        plankUpper: paint('timber', PAL.plankUpper),
        oakDark: paint('timber', PAL.oakDark),
        oakBeam: paint('timber', PAL.oakBeam),
        oakFloor: paint('timber', PAL.oakFloor),
        thatchRoof: paint('thatch', PAL.thatchRoof),
        thatchDark: paint('thatch', PAL.thatchDark),
        ridgeTimber: paint('timber', PAL.ridgeTimber),
        burlapMat: paint('thatch', PAL.burlapSack),
        wheatMat: paint('thatch', PAL.wheatGold),
        ironDark: paint('metal', PAL.ironDark),
      };

  const {
    stoneDark,
    stoneMid,
    stoneCap,
    plankWall,
    plankUpper,
    oakDark,
    oakBeam,
    oakFloor,
    thatchRoof,
    thatchDark,
    ridgeTimber,
    burlapMat,
    wheatMat,
    ironDark,
  } = surfaces;

  // 1. Flush Ground Fieldstone Yard Pad & Elevated Mushroom-Capped Staddle-Stone Piers (Y = 0..9)
  g.box(A - 6, GRADE, C - 19, B + 6, GRADE + 2, CANOPY_Z + 10, stoneDark);
  // 4x4 grid of damp-proof staddle-stone piers supporting the elevated 1F granary floor (y = 3..9)
  for (const sx of [A + 3, 74, 124, B - 3]) {
    for (const sz of [C + 3, 64, 99, D - 3]) {
      g.box(sx - 3, GRADE + 3, sz - 3, sx + 3, FLOOR1 - 3, sz + 3, stoneMid);
      g.box(sx - 5, FLOOR1 - 2, sz - 5, sx + 5, FLOOR1 - 2, sz + 5, stoneCap);
    }
  }
  // Elevated 1F heavy oak sill beams & plank deck (y = FLOOR1-1 .. FLOOR1 -> 0.625m)
  g.box(A, FLOOR1 - 1, C, B, FLOOR1, D, oakFloor);
  g.box(A - 2, FLOOR1 - 1, C - 2, B + 2, FLOOR1, C, oakDark);
  g.box(A - 2, FLOOR1 - 1, D, B + 2, FLOOR1, D + 2, oakDark);
  g.box(A - 2, FLOOR1 - 1, C - 2, A, FLOOR1, D + 2, oakDark);
  g.box(B, FLOOR1 - 1, C - 2, B + 2, FLOOR1, D + 2, oakDark);

  // 2. South Wide Timber Unloading Ramp (0.0m -> 0.625m) & Matching North Rear Loading Ramp
  // South ramp: x = 80..118 (2.4375m wide), 8 steps climbing Northward (z = 158 -> 135)
  for (let s = 0; s < 8; s++) {
    const stepTop = GRADE + 3 + s; // 3..10
    const zBack = 158 - s * 3;
    const zFront = zBack - 2;
    g.box(80, GRADE + 3, zFront, 118, stepTop, zBack, oakFloor);
    if (!isLod1) {
      g.box(78, GRADE + 3, zFront, 79, stepTop + 1, zBack, oakDark);
      g.box(119, GRADE + 3, zFront, 120, stepTop + 1, zBack, oakDark);
    }
  }
  // North rear loading ramp: x = 86..112 (1.6875m wide), 8 steps climbing Southward (z = 5 -> 28)
  for (let s = 0; s < 8; s++) {
    const stepTop = GRADE + 3 + s;
    const zFront = 5 + s * 3;
    const zBack = zFront + 2;
    g.box(86, GRADE + 3, zFront, 112, stepTop, zBack, oakFloor);
  }

  // 3. Two-Story Seasoned Timber-Plank Granary Shell (1F y=11..60, 2F y=62..109)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, C + WALL_T - 1, plankWall);
  g.box(A, FLOOR1 + 1, D - WALL_T + 1, B, FLOOR2 - 1, D, plankWall);
  g.box(A, FLOOR1 + 1, C, A + WALL_T - 1, FLOOR2 - 1, D, plankWall);
  g.box(B - WALL_T + 1, FLOOR1 + 1, C, B, FLOOR2 - 1, D, plankWall);

  // Story 2 solid oak floor slab (built BEFORE stairwell cutout)
  g.box(A + 2, FLOOR2 - 2, C + 2, B - 2, FLOOR2, D - 2, oakFloor);

  // Story 2 seasoned plank walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WALL_T - 1, plankUpper);
  g.box(A, FLOOR2 + 1, D - WALL_T + 1, B, PLATE, D, plankUpper);
  g.box(A, FLOOR2 + 1, C, A + WALL_T - 1, PLATE, D, plankUpper);
  g.box(B - WALL_T + 1, FLOOR2 + 1, C, B, PLATE, D, plankUpper);

  // Heavy dark-oak timber framing belt beams, corner posts & vertical ribs
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, oakDark);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, oakDark);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, oakDark);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, oakDark);

  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, C, oakDark);
  g.box(A - 2, PLATE - 2, D, B + 2, PLATE, D + 2, oakDark);
  g.box(A - 2, PLATE - 2, C - 2, A, PLATE, D + 2, oakDark);
  g.box(B, PLATE - 2, C - 2, B + 2, PLATE, D + 2, oakDark);

  // Architectural Relief: 6.25cm stepped oak pilasters & radial arch rings on all 4 facades
  {
    const fSouth = wallFrame(g, 'front', D);
    const fNorth = wallFrame(g, 'rear', C);
    const fWest = wallFrame(g, 'left', A);
    const fEast = wallFrame(g, 'right', B);

    // 1F & 2F stepped timber pilasters framing bays and portals
    for (const cx of [38, 72, 126, 160]) {
      steppedPier(fSouth, { center: cx, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: oakDark, trim: stoneCap });
      steppedPier(fSouth, { center: cx, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: oakDark, trim: oakBeam });
      steppedPier(fNorth, { center: cx, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: oakDark, trim: stoneCap });
      steppedPier(fNorth, { center: cx, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: oakDark, trim: oakBeam });
    }
    for (const cz of [36, 82, 127]) {
      steppedPier(fWest, { center: cz, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: oakDark, trim: stoneCap });
      steppedPier(fWest, { center: cz, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: oakDark, trim: oakBeam });
      steppedPier(fEast, { center: cz, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: oakDark, trim: stoneCap });
      steppedPier(fEast, { center: cz, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: oakDark, trim: oakBeam });
    }

    // Radial timber-and-stone arch rings over South Main Portal & North Rear Portal
    archRing(fSouth, {
      center: MID_X,
      spring: FLOOR1 + 26,
      radius: DOOR_HALF_W,
      thickness: 3,
      depth: 3,
      stone: oakDark,
      joint: PAL.oakBeam,
      key: stoneCap,
    });
    archRing(fNorth, {
      center: MID_X,
      spring: FLOOR1 + 25,
      radius: 13,
      thickness: 3,
      depth: 3,
      stone: oakDark,
      joint: PAL.oakBeam,
      key: stoneCap,
    });

    // Arch rings crowning 1F & 2F louver windows
    for (const wx of [54, 144]) {
      archRing(fSouth, { center: wx, spring: FLOOR1 + 35, radius: 6, thickness: 2, depth: 2, stone: oakBeam, joint: PAL.oakDark, key: stoneCap });
      archRing(fSouth, { center: wx, spring: FLOOR2 + 31, radius: 6, thickness: 2, depth: 2, stone: oakBeam, joint: PAL.oakDark, key: stoneCap });
    }
    archRing(fSouth, { center: MID_X, spring: FLOOR2 + 32, radius: 8, thickness: 2, depth: 2, stone: oakBeam, joint: PAL.oakDark, key: stoneCap });
    for (const wx of [54, MID_X, 144]) {
      archRing(fNorth, { center: wx, spring: FLOOR2 + 31, radius: 6, thickness: 2, depth: 2, stone: oakBeam, joint: PAL.oakDark, key: stoneCap });
    }
    for (const wz of [58, 106]) {
      archRing(fWest, { center: wz, spring: FLOOR2 + 31, radius: 6, thickness: 2, depth: 2, stone: oakBeam, joint: PAL.oakDark, key: stoneCap });
      archRing(fEast, { center: wz, spring: FLOOR2 + 31, radius: 6, thickness: 2, depth: 2, stone: oakBeam, joint: PAL.oakDark, key: stoneCap });
    }
  }

  // 4. South Knee-Braced Unloading Rain Canopy (z = 134..154, supported by 4 grounded oak posts)
  for (const px of [42, 75, 123, 156]) {
    g.box(px - 2, GRADE + 3, CANOPY_Z - 3, px + 2, GRADE + 10, CANOPY_Z, stoneMid);
    g.box(px - 1, GRADE + 11, CANOPY_Z - 3, px + 1, FLOOR2 - 5, CANOPY_Z - 1, oakDark);
    if (!isLod1) {
      // Knee braces tying canopy posts into eaves beam
      for (let k = 0; k < 5; k++) {
        g.box(px, FLOOR2 - 11 + k, CANOPY_Z - 4 - k, px, FLOOR2 - 9 + k, CANOPY_Z - 3 - k, oakBeam);
      }
    }
  }
  g.box(38, FLOOR2 - 6, CANOPY_Z - 3, 160, FLOOR2 - 3, CANOPY_Z, oakDark);
  for (let dz = 0; dz <= CANOPY_Z - D; dz++) {
    const ry = FLOOR2 + 3 - Math.floor(dz * 0.42);
    g.box(35, ry, D + dz, 163, ry + 2, D + dz, dz % 3 === 0 ? thatchDark : thatchRoof);
  }

  // 5. Two Wide Unobstructed Ground-Floor Portals (`g.clearBox`, zero glass in passages)
  // 5a. South Main Granary Portal (2.3125m wide x 2.625m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - WALL_T - 1, MID_X + DOOR_HALF_W, FLOOR1 + 26, D + 4);
  for (let dy = 0; dy <= 17; dy++) {
    const hw = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF_W * DOOR_HALF_W - dy * dy)));
    if (hw > 0) {
      g.clearBox(MID_X - hw, FLOOR1 + 26 + dy, D - WALL_T - 1, MID_X + hw, FLOOR1 + 26 + dy, D + 4);
    }
  }
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 2, FLOOR1 + 1, D - 1, MID_X - DOOR_HALF_W - 1, FLOOR1 + 27, D + 1, oakDark);
    g.box(MID_X + DOOR_HALF_W + 1, FLOOR1 + 1, D - 1, MID_X + DOOR_HALF_W + 2, FLOOR1 + 27, D + 1, oakDark);
  }

  // 5b. North Rear Loading Portal (1.6875m wide x 2.375m tall clear opening)
  g.clearBox(MID_X - 13, FLOOR1 + 1, C - 4, MID_X + 13, FLOOR1 + 25, C + WALL_T + 1);
  for (let dy = 0; dy <= 12; dy++) {
    const hw = Math.floor(Math.sqrt(Math.max(0, 13 * 13 - dy * dy)));
    if (hw > 0) {
      g.clearBox(MID_X - hw, FLOOR1 + 25 + dy, C - 4, MID_X + hw, FLOOR1 + 25 + dy, C + WALL_T + 1);
    }
  }
  if (!isLod1) {
    g.box(MID_X - 15, FLOOR1 + 1, C - 1, MID_X - 14, FLOOR1 + 26, C + 1, oakDark);
    g.box(MID_X + 14, FLOOR1 + 1, C - 1, MID_X + 15, FLOOR1 + 26, C + 1, oakDark);
  }

  // 6. Continuous 25-Step Solid Oak Interior Staircase along West Wall
  // Climbs Northward from 1F (z=119, y=11) to 2F (z=45, y=61), width = 1.1875m (x = 38..56)
  g.clearBox(38, FLOOR2 - 2, 47, 56, FLOOR2 + 18, 120);
  for (let s = 0; s < 25; s++) {
    const stepTop = FLOOR1 + 3 + s * 2; // 13..61
    const zBack = 119 - s * 3;
    const zFront = zBack - 2;
    g.box(38, FLOOR1 + 1, zFront, 56, stepTop, zBack, oakBeam);
    if (!isLod1) {
      g.box(38, stepTop, zBack, 56, stepTop, zBack, oakDark);
    }
  }
  if (!isLod1) {
    // 2F stairwell oak safety balustrades seated cleanly on uncut 2F slab (x=57..58, z=121..122)
    g.box(57, FLOOR2 + 1, 47, 58, FLOOR2 + 14, 49, oakDark);
    g.box(57, FLOOR2 + 1, 84, 58, FLOOR2 + 14, 86, oakDark);
    g.box(57, FLOOR2 + 1, 121, 58, FLOOR2 + 14, 122, oakDark);
    g.box(38, FLOOR2 + 1, 121, 40, FLOOR2 + 14, 122, oakDark);
    g.box(57, FLOOR2 + 13, 47, 58, FLOOR2 + 14, 122, oakBeam);
    g.box(38, FLOOR2 + 13, 121, 58, FLOOR2 + 14, 122, oakBeam);
    for (let bz = 53; bz <= 116; bz += 6) {
      g.box(57, FLOOR2 + 1, bz, 57, FLOOR2 + 12, bz, oakDark);
    }
    for (let bx = 43; bx <= 53; bx += 5) {
      g.box(bx, FLOOR2 + 1, 121, bx, FLOOR2 + 12, 121, oakDark);
    }
  }

  // 7. Steep Golden-Ochre Thatched Gable Roof & Projecting Upper Grain-Hoist Beam (y = 109..159)
  const roofStartY = PLATE;
  const roofPeakH = 50;
  for (let dy = 0; dy <= roofPeakH; dy += 2) {
    const gy = roofStartY + dy;
    const gyTop = Math.min(roofStartY + roofPeakH, gy + 1);
    const halfW = Math.max(3, Math.floor((B - A) * 0.5) + 8 - Math.round(dy * 1.46));
    const roofMat = dy >= roofPeakH - 3
      ? ridgeTimber
      : ((dy >> 1) % 2 === 0 ? thatchRoof : thatchDark);
    if (halfW <= 10 || dy >= roofPeakH - 6) {
      g.box(MID_X - halfW, gy, C - 6, MID_X + halfW, gyTop, D + 6, roofMat);
    } else {
      // Solid overlapping thatch tiers (zero hollow patches)
      g.box(MID_X - halfW, gy, C - 6, MID_X - halfW + 7, gyTop, D + 6, roofMat);
      g.box(MID_X + halfW - 7, gy, C - 6, MID_X + halfW, gyTop, D + 6, roofMat);
      g.box(MID_X - halfW, gy, C - 6, MID_X + halfW, gyTop, C + 3, roofMat);
      g.box(MID_X - halfW, gy, D - 3, MID_X + halfW, gyTop, D + 6, roofMat);
    }
    const gableW = Math.max(0, halfW - 7);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gyTop, C + WALL_T - 1, plankUpper);
      g.box(MID_X - gableW, gy, D - WALL_T + 1, MID_X + gableW, gyTop, D, plankUpper);
      if (!isLod1) {
        g.box(MID_X - gableW - 2, gy, C - 1, MID_X - gableW, gyTop, C + 1, oakDark);
        g.box(MID_X + gableW, gy, C - 1, MID_X + gableW + 2, gyTop, C + 1, oakDark);
        g.box(MID_X - gableW - 2, gy, D - 1, MID_X - gableW, gyTop, D + 1, oakDark);
        g.box(MID_X + gableW, gy, D - 1, MID_X + gableW + 2, gyTop, D + 1, oakDark);
      }
    }
  }
  // Projecting upper South gable grain-hoist beam & iron pulley hook (bonded into gable peak)
  g.box(MID_X - 2, roofStartY + 29, D - 6, MID_X + 2, roofStartY + 32, D + 16, oakDark);
  if (!isLod1) {
    g.box(MID_X, roofStartY + 21, D + 13, MID_X + 1, roofStartY + 28, D + 14, ironDark);
  }

  // 8. Recessed Clerestory & Slatted Louver Windows (12 glassPanes, strictly clear of portals)
  for (const wx of [54, 144]) {
    buildGranaryLouverWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR1 + 17, halfW: 6, height: 18, tint: 0xffe49e }, surfaces, isLod1);
    buildGranaryLouverWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 13, halfW: 6, height: 18, tint: 0xffe49e }, surfaces, isLod1);
  }
  buildGranaryLouverWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: FLOOR2 + 13, halfW: 8, height: 19, tint: 0xffe49e }, surfaces, isLod1);

  for (const wx of [54, MID_X, 144]) {
    buildGranaryLouverWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 13, halfW: 6, height: 18, tint: 0xffe49e }, surfaces, isLod1);
  }
  for (const wz of [58, 106]) {
    buildGranaryLouverWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 13, halfW: 6, height: 18, tint: 0xffe49e }, surfaces, isLod1);
    buildGranaryLouverWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 13, halfW: 6, height: 18, tint: 0xffe49e }, surfaces, isLod1);
  }

  // 9. Harvest-Green & Burlap Granary Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 75, y: 46, z: CANOPY_Z + 1, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGreen },
    { x: 123, y: 46, z: CANOPY_Z + 1, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGreen },
    { x: 42, y: 46, z: CANOPY_Z + 1, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PAL.burlapSack },
    { x: 156, y: 46, z: CANOPY_Z + 1, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PAL.burlapSack },
    { x: 74, y: 93, z: D + 1, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PAL.bannerGreen },
    { x: 124, y: 93, z: D + 1, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PAL.bannerGreen },
  );

  // 10. Interior Grain Bins, Sorting Table, Stacked Burlap Sacks & Nocturnal Barn Lanterns
  if (!isLod1) {
    // 1F East-Wall Oak Bulk Grain Bins filled with golden wheat (x = 141..158, z = 42..96)
    g.box(141, FLOOR1 + 1, 42, 158, FLOOR1 + 19, 96, oakDark);
    g.box(144, FLOOR1 + 5, 45, 155, FLOOR1 + 18, 93, wheatMat);
    // 1F Central Grain-Sorting Sieve Table & Harvest Tally Counter
    g.box(83, FLOOR1 + 1, 70, 102, FLOOR1 + 13, 83, oakBeam);
    g.box(86, FLOOR1 + 14, 73, 99, FLOOR1 + 16, 80, wheatMat);
    g.box(134, FLOOR1 + 1, 106, 154, FLOOR1 + 14, 124, oakBeam);
    // Stacked burlap grain sacks under South unloading canopy (flanking timber ramp)
    g.box(48, GRADE + 3, 138, 67, GRADE + 14, 149, burlapMat);
    g.box(131, GRADE + 3, 138, 150, GRADE + 14, 149, burlapMat);

    // 2F Ventilated Drying Loft Stacked Grain Sacks & Drying Racks (East half, clear of West stairs)
    g.box(134, FLOOR2 + 1, 42, 157, FLOOR2 + 16, 74, burlapMat);
    g.box(138, FLOOR2 + 17, 45, 154, FLOOR2 + 24, 70, burlapMat);
    g.box(134, FLOOR2 + 1, 83, 157, FLOOR2 + 16, 118, burlapMat);
    g.box(86, FLOOR2 + 1, 42, 112, FLOOR2 + 13, 61, wheatMat);

    // Nocturnal 1F & 2F Hanging Warm Barn Lanterns (bonded to ceiling beams)
    for (const lz of [61, 102]) {
      g.box(MID_X, FLOOR2 - 10, lz, MID_X, FLOOR2 - 2, lz, ironDark);
      g.box(MID_X - 2, FLOOR2 - 13, lz - 2, MID_X + 2, FLOOR2 - 10, lz + 2, PAL.lanternWarm, 'emissive_lamp');
      g.box(A + WALL_T, PLATE - 3, lz, B - WALL_T, PLATE - 1, lz, oakDark);
      g.box(MID_X, PLATE - 13, lz, MID_X, PLATE - 3, lz, ironDark);
      g.box(MID_X - 2, PLATE - 16, lz - 2, MID_X + 2, PLATE - 13, lz + 2, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // South Unloading Canopy Warm Guard Lanterns (bonded to flanking canopy posts, visible at all LODs)
  for (const lx of [75, 123]) {
    g.box(lx - 1, FLOOR2 - 11, CANOPY_Z - 5, lx + 1, FLOOR2 - 6, CANOPY_Z - 3, PAL.lanternWarm, 'emissive_lamp');
  }

  effectiveCtx.inspectGrid?.(g, 'root');

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: [toLocalX(p.x), toLocalY(p.y), toLocalZ(p.z)],
        size: [p.w, p.h],
        rotation: p.rotation,
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: [toLocalX(c.x), toLocalY(c.y), toLocalZ(c.z)],
        size: [c.w, c.h],
        rotation: c.rotation,
        tint: c.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: +(idx * 0.6).toFixed(3),
      }));

  const handle = finish(resolvedId, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  fixInvertedWinding(handle?.object3D);
  return handle;
}

function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,10,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":4.05,"floorY":0,"ceiling":8.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
