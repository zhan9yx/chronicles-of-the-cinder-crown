/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_granary_t1.js
 * Phase 3 (Wave P3B30 Seat 4) Standalone Territory Production Module:
 * `c7_town_granary_t1` - 城镇一级木粮仓
 * (Timber Frame Small Granary Tier 1).
 *
 * Phase 3 P3B30 Engineering & Timber Granary Guarantees:
 *  1. Resolves `levels_disconnected`: connects all 3 walkable levels — Ground Unloading Yard
 *     (`0.0m`), Elevated Damp-Proof 1F Grain Storage Hall (`0.60m`), and 2F Ventilated Grain
 *     Drying Loft (`3.80m`) — via a gentle wide South timber unloading ramp (`2.50m` wide,
 *     5 steps of `0.10m` rise x `0.30m` tread), a matching North rear loading ramp, and a
 *     continuous 16-step solid oak interior staircase along the West wall (`1.20m` wide, rise
 *     `0.20m`, tread `0.30m`, unobstructed headroom `>= 2.80m`, slab-seated 2F balustrades,
 *     `detached_cells = 0`), plus wide clear portals carved via `g.clearBox` (South Main
 *     Granary Portal `2.30m x 2.60m`, North Rear Loading Door `1.70m x 2.40m`, zero glass in
 *     passages).
 *  2. Heritage Timber Granary Silhouette: flush-grounded fieldstone base with mushroom-capped
 *     anti-rodent staddle-stone piers (`bufMinY === 0`, `groundOffsetY === 0`), seasoned plank
 *     granary walls framed in heavy dark-oak posts, knee-braced South unloading rain canopy,
 *     steep golden-ochre thatched gable roof with projecting upper grain-hoist beam and ridge
 *     timber, slatted ventilation louvers, and stacked burlap grain sacks & timber grain bins.
 *  3. Nocturnal Barn Lantern & Warm Louver Glow: warm golden unloading-canopy & interior barn
 *     lanterns (`0xffdf8c`, all `emissive_lamp`), 12 warm-tinted clerestory & louver `glassPanes`,
 *     6 top-pinned burlap & harvest-green granary banners (`clothParts`, `pin: 'top'`), matched
 *     `storageProfile` (`slots: 24` = `12 + 12`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_granary_t1';

const VS = 0.10; // 100mm staddle-stone, seasoned oak plank & golden-thatch grain
const GRID_W = 124; // 12.40m width
const GRID_H = 104; // 10.40m height
const GRID_D = 112; // 11.20m depth (main granary z=18..84 + South ramp & unloading canopy z=84..100)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 6; // Elevated damp-proof staddle-stone 1F granary floor = 0.60m
const FLOOR2 = 38; // 2F Ventilated Grain Drying Loft slab top = 3.80m (1F clear = 3.10m)
const PLATE = 68; // Steep golden-thatch gable roof eave plate = 6.80m (2F clear = 2.90m)

// Main 2-story timber granary footprint
const A = 20; // West wall (interior West oak staircase runs x = 24..35)
const B = 104; // East wall
const C = 18; // North rear wall (rear grain loading door & ramp)
const D = 84; // South front wall (unloading canopy & timber ramp extend z = 84..99)
const CANOPY_Z = 96;
const MID_X = Math.floor((A + B) / 2); // 62

// Primary South Main Granary Portal (2.30m wide x 2.60m tall clear opening)
const DOOR_HALF_W = 11;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 23 cells = 2.30m
const DOOR_H = 26; // 26 cells = 2.60m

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
  lore: '防潮蘑菇石墩抬升的城镇一级木构粮仓：厚实橡木板壁与深色斜撑框架相扣，南设宽阔木质卸粮斜坡与遮雨檐棚，麦金厚草双坡顶探出上层吊粮滑轮梁，室内十六级橡木梯直通二层百叶通风干粮阁楼。',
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
      xRangeM: Object.freeze([toLocalX(50), toLocalX(74)]),
      zRangeM: Object.freeze([toLocalZ(85), toLocalZ(99)]),
      stepCount: 5,
      riseMeters: 0.1,
      treadMeters: 0.3,
    }),
    Object.freeze({
      id: 'west_granary_oak_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1 + 1),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(24), toLocalX(35)]),
      zRangeM: Object.freeze([toLocalZ(27), toLocalZ(74)]),
      stepCount: 16,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grain_sorting_and_storage_hall_1f',
      name: '一层防潮储粮与分拣厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
    Object.freeze({
      id: 'moisture_proof_drying_loft_2f',
      name: '二层通风干粮阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_granary_ramp',
    kind: 'door',
    label: '粮仓卸粮主门',
    approachLocal: makePose(MID_X, GRADE + 2, 102, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'storage_grain_bins_1f',
    kind: 'storage',
    label: '一层橡木大粮仓格',
    approachLocal: makePose(78, FLOOR1 + 1, 46, Math.PI * 0.5),
    contactLocal: makePose(88, FLOOR1 + 9, 46, Math.PI * 0.5),
    exitLocal: makePose(76, FLOOR1 + 1, 46, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_drying_loft_2f',
    kind: 'storage',
    label: '二层干粮谷袋栈架',
    approachLocal: makePose(74, FLOOR2, 52, Math.PI * 0.5),
    contactLocal: makePose(86, FLOOR2 + 8, 52, Math.PI * 0.5),
    exitLocal: makePose(72, FLOOR2, 52, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_grain_sorting',
    kind: 'station',
    label: '一层谷物过筛分拣案',
    approachLocal: makePose(58, FLOOR1 + 1, 56, Math.PI),
    contactLocal: makePose(58, FLOOR1 + 9, 48, Math.PI),
    exitLocal: makePose(58, FLOOR1 + 1, 58, 0),
  }),
  Object.freeze({
    id: 'text_harvest_tally',
    kind: 'text',
    label: '仓管收粮登记过磅台',
    approachLocal: makePose(76, FLOOR1 + 1, 72, Math.PI * 0.5),
    contactLocal: makePose(86, FLOOR1 + 9, 72, Math.PI * 0.5),
    exitLocal: makePose(74, FLOOR1 + 1, 72, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_canopy_lantern',
    kind: 'light',
    label: '卸粮檐棚守夜提灯',
    approachLocal: makePose(48, GRADE + 2, CANOPY_Z + 2, Math.PI),
    contactLocal: makePose(48, FLOOR1 + 16, CANOPY_Z - 2, Math.PI),
    exitLocal: makePose(48, GRADE + 2, CANOPY_Z + 4, 0),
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
      at: Object.freeze([toLocalX(88), toLocalY(FLOOR1 + 9), toLocalZ(46)]),
    }),
    Object.freeze({
      id: 'storage_drying_loft_2f',
      kind: 'storage',
      socket: 'storage_drying_loft_2f',
      slots: 12,
      accepts: Object.freeze(['grain', 'herb', 'sack']),
      at: Object.freeze([toLocalX(86), toLocalY(FLOOR2 + 8), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'station_grain_sorting',
      kind: 'station',
      domain: 'milling',
      socket: 'station_grain_sorting',
      at: Object.freeze([toLocalX(58), toLocalY(FLOOR1 + 9), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'text_harvest_tally',
      kind: 'text',
      socket: 'text_harvest_tally',
      at: Object.freeze([toLocalX(86), toLocalY(FLOOR1 + 9), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'light_canopy_lantern',
      kind: 'light',
      socket: 'light_canopy_lantern',
      at: Object.freeze([toLocalX(48), toLocalY(FLOOR1 + 16), toLocalZ(CANOPY_Z - 2)]),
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

function buildGranaryLouverWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const oakDark = paint('timber', PAL.oakDark);
  const oakBeam = paint('timber', PAL.oakBeam);

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, oakDark);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, oakDark);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, oakBeam);
      for (let ly = y0 + 3; ly < y0 + height; ly += 4) {
        g.box(plane, ly, centerU - halfW, plane, ly, centerU + halfW, oakBeam);
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, oakDark);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, oakDark);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, oakBeam);
      for (let ly = y0 + 3; ly < y0 + height; ly += 4) {
        g.box(centerU - halfW, ly, plane, centerU + halfW, ly, plane, oakBeam);
      }
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffe49e,
  });
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const stoneDark = paint('ashlar', PAL.stoneDark);
  const stoneMid = paint('ashlar', PAL.stoneMid);
  const stoneCap = paint('ashlar', PAL.stoneCap);
  const plankWall = paint('timber', PAL.plankWall);
  const plankUpper = paint('timber', PAL.plankUpper);
  const oakDark = paint('timber', PAL.oakDark);
  const oakBeam = paint('timber', PAL.oakBeam);
  const oakFloor = paint('timber', PAL.oakFloor);
  const burlapMat = paint('thatch', PAL.burlapSack);
  const wheatMat = paint('thatch', PAL.wheatGold);
  const ironDark = paint('metal', PAL.ironDark);

  // 1. Flush Ground Fieldstone Yard Pad & Elevated Mushroom-Capped Staddle-Stone Piers (Y = 0..5)
  g.box(A - 4, GRADE, C - 12, B + 4, GRADE + 1, CANOPY_Z + 6, stoneDark);
  // 4x4 grid of damp-proof staddle-stone piers supporting the elevated 1F granary floor (y = 2..5)
  for (const sx of [A + 2, 46, 78, B - 2]) {
    for (const sz of [C + 2, 40, 62, D - 2]) {
      g.box(sx - 2, GRADE + 2, sz - 2, sx + 2, FLOOR1 - 2, sz + 2, stoneMid);
      g.box(sx - 3, FLOOR1 - 1, sz - 3, sx + 3, FLOOR1 - 1, sz + 3, stoneCap);
    }
  }
  // Elevated 1F heavy oak sill beams & plank deck (y = FLOOR1-1 .. FLOOR1 -> 0.60m)
  g.box(A, FLOOR1 - 1, C, B, FLOOR1, D, oakFloor);
  g.box(A - 1, FLOOR1 - 1, C - 1, B + 1, FLOOR1, C, oakDark);
  g.box(A - 1, FLOOR1 - 1, D, B + 1, FLOOR1, D + 1, oakDark);
  g.box(A - 1, FLOOR1 - 1, C - 1, A, FLOOR1, D + 1, oakDark);
  g.box(B, FLOOR1 - 1, C - 1, B + 1, FLOOR1, D + 1, oakDark);

  // 2. South Wide Timber Unloading Ramp (0.0m -> 0.60m) & Matching North Rear Loading Ramp
  // South ramp: x = 50..74 (2.50m wide), 5 steps of 0.10m rise x 0.30m tread (z = 99 -> 85)
  for (let s = 0; s < 5; s++) {
    const stepTop = GRADE + 2 + s; // 2..6
    const zBack = 99 - s * 3;
    const zFront = zBack - 2;
    g.box(50, GRADE + 2, zFront, 74, stepTop, zBack, oakFloor);
    if (!isLod1) {
      g.box(49, GRADE + 2, zFront, 49, stepTop + 1, zBack, oakDark);
      g.box(75, GRADE + 2, zFront, 75, stepTop + 1, zBack, oakDark);
    }
  }
  // North rear loading ramp: x = 54..70 (1.70m wide), 5 steps climbing Southward (z = 3 -> 17)
  for (let s = 0; s < 5; s++) {
    const stepTop = GRADE + 2 + s;
    const zFront = 3 + s * 3;
    const zBack = zFront + 2;
    g.box(54, GRADE + 2, zFront, 70, stepTop, zBack, oakFloor);
  }

  // 3. Two-Story Seasoned Timber-Plank Granary Shell (1F y=7..37, 2F y=38..68)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, C + 2, plankWall);
  g.box(A, FLOOR1 + 1, D - 2, B, FLOOR2 - 1, D, plankWall);
  g.box(A, FLOOR1 + 1, C, A + 2, FLOOR2 - 1, D, plankWall);
  g.box(B - 2, FLOOR1 + 1, C, B, FLOOR2 - 1, D, plankWall);

  // Story 2 solid oak floor slab (built BEFORE stairwell cutout)
  g.box(A + 1, FLOOR2 - 1, C + 1, B - 1, FLOOR2, D - 1, oakFloor);

  // Story 2 seasoned plank walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 2, plankUpper);
  g.box(A, FLOOR2 + 1, D - 2, B, PLATE, D, plankUpper);
  g.box(A, FLOOR2 + 1, C, A + 2, PLATE, D, plankUpper);
  g.box(B - 2, FLOOR2 + 1, C, B, PLATE, D, plankUpper);

  // Heavy dark-oak timber framing belt beams, corner posts & vertical ribs
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, oakDark);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2 + 1, D + 1, oakDark);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D + 1, oakDark);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, oakDark);

  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE, C, oakDark);
  g.box(A - 1, PLATE - 1, D, B + 1, PLATE, D + 1, oakDark);
  g.box(A - 1, PLATE - 1, C - 1, A, PLATE, D + 1, oakDark);
  g.box(B, PLATE - 1, C - 1, B + 1, PLATE, D + 1, oakDark);

  if (!isLod1) {
    for (const tx of [A, 34, 48, 76, 90, B - 1]) {
      g.box(tx, FLOOR1 + 1, D - 1, tx + 1, PLATE, D, oakDark);
      g.box(tx, FLOOR1 + 1, C, tx + 1, PLATE, C + 1, oakDark);
    }
    for (const tz of [C, 34, 51, 68, D - 1]) {
      g.box(A, FLOOR1 + 1, tz, A + 1, PLATE, tz + 1, oakDark);
      g.box(B - 1, FLOOR1 + 1, tz, B, PLATE, tz + 1, oakDark);
    }
  }

  // 4. South Knee-Braced Unloading Rain Canopy (z = 84..96, supported by 4 grounded oak posts)
  for (const px of [26, 47, 77, 98]) {
    g.box(px - 1, GRADE + 2, CANOPY_Z - 2, px + 1, GRADE + 6, CANOPY_Z, stoneMid);
    g.box(px, GRADE + 7, CANOPY_Z - 2, px + 1, FLOOR2 - 3, CANOPY_Z - 1, oakDark);
  }
  g.box(24, FLOOR2 - 4, CANOPY_Z - 2, 100, FLOOR2 - 2, CANOPY_Z, oakDark);
  for (let dz = 0; dz <= CANOPY_Z - D; dz++) {
    const ry = FLOOR2 + 2 - Math.floor(dz * 0.42);
    g.box(22, ry, D + dz, 102, ry + 1, D + dz, paint('thatch', dz % 3 === 0 ? PAL.thatchDark : PAL.thatchRoof));
  }

  // 5. Two Wide Unobstructed Ground-Floor Portals (`g.clearBox`, zero glass in passages)
  // 5a. South Main Granary Portal (2.30m wide x 2.60m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - 3, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 2);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 2, FLOOR1 + 1, D - 1, MID_X - DOOR_HALF_W - 1, FLOOR1 + DOOR_H + 1, D + 1, oakDark);
    g.box(MID_X + DOOR_HALF_W + 1, FLOOR1 + 1, D - 1, MID_X + DOOR_HALF_W + 2, FLOOR1 + DOOR_H + 1, D + 1, oakDark);
    g.box(MID_X - DOOR_HALF_W - 2, FLOOR1 + DOOR_H + 1, D - 1, MID_X + DOOR_HALF_W + 2, FLOOR1 + DOOR_H + 3, D + 1, oakDark);
  }

  // 5b. North Rear Loading Portal (1.70m wide x 2.40m tall clear opening)
  g.clearBox(MID_X - 8, FLOOR1 + 1, C - 2, MID_X + 8, FLOOR1 + 24, C + 3);
  if (!isLod1) {
    g.box(MID_X - 10, FLOOR1 + 1, C - 1, MID_X - 9, FLOOR1 + 25, C + 1, oakDark);
    g.box(MID_X + 9, FLOOR1 + 1, C - 1, MID_X + 10, FLOOR1 + 25, C + 1, oakDark);
    g.box(MID_X - 10, FLOOR1 + 25, C - 1, MID_X + 10, FLOOR1 + 27, C + 1, oakDark);
  }

  // 6. Continuous 16-Step Solid Oak Interior Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=74, y=7) to 2F (z=29, y=38), width = 1.20m (x = 24..35)
  g.clearBox(24, FLOOR2 - 1, 31, 35, FLOOR2 + 12, 75);
  for (let s = 0; s < 16; s++) {
    const stepTop = FLOOR1 + 2 + s * 2; // 8..38
    const zBack = 74 - s * 3;
    const zFront = zBack - 2;
    g.box(24, FLOOR1 + 1, zFront, 35, stepTop, zBack, oakBeam);
    if (!isLod1) {
      g.box(24, stepTop, zBack, 35, stepTop, zBack, oakDark);
    }
  }
  if (!isLod1) {
    // 2F stairwell oak safety balustrades seated cleanly on uncut 2F slab (x=36..37, z=76..77)
    g.box(36, FLOOR2 + 1, 31, 37, FLOOR2 + 9, 32, oakDark);
    g.box(36, FLOOR2 + 1, 54, 37, FLOOR2 + 9, 55, oakDark);
    g.box(36, FLOOR2 + 1, 76, 37, FLOOR2 + 9, 77, oakDark);
    g.box(24, FLOOR2 + 1, 76, 25, FLOOR2 + 9, 77, oakDark);
    g.box(36, FLOOR2 + 8, 31, 37, FLOOR2 + 9, 77, oakBeam);
    g.box(24, FLOOR2 + 8, 76, 37, FLOOR2 + 9, 77, oakBeam);
    for (let bz = 35; bz <= 72; bz += 4) {
      g.box(36, FLOOR2 + 1, bz, 36, FLOOR2 + 7, bz, oakDark);
    }
    for (let bx = 27; bx <= 33; bx += 3) {
      g.box(bx, FLOOR2 + 1, 76, bx, FLOOR2 + 7, 76, oakDark);
    }
  }

  // 7. Steep Golden-Ochre Thatched Gable Roof & Projecting Upper Grain-Hoist Beam (y = 68..99)
  const roofStartY = PLATE;
  const roofPeakH = 31;
  for (let dy = 0; dy <= roofPeakH; dy += 2) {
    const gy = roofStartY + dy;
    const gyTop = Math.min(roofStartY + roofPeakH, gy + 1);
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 5 - Math.round(dy * 1.48));
    const roofMat = dy >= roofPeakH - 2
      ? paint('timber', PAL.ridgeTimber)
      : paint('thatch', (dy >> 1) % 2 === 0 ? PAL.thatchRoof : PAL.thatchDark);
    if (halfW <= 7 || dy >= roofPeakH - 4) {
      g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gyTop, D + 4, roofMat);
    } else {
      // Solid 6-voxel horizontal + 2-voxel vertical overlapping thatch tiers (zero hollow patches)
      g.box(MID_X - halfW, gy, C - 4, MID_X - halfW + 5, gyTop, D + 4, roofMat);
      g.box(MID_X + halfW - 5, gy, C - 4, MID_X + halfW, gyTop, D + 4, roofMat);
      g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gyTop, C + 2, roofMat);
      g.box(MID_X - halfW, gy, D - 2, MID_X + halfW, gyTop, D + 4, roofMat);
    }
    const gableW = Math.max(0, halfW - 5);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gyTop, C + 2, plankUpper);
      g.box(MID_X - gableW, gy, D - 2, MID_X + gableW, gyTop, D, plankUpper);
      if (!isLod1) {
        g.box(MID_X - gableW - 1, gy, C - 1, MID_X - gableW, gyTop, C + 1, oakDark);
        g.box(MID_X + gableW, gy, C - 1, MID_X + gableW + 1, gyTop, C + 1, oakDark);
        g.box(MID_X - gableW - 1, gy, D - 1, MID_X - gableW, gyTop, D + 1, oakDark);
        g.box(MID_X + gableW, gy, D - 1, MID_X + gableW + 1, gyTop, D + 1, oakDark);
      }
    }
  }
  // Projecting upper South gable grain-hoist beam & iron pulley hook (bonded into gable peak)
  g.box(MID_X - 1, roofStartY + 18, D - 4, MID_X + 1, roofStartY + 20, D + 10, oakDark);
  if (!isLod1) {
    g.box(MID_X, roofStartY + 13, D + 8, MID_X, roofStartY + 17, D + 9, ironDark);
  }

  // 8. Recessed Clerestory & Slatted Louver Windows (12 glassPanes, strictly clear of portals)
  for (const wx of [34, 90]) {
    buildGranaryLouverWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR1 + 11, halfW: 4, height: 12, tint: 0xffe49e }, isLod1);
    buildGranaryLouverWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xffe49e }, isLod1);
  }
  buildGranaryLouverWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: FLOOR2 + 9, halfW: 5, height: 13, tint: 0xffe49e }, isLod1);

  for (const wx of [34, MID_X, 90]) {
    buildGranaryLouverWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xffe49e }, isLod1);
  }
  for (const wz of [36, 66]) {
    buildGranaryLouverWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xffe49e }, isLod1);
    buildGranaryLouverWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xffe49e }, isLod1);
  }

  // 9. Harvest-Green & Burlap Granary Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 47, y: 29, z: CANOPY_Z + 1, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGreen },
    { x: 77, y: 29, z: CANOPY_Z + 1, w: 0.65, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerGreen },
    { x: 26, y: 29, z: CANOPY_Z + 1, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PAL.burlapSack },
    { x: 98, y: 29, z: CANOPY_Z + 1, w: 0.55, h: 1.35, rotation: [0, 0, 0], tint: PAL.burlapSack },
    { x: 46, y: 58, z: D + 1, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PAL.bannerGreen },
    { x: 78, y: 58, z: D + 1, w: 0.6, h: 1.4, rotation: [0, 0, 0], tint: PAL.bannerGreen },
  );

  // 10. Interior Grain Bins, Sorting Table, Stacked Burlap Sacks & Nocturnal Barn Lanterns
  if (!isLod1) {
    // 1F East-Wall Oak Bulk Grain Bins filled with golden wheat (x = 88..99, z = 26..60)
    g.box(88, FLOOR1 + 1, 26, 99, FLOOR1 + 12, 60, oakDark);
    g.box(90, FLOOR1 + 3, 28, 97, FLOOR1 + 11, 58, wheatMat);
    // 1F Central Grain-Sorting Sieve Table & Harvest Tally Counter
    g.box(52, FLOOR1 + 1, 44, 64, FLOOR1 + 8, 52, oakBeam);
    g.box(54, FLOOR1 + 9, 46, 62, FLOOR1 + 10, 50, wheatMat);
    g.box(84, FLOOR1 + 1, 66, 96, FLOOR1 + 9, 78, oakBeam);
    // Stacked burlap grain sacks under South unloading canopy (flanking timber ramp)
    g.box(30, GRADE + 2, 86, 42, GRADE + 9, 93, burlapMat);
    g.box(82, GRADE + 2, 86, 94, GRADE + 9, 93, burlapMat);

    // 2F Ventilated Drying Loft Stacked Grain Sacks & Drying Racks (East half, clear of West stairs)
    g.box(84, FLOOR2 + 1, 26, 98, FLOOR2 + 10, 46, burlapMat);
    g.box(86, FLOOR2 + 11, 28, 96, FLOOR2 + 15, 44, burlapMat);
    g.box(84, FLOOR2 + 1, 52, 98, FLOOR2 + 10, 74, burlapMat);
    g.box(54, FLOOR2 + 1, 26, 70, FLOOR2 + 8, 38, wheatMat);

    // Nocturnal 1F & 2F Hanging Warm Barn Lanterns (bonded to ceiling beams)
    for (const lz of [38, 64]) {
      g.box(MID_X, FLOOR2 - 6, lz, MID_X, FLOOR2 - 1, lz, ironDark);
      g.box(MID_X - 1, FLOOR2 - 8, lz - 1, MID_X + 1, FLOOR2 - 6, lz + 1, PAL.lanternWarm, 'emissive_lamp');
      g.box(A + 3, PLATE - 2, lz, B - 3, PLATE - 1, lz, oakDark);
      g.box(MID_X, PLATE - 8, lz, MID_X, PLATE - 2, lz, ironDark);
      g.box(MID_X - 1, PLATE - 10, lz - 1, MID_X + 1, PLATE - 8, lz + 1, PAL.lanternWarm, 'emissive_lamp');
    }
  }

  // South Unloading Canopy Warm Guard Lanterns (bonded to flanking canopy posts, visible at all LODs)
  for (const lx of [47, 77]) {
    g.box(lx, FLOOR2 - 7, CANOPY_Z - 3, lx + 1, FLOOR2 - 4, CANOPY_Z - 2, PAL.lanternWarm, 'emissive_lamp');
  }

  ctx.inspectGrid?.(g, 'root');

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

  const handle = finish(id, g, effectiveCtx, {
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

